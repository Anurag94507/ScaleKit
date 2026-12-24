import type { Metadata, Viewport } from 'next';
import { Manrope, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import './sections.css';
import './work-contact.css';
import './chat.css';
import './responsive.css';
import './upgrade.css';
import './experience.css';
import SmoothScroll from '@/components/motion/SmoothScroll';

const displayFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  weight: ['500', '600', '700', '800'],
  variable: '--font-display'
});

const bodyFont = Manrope({
  subsets: ['latin'],
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-body'
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://scalekit.pages.dev';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Scalekit — Independent digital growth studio',
    template: '%s — Scalekit'
  },
  description:
    'Scalekit is an independent digital growth studio. Brand, social, paid media, websites and digital products — made to be felt and built to perform.',
  keywords: [
    'digital agency',
    'brand studio',
    'social media marketing',
    'Meta Ads',
    'Google Ads',
    'web development',
    'app development',
    'UI UX design'
  ],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'Scalekit',
    title: 'Scalekit — Get seen. Get chosen.',
    description:
      'An independent digital growth studio for brands with somewhere to go. Strategy, design, media and engineering under one roof.',
    images: [
      {
        url: '/assets/hero-ribbon.jpg',
        width: 880,
        height: 1184,
        alt: 'Glossy orange ribbon sculpture in a cobalt studio'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Scalekit — Get seen. Get chosen.',
    description: 'An independent digital growth studio for brands with somewhere to go.',
    images: ['/assets/hero-ribbon.jpg']
  },
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg'
  }
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#F5F3EE',
  colorScheme: 'light'
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
