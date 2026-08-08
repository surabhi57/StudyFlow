import React from 'react';
import PriorityBadge from './PriorityBadge';

export default function TaskCard({ task, onToggleStatus }) {
  const isDone = task.status === 'completed';
  const subjColor = task.subject ? task.subject.color : '#6366f1';
  const topicTitle = task.topic ? task.topic.title : 'Study Task';

  return (
    <div className="task-item" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', background: 'rgba(15, 23, 42, 0.5)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', marginBottom: '0.8rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button
          onClick={() => onToggleStatus(task._id, isDone ? 'pending' : 'completed')}
          style={{
            width: '28px',
            height: '28px',
            borderRadius: '50%',
            border: `2px solid ${isDone ? 'var(--accent-green)' : 'var(--border-light)'}`,
            background: isDone ? 'var(--accent-green)' : 'transparent',
            color: isDone ? '#fff' : 'transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <i className="fa-solid fa-check"></i>
        </button>

        <div>
          <div style={{ fontWeight: 600, fontSize: '1rem', textDecoration: isDone ? 'line-through' : 'none', opacity: isDone ? 0.6 : 1 }}>
            {topicTitle}
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            <span style={{ color: subjColor, fontWeight: 600 }}>{task.subject ? task.subject.name : ''}</span> • 
            <span> {task.allocatedMinutes} mins</span>
            {task.isRescheduled && <span style={{ color: '#fbbf24', marginLeft: '6px' }}>(Rescheduled)</span>}
          </div>
        </div>
      </div>

      <PriorityBadge score={task.priorityAtScheduleTime} />
    </div>
  );
}
