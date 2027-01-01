import { withSiteSocial } from '@/lib/site-social-metadata';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ServicePageView from '@/components/v2/ServicePageView';
import { serviceBySlug } from '@/lib/v2-pages';

export const metadata: Metadata = withSiteSocial({
  title: 'AI & Business Automation',
  description:
    'Practical automation for the work that repeats. Lead routing, appointment booking, enquiry workflows and a human in control.',
  alternates: { canonical: '/services/ai-business-automation/' }
}, '/services/automation/');

export default function AutomationPage() {
  const page = serviceBySlug.get('ai-business-automation');
  if (!page) notFound();
  return <ServicePageView page={{ ...page, slug: 'automation', name: 'AI & Business Automation', short: 'Automation' }} />;
}
