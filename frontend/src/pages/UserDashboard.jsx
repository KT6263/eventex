import { useEffect, useState } from 'react';
import { Download, XCircle } from 'lucide-react';
import api from '../services/api';

export default function UserDashboard() {
  const [bookings, setBookings] = useState([]);
  const [tickets, setTickets] = useState([]);

  const loadData = () => {
    api.get('/bookings/my').then(res => setBookings(res.data || []));
    api.get('/tickets/my').then(res => setTickets(res.data || []));
  };

  useEffect(() => { loadData(); }, []);

  const downloadPdf = async (ticketId, ref) => {
    const res = await api.get(`/tickets/${ticketId}/download`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${ref}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const cancelBooking = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    await api.post(`/bookings/${id}/cancel`);
    loadData();
  };

  return (
    <div className="container" style={{ padding: '3rem 1.5rem' }}>
      <h1 style={{ marginBottom: '2rem' }}>My Dashboard & E-Tickets</h1>

      <h3 style={{ marginBottom: '1rem' }}>Digital E-Tickets ({tickets.length})</h3>
      <div className="grid-3" style={{ marginBottom: '3rem' }}>
        {tickets.map(t => (
          <div key={t.id} className="glass-card" style={{ padding: '1.4rem', textAlign: 'center' }}>
            <span style={{ fontSize: '0.78rem', color: '#C084FC', fontWeight: 700 }}>{t.ticketType?.ticketName} • {t.ticketStatus}</span>
            <h4 style={{ margin: '0.4rem 0' }}>{t.booking?.event?.title}</h4>
            <img src={t.qrCode} alt="Ticket QR" style={{ width: '150px', height: '150px', margin: '0.8rem auto', borderRadius: '10px', background: '#fff', padding: '6px' }} />
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>{t.ticketReference}</p>
            <button onClick={() => downloadPdf(t.id, t.ticketReference)} className="btn-primary" style={{ width: '100%' }}>
              <Download size={16} /> Download PDF Ticket
            </button>
          </div>
        ))}
      </div>

      <h3 style={{ marginBottom: '1rem' }}>Booking History</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {bookings.map(b => (
          <div key={b.id} className="glass-card" style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h4>{b.event?.title}</h4>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>Ref: {b.bookingReference} • Total: ₹{b.totalAmount} • Status: <strong>{b.bookingStatus}</strong></p>
            </div>
            {b.bookingStatus === 'CONFIRMED' && (
              <button onClick={() => cancelBooking(b.id)} className="btn-outline" style={{ color: '#FCA5A5' }}>
                <XCircle size={16} /> Cancel Booking
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
