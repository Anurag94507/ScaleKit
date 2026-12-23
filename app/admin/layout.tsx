import type { Metadata } from 'next';
import './admin.css';

export const metadata: Metadata = {
  title: 'Studio Admin — Scalekit',
  robots: { index: false, follow: false, nocache: true }
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
