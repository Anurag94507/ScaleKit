import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import localFont from 'next/font/local';
import '../../app/globals.css';
import '../../app/responsive.css';
import './v2.css';
import './experience-x.css';
import './v4.css';
import './consult-dock.css';
import './brand-refresh.css';
import ConsultLauncher from '@/components/experience/ConsultLauncher';
import LazyChat from '@/components/site/LazyChat';

// Font files are stored in public/fonts (SIL Open Font License, see the
// license files there). The static build never fetches Google Fonts.
const displayFont = localFont({
  src: [
    { path: '../../public/fonts/manrope-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: '../../public/fonts/manrope-latin-700-normal.woff2', weight: '700', style: 'normal' }
  ],
  // optional avoids a late font swap that pushes the hero stage down (CLS).
  display: 'optional',
  variable: '--font-display'
});

const bodyFont = localFont({
  src: [
    { path: '../../public/fonts/inter-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../../public/fonts/inter-latin-600-normal.woff2', weight: '600', style: 'normal' }
  ],
  display: 'optional',
  variable: '--font-body'
});

const serifFont = localFont({
  src: [
    { path: '../../public/fonts/instrument-serif-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../../public/fonts/instrument-serif-latin-400-italic.woff2', weight: '400', style: 'italic' }
  ],
  display: 'swap',
  variable: '--font-serif'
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
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'"
].join('; ');

const brandTitle = 'ScaleKit India | Website Development, Mobile Apps & Meta Ads';
const brandDescription = 'ScaleKit is an India-based digital growth studio led by Anurag Mishra. Website development, mobile app development, Meta Ads, inventory management, POS billing, college ERP and business automation. Explore project case studies and live industry demos.';
const shareImage = {
  url: '/images/social/scalekit-india-share-v52.jpg',
  width: 1200,
  height: 630,
  alt: 'ScaleKit — Build Better. Grow Faster. Websites, mobile apps and Meta Ads.'
};
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: brandTitle, template: '%s | ScaleKit' },
  description: brandDescription,
  applicationName: 'ScaleKit',
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website', url: '/', siteName: 'ScaleKit',
    title: brandTitle, description: brandDescription, images: [shareImage],
    locale: 'en_IN'
  },
  twitter: {
    card: 'summary_large_image', title: brandTitle, description: brandDescription,
    images: [shareImage.url]
  },
  icons: { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }, { url: '/images/scalekit-logo.png', sizes: '192x192', type: 'image/png' }], shortcut: '/favicon.ico', apple: '/images/scalekit-logo.png' }
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#10131B',
  colorScheme: 'light'
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable} ${serifFont.variable}`}>
      <head>
        <meta httpEquiv="Content-Security-Policy" content={contentSecurityPolicy} />
        {/* Runtime backend address: inlined so it costs no extra request or
            blocking script. Change NEXT_PUBLIC_API_BASE_URL to point elsewhere. */}
        <script dangerouslySetInnerHTML={{ __html: `window.__SCALEKIT_API_BASE__=${JSON.stringify(apiBase)};` }} />
        <Script src="/runtime-config.js" strategy="lazyOnload" />
        <link rel="preload" as="image" href="/assets/demos/shots/medinova-desktop.webp" fetchPriority="high" />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
        <ConsultLauncher />
        <LazyChat />
      </body>
    </html>
  );
}
