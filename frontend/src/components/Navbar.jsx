import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function Navbar({ activeTab, setActiveTab, openAuthModal }) {
  const { user, logout } = useContext(AuthContext);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: 'fa-chart-line' },
    { id: 'schedule', label: "Today's Schedule", icon: 'fa-calendar-check' },
    { id: 'subjects', label: 'Subjects & Topics', icon: 'fa-book' },
    { id: 'exams', label: 'Exams', icon: 'fa-pen-ruler' },
    { id: 'pomodoro', label: 'Pomodoro', icon: 'fa-stopwatch' },
    { id: 'analytics', label: 'Analytics', icon: 'fa-chart-pie' },
    { id: 'ai', label: 'AI Assistant', icon: 'fa-robot' }
  ];

  return (
    <header className="app-header" style={{ position: 'sticky', top: 0, zIndex: 100, background: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--border-color)', padding: '1rem 2rem' }}>
      <div style={{ maxWidth: '1300px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <a href="#" style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '1.5rem', fontWeight: 700, textDecoration: 'none', color: 'var(--text-main)' }}>
          <div style={{ width: '40px', height: '40px', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '1.2rem', boxShadow: '0 4px 15px var(--primary-glow)' }}>
            <i className="fa-solid fa-graduation-cap"></i>
          </div>
          <span>Study<span className="gradient-text">Flow</span></span>
        </a>

        <ul style={{ display: 'flex', gap: '8px', listStyle: 'none' }}>
          {tabs.map((tab) => (
            <li key={tab.id}>
              <button
                onClick={() => setActiveTab(tab.id)}
                style={{
                  background: activeTab === tab.id ? 'var(--primary)' : 'transparent',
                  border: 'none',
                  color: activeTab === tab.id ? '#fff' : 'var(--text-muted)',
                  padding: '0.6rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.95rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: activeTab === tab.id ? '0 4px 12px var(--primary-glow)' : 'none'
                }}
              >
                <i className={`fa-solid ${tab.icon}`}></i> {tab.label}
              </button>
            </li>
          ))}
        </ul>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {user ? (
            <>
              <div style={{ background: 'rgba(245, 158, 11, 0.15)', color: 'var(--accent-amber)', border: '1px solid rgba(245, 158, 11, 0.3)', padding: '0.4rem 0.8rem', borderRadius: '20px', fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <i className="fa-solid fa-fire"></i> {user.streak || 0} Days
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{user.name}</div>
              <button className="btn-outline" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={logout}>
                <i className="fa-solid fa-right-from-bracket"></i>
              </button>
            </>
          ) : (
            <button className="btn-primary" onClick={openAuthModal}>
              <i className="fa-solid fa-right-to-bracket"></i> Login / Register
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
