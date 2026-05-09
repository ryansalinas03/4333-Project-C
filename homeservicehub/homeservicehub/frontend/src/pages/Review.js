import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API } from '../App';

export default function Review({ user }) {
  const [services, setServices] = useState([]);
  const [form, setForm]         = useState({ serviceId: '', whenDate: '', rating: 5, comment: '' });
  const [msg,  setMsg]          = useState('');
  const [msgType, setMsgType]   = useState('success');
  const navigate = useNavigate();
  const token    = localStorage.getItem('hsh_token');

  useEffect(() => {
    if (!user) return navigate('/login');
    fetch(`${API}/api/services`).then(r => r.json()).then(setServices).catch(() => {});
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setMsg('');
    const res  = await fetch(`${API}/api/review`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body:    JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg('⭐ Review submitted! Thank you for your feedback.');
      setMsgType('success');
      setForm({ serviceId: '', whenDate: '', rating: 5, comment: '' });
    } else {
      setMsg(data.error);
      setMsgType('error');
    }
  };

  const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);

  return (
    <div className="container" style={{ maxWidth: 520, marginTop: 40 }}>
      <div className="card">
        <h2>⭐ Leave a Review</h2>
        <p style={{ color: '#888', fontSize: 13, marginBottom: 20 }}>
          Share your experience to help other clients find reliable providers.
        </p>
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Service Received</label>
            <select value={form.serviceId} onChange={e => setForm({...form, serviceId: e.target.value})} required>
              <option value="">Select a service...</option>
              {services.map(s => (
                <option key={s.ServiceID} value={s.ServiceID}>{s.ServiceDescription}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Date of Service</label>
            <input
              type="date"
              value={form.whenDate}
              onChange={e => setForm({...form, whenDate: e.target.value})}
              required
            />
          </div>
          <div className="form-group">
            <label>Rating</label>
            <select value={form.rating} onChange={e => setForm({...form, rating: parseInt(e.target.value)})}>
              {[5, 4, 3, 2, 1].map(n => (
                <option key={n} value={n}>{stars(n)} ({n} star{n !== 1 ? 's' : ''})</option>
              ))}
            </select>
            <div className="stars" style={{ marginTop: 6 }}>{stars(form.rating)}</div>
          </div>
          <div className="form-group">
            <label>Comment</label>
            <textarea
              value={form.comment}
              onChange={e => setForm({...form, comment: e.target.value})}
              placeholder="Tell us about your experience with the provider..."
            />
          </div>
          {msg && <p className={msgType}>{msg}</p>}
          <button className="btn" type="submit" style={{ width: '100%' }}>
            Submit Review
          </button>
        </form>
      </div>
    </div>
  );
}
