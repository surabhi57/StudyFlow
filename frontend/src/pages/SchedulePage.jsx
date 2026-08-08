import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { apiFetch } from '../services/api';
import TaskCard from '../components/TaskCard';

export default function SchedulePage() {
  const { token } = useContext(AuthContext);
  const [scheduleData, setScheduleData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSchedule();
  }, [token]);

  const fetchSchedule = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/schedules/today', 'GET', null, token);
      if (res.success) setScheduleData(res);
    } catch (err) {
      console.error('Failed to load schedule:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTaskStatus = async (taskId, newStatus) => {
    try {
      await apiFetch(`/schedules/tasks/${taskId}/status`, 'PATCH', { status: newStatus }, token);
      fetchSchedule();
    } catch (err) {
      alert(`Status update error: ${err.message}`);
    }
  };

  const handleReschedule = async () => {
    try {
      await apiFetch('/schedules/reschedule', 'POST', null, token);
      alert('Overdue tasks rescheduled!');
      fetchSchedule();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Loading schedule...</div>;

  return (
    <div>
      <div className="card-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h2>Adaptive Daily Study Schedule</h2>
          <p style={{ color: 'var(--text-muted)' }}>Auto-prioritized based on exam dates, difficulty, and overdue tasks.</p>
        </div>
        <button className="btn-outline" onClick={handleReschedule}>
          <i className="fa-solid fa-rotate"></i> Auto-Reschedule Missed
        </button>
      </div>

      <div className="card">
        {!scheduleData?.schedule || scheduleData.schedule.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '3rem' }}>No study tasks allocated for today.</p>
        ) : (
          scheduleData.schedule.map((task) => (
            <TaskCard key={task._id} task={task} onToggleStatus={handleToggleTaskStatus} />
          ))
        )}
      </div>
    </div>
  );
}
