import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from './context/AuthContext';
import { apiFetch } from './services/api';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import SchedulePage from './pages/SchedulePage';
import SubjectsPage from './pages/SubjectsPage';
import ExamsPage from './pages/ExamsPage';
import TimerPage from './pages/TimerPage';
import AnalyticsPage from './pages/AnalyticsPage';
import AIPlanPage from './pages/AIPlanPage';
import AuthPage from './pages/AuthPage';
import SubjectModal from './components/SubjectModal';
import ExamModal from './components/ExamModal';
import TopicModal from './components/TopicModal';

export default function App() {
  const { token } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    if (token) {
      fetchSubjects();
    }
  }, [token]);

  const fetchSubjects = async () => {
    try {
      const res = await apiFetch('/subjects', 'GET', null, token);
      if (res.success) setSubjects(res.subjects || []);
    } catch (err) {
      console.error('Failed to load subjects list:', err.message);
    }
  };

  const handleCreateSubject = async (data) => {
    try {
      await apiFetch('/subjects', 'POST', data, token);
      fetchSubjects();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCreateExam = async (data) => {
    try {
      await apiFetch('/exams', 'POST', data, token);
      fetchSubjects();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCreateTopic = async (data) => {
    try {
      await apiFetch('/topics', 'POST', data, token);
      fetchSubjects();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} openAuthModal={() => setIsAuthOpen(true)} />

      <main style={{ maxWidth: '1300px', margin: '2rem auto', padding: '0 1.5rem' }}>
        {activeTab === 'dashboard' && <Dashboard openExamModal={() => setIsExamModalOpen(true)} />}
        {activeTab === 'schedule' && <SchedulePage />}
        {activeTab === 'subjects' && (
          <SubjectsPage
            openSubjectModal={() => setIsSubjectModalOpen(true)}
            openTopicModal={() => setIsTopicModalOpen(true)}
          />
        )}
        {activeTab === 'exams' && <ExamsPage openExamModal={() => setIsExamModalOpen(true)} />}
        {activeTab === 'pomodoro' && <TimerPage />}
        {activeTab === 'analytics' && <AnalyticsPage />}
        {activeTab === 'ai' && <AIPlanPage />}
      </main>

      <AuthPage isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />

      <SubjectModal
        isOpen={isSubjectModalOpen}
        onClose={() => setIsSubjectModalOpen(false)}
        onCreate={handleCreateSubject}
      />

      <ExamModal
        isOpen={isExamModalOpen}
        onClose={() => setIsExamModalOpen(false)}
        subjects={subjects}
        onCreate={handleCreateExam}
      />

      <TopicModal
        isOpen={isTopicModalOpen}
        onClose={() => setIsTopicModalOpen(false)}
        subjects={subjects}
        onCreate={handleCreateTopic}
      />
    </div>
  );
}
