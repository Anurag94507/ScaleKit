import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import localFont from 'next/font/local';
import '../../app/globals.css';
import '../../app/sections.css';
import '../../app/work-contact.css';
import '../../app/chat.css';
import '../../app/responsive.css';
import '../../app/upgrade.css';
import '../../app/experience.css';
import SmoothScroll from '@/components/motion/SmoothScroll';

// Font files are stored in public/fonts (SIL Open Font License, see the
// license files there). The static build never fetches Google Fonts.
const displayFont = localFont({
  src: [
    { path: '../../public/fonts/plus-jakarta-sans-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: '../../public/fonts/plus-jakarta-sans-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: '../../public/fonts/plus-jakarta-sans-latin-700-normal.woff2', weight: '700', style: 'normal' },
    { path: '../../public/fonts/plus-jakarta-sans-latin-800-normal.woff2', weight: '800', style: 'normal' }
  ],
  display: 'swap',
  variable: '--font-display'
});

const bodyFont = localFont({
  src: [
    { path: '../../public/fonts/manrope-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../../public/fonts/manrope-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: '../../public/fonts/manrope-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: '../../public/fonts/manrope-latin-700-normal.woff2', weight: '700', style: 'normal' },
    { path: '../../public/fonts/manrope-latin-800-normal.woff2', weight: '800', style: 'normal' }
  ],
  display: 'swap',
  variable: '--font-body'
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://scalekit.pages.dev';
const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL || '').replace(/\/+$/, '');

// The static host cannot set response headers, so the policy ships in the HTML.
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' https:${apiBase ? ` ${apiBase}` : ''} https://wa.me`,
  "worker-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'"
].join('; ');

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
        alt: 'Glossy coral ribbon sculpture in a cobalt studio'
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
      <head>
        <meta httpEquiv="Content-Security-Policy" content={contentSecurityPolicy} />
        {/* Runtime backend address, so the API URL can change without a rebuild. */}
        <Script src="/runtime-config.js" strategy="beforeInteractive" />
      </head>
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
