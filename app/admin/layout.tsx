import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin — Scalekit',
  robots: { index: false, follow: false }
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', background: '#F7F6F2', color: '#151513', fontFamily: 'system-ui, sans-serif' }}>
      {children}
    </div>
  );
}