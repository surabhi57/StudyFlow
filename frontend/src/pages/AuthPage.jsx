import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function AuthPage({ isOpen, onClose }) {
  const { login, register } = useContext(AuthContext);
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('alex@university.edu');
  const [password, setPassword] = useState('password123');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isRegister) {
        await register(name, email, password);
      } else {
        await login(email, password);
      }
      onClose();
    } catch (err) {
      alert(`Auth failed: ${err.message}`);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <div className="card-header">
          <h3>{isRegister ? 'Register New Account' : 'Sign In to StudyFlow'}</h3>
          <button className="btn-outline" style={{ border: 'none' }} onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" className="form-control" placeholder="Alex Rivera" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
          )}
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" className="form-control" placeholder="alex@university.edu" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" className="form-control" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button type="button" className="btn-outline" onClick={() => setIsRegister(!isRegister)}>
              {isRegister ? 'Have an account? Login' : 'Need an account? Register'}
            </button>
            <button type="submit" className="btn-primary">
              {isRegister ? 'Register' : 'Login'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
