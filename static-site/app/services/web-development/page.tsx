import { withSiteSocial } from '@/lib/site-social-metadata';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ServicePageView from '@/components/v2/ServicePageView';
import { serviceBySlug } from '@/lib/v2-pages';

export const metadata: Metadata = withSiteSocial({
  title: 'Web Development',
  description:
    'Fast, original websites built to turn a first visit into a customer. Design, responsive build, CMS and measurement from ScaleKit.',
  alternates: { canonical: '/services/website-development/' }
}, '/services/web-development/');

export default function WebDevelopmentPage() {
  const page = serviceBySlug.get('website-development');
  if (!page) notFound();
  return <ServicePageView page={{ ...page, slug: 'web-development', name: 'Web Development', short: 'Websites' }} />;
}
