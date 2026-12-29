import type { Metadata } from 'next';
import ServicePageView from '@/components/v2/ServicePageView';
import { brandingPage } from '@/lib/service-extras';

export const metadata: Metadata = {
  title: 'Branding',
  description:
    'Brand strategy, identity, type, colour and practical templates. ScaleKit builds brands that stay consistent as the business grows.',
  alternates: { canonical: '/services/branding/' }
};

export default function BrandingPage() {
  return <ServicePageView page={brandingPage} />;
}
