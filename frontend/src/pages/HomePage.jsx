import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Calendar, MapPin, ArrowRight, Flame } from 'lucide-react';
import api from '../services/api';

export default function HomePage() {
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/events?size=6').then(res => setEvents(res.data.content || [])).catch(() => {});
    api.get('/categories').then(res => setCategories(res.data || [])).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/events?keyword=${encodeURIComponent(query)}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section style={{ padding: '5.5rem 0 4rem', textAlign: 'center' }}>
        <div className="container">
          <span style={{ display: 'inline-block', padding: '0.4rem 1rem', borderRadius: '99px', background: 'rgba(147,51,234,0.18)', border: '1px solid var(--border-glass)', color: '#D8B4FE', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
            Instant QR E-Tickets • Zero-Latency Seat Locking
          </span>
          <h1 style={{ fontSize: 'clamp(2.4rem, 5vw, 4.1rem)', fontWeight: 800, lineHeight: 1.12, marginBottom: '1.2rem' }}>
            Discover Events. <span style={{ background: 'linear-gradient(90deg, #C084FC, #7C3AED)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Book Experiences.</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '640px', margin: '0 auto 2.2rem', fontSize: '1.1rem' }}>
            From sold-out stadium concerts and stand-up specials to premier AI summits and college fests.
          </p>

          <form onSubmit={handleSearch} style={{ maxWidth: '620px', margin: '0 auto', display: 'flex', gap: '0.75rem' }}>
            <input
              className="input-field"
              placeholder="Search concerts, conferences, comedy shows..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="btn-primary"><Search size={18} /> Search</button>
          </form>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="container" style={{ marginBottom: '4.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem' }}>
          <h2>Browse by Category</h2>
          <Link to="/events" style={{ color: '#C084FC', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>View All <ArrowRight size={16} /></Link>
        </div>
        <div className="grid-4">
          {categories.map(cat => (
            <Link key={cat.id} to={`/events?categoryId=${cat.id}`} className="glass-card" style={{ overflow: 'hidden', textDecoration: 'none', color: '#fff' }}>
              <img src={cat.imageUrl} alt={cat.name} style={{ width: '100%', height: '135px', objectFit: 'cover' }} />
              <div style={{ padding: '1rem' }}>
                <h4 style={{ marginBottom: '0.25rem' }}>{cat.name}</h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{cat.description?.slice(0, 62)}...</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured & Trending Events */}
      <section className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem' }}>
          <h2>Featured & Trending Experiences</h2>
          <Link to="/events" className="btn-outline">Explore All Events</Link>
        </div>
        <div className="grid-3">
          {events.map(ev => (
            <div key={ev.id} className="glass-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <div style={{ position: 'relative' }}>
                <img src={ev.bannerUrl} alt={ev.title} style={{ width: '100%', height: '195px', objectFit: 'cover' }} />
                {ev.isTrending && (
                  <span style={{ position: 'absolute', top: '12px', right: '12px', background: '#9333EA', padding: '0.25rem 0.7rem', borderRadius: '99px', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Flame size={13} /> Trending
                  </span>
                )}
              </div>
              <div style={{ padding: '1.3rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <span style={{ fontSize: '0.78rem', color: '#C084FC', fontWeight: 600 }}>{ev.category?.name}</span>
                  <h3 style={{ margin: '0.35rem 0 0.7rem', fontSize: '1.18rem' }}>{ev.title}</h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.3rem' }}>
                    <Calendar size={14} /> {ev.eventDate} • {ev.eventTime}
                  </p>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <MapPin size={14} /> {ev.venue}, {ev.city}
                  </p>
                </div>
                <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                    From ₹{ev.ticketTypes?.[0]?.price ?? 499}
                  </span>
                  <Link to={`/events/${ev.id}`} className="btn-primary" style={{ padding: '0.55rem 1.1rem' }}>Book Now</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
