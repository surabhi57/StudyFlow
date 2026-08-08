import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { apiFetch } from '../services/api';
import PriorityBadge from '../components/PriorityBadge';

export default function SubjectsPage({ openSubjectModal, openTopicModal }) {
  const { token } = useContext(AuthContext);
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [token]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [subjRes, topicsRes] = await Promise.all([
        apiFetch('/subjects', 'GET', null, token),
        apiFetch('/topics?sortByPriority=true', 'GET', null, token)
      ]);
      if (subjRes.success) setSubjects(subjRes.subjects || []);
      if (topicsRes.success) setTopics(topicsRes.topics || []);
    } catch (err) {
      console.error('Error loading subjects:', err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Loading subjects & topics...</div>;

  return (
    <div>
      <div className="card-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h2>Subjects & Topic Modules</h2>
          <p style={{ color: 'var(--text-muted)' }}>Organize your courses, set difficulty ratings, and manage subtopics.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn-outline" onClick={openSubjectModal}>+ New Subject</button>
          <button className="btn-primary" onClick={openTopicModal}>+ Add Topic</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '1.5rem' }}>
        {subjects.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '3rem', gridColumn: 'span 2' }}>
            No subjects created yet. Click "+ New Subject" to add your courses!
          </p>
        ) : (
          subjects.map((s) => {
            const subjectTopics = topics.filter((t) => (t.subject?._id || t.subject) === s._id);

            return (
              <div key={s._id} className="card" style={{ borderTop: `4px solid ${s.color}` }}>
                <div className="card-header">
                  <div>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%', background: s.color }}></span>
                      {s.name} {s.code ? `(${s.code})` : ''}
                    </h3>
                  </div>
                  <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{s.progressPercentage}% Mastered</span>
                </div>

                <div className="progress-container">
                  <div className="progress-fill" style={{ width: `${s.progressPercentage}%`, background: s.color }}></div>
                </div>

                <div style={{ marginTop: '1.2rem' }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.6rem', color: 'var(--text-sub)' }}>
                    Topics ({subjectTopics.length})
                  </div>
                  {subjectTopics.length === 0 ? (
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No topics added to this subject.</p>
                  ) : (
                    subjectTopics.map((t) => (
                      <div key={t._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0', borderBottom: '1px dashed var(--border-color)', fontSize: '0.9rem' }}>
                        <div>
                          <span style={{ textDecoration: t.status === 'Mastered' ? 'line-through' : 'none', color: t.status === 'Mastered' ? 'var(--text-muted)' : 'inherit', fontWeight: 500 }}>
                            {t.title}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '6px' }}>(Diff {t.difficulty}/5)</span>
                        </div>
                        <PriorityBadge score={t.priorityScore} />
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
