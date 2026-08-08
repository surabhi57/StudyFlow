import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { apiFetch } from '../services/api';
import TaskCard from '../components/TaskCard';
import PriorityBadge from '../components/PriorityBadge';

export default function Dashboard({ openExamModal }) {
  const { token, user } = useContext(AuthContext);
  const [scheduleData, setScheduleData] = useState(null);
  const [priorityTopics, setPriorityTopics] = useState([]);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchDashboardData();
    }
  }, [token]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [schedRes, topicsRes, examsRes] = await Promise.all([
        apiFetch('/schedules/today', 'GET', null, token),
        apiFetch('/topics/priority?limit=4', 'GET', null, token),
        apiFetch('/exams', 'GET', null, token)
      ]);

      if (schedRes.success) setScheduleData(schedRes);
      if (topicsRes.success) setPriorityTopics(topicsRes.topics || []);
      if (examsRes.success) setExams(examsRes.exams || []);
    } catch (err) {
      console.error('Error loading dashboard data:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTaskStatus = async (taskId, newStatus) => {
    try {
      await apiFetch(`/schedules/tasks/${taskId}/status`, 'PATCH', { status: newStatus }, token);
      fetchDashboardData();
    } catch (err) {
      alert(`Status update failed: ${err.message}`);
    }
  };

  const handleAutoReschedule = async () => {
    try {
      await apiFetch('/schedules/reschedule', 'POST', null, token);
      alert('Overdue tasks rescheduled and priorities recalculated!');
      fetchDashboardData();
    } catch (err) {
      alert(`Reschedule error: ${err.message}`);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Loading StudyFlow Adaptive Dashboard...</div>;
  }

  return (
    <div>
      {/* Welcome Banner */}
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem' }}>
            Welcome Back, <span className="gradient-text">{user?.name || 'Student'}</span> 👋
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Here is your adaptive study plan for today based on exam proximity and remaining workload.</p>
        </div>
        <button className="btn-primary" onClick={handleAutoReschedule}>
          <i className="fa-solid fa-rotate-right"></i> Recalculate Priorities
        </button>
      </div>

      {/* Overview Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.2rem', padding: '1.2rem 1.5rem' }}>
          <div style={{ width: '54px', height: '54px', borderRadius: 'var(--radius-md)', background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
            <i className="fa-solid fa-clock"></i>
          </div>
          <div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
              {((scheduleData?.completedMinutes || 0) / 60).toFixed(1)} / {((scheduleData?.totalAllocatedMinutes || 240) / 60).toFixed(1)} hrs
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Today's Allocated Study Time</div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.2rem', padding: '1.2rem 1.5rem' }}>
          <div style={{ width: '54px', height: '54px', borderRadius: 'var(--radius-md)', background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
            <i className="fa-solid fa-fire"></i>
          </div>
          <div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, fontFamily: 'var(--font-heading)' }}>{user?.streak || 0} Days</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Active Study Streak</div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.2rem', padding: '1.2rem 1.5rem' }}>
          <div style={{ width: '54px', height: '54px', borderRadius: 'var(--radius-md)', background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
            <i className="fa-solid fa-trophy"></i>
          </div>
          <div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
              {((user?.totalStudyMinutes || 0) / 60).toFixed(1)} hrs
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Total Hours Completed</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '1.5rem' }}>
        {/* Today's Schedule Card */}
        <div className="card">
          <div className="card-header">
            <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <i className="fa-regular fa-calendar-check" style={{ color: 'var(--primary)' }}></i> Today's Schedule
            </h2>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{scheduleData?.date}</span>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '4px' }}>
              <span>Daily Progress</span>
              <span>{scheduleData?.progressPercentage || 0}%</span>
            </div>
            <div className="progress-container">
              <div className="progress-fill" style={{ width: `${scheduleData?.progressPercentage || 0}%` }}></div>
            </div>
          </div>

          <div>
            {!scheduleData?.schedule || scheduleData.schedule.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No tasks scheduled for today.</p>
            ) : (
              scheduleData.schedule.map((task) => (
                <TaskCard key={task._id} task={task} onToggleStatus={handleToggleTaskStatus} />
              ))
            )}
          </div>
        </div>

        {/* Priority Queue & Exams */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Priority Topics */}
          <div className="card">
            <div className="card-header">
              <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <i className="fa-solid fa-bolt" style={{ color: 'var(--accent-pink)' }}></i> Top Priority Topics
              </h2>
            </div>
            <div>
              {priorityTopics.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', padding: '1rem' }}>No active topics in priority queue.</p>
              ) : (
                priorityTopics.map((t) => (
                  <div key={t._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 0', borderBottom: '1px solid var(--border-color)' }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>{t.title}</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{t.subject?.name || ''} • Difficulty {t.difficulty}/5</div>
                    </div>
                    <PriorityBadge score={t.priorityScore} />
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Upcoming Exams */}
          <div className="card">
            <div className="card-header">
              <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <i className="fa-solid fa-bell" style={{ color: 'var(--accent-amber)' }}></i> Upcoming Exams
              </h2>
              <button className="btn-primary" style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem' }} onClick={openExamModal}>
                + Add Exam
              </button>
            </div>
            <div>
              {exams.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', padding: '1rem' }}>No exams scheduled.</p>
              ) : (
                exams.slice(0, 3).map((e) => (
                  <div key={e._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 0', borderBottom: '1px solid var(--border-color)' }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>{e.title}</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{e.subject?.name || ''}</div>
                    </div>
                    <span className={`priority-badge ${e.isUrgent ? 'priority-high' : 'priority-low'}`}>
                      {e.daysRemaining === 0 ? 'TODAY' : `${e.daysRemaining} Days Left`}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
