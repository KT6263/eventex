import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Ticket, LayoutDashboard, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={{ position: 'sticky', top: 0, zIndex: 50, background: 'rgba(9,9,11,0.85)', backdropFilter: 'blur(16px)', borderBottom: '1px solid var(--border-glass)' }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '74px' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none', color: '#fff', fontWeight: 800, fontSize: '1.45rem' }}>
          <Sparkles color="#9333EA" size={26} />
          <span>Event<span style={{ color: '#9333EA' }}>X</span></span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.6rem' }}>
          <Link to="/" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500 }}>Home</Link>
          <Link to="/events" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500 }}>Explore Events</Link>
          {user && (
            <Link to="/dashboard" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Ticket size={16} /> My Bookings
            </Link>
          )}
          {isAdmin && (
            <Link to="/admin" style={{ color: '#C084FC', textDecoration: 'none', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <LayoutDashboard size={16} /> Admin
            </Link>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
          {user ? (
            <>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <User size={15} /> {user.name}
              </span>
              <button onClick={handleLogout} className="btn-outline" style={{ padding: '0.5rem 1rem' }}>
                <LogOut size={15} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-outline" style={{ padding: '0.55rem 1.1rem' }}>Login</Link>
              <Link to="/register" className="btn-primary" style={{ padding: '0.55rem 1.2rem' }}>Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
