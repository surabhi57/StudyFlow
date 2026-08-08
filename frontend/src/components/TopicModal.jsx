import React, { useState } from 'react';

export default function TopicModal({ isOpen, onClose, subjects = [], onCreate }) {
  const [subjectId, setSubjectId] = useState('');
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState(3);
  const [estimatedMinutes, setEstimatedMinutes] = useState(60);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const selSubject = subjectId || (subjects[0]?._id);
    if (!selSubject || !title) return;

    onCreate({
      subjectId: selSubject,
      title,
      difficulty: Number(difficulty),
      estimatedMinutes: Number(estimatedMinutes)
    });
    setTitle('');
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <div className="card-header">
          <h3>Add Study Topic</h3>
          <button className="btn-outline" style={{ border: 'none' }} onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Select Subject</label>
            <select className="form-control" value={subjectId} onChange={(e) => setSubjectId(e.target.value)} required>
              <option value="">-- Choose Subject --</option>
              {subjects.map((s) => (
                <option key={s._id} value={s._id}>{s.name} ({s.code || ''})</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Topic Title</label>
            <input type="text" className="form-control" placeholder="e.g. Dijkstra Shortest Path" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Difficulty (1 Easy - 5 Very Hard)</label>
            <input type="number" className="form-control" min="1" max="5" value={difficulty} onChange={(e) => setDifficulty(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Estimated Study Time (Minutes)</label>
            <input type="number" className="form-control" min="15" step="15" value={estimatedMinutes} onChange={(e) => setEstimatedMinutes(e.target.value)} required />
          </div>
          <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
            <button type="submit" className="btn-primary">Create Topic</button>
          </div>
        </form>
      </div>
    </div>
  );
}
