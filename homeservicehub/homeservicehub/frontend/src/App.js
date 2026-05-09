import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import ClientDashboard from './pages/ClientDashboard';
import ProviderDashboard from './pages/ProviderDashboard';
import Search from './pages/Search';
import Review from './pages/Review';

export const API = process.env.REACT_APP_API_URL || 'http://localhost:3001';

function Nav({ user, onLogout }) {
  const navigate = useNavigate();
  return (
    <nav>
      <h1 onClick={() => navigate('/')}>🏠 HomeServiceHub</h1>
      <div className="nav-right">
        {user ? (
          <>
            <span>Hi, {user.firstName}!</span>
            <button onClick={() => navigate(user.role === 'provider' ? '/provider' : '/client')}>
              Dashboard
            </button>
            <button onClick={() => navigate('/search')}>Find Services</button>
            <button onClick={onLogout}>Logout</button>
          </>
        ) : (
          <>
            <button onClick={() => navigate('/login')}>Login</button>
            <button onClick={() => navigate('/register')}>Register</button>
          </>
        )}
      </div>
    </nav>
  );
}

function Home({ user }) {
  const navigate = useNavigate();
  return (
    <div className="container">
      <div className="hero">
        <h1>🏠 HomeServiceHub</h1>
        <p>Connecting reliable home-service contractors with clients in the Rio Grande Valley.</p>
        <div className="hero-btns">
          <button className="btn-white" onClick={() => navigate('/search')}>🔍 Find a Service</button>
          {!user && (
            <button className="btn-outline" onClick={() => navigate('/register')}>
              💼 Offer a Service
            </button>
          )}
        </div>
      </div>
      <div className="grid-2">
        <div className="card">
          <h2>🔧 For Clients</h2>
          <p style={{ color: '#555', lineHeight: 1.6 }}>
            Search for trusted, local service providers. Read reviews, compare ratings,
            and book with confidence — all in one place.
          </p>
          <br />
          <button className="btn" onClick={() => navigate(user ? '/client' : '/register')}>
            Get Started
          </button>
        </div>
        <div className="card">
          <h2>💼 For Providers</h2>
          <p style={{ color: '#555', lineHeight: 1.6 }}>
            Grow your client base. Receive service requests directly from homeowners
            in your area without wasting time on social media.
          </p>
          <br />
          <button className="btn" onClick={() => navigate(user ? '/provider' : '/register')}>
            Start Earning
          </button>
        </div>
      </div>
      <div className="card">
        <h2>Available Services</h2>
        <div className="grid-2">
          {['🔧 Plumbing','⚡ Electrical','❄️ HVAC / Air Conditioning','🌿 Landscaping','🏠 House Cleaning','🔨 General Repairs'].map(s => (
            <div key={s} style={{ padding: '10px', background: '#f8f9fa', borderRadius: 6, fontSize: 14 }}>{s}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('hsh_user');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('hsh_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('hsh_user');
    localStorage.removeItem('hsh_token');
  };

  return (
    <BrowserRouter>
      <Nav user={user} onLogout={handleLogout} />
      <Routes>
        <Route path="/"         element={<Home user={user} />} />
        <Route path="/login"    element={<Login onLogin={handleLogin} />} />
        <Route path="/register" element={<Register onLogin={handleLogin} />} />
        <Route path="/client"   element={<ClientDashboard user={user} />} />
        <Route path="/provider" element={<ProviderDashboard user={user} />} />
        <Route path="/search"   element={<Search user={user} />} />
        <Route path="/review"   element={<Review user={user} />} />
      </Routes>
    </BrowserRouter>
  );
}
