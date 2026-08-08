import React, { useState } from 'react';

export default function SubjectModal({ isOpen, onClose, onCreate }) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [color, setColor] = useState('#6366f1');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name) return;
    onCreate({ name, code, color });
    setName('');
    setCode('');
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <div className="card-header">
          <h3>Create New Subject</h3>
          <button className="btn-outline" style={{ border: 'none' }} onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Subject Name</label>
            <input type="text" className="form-control" placeholder="e.g. Operating Systems" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Course Code (Optional)</label>
            <input type="text" className="form-control" placeholder="e.g. CS302" value={code} onChange={(e) => setCode(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Subject Color Accent</label>
            <input type="color" className="form-control" value={color} onChange={(e) => setColor(e.target.value)} style={{ height: '45px', cursor: 'pointer' }} />
          </div>
          <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
            <button type="submit" className="btn-primary">Save Subject</button>
          </div>
        </form>
      </div>
    </div>
  );
}
