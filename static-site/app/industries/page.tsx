import { withSiteSocial } from '@/lib/site-social-metadata';
import type { Metadata } from 'next';
import PageIndex from '@/components/v2/PageIndex';

export const metadata: Metadata = withSiteSocial({
  title: 'Industries',
  description:
    'Digital growth for restaurants, education, healthcare, real estate, retail, hospitality and ecommerce. Clear journeys built around how each business actually works.',
  alternates: { canonical: '/industries/' },
  openGraph: {
    title: 'Industries — ScaleKit',
    description: 'Seven industries. One clear approach to growth.',
    url: '/industries/'
  }
}, '/industries/');

export default function IndustriesIndexPage() {
  return <PageIndex kind="industries" />;
}
