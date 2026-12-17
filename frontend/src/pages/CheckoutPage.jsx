import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShieldCheck, CreditCard } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function CheckoutPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [booking, setBooking] = useState(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    api.get(`/bookings/${bookingId}`).then(res => setBooking(res.data));
  }, [bookingId]);

  if (!booking) return <div className="container" style={{ padding: '4rem' }}>Loading checkout...</div>;

  const handleDemoPay = async (simulateSuccess) => {
    setProcessing(true);
    try {
      await api.post('/payments/demo', { bookingId: booking.id, simulateSuccess });
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.message || 'Payment failed');
    } finally {
      setProcessing(false);
    }
  };

  const handleRazorpay = async () => {
    setProcessing(true);
    try {
      const { data } = await api.post('/payments/razorpay/create-order', { bookingId: booking.id });
      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'EventX',
        description: booking.event.title,
        order_id: data.orderId,
        handler: async (response) => {
          await api.post('/payments/razorpay/verify', {
            bookingId: booking.id,
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature
          });
          navigate('/dashboard');
        },
        prefill: { name: user.name, email: user.email, contact: user.mobile },
        theme: { color: '#9333EA' }
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      alert(err.response?.data?.message || 'Unable to initiate Razorpay');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '680px', padding: '3.5rem 1.5rem' }}>
      <div className="glass-card" style={{ padding: '2rem' }}>
        <h2 style={{ marginBottom: '0.4rem' }}>Complete Your Booking</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Reference: <strong>{booking.bookingReference}</strong> • Reservation held for 10 mins</p>

        <div style={{ padding: '1.2rem', borderRadius: '12px', background: 'rgba(9,9,11,0.7)', marginBottom: '1.5rem' }}>
          <h4>{booking.event.title}</h4>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{booking.event.venue}, {booking.event.city}</p>
          <hr style={{ borderColor: 'var(--border-glass)', margin: '0.9rem 0' }} />
          {booking.bookingTickets?.map(bt => (
            <div key={bt.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.92rem', marginBottom: '0.35rem' }}>
              <span>{bt.ticketType.ticketName} × {bt.quantity}</span>
              <span>₹{(bt.unitPrice * bt.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.15rem', marginTop: '0.8rem', color: '#C084FC' }}>
            <span>Total Payable</span>
            <span>₹{booking.totalAmount}</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <button onClick={handleRazorpay} disabled={processing} className="btn-primary">
            <CreditCard size={18} /> Pay with Razorpay (Test Mode)
          </button>
          <button onClick={() => handleDemoPay(true)} disabled={processing} className="btn-outline">
            <ShieldCheck size={18} /> Demo Payment — Simulate Success
          </button>
          <button onClick={() => handleDemoPay(false)} disabled={processing} className="btn-outline" style={{ borderColor: 'rgba(239,68,68,0.4)', color: '#FCA5A5' }}>
            Demo Payment — Simulate Failure
          </button>
        </div>
      </div>
    </div>
  );
}
