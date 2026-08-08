import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { apiFetch } from '../services/api';

export default function AIPlanPage() {
  const { token } = useContext(AuthContext);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch('/ai/recommendations', 'POST', null, token);
      if (res.success) {
        setData(res);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="card">
        <div className="card-header">
          <div>
            <h2><i className="fa-solid fa-robot" style={{ color: 'var(--accent-cyan)' }}></i> AI Study Assistant</h2>
            <p style={{ color: 'var(--text-muted)' }}>Get personalized study plans, milestone recommendations, and revision strategies.</p>
          </div>
          <button className="btn-primary" onClick={handleGenerate} disabled={loading}>
            <i className={`fa-solid ${loading ? 'fa-spinner fa-spin' : 'fa-wand-magic-sparkles'}`}></i> Generate Plan
          </button>
        </div>

        <div style={{ background: 'rgba(15, 23, 42, 0.6)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '1.5rem', minHeight: '250px' }}>
          {loading && <p style={{ color: 'var(--text-muted)', textAlign: 'center', paddingTop: '4rem' }}>Generating personalized strategy...</p>}

          {error && <p style={{ color: '#f472b6', textAlign: 'center' }}>Error: {error}</p>}

          {!loading && !data && !error && (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', paddingTop: '4rem' }}>
              Click "Generate Plan" to receive customized academic guidance based on your upcoming exams and priority queue.
            </p>
          )}

          {!loading && data && data.recommendations && (
            <div>
              <h3 style={{ color: 'var(--accent-cyan)', marginBottom: '0.8rem' }}>Personalized Strategy Summary</h3>
              <p style={{ marginBottom: '1.2rem', lineHeight: 1.6 }}>{data.recommendations.summary}</p>

              <h4 style={{ marginBottom: '0.5rem' }}>Action Milestones:</h4>
              <ul style={{ paddingLeft: '1.2rem', marginBottom: '1.2rem' }}>
                {data.recommendations.actionPlan.map((item, idx) => (
                  <li key={idx} style={{ marginBottom: '0.4rem', color: 'var(--text-sub)' }}>{item}</li>
                ))}
              </ul>

              <div style={{ background: 'rgba(99, 102, 241, 0.1)', borderLeft: '4px solid var(--primary)', padding: '0.8rem 1rem', borderRadius: '6px', marginBottom: '1rem' }}>
                <strong>Pomodoro Advice:</strong> {data.recommendations.pomodoroAdvice}
              </div>
              <div style={{ background: 'rgba(236, 72, 153, 0.1)', borderLeft: '4px solid var(--accent-pink)', padding: '0.8rem 1rem', borderRadius: '6px' }}>
                <strong>Exam Strategy:</strong> {data.recommendations.examStrategy}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
