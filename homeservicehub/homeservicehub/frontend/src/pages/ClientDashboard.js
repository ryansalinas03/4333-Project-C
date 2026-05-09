import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API } from '../App';

export default function ClientDashboard({ user }) {
  const [requests, setRequests] = useState([]);
  const [services, setServices] = useState([]);
  const [form, setForm]         = useState({ serviceId: '', whenDate: '', description: '' });
  const [msg,  setMsg]          = useState('');
  const [msgType, setMsgType]   = useState('success');
  const navigate = useNavigate();
  const token    = localStorage.getItem('hsh_token');

  const loadRequests = () => {
    fetch(`${API}/api/my-requests`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(data => setRequests(Array.isArray(data) ? data : []));
  };

  useEffect(() => {
    if (!user) return navigate('/login');
    loadRequests();
    fetch(`${API}/api/services`).then(r => r.json()).then(setServices);
  }, []);

  const submitRequest = async (e) => {
    e.preventDefault();
    setMsg('');
    const res  = await fetch(`${API}/api/request`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body:    JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg('✅ Request submitted successfully!');
      setMsgType('success');
      setForm({ serviceId: '', whenDate: '', description: '' });
      loadRequests();
    } else {
      setMsg(data.error);
      setMsgType('error');
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>📋 Submit a Service Request</h2>
        <form onSubmit={submitRequest}>
          <div className="form-group">
            <label>Service Needed</label>
            <select
              value={form.serviceId}
              onChange={e => setForm({...form, serviceId: e.target.value})}
              required
            >
              <option value="">Select a service...</option>
              {services.map(s => (
                <option key={s.ServiceID} value={s.ServiceID}>{s.ServiceDescription}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Preferred Date</label>
            <input
              type="date"
              value={form.whenDate}
              onChange={e => setForm({...form, whenDate: e.target.value})}
              required
            />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              value={form.description}
              onChange={e => setForm({...form, description: e.target.value})}
              placeholder="Describe what you need help with..."
            />
          </div>
          {msg && <p className={msgType}>{msg}</p>}
          <button className="btn" type="submit">Submit Request</button>
        </form>
      </div>

      <div className="card">
        <h2>📌 My Service Requests</h2>
        {requests.length === 0
          ? <p style={{ color: '#888', fontStyle: 'italic' }}>No requests yet. Submit one above!</p>
          : requests.map(r => (
            <div key={r.RequestID} className="request-item">
              <div className="request-header">
                <strong style={{ fontSize: 15 }}>{r.ServiceDescription}</strong>
                <span className={`badge badge-${r.Status.toLowerCase()}`}>{r.Status}</span>
              </div>
              <p style={{ fontSize: 13, color: '#555', margin: '4px 0' }}>{r.Description}</p>
              <p style={{ fontSize: 12, color: '#888' }}>
                Requested for: {new Date(r.When_Date).toLocaleDateString()}
              </p>
              {r.ProviderFirstName && (
                <p style={{ fontSize: 13, color: '#27ae60', marginTop: 6, fontWeight: 'bold' }}>
                  ✅ Assigned to: {r.ProviderFirstName} {r.ProviderLastName}
                </p>
              )}
            </div>
          ))
        }
      </div>

      <div className="card" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <button className="btn"      onClick={() => navigate('/search')}>🔍 Search Providers</button>
        <button className="btn-gray btn" onClick={() => navigate('/review')}>⭐ Leave a Review</button>
      </div>
    </div>
  );
}
