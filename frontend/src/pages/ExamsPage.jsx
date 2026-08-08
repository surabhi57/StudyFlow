import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { apiFetch } from '../services/api';

export default function ExamsPage({ openExamModal }) {
  const { token } = useContext(AuthContext);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExams();
  }, [token]);

  const fetchExams = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/exams', 'GET', null, token);
      if (res.success) setExams(res.exams || []);
    } catch (err) {
      console.error('Failed to load exams:', err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Loading exams...</div>;

  return (
    <div>
      <div className="card-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h2>Exam Schedule & Proximity Boosts</h2>
          <p style={{ color: 'var(--text-muted)' }}>Exams dynamically adjust topic study priority scores as dates approach.</p>
        </div>
        <button className="btn-primary" onClick={openExamModal}>+ Schedule New Exam</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {exams.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '3rem', gridColumn: 'span 3' }}>
            No exams scheduled. Click "+ Schedule New Exam" to enable exam proximity priority boosting!
          </p>
        ) : (
          exams.map((e) => {
            const dateFormatted = new Date(e.examDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            return (
              <div key={e._id} className="card" style={{ borderLeft: `4px solid ${e.isUrgent ? 'var(--accent-pink)' : 'var(--primary)'}` }}>
                <div className="card-header">
                  <span className={`priority-badge ${e.isUrgent ? 'priority-high' : 'priority-low'}`}>
                    {e.daysRemaining === 0 ? 'TODAY' : `${e.daysRemaining} Days Left`}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Weight {e.weight}/5</span>
                </div>
                <h3 style={{ marginBottom: '0.4rem' }}>{e.title}</h3>
                <div style={{ fontSize: '0.9rem', color: e.subject?.color || '#6366f1', fontWeight: 600, marginBottom: '0.8rem' }}>
                  {e.subject?.name || ''}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <i className="fa-regular fa-calendar"></i> Exam Date: {dateFormatted}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
