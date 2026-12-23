import Link from 'next/link';

export const metadata = {
  title: 'Page not found — Scalekit'
};

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: '#141414',
        color: '#F5F3EE',
        padding: '48px 24px',
        textAlign: 'center'
      }}
    >
      <div style={{ maxWidth: 520 }}>
        <p style={{ letterSpacing: '0.18em', fontSize: 12, textTransform: 'uppercase', color: 'rgba(245,243,238,0.6)' }}>
          404
        </p>
        <h1 style={{ fontSize: 'clamp(2rem, 6vw, 3.4rem)', lineHeight: 1.05, margin: '12px 0 16px' }}>
          This page went quiet.
        </h1>
        <p style={{ color: 'rgba(245,243,238,0.75)', lineHeight: 1.6, marginBottom: 28 }}>
          The link may be old. Go back to the studio and start again.
        </p>
        <Link
          href="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            background: '#F5F3EE',
            color: '#141414',
            padding: '14px 22px',
            borderRadius: 999,
            fontWeight: 600,
            textDecoration: 'none'
          }}
        >
          Back to Scalekit ↗
        </Link>
      </div>
    </main>
  );
}
