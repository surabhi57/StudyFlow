import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { apiFetch } from '../services/api';

export default function PomodoroTimer({ topics = [] }) {
  const { token, reloadProfile } = useContext(AuthContext);
  const [seconds, setSeconds] = useState(25 * 60);
  const [totalSeconds, setTotalSeconds] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState('work'); // 'work', 'short', 'long'
  const [selectedTopicId, setSelectedTopicId] = useState('');

  useEffect(() => {
    let timer = null;
    if (isRunning) {
      timer = setInterval(() => {
        setSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setIsRunning(false);
            onTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isRunning, totalSeconds, selectedTopicId]);

  const changeMode = (newMode) => {
    setMode(newMode);
    let newTotal = 25 * 60;
    if (newMode === 'short') newTotal = 5 * 60;
    if (newMode === 'long') newTotal = 15 * 60;

    setTotalSeconds(newTotal);
    setSeconds(newTotal);
    setIsRunning(false);
  };

  const onTimerComplete = async () => {
    alert('🎉 Pomodoro Session Complete!');
    if (!selectedTopicId) return;

    try {
      const durationMins = Math.round(totalSeconds / 60);
      await apiFetch('/sessions', 'POST', {
        topicId: selectedTopicId,
        durationMinutes: durationMins,
        sessionType: 'pomodoro'
      }, token);
      reloadProfile();
    } catch (err) {
      console.error('Failed to log Pomodoro session:', err.message);
    }
  };

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return (
    <div className="card" style={{ textAlign: 'center', padding: '3rem 2rem', maxWidth: '550px', margin: '0 auto' }}>
      <h2>Pomodoro Study Timer</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Focus deeply on high-priority topics with structured intervals.</p>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginBottom: '2rem' }}>
        <button className={`btn-outline ${mode === 'work' ? 'active' : ''}`} style={{ background: mode === 'work' ? 'var(--primary)' : 'transparent', color: '#fff' }} onClick={() => changeMode('work')}>
          Focus (25m)
        </button>
        <button className={`btn-outline ${mode === 'short' ? 'active' : ''}`} style={{ background: mode === 'short' ? 'var(--primary)' : 'transparent', color: '#fff' }} onClick={() => changeMode('short')}>
          Short Break (5m)
        </button>
        <button className={`btn-outline ${mode === 'long' ? 'active' : ''}`} style={{ background: mode === 'long' ? 'var(--primary)' : 'transparent', color: '#fff' }} onClick={() => changeMode('long')}>
          Long Break (15m)
        </button>
      </div>

      <div className="form-group" style={{ maxWidth: '320px', margin: '0 auto 1.5rem auto' }}>
        <label>Select Topic for Session</label>
        <select className="form-control" value={selectedTopicId} onChange={(e) => setSelectedTopicId(e.target.value)}>
          <option value="">-- Select Topic --</option>
          {topics.map((t) => (
            <option key={t._id} value={t._id}>{t.title} ({t.subject?.name || ''})</option>
          ))}
        </select>
      </div>

      <div style={{ fontSize: '5rem', fontWeight: 700, fontFamily: 'var(--font-heading)', margin: '1.5rem 0', color: '#fff', textShadow: '0 0 30px var(--primary-glow)' }}>
        {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '15px' }}>
        <button className="btn-primary" style={{ padding: '0.8rem 2rem', fontSize: '1.1rem' }} onClick={() => setIsRunning(!isRunning)}>
          <i className={`fa-solid ${isRunning ? 'fa-pause' : 'fa-play'}`}></i> {isRunning ? 'Pause Timer' : 'Start Session'}
        </button>
        <button className="btn-outline" style={{ padding: '0.8rem 1.5rem' }} onClick={() => { setIsRunning(false); setSeconds(totalSeconds); }}>
          <i className="fa-solid fa-rotate-left"></i> Reset
        </button>
      </div>
    </div>
  );
}
