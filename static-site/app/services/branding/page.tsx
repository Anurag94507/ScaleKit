import { withSiteSocial } from '@/lib/site-social-metadata';
import type { Metadata } from 'next';
import ServicePageView from '@/components/v2/ServicePageView';
import { brandingPage } from '@/lib/service-extras';

export const metadata: Metadata = withSiteSocial({
  title: 'Branding',
  description:
    'Brand strategy, identity, type, colour and practical templates. ScaleKit builds brands that stay consistent as the business grows.',
  alternates: { canonical: '/services/branding/' }
}, '/services/branding/');

export default function BrandingPage() {
  return <ServicePageView page={brandingPage} />;
}
