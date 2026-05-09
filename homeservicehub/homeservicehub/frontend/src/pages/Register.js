import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API } from '../App';

export default function Register({ onLogin }) {
  const [form, setForm] = useState({
    firstName: '', lastName: '', userName: '', email: '',
    phoneNumber: '', payment: 'Credit', password: '',
    role: 'client', serviceId: '', aboutMe: '', radius: 20, locationId: 1,
  });
  const [services, setServices] = useState([]);
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API}/api/services`).then(r => r.json()).then(setServices).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res  = await fetch(`${API}/api/register`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); setLoading(false); return; }

      // Auto-login after register
      const loginRes  = await fetch(`${API}/api/login`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ userName: form.userName, password: form.password }),
      });
      const loginData = await loginRes.json();
      localStorage.setItem('hsh_token', loginData.token);
      onLogin({ firstName: loginData.firstName, role: loginData.role, userId: loginData.userId });
      navigate(loginData.role === 'provider' ? '/provider' : '/client');
    } catch {
      setError('Cannot connect to server.');
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 520, marginTop: 40 }}>
      <div className="card">
        <h2>📝 Create Account</h2>
        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label>First Name</label>
              <input value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} required />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} required />
            </div>
          </div>
          <div className="form-group">
            <label>Username</label>
            <input value={form.userName} onChange={e => setForm({...form, userName: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <input value={form.phoneNumber} onChange={e => setForm({...form, phoneNumber: e.target.value})} />
          </div>
          <div className="form-group">
            <label>Payment Method</label>
            <select value={form.payment} onChange={e => setForm({...form, payment: e.target.value})}>
              <option>Credit</option>
              <option>PayPal</option>
              <option>Venmo</option>
              <option>Cash</option>
            </select>
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>I want to:</label>
            <select value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
              <option value="client">Find services (Client)</option>
              <option value="provider">Offer services (Service Provider)</option>
            </select>
          </div>

          {form.role === 'provider' && (
            <>
              <div className="form-group">
                <label>Service I Offer</label>
                <select value={form.serviceId} onChange={e => setForm({...form, serviceId: e.target.value})} required>
                  <option value="">Select a service</option>
                  {services.map(s => (
                    <option key={s.ServiceID} value={s.ServiceID}>{s.ServiceDescription}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>About Me</label>
                <textarea
                  value={form.aboutMe}
                  onChange={e => setForm({...form, aboutMe: e.target.value})}
                  placeholder="Describe your experience, certifications, etc."
                />
              </div>
              <div className="form-group">
                <label>Service Radius (miles)</label>
                <input type="number" value={form.radius} min="1" max="100" onChange={e => setForm({...form, radius: e.target.value})} />
              </div>
            </>
          )}

          {error && <p className="error">{error}</p>}
          <button className="btn" type="submit" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
        <p style={{ marginTop: 16, fontSize: 13, textAlign: 'center', color: '#555' }}>
          Already have an account?{' '}
          <span style={{ color: '#1a4a70', cursor: 'pointer', fontWeight: 'bold' }} onClick={() => navigate('/login')}>
            Login here
          </span>
        </p>
      </div>
    </div>
  );
}
