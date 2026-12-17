export default function Footer() {
  return (
    <footer style={{ marginTop: '5rem', borderTop: '1px solid var(--border-glass)', background: 'var(--bg-secondary)', padding: '3rem 0' }}>
      <div className="container" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '2rem', color: 'var(--text-secondary)' }}>
        <div>
          <h3 style={{ color: '#fff', marginBottom: '0.5rem' }}>Event<span style={{ color: '#9333EA' }}>X</span></h3>
          <p style={{ maxWidth: '340px', fontSize: '0.92rem' }}>Next-generation live experience discovery and secure QR-verified e-ticketing platform.</p>
        </div>
        <div style={{ fontSize: '0.9rem' }}>
          <p style={{ color: '#fff', fontWeight: 600, marginBottom: '0.5rem' }}>Categories</p>
          <p>Music Concerts • Tech Conferences • Comedy • Festivals</p>
        </div>
        <div style={{ fontSize: '0.88rem' }}>
          <p>© {new Date().getFullYear()} EventX Technologies. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
