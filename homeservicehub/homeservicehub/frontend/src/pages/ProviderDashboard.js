import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API } from '../App';

export default function ProviderDashboard({ user }) {
  const [requests, setRequests] = useState([]);
  const [msg,      setMsg]      = useState('');
  const navigate = useNavigate();
  const token    = localStorage.getItem('hsh_token');

  const loadRequests = () => {
    fetch(`${API}/api/open-requests`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(data => setRequests(Array.isArray(data) ? data : []));
  };

  useEffect(() => {
    if (!user) return navigate('/login');
    loadRequests();
  }, []);

  const acceptRequest = async (requestId) => {
    const today = new Date().toISOString().split('T')[0];
    const res   = await fetch(`${API}/api/booking`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body:    JSON.stringify({ requestId, whenDate: today }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg('✅ Booking confirmed! The client will be notified.');
      loadRequests();
    } else {
      setMsg(`Error: ${data.error}`);
    }
    setTimeout(() => setMsg(''), 4000);
  };

  return (
    <div className="container">
      <div className="card">
        <h2>📥 Open Service Requests</h2>
        <p style={{ fontSize: 13, color: '#888', marginBottom: 16 }}>
          These are unbooked requests that match your service type. Accept one to confirm a booking.
        </p>
        {msg && <p className="success" style={{ marginBottom: 16 }}>{msg}</p>}
        {requests.length === 0
          ? (
            <div style={{ textAlign: 'center', padding: '30px 0', color: '#888' }}>
              <p style={{ fontSize: 24, marginBottom: 8 }}>📭</p>
              <p>No open requests right now. Check back soon!</p>
            </div>
          )
          : requests.map(r => (
            <div key={r.RequestID} className="provider-card">
              <h3>{r.ServiceDescription}</h3>
              <p style={{ fontSize: 13, color: '#555', margin: '6px 0', lineHeight: 1.5 }}>
                {r.Description}
              </p>
              <p style={{ fontSize: 12, color: '#888', marginBottom: 10 }}>
                👤 Client: {r.FirstName} {r.LastName}
                &nbsp;|&nbsp;
                📅 Requested for: {new Date(r.When_Date).toLocaleDateString()}
              </p>
              <button className="btn btn-success" onClick={() => acceptRequest(r.RequestID)}>
                ✅ Accept Request
              </button>
            </div>
          ))
        }
      </div>

      <div className="card">
        <h2>ℹ️ Your Provider Info</h2>
        <p style={{ color: '#555', fontSize: 14 }}>
          Logged in as: <strong>{user?.firstName}</strong> (Provider account)
        </p>
        <p style={{ color: '#888', fontSize: 13, marginTop: 8 }}>
          Clients can find you by searching for your service type and location.
        </p>
      </div>
    </div>
  );
}
