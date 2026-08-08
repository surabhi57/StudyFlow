import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { apiFetch } from '../services/api';
import PomodoroTimer from '../components/PomodoroTimer';

export default function TimerPage() {
  const { token } = useContext(AuthContext);
  const [topics, setTopics] = useState([]);

  useEffect(() => {
    fetchTopics();
  }, [token]);

  const fetchTopics = async () => {
    try {
      const res = await apiFetch('/topics', 'GET', null, token);
      if (res.success) setTopics(res.topics || []);
    } catch (err) {
      console.error('Failed to load topics for timer:', err.message);
    }
  };

  return (
    <div>
      <PomodoroTimer topics={topics} />
    </div>
  );
}
