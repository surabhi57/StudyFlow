import React, { useState } from 'react';

export default function ExamModal({ isOpen, onClose, subjects = [], onCreate }) {
  const [subjectId, setSubjectId] = useState('');
  const [title, setTitle] = useState('');
  const [examDate, setExamDate] = useState(new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]);
  const [weight, setWeight] = useState(4);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const selSubject = subjectId || (subjects[0]?._id);
    if (!selSubject || !title || !examDate) return;

    onCreate({ subjectId: selSubject, title, examDate, weight: Number(weight) });
    setTitle('');
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <div className="card-header">
          <h3>Schedule New Exam</h3>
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
            <label>Exam Title</label>
            <input type="text" className="form-control" placeholder="e.g. Midterm Exam - Graph Algorithms" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Exam Date</label>
            <input type="date" className="form-control" value={examDate} onChange={(e) => setExamDate(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Exam Weight / Importance (1 to 5)</label>
            <input type="number" className="form-control" min="1" max="5" value={weight} onChange={(e) => setWeight(e.target.value)} required />
          </div>
          <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
            <button type="submit" className="btn-primary">Schedule Exam</button>
          </div>
        </form>
      </div>
    </div>
  );
}
