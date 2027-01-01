import { withSiteSocial } from '@/lib/site-social-metadata';
import type { Metadata } from 'next';
import PageIndex from '@/components/v2/PageIndex';

export const metadata: Metadata = withSiteSocial({
  title: 'Services',
  description:
    'Social media, Meta Ads, Google Ads, lead generation, SEO, websites, ecommerce, mobile apps, custom software and AI automation. One senior digital studio.',
  alternates: { canonical: '/services/' },
  openGraph: {
    title: 'Services — Scalekit',
    description: 'Ten disciplines. One joined-up growth studio.',
    url: '/services/'
  }
}, '/services/');

export default function ServicesIndexPage() {
  return <PageIndex kind="services" />;
}
