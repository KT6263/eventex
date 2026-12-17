import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calendar, MapPin } from 'lucide-react';
import api from '../services/api';

export default function ExploreEventsPage() {
  const [searchParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [categoryId, setCategoryId] = useState(searchParams.get('categoryId') || '');
  const [city, setCity] = useState('');
  const [date, setDate] = useState('');

  const fetchEvents = () => {
    const params = {};
    if (keyword) params.keyword = keyword;
    if (categoryId) params.categoryId = categoryId;
    if (city) params.city = city;
    if (date) params.date = date;
    api.get('/events/search', { params }).then(res => setEvents(res.data.content || []));
  };

  useEffect(() => {
    api.get('/categories').then(res => setCategories(res.data || []));
    fetchEvents();
  }, [categoryId]);

  return (
    <div className="container" style={{ padding: '3rem 1.5rem' }}>
      <h1 style={{ marginBottom: '1.5rem' }}>Explore Events</h1>

      <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '2.2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '1rem' }}>
        <input className="input-field" placeholder="Event name..." value={keyword} onChange={e => setKeyword(e.target.value)} />
        <select className="input-field" value={categoryId} onChange={e => setCategoryId(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input className="input-field" placeholder="City (e.g. Mumbai)" value={city} onChange={e => setCity(e.target.value)} />
        <input type="date" className="input-field" value={date} onChange={e => setDate(e.target.value)} />
        <button onClick={fetchEvents} className="btn-primary">Apply Filters</button>
      </div>

      <div className="grid-3">
        {events.map(ev => (
          <div key={ev.id} className="glass-card" style={{ overflow: 'hidden' }}>
            <img src={ev.bannerUrl} alt={ev.title} style={{ width: '100%', height: '185px', objectFit: 'cover' }} />
            <div style={{ padding: '1.25rem' }}>
              <span style={{ fontSize: '0.78rem', color: '#C084FC' }}>{ev.category?.name}</span>
              <h3 style={{ margin: '0.3rem 0 0.7rem' }}>{ev.title}</h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}><Calendar size={14} /> {ev.eventDate} • {ev.eventTime}</p>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}><MapPin size={14} /> {ev.venue}, {ev.city}</p>
              <Link to={`/events/${ev.id}`} className="btn-primary" style={{ width: '100%' }}>View Details & Tickets</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
