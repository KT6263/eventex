import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, MapPin, UserCheck, Ticket } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [quantities, setQuantities] = useState({});
  const [coupon, setCoupon] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get(`/events/${id}`).then(res => setEvent(res.data));
  }, [id]);

  if (!event) return <div className="container" style={{ padding: '4rem' }}>Loading event...</div>;

  const updateQty = (tierId, delta, max) => {
    setQuantities(prev => {
      const next = Math.max(0, Math.min(max, (prev[tierId] || 0) + delta));
      return { ...prev, [tierId]: next };
    });
  };

  const subtotal = (event.ticketTypes || []).reduce(
    (sum, t) => sum + (quantities[t.id] || 0) * Number(t.price), 0
  );

  const handleCheckout = async () => {
    if (!user) return navigate('/login');
    const items = Object.entries(quantities)
      .filter(([, q]) => q > 0)
      .map(([ticketTypeId, quantity]) => ({ ticketTypeId: Number(ticketTypeId), quantity }));
    if (items.length === 0) return alert('Select at least one ticket.');

    setLoading(true);
    try {
      const res = await api.post('/bookings', { eventId: event.id, items, couponCode: coupon });
      navigate(`/checkout/${res.data.id}`);
    } catch (err) {
      alert(err.response?.data?.message || 'Booking reservation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '3rem 1.5rem' }}>
      <div className="glass-card" style={{ overflow: 'hidden', marginBottom: '2.5rem' }}>
        <img src={event.bannerUrl} alt={event.title} style={{ width: '100%', height: '360px', objectFit: 'cover' }} />
        <div style={{ padding: '2rem' }}>
          <span style={{ color: '#C084FC', fontWeight: 600 }}>{event.category?.name}</span>
          <h1 style={{ fontSize: '2.2rem', margin: '0.4rem 0 1rem' }}>{event.title}</h1>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.8rem', color: 'var(--text-secondary)', marginBottom: '1.4rem' }}>
            <span><Calendar size={16} /> {event.eventDate} at {event.eventTime}</span>
            <span><MapPin size={16} /> {event.venue}, {event.city}</span>
            <span><UserCheck size={16} /> Organized by {event.organizer}</span>
          </div>
          <p style={{ color: '#E4E4E7', maxWidth: '850px' }}>{event.description}</p>
        </div>
      </div>

      <div className="glass-card" style={{ padding: '2rem' }}>
        <h2 style={{ marginBottom: '1.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Ticket /> Select Tickets</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
          {event.ticketTypes?.map(tier => (
            <div key={tier.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.25rem', borderRadius: '12px', background: 'rgba(9,9,11,0.65)', border: '1px solid var(--border-glass)' }}>
              <div>
                <h4>{tier.ticketName}</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>₹{tier.price} • {tier.availableQuantity} tickets left</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                <button className="btn-outline" onClick={() => updateQty(tier.id, -1, tier.availableQuantity)}>-</button>
                <span style={{ minWidth: '24px', textAlign: 'center', fontWeight: 700 }}>{quantities[tier.id] || 0}</span>
                <button className="btn-outline" onClick={() => updateQty(tier.id, 1, tier.availableQuantity)}>+</button>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <input className="input-field" style={{ maxWidth: '260px' }} placeholder="Promo code (try EVENTX10)" value={coupon} onChange={e => setCoupon(e.target.value)} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <h3>Subtotal: ₹{subtotal.toFixed(2)}</h3>
            <button onClick={handleCheckout} disabled={loading || subtotal === 0} className="btn-primary">
              {loading ? 'Reserving...' : 'Proceed to Checkout'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
