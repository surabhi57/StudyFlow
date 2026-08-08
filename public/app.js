/* ==========================================================================
   StudyFlow Frontend Application Logic
   ========================================================================== */

const API_BASE = '/api';
let authToken = localStorage.getItem('studyflow_token') || null;
let currentUser = null;
let activeTab = 'dashboard';
let isAuthRegisterMode = false;

// Pomodoro Timer State
let timerSeconds = 25 * 60;
let timerTotalSeconds = 25 * 60;
let timerInterval = null;
let isTimerRunning = false;
let currentTimerMode = 'work'; // 'work', 'short', 'long'

document.addEventListener('DOMContentLoaded', async () => {
  // Set default exam date input to 7 days from now
  const in7Days = new Date();
  in7Days.setDate(in7Days.getDate() + 7);
  const examDateInput = document.getElementById('exam-date');
  if (examDateInput) {
    examDateInput.value = in7Days.toISOString().split('T')[0];
  }

  // Auto-login check or attempt quick demo login if token not set
  if (!authToken) {
    await autoDemoLogin();
  } else {
    await loadUserProfile();
  }

  refreshActiveView();
});

// Navigation Tab Switching
function switchTab(tabId) {
  activeTab = tabId;
  document.querySelectorAll('.nav-item button').forEach((btn) => {
    btn.classList.remove('active');
  });
  const activeBtn = document.querySelector(`.nav-item button[onclick*="${tabId}"]`);
  if (activeBtn) activeBtn.classList.add('active');

  document.querySelectorAll('.tab-content').forEach((tab) => {
    tab.classList.remove('active');
  });
  const targetTab = document.getElementById(`tab-${tabId}`);
  if (targetTab) targetTab.classList.add('active');

  refreshActiveView();
}

function refreshActiveView() {
  if (activeTab === 'dashboard') loadDashboard();
  if (activeTab === 'schedule') loadScheduleView();
  if (activeTab === 'subjects') loadSubjectsView();
  if (activeTab === 'exams') loadExamsView();
  if (activeTab === 'pomodoro') loadPomodoroView();
  if (activeTab === 'analytics') loadAnalyticsView();
  if (activeTab === 'ai') loadAIView();
}

// API Helper
async function apiRequest(endpoint, method = 'GET', data = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

  const config = { method, headers };
  if (data) config.body = JSON.stringify(data);

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, config);
    const json = await res.json();

    if (!res.ok) {
      if (res.status === 401 && endpoint !== '/auth/login') {
        authToken = null;
        localStorage.removeItem('studyflow_token');
        updateNavUserUI();
      }
      throw new Error(json.error || 'API Request Failed');
    }
    return json;
  } catch (err) {
    console.error(`[API Error ${endpoint}]:`, err.message);
    throw err;
  }
}

// Auto Demo Login
async function autoDemoLogin() {
  try {
    const res = await apiRequest('/auth/login', 'POST', {
      email: 'alex@university.edu',
      password: 'password123'
    });
    if (res.success && res.token) {
      authToken = res.token;
      localStorage.setItem('studyflow_token', res.token);
      currentUser = res.user;
      updateNavUserUI();
    }
  } catch (err) {
    console.log('Demo user auto-login skipped. User can register or log in manually.');
  }
}

async function loadUserProfile() {
  try {
    const res = await apiRequest('/auth/profile');
    if (res.success) {
      currentUser = res.user;
      updateNavUserUI();
    }
  } catch (err) {
    console.error('Failed to load profile:', err.message);
  }
}

function updateNavUserUI() {
  const userArea = document.getElementById('nav-user-area');
  const dashUserName = document.getElementById('dash-user-name');
  const userStreakVal = document.getElementById('user-streak-val');

  if (currentUser) {
    if (dashUserName) dashUserName.textContent = currentUser.name;
    if (userStreakVal) userStreakVal.textContent = currentUser.streak || 0;

    userArea.innerHTML = `
      <div class="streak-badge"><i class="fa-solid fa-fire"></i> ${currentUser.streak || 0} Days</div>
      <div style="font-size: 0.9rem; font-weight: 600;">${currentUser.name}</div>
      <button class="btn-outline" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;" onclick="logout()"><i class="fa-solid fa-right-from-bracket"></i></button>
    `;
  } else {
    userArea.innerHTML = `
      <button class="btn-primary" onclick="openAuthModal()"><i class="fa-solid fa-right-to-bracket"></i> Login / Register</button>
    `;
  }
}

function logout() {
  authToken = null;
  currentUser = null;
  localStorage.removeItem('studyflow_token');
  updateNavUserUI();
  location.reload();
}

// --------------------------------------------------------------------------
// 1. Dashboard View Logic
// --------------------------------------------------------------------------
async function loadDashboard() {
  if (!authToken) return;

  try {
    // 1. Fetch Today's Schedule
    const schedRes = await apiRequest('/schedules/today');
    if (schedRes.success) {
      renderDashboardSchedule(schedRes);
    }

    // 2. Fetch Top Priority Topics
    const topicsRes = await apiRequest('/topics/priority?limit=4');
    if (topicsRes.success) {
      renderDashboardPriorityTopics(topicsRes.topics);
    }

    // 3. Fetch Upcoming Exams
    const examsRes = await apiRequest('/exams');
    if (examsRes.success) {
      renderDashboardExams(examsRes.exams);
    }

    // 4. Fetch User Stats
    if (currentUser) {
      document.getElementById('stat-streak').textContent = `${currentUser.streak || 0} Days`;
      document.getElementById('stat-total-hours').textContent = `${(currentUser.totalStudyMinutes / 60).toFixed(1)} hrs`;
    }
  } catch (err) {
    console.error('Dashboard load error:', err.message);
  }
}

function renderDashboardSchedule(data) {
  document.getElementById('dash-schedule-date').textContent = data.date;
  document.getElementById('dash-progress-text').textContent = `${data.progressPercentage}%`;
  document.getElementById('dash-progress-bar').style.width = `${data.progressPercentage}%`;
  document.getElementById('stat-today-hours').textContent = `${(data.completedMinutes / 60).toFixed(1)} / ${(data.totalAllocatedMinutes / 60).toFixed(1)} hrs`;

  const container = document.getElementById('dash-tasks-list');
  if (!data.schedule || data.schedule.length === 0) {
    container.innerHTML = `<p style="color: var(--text-muted); text-align: center; padding: 2rem;">No study tasks allocated for today. Enjoy your day or add new topics!</p>`;
    return;
  }

  container.innerHTML = data.schedule.map(task => {
    const isDone = task.status === 'completed';
    const subjColor = task.subject ? task.subject.color : '#6366f1';
    const topicTitle = task.topic ? task.topic.title : 'Study Session';

    return `
      <div class="task-item">
        <div class="task-left">
          <button class="check-btn ${isDone ? 'completed' : ''}" onclick="toggleTaskStatus('${task._id}', '${isDone ? 'pending' : 'completed'}')">
            <i class="fa-solid fa-check"></i>
          </button>
          <div>
            <div class="task-title" style="${isDone ? 'text-decoration: line-through; opacity: 0.6;' : ''}">${topicTitle}</div>
            <div class="task-meta">
              <span style="color: ${subjColor}; font-weight: 600;">${task.subject ? task.subject.name : 'General'}</span> • 
              <span>${task.allocatedMinutes} mins</span>
              ${task.isRescheduled ? '<span style="color: #fbbf24; margin-left: 6px;">(Rescheduled)</span>' : ''}
            </div>
          </div>
        </div>
        <span class="priority-badge ${task.priorityAtScheduleTime >= 100 ? 'priority-high' : 'priority-medium'}">
          Priority ${task.priorityAtScheduleTime}
        </span>
      </div>
    `;
  }).join('');
}

function renderDashboardPriorityTopics(topics) {
  const container = document.getElementById('dash-priority-topics-list');
  if (!topics || topics.length === 0) {
    container.innerHTML = `<p style="color: var(--text-muted); padding: 1rem;">No active topics in priority queue.</p>`;
    return;
  }

  container.innerHTML = topics.map(t => {
    const remainingMins = Math.max(0, t.estimatedMinutes - t.completedMinutes);
    return `
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.8rem 0; border-bottom: 1px solid var(--border-color);">
        <div>
          <div style="font-weight: 600;">${t.title}</div>
          <div style="font-size: 0.82rem; color: var(--text-muted);">${t.subject ? t.subject.name : ''} • Difficulty ${t.difficulty}/5</div>
        </div>
        <div style="text-align: right;">
          <span class="priority-badge ${t.priorityScore >= 120 ? 'priority-high' : 'priority-medium'}">P-${t.priorityScore}</span>
          <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 4px;">${remainingMins} mins left</div>
        </div>
      </div>
    `;
  }).join('');
}

function renderDashboardExams(exams) {
  const container = document.getElementById('dash-exams-list');
  if (!exams || exams.length === 0) {
    container.innerHTML = `<p style="color: var(--text-muted); padding: 1rem;">No upcoming exams scheduled.</p>`;
    return;
  }

  container.innerHTML = exams.slice(0, 3).map(e => {
    const isUrgent = e.daysRemaining <= 7;
    return `
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.8rem 0; border-bottom: 1px solid var(--border-color);">
        <div>
          <div style="font-weight: 600;">${e.title}</div>
          <div style="font-size: 0.82rem; color: var(--text-muted);">${e.subject ? e.subject.name : ''}</div>
        </div>
        <span class="priority-badge ${isUrgent ? 'priority-high' : 'priority-low'}">
          ${e.daysRemaining === 0 ? 'TODAY' : `${e.daysRemaining} Days Left`}
        </span>
      </div>
    `;
  }).join('');
}

// Task Status Toggle
async function toggleTaskStatus(taskId, newStatus) {
  try {
    const res = await apiRequest(`/schedules/tasks/${taskId}/status`, 'PATCH', { status: newStatus });
    if (res.success) {
      if (res.task && res.task.topic) {
        await loadUserProfile();
      }
      refreshActiveView();
    }
  } catch (err) {
    alert(`Error updating task status: ${err.message}`);
  }
}

// Auto Reschedule Trigger
async function triggerAutoReschedule() {
  try {
    const res = await apiRequest('/schedules/reschedule', 'POST');
    if (res.success) {
      alert('Overdue tasks rescheduled and topic priorities updated!');
      refreshActiveView();
    }
  } catch (err) {
    alert(`Reschedule error: ${err.message}`);
  }
}

// --------------------------------------------------------------------------
// 2. Full Schedule View
// --------------------------------------------------------------------------
async function loadScheduleView() {
  try {
    const res = await apiRequest('/schedules/today');
    const container = document.getElementById('full-schedule-list');

    if (!res.schedule || res.schedule.length === 0) {
      container.innerHTML = `<p style="color: var(--text-muted); text-align: center; padding: 3rem;">No study tasks allocated for today.</p>`;
      return;
    }

    container.innerHTML = res.schedule.map(task => {
      const isDone = task.status === 'completed';
      return `
        <div class="task-item" style="padding: 1.2rem;">
          <div class="task-left">
            <button class="check-btn ${isDone ? 'completed' : ''}" onclick="toggleTaskStatus('${task._id}', '${isDone ? 'pending' : 'completed'}')">
              <i class="fa-solid fa-check"></i>
            </button>
            <div>
              <div class="task-title" style="${isDone ? 'text-decoration: line-through;' : ''}">${task.topic ? task.topic.title : 'Study Task'}</div>
              <div class="task-meta" style="margin-top: 4px;">
                <span style="color: ${task.subject ? task.subject.color : '#6366f1'}; font-weight: 600;">${task.subject ? task.subject.name : ''}</span> • 
                <span>Duration: ${task.allocatedMinutes} minutes</span>
                ${task.isRescheduled ? '<span style="color: #fbbf24; margin-left: 8px;">(Auto-Rescheduled from missed task)</span>' : ''}
              </div>
            </div>
          </div>
          <span class="priority-badge ${task.priorityAtScheduleTime >= 100 ? 'priority-high' : 'priority-medium'}">
            Priority Score: ${task.priorityAtScheduleTime}
          </span>
        </div>
      `;
    }).join('');
  } catch (err) {
    console.error('Failed to load schedule view:', err.message);
  }
}

// --------------------------------------------------------------------------
// 3. Subjects & Topics View
// --------------------------------------------------------------------------
async function loadSubjectsView() {
  try {
    const res = await apiRequest('/subjects');
    const container = document.getElementById('subjects-container');

    if (!res.subjects || res.subjects.length === 0) {
      container.innerHTML = `<p style="color: var(--text-muted); text-align: center; padding: 3rem; grid-column: span 2;">No subjects created yet. Click "+ New Subject" to add your courses!</p>`;
      return;
    }

    const topicsRes = await apiRequest('/topics?sortByPriority=true');
    const topicsBySubject = {};
    if (topicsRes.topics) {
      topicsRes.topics.forEach(t => {
        const sId = t.subject ? (t.subject._id || t.subject) : 'other';
        if (!topicsBySubject[sId]) topicsBySubject[sId] = [];
        topicsBySubject[sId].push(t);
      });
    }

    container.innerHTML = res.subjects.map(s => {
      const subjectTopics = topicsBySubject[s._id] || [];

      return `
        <div class="card" style="border-top: 4px solid ${s.color};">
          <div class="card-header">
            <div>
              <h3 style="display: flex; align-items: center; gap: 8px;">
                <span style="display: inline-block; width: 12px; height: 12px; border-radius: 50%; background: ${s.color};"></span>
                ${s.name} ${s.code ? `(${s.code})` : ''}
              </h3>
            </div>
            <span style="font-size: 0.88rem; color: var(--text-muted);">${s.progressPercentage}% Mastered</span>
          </div>

          <div class="progress-container"><div class="progress-fill" style="width: ${s.progressPercentage}%; background: ${s.color};"></div></div>

          <div style="margin-top: 1.2rem;">
            <div style="font-size: 0.9rem; font-weight: 600; margin-bottom: 0.6rem; color: var(--text-sub);">Topics (${subjectTopics.length})</div>
            ${subjectTopics.length === 0 ? '<p style="font-size: 0.85rem; color: var(--text-muted);">No topics added to this subject.</p>' : ''}
            ${subjectTopics.map(t => `
              <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.6rem 0; border-bottom: 1px dashed var(--border-color); font-size: 0.9rem;">
                <div>
                  <span style="${t.status === 'Mastered' ? 'text-decoration: line-through; color: var(--text-muted);' : 'font-weight: 500;'}">${t.title}</span>
                  <span style="font-size: 0.75rem; color: var(--text-muted); margin-left: 6px;">(Diff ${t.difficulty}/5)</span>
                </div>
                <span class="priority-badge ${t.priorityScore >= 120 ? 'priority-high' : 'priority-medium'}" style="font-size: 0.75rem;">
                  P-${t.priorityScore}
                </span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');
  } catch (err) {
    console.error('Failed to load subjects:', err.message);
  }
}

// --------------------------------------------------------------------------
// 4. Exams View
// --------------------------------------------------------------------------
async function loadExamsView() {
  try {
    const res = await apiRequest('/exams');
    const container = document.getElementById('exams-container');

    if (!res.exams || res.exams.length === 0) {
      container.innerHTML = `<p style="color: var(--text-muted); text-align: center; padding: 3rem; grid-column: span 3;">No exams scheduled. Click "+ Schedule New Exam" to enable exam proximity priority boosting!</p>`;
      return;
    }

    container.innerHTML = res.exams.map(e => {
      const dateFormatted = new Date(e.examDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      return `
        <div class="card" style="border-left: 4px solid ${e.isUrgent ? 'var(--accent-pink)' : 'var(--primary)'};">
          <div class="card-header">
            <span class="priority-badge ${e.isUrgent ? 'priority-high' : 'priority-low'}">
              ${e.daysRemaining === 0 ? 'TODAY' : `${e.daysRemaining} Days Left`}
            </span>
            <span style="font-size: 0.8rem; color: var(--text-muted);">Weight ${e.weight}/5</span>
          </div>
          <h3 style="margin-bottom: 0.4rem;">${e.title}</h3>
          <div style="font-size: 0.9rem; color: ${e.subject ? e.subject.color : '#6366f1'}; font-weight: 600; margin-bottom: 0.8rem;">
            ${e.subject ? e.subject.name : ''}
          </div>
          <div style="font-size: 0.85rem; color: var(--text-muted);"><i class="fa-regular fa-calendar"></i> Exam Date: ${dateFormatted}</div>
        </div>
      `;
    }).join('');
  } catch (err) {
    console.error('Failed to load exams:', err.message);
  }
}

// --------------------------------------------------------------------------
// 5. Pomodoro Timer Logic
// --------------------------------------------------------------------------
async function loadPomodoroView() {
  try {
    const topicsRes = await apiRequest('/topics');
    const select = document.getElementById('pomodoro-topic-select');
    if (select && topicsRes.topics) {
      select.innerHTML = '<option value="">-- Choose Topic --</option>' +
        topicsRes.topics.map(t => `<option value="${t._id}">${t.title} (${t.subject ? t.subject.name : ''})</option>`).join('');
    }
  } catch (err) {
    console.error('Pomodoro load error:', err.message);
  }
}

function setTimerMode(mode) {
  currentTimerMode = mode;
  document.querySelectorAll('.timer-mode-btn').forEach(btn => btn.classList.remove('active'));
  document.getElementById(`mode-${mode}`).classList.add('active');

  if (mode === 'work') timerTotalSeconds = 25 * 60;
  if (mode === 'short') timerTotalSeconds = 5 * 60;
  if (mode === 'long') timerTotalSeconds = 15 * 60;

  timerSeconds = timerTotalSeconds;
  updateTimerDisplay();
  if (isTimerRunning) toggleTimer();
}

function updateTimerDisplay() {
  const mins = Math.floor(timerSeconds / 60);
  const secs = timerSeconds % 60;
  document.getElementById('timer-display-val').textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function toggleTimer() {
  const startBtn = document.getElementById('timer-start-btn');
  if (isTimerRunning) {
    clearInterval(timerInterval);
    isTimerRunning = false;
    startBtn.innerHTML = '<i class="fa-solid fa-play"></i> Resume Session';
  } else {
    isTimerRunning = true;
    startBtn.innerHTML = '<i class="fa-solid fa-pause"></i> Pause Timer';
    timerInterval = setInterval(async () => {
      if (timerSeconds > 0) {
        timerSeconds--;
        updateTimerDisplay();
      } else {
        clearInterval(timerInterval);
        isTimerRunning = false;
        startBtn.innerHTML = '<i class="fa-solid fa-play"></i> Start Session';
        alert('🎉 Timer Completed! Great job studying.');
        await handlePomodoroCompleted();
      }
    }, 1000);
  }
}

function resetTimer() {
  clearInterval(timerInterval);
  isTimerRunning = false;
  timerSeconds = timerTotalSeconds;
  updateTimerDisplay();
  document.getElementById('timer-start-btn').innerHTML = '<i class="fa-solid fa-play"></i> Start Session';
}

async function handlePomodoroCompleted() {
  const topicId = document.getElementById('pomodoro-topic-select').value;
  if (!topicId) return;

  const durationMins = Math.round(timerTotalSeconds / 60);
  try {
    const res = await apiRequest('/sessions', 'POST', {
      topicId,
      durationMinutes: durationMins,
      sessionType: 'pomodoro'
    });
    if (res.success) {
      await loadUserProfile();
      alert(`Recorded ${durationMins} minutes to your topic progress!`);
    }
  } catch (err) {
    console.error('Session logging error:', err.message);
  }
}

// --------------------------------------------------------------------------
// 6. Analytics View
// --------------------------------------------------------------------------
async function loadAnalyticsView() {
  try {
    const res = await apiRequest('/sessions/analytics');
    if (!res.success || !res.analytics) return;

    const data = res.analytics;

    // Render Bar Chart
    const chartContainer = document.getElementById('analytics-chart-container');
    const maxVal = Math.max(1, ...data.dailyStudyTime.map(d => d.hours));

    chartContainer.innerHTML = data.dailyStudyTime.map(d => {
      const heightPct = Math.round((d.hours / maxVal) * 100);
      return `
        <div style="display: flex; flex-direction: column; align-items: center; gap: 8px;">
          <div style="font-size: 0.8rem; font-weight: 600;">${d.hours}h</div>
          <div style="width: 32px; background: linear-gradient(180deg, var(--primary), var(--secondary)); height: ${Math.max(12, heightPct * 1.5)}px; border-radius: 6px 6px 0 0;"></div>
          <div style="font-size: 0.8rem; color: var(--text-muted);">${d.dayLabel}</div>
        </div>
      `;
    }).join('');

    // Render Subject Progress
    const subjList = document.getElementById('analytics-subjects-list');
    subjList.innerHTML = data.subjectProgress.map(s => `
      <div style="margin-bottom: 1.2rem;">
        <div style="display: flex; justify-content: space-between; font-size: 0.9rem; margin-bottom: 4px;">
          <span style="font-weight: 600; color: ${s.color};">${s.name}</span>
          <span>${s.studiedHours} hrs studied (${s.completionPercentage}% Mastered)</span>
        </div>
        <div class="progress-container"><div class="progress-fill" style="width: ${s.completionPercentage}%; background: ${s.color};"></div></div>
      </div>
    `).join('');
  } catch (err) {
    console.error('Failed to load analytics:', err.message);
  }
}

// --------------------------------------------------------------------------
// 7. AI Assistant View
// --------------------------------------------------------------------------
async function fetchAIRecommendations() {
  const box = document.getElementById('ai-response-box');
  box.innerHTML = `<p style="color: var(--text-muted); text-align: center; padding-top: 4rem;"><i class="fa-solid fa-spinner fa-spin"></i> Generating personalized academic strategy...</p>`;

  try {
    const res = await apiRequest('/ai/recommendations', 'POST');
    if (res.success) {
      if (res.recommendations) {
        const rec = res.recommendations;
        box.innerHTML = `
          <h3 style="color: var(--accent-cyan); margin-bottom: 0.8rem;"><i class="fa-solid fa-sparkles"></i> Personalized Strategy Summary</h3>
          <p style="margin-bottom: 1.2rem; line-height: 1.6;">${rec.summary}</p>

          <h4 style="margin-bottom: 0.5rem; color: var(--text-main);">Action Milestones:</h4>
          <ul style="padding-left: 1.2rem; margin-bottom: 1.2rem;">
            ${rec.actionPlan.map(item => `<li style="margin-bottom: 0.4rem; color: var(--text-sub);">${item}</li>`).join('')}
          </ul>

          <div style="background: rgba(99, 102, 241, 0.1); border-left: 4px solid var(--primary); padding: 0.8rem 1rem; border-radius: 6px; margin-bottom: 1rem;">
            <strong>Pomodoro Advice:</strong> ${rec.pomodoroAdvice}
          </div>
          <div style="background: rgba(236, 72, 153, 0.1); border-left: 4px solid var(--accent-pink); padding: 0.8rem 1rem; border-radius: 6px;">
            <strong>Exam Strategy:</strong> ${rec.examStrategy}
          </div>
        `;
      } else if (res.adviceText) {
        box.innerHTML = `<div style="white-space: pre-wrap; line-height: 1.6;">${res.adviceText}</div>`;
      }
    }
  } catch (err) {
    box.innerHTML = `<p style="color: #f472b6; text-align: center;">Failed to generate AI advice: ${err.message}</p>`;
  }
}

// --------------------------------------------------------------------------
// Modals & Form Handlers
// --------------------------------------------------------------------------
function openAuthModal() {
  document.getElementById('auth-modal').classList.add('active');
}
function closeAuthModal() {
  document.getElementById('auth-modal').classList.remove('active');
}
function toggleAuthMode() {
  isAuthRegisterMode = !isAuthRegisterMode;
  document.getElementById('auth-modal-title').textContent = isAuthRegisterMode ? 'Register New Account' : 'Sign In to StudyFlow';
  document.getElementById('name-group').style.display = isAuthRegisterMode ? 'block' : 'none';
  document.getElementById('auth-submit-btn').textContent = isAuthRegisterMode ? 'Register' : 'Login';
  document.getElementById('auth-toggle-btn').textContent = isAuthRegisterMode ? 'Have an account? Login' : 'Need an account? Register';
}
async function handleAuthSubmit(e) {
  e.preventDefault();
  const email = document.getElementById('auth-email').value;
  const password = document.getElementById('auth-password').value;
  const name = document.getElementById('auth-name').value;

  const endpoint = isAuthRegisterMode ? '/auth/register' : '/auth/login';
  const body = isAuthRegisterMode ? { name, email, password } : { email, password };

  try {
    const res = await apiRequest(endpoint, 'POST', body);
    if (res.success && res.token) {
      authToken = res.token;
      localStorage.setItem('studyflow_token', res.token);
      currentUser = res.user;
      closeAuthModal();
      updateNavUserUI();
      refreshActiveView();
    }
  } catch (err) {
    alert(`Auth failed: ${err.message}`);
  }
}

async function openSubjectModal() {
  document.getElementById('subject-modal').classList.add('active');
}
function closeSubjectModal() {
  document.getElementById('subject-modal').classList.remove('active');
}
async function handleCreateSubject(e) {
  e.preventDefault();
  const name = document.getElementById('subj-name').value;
  const code = document.getElementById('subj-code').value;
  const color = document.getElementById('subj-color').value;

  try {
    const res = await apiRequest('/subjects', 'POST', { name, code, color });
    if (res.success) {
      closeSubjectModal();
      refreshActiveView();
    }
  } catch (err) {
    alert(err.message);
  }
}

async function populateSubjectDropdowns() {
  const subjectsRes = await apiRequest('/subjects');
  const options = (subjectsRes.subjects || []).map(s => `<option value="${s._id}">${s.name} (${s.code || ''})</option>`).join('');
  
  const examSel = document.getElementById('exam-subject-select');
  if (examSel) examSel.innerHTML = options;

  const topicSel = document.getElementById('topic-subject-select');
  if (topicSel) topicSel.innerHTML = options;
}

async function openExamModal() {
  await populateSubjectDropdowns();
  document.getElementById('exam-modal').classList.add('active');
}
function closeExamModal() {
  document.getElementById('exam-modal').classList.remove('active');
}
async function handleCreateExam(e) {
  e.preventDefault();
  const subjectId = document.getElementById('exam-subject-select').value;
  const title = document.getElementById('exam-title').value;
  const examDate = document.getElementById('exam-date').value;
  const weight = document.getElementById('exam-weight').value;

  try {
    const res = await apiRequest('/exams', 'POST', { subjectId, title, examDate, weight });
    if (res.success) {
      closeExamModal();
      refreshActiveView();
    }
  } catch (err) {
    alert(err.message);
  }
}

async function openTopicModal() {
  await populateSubjectDropdowns();
  document.getElementById('topic-modal').classList.add('active');
}
function closeTopicModal() {
  document.getElementById('topic-modal').classList.remove('active');
}
async function handleCreateTopic(e) {
  e.preventDefault();
  const subjectId = document.getElementById('topic-subject-select').value;
  const title = document.getElementById('topic-title').value;
  const difficulty = document.getElementById('topic-difficulty').value;
  const estimatedMinutes = document.getElementById('topic-minutes').value;

  try {
    const res = await apiRequest('/topics', 'POST', { subjectId, title, difficulty, estimatedMinutes });
    if (res.success) {
      closeTopicModal();
      refreshActiveView();
    }
  } catch (err) {
    alert(err.message);
  }
}
