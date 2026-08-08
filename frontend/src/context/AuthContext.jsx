import React, { createContext, useState, useEffect } from 'react';
import { apiFetch } from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('studyflow_token') || null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      loadProfile(token);
    } else {
      // Auto-demo login fallback if token is missing
      autoDemoLogin();
    }
  }, [token]);

  const autoDemoLogin = async () => {
    try {
      const res = await apiFetch('/auth/login', 'POST', {
        email: 'alex@university.edu',
        password: 'password123'
      });
      if (res.success && res.token) {
        localStorage.setItem('studyflow_token', res.token);
        setToken(res.token);
        setUser(res.user);
      }
    } catch (err) {
      console.log('Demo user auto login skipped.');
    } finally {
      setLoading(false);
    }
  };

  const loadProfile = async (authToken) => {
    try {
      const res = await apiFetch('/auth/profile', 'GET', null, authToken);
      if (res.success) {
        setUser(res.user);
      }
    } catch (err) {
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const res = await apiFetch('/auth/login', 'POST', { email, password });
    if (res.success && res.token) {
      localStorage.setItem('studyflow_token', res.token);
      setToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const register = async (name, email, password) => {
    const res = await apiFetch('/auth/register', 'POST', { name, email, password });
    if (res.success && res.token) {
      localStorage.setItem('studyflow_token', res.token);
      setToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const logout = () => {
    localStorage.removeItem('studyflow_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, loading, login, register, logout, reloadProfile: () => loadProfile(token) }}>
      {children}
    </AuthContext.Provider>
  );
};
