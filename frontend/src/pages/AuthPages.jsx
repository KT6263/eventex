import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data);
      navigate(data.role === 'ADMIN' ? '/admin' : '/dashboard');
    } catch (err) {
      alert(err.response?.data?.message || 'Invalid credentials');
    }
  };

  return (
    <div className="container" style={{ maxWidth: '440px', padding: '5rem 1.5rem' }}>
      <form onSubmit={handleSubmit} className="glass-card" style={{ padding: '2.2rem', display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
        <h2>Welcome Back</h2>
        <input className="input-field" type="email" placeholder="Email" required value={email} onChange={e => setEmail(e.target.value)} />
        <input className="input-field" type="password" placeholder="Password" required value={password} onChange={e => setPassword(e.target.value)} />
        <button type="submit" className="btn-primary">Sign In</button>
        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>New to EventX? <Link to="/register" style={{ color: '#C084FC' }}>Create account</Link></p>
      </form>
    </div>
  );
}

export function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', mobile: '', password: '', confirmPassword: '' });
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) return alert('Passwords do not match');
    try {
      const { data } = await api.post('/auth/register', form);
      login(data);
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="container" style={{ maxWidth: '460px', padding: '4rem 1.5rem' }}>
      <form onSubmit={handleSubmit} className="glass-card" style={{ padding: '2.2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <h2>Create EventX Account</h2>
        <input className="input-field" placeholder="Full Name" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        <input className="input-field" type="email" placeholder="Email Address" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        <input className="input-field" placeholder="Mobile Number" required value={form.mobile} onChange={e => setForm({ ...form, mobile: e.target.value })} />
        <input className="input-field" type="password" placeholder="Password (min 6 chars)" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
        <input className="input-field" type="password" placeholder="Confirm Password" required value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })} />
        <button type="submit" className="btn-primary">Register</button>
      </form>
    </div>
  );
}
