import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API } from '../App';

export default function Search({ user }) {
  const [services,  setServices]  = useState([]);
  const [providers, setProviders] = useState([]);
  const [filters,   setFilters]   = useState({ serviceId: '', city: '' });
  const [searched,  setSearched]  = useState(false);
  const [loading,   setLoading]   = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API}/api/services`).then(r => r.json()).then(setServices).catch(() => {});
  }, []);

  const search = async (e) => {
    e.preventDefault();
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.serviceId) params.append('serviceId', filters.serviceId);
    if (filters.city)      params.append('city',      filters.city);
    const res  = await fetch(`${API}/api/providers?${params}`);
    const data = await res.json();
    setProviders(Array.isArray(data) ? data : []);
    setSearched(true);
    setLoading(false);
  };

  const stars = (n) => {
    const filled = Math.max(0, Math.min(5, n || 0));
    return '★'.repeat(filled) + '☆'.repeat(5 - filled);
  };

  return (
    <div className="container">
      <div className="card">
        <h2>🔍 Find a Service Provider</h2>
        <form onSubmit={search}>
          <div className="grid-2">
            <div className="form-group">
              <label>Service Type</label>
              <select value={filters.serviceId} onChange={e => setFilters({...filters, serviceId: e.target.value})}>
                <option value="">All Services</option>
                {services.map(s => (
                  <option key={s.ServiceID} value={s.ServiceID}>{s.ServiceDescription}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>City</label>
              <input
                value={filters.city}
                onChange={e => setFilters({...filters, city: e.target.value})}
                placeholder="e.g. McAllen, Edinburg, Mission"
              />
            </div>
          </div>
          <button className="btn" type="submit" disabled={loading}>
            {loading ? 'Searching...' : '🔍 Search'}
          </button>
        </form>
      </div>

      {searched && (
        <div className="card">
          <h2>Results ({providers.length} provider{providers.length !== 1 ? 's' : ''} found)</h2>
          {providers.length === 0
            ? (
              <div style={{ textAlign: 'center', padding: '20px 0', color: '#888' }}>
                <p>No providers found. Try a different service type or city.</p>
              </div>
            )
            : providers.map(p => (
              <div key={p.ServiceProviderID} className="provider-card">
                <h3>
                  {p.FirstName} {p.LastName}
                </h3>
                <div className="stars">{stars(p.Rating)}</div>
                <p style={{ fontSize: 13, color: '#555', margin: '8px 0', lineHeight: 1.5 }}>
                  {p.AboutMe}
                </p>
                <p style={{ fontSize: 12, color: '#888' }}>
                  📍 {p.City}, {p.ZipCode}
                  &nbsp;|&nbsp;
                  🔧 {p.ServiceDescription}
                  &nbsp;|&nbsp;
                  📏 Serves within {p.Radius} miles
                </p>
                {user && user.role === 'client' && (
                  <button
                    className="btn"
                    style={{ marginTop: 12 }}
                    onClick={() => navigate('/client')}
                  >
                    📋 Submit a Request
                  </button>
                )}
                {!user && (
                  <button
                    className="btn"
                    style={{ marginTop: 12 }}
                    onClick={() => navigate('/login')}
                  >
                    Login to Book
                  </button>
                )}
              </div>
            ))
          }
        </div>
      )}
    </div>
  );
}
