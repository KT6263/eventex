import { useEffect, useState } from 'react';
import { QrCode, Trash2 } from 'lucide-react';
import api from '../services/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState({});
  const [events, setEvents] = useState([]);
  const [ticketRef, setTicketRef] = useState('');
  const [scanResult, setScanResult] = useState(null);

  const load = () => {
    api.get('/admin/analytics').then(res => setStats(res.data));
    api.get('/events?size=50').then(res => setEvents(res.data.content || []));
  };

  useEffect(() => { load(); }, []);

  const validateTicket = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/tickets/validate', { ticketReference: ticketRef });
      setScanResult(data);
    } catch (err) {
      setScanResult({ valid: false, message: err.response?.data?.message || 'Invalid ticket' });
    }
  };

  const deleteEvent = async (id) => {
    if (!window.confirm('Delete event?')) return;
    await api.delete(`/admin/events/${id}`);
    load();
  };

  return (
    <div className="container" style={{ padding: '3rem 1.5rem' }}>
      <h1 style={{ marginBottom: '1.8rem' }}>Admin Command Center</h1>

      <div className="grid-4" style={{ marginBottom: '2.5rem' }}>
        <div className="glass-card" style={{ padding: '1.4rem' }}><p style={{ color: 'var(--text-secondary)' }}>Total Revenue</p><h2>₹{stats.totalRevenue || 0}</h2></div>
        <div className="glass-card" style={{ padding: '1.4rem' }}><p style={{ color: 'var(--text-secondary)' }}>Total Bookings</p><h2>{stats.totalBookings || 0}</h2></div>
        <div className="glass-card" style={{ padding: '1.4rem' }}><p style={{ color: 'var(--text-secondary)' }}>Tickets Issued</p><h2>{stats.totalTicketsIssued || 0}</h2></div>
        <div className="glass-card" style={{ padding: '1.4rem' }}><p style={{ color: 'var(--text-secondary)' }}>Registered Users</p><h2>{stats.totalUsers || 0}</h2></div>
      </div>

      {/* QR Ticket Gate Validator */}
      <div className="glass-card" style={{ padding: '1.6rem', marginBottom: '2.5rem' }}>
        <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><QrCode /> Gate Ticket Validator</h3>
        <form onSubmit={validateTicket} style={{ display: 'flex', gap: '0.8rem', maxWidth: '520px' }}>
          <input className="input-field" placeholder="Enter Ticket Reference (e.g. TKT-...)" value={ticketRef} onChange={e => setTicketRef(e.target.value)} />
          <button type="submit" className="btn-primary">Verify Entry</button>
        </form>
        {scanResult && (
          <p style={{ marginTop: '1rem', color: scanResult.valid ? '#10B981' : '#EF4444', fontWeight: 600 }}>
            {scanResult.valid ? `VALID ENTRY: ${scanResult.attendee} (${scanResult.tier}) — ${scanResult.event}` : scanResult.message}
          </p>
        )}
      </div>

      {/* Event Management List */}
      <h3 style={{ marginBottom: '1rem' }}>Manage Events</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
        {events.map(ev => (
          <div key={ev.id} className="glass-card" style={{ padding: '1rem 1.4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h4>{ev.title}</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{ev.city} • {ev.eventDate}</p>
            </div>
            <button onClick={() => deleteEvent(ev.id)} className="btn-outline" style={{ color: '#FCA5A5' }}><Trash2 size={16} /> Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
