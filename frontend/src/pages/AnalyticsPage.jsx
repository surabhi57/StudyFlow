import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { apiFetch } from '../services/api';

export default function AnalyticsPage() {
  const { token } = useContext(AuthContext);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [token]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/sessions/analytics', 'GET', null, token);
      if (res.success) setAnalytics(res.analytics);
    } catch (err) {
      console.error('Analytics load error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Loading analytics...</div>;

  const maxVal = Math.max(1, ...(analytics?.dailyStudyTime || []).map((d) => d.hours));

  return (
    <div>
      <div className="card-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h2>Study Performance Analytics</h2>
          <p style={{ color: 'var(--text-muted)' }}>Track your daily study trends, weekly total hours, and subject breakdown.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '1.5rem' }}>
        {/* Daily Study Time Bar Chart Card */}
        <div className="card">
          <h3 style={{ marginBottom: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <i className="fa-solid fa-chart-column" style={{ color: 'var(--primary)' }}></i> Past 7 Days Study Hours
          </h3>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', height: '220px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
            {analytics?.dailyStudyTime?.map((d, idx) => {
              const heightPct = Math.round((d.hours / maxVal) * 100);
              return (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>{d.hours}h</div>
                  <div style={{ width: '32px', background: 'linear-gradient(180deg, var(--primary), var(--secondary))', height: `${Math.max(12, heightPct * 1.5)}px`, borderRadius: '6px 6px 0 0' }}></div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{d.dayLabel}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Subject Progress Breakdown Card */}
        <div className="card">
          <h3 style={{ marginBottom: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <i className="fa-solid fa-list-check" style={{ color: 'var(--accent-pink)' }}></i> Subject Mastery Breakdown
          </h3>
          <div>
            {analytics?.subjectProgress?.map((s) => (
              <div key={s.subjectId} style={{ marginBottom: '1.2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '4px' }}>
                  <span style={{ fontWeight: 600, color: s.color }}>{s.name}</span>
                  <span>{s.studiedHours} hrs studied ({s.completionPercentage}% Mastered)</span>
                </div>
                <div className="progress-container">
                  <div className="progress-fill" style={{ width: `${s.completionPercentage}%`, background: s.color }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
