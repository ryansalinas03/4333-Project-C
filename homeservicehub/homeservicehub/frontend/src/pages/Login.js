import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API } from '../App';

export default function Login({ onLogin }) {
  const [form,  setForm]  = useState({ userName: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res  = await fetch(`${API}/api/login`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); setLoading(false); return; }
      localStorage.setItem('hsh_token', data.token);
      onLogin({ firstName: data.firstName, role: data.role, userId: data.userId });
      navigate(data.role === 'provider' ? '/provider' : '/client');
    } catch {
      setError('Cannot connect to server. Make sure the backend is running.');
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 420, marginTop: 60 }}>
      <div className="card">
        <h2>🔐 Login</h2>
        <p style={{ color: '#888', fontSize: 13, marginBottom: 20 }}>
          Test accounts — Client: <strong>RAE</strong> / Provider: <strong>carlosR</strong> — password: <strong>test123</strong>
        </p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username</label>
            <input
              value={form.userName}
              onChange={e => setForm({ ...form, userName: e.target.value })}
              placeholder="Enter your username"
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              placeholder="Enter your password"
              required
            />
          </div>
          {error && <p className="error">{error}</p>}
          <button className="btn" type="submit" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p style={{ marginTop: 16, fontSize: 13, textAlign: 'center', color: '#555' }}>
          Don't have an account?{' '}
          <span style={{ color: '#1a4a70', cursor: 'pointer', fontWeight: 'bold' }} onClick={() => navigate('/register')}>
            Register here
          </span>
        </p>
      </div>
    </div>
  );
}
