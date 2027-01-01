import { withSiteSocial } from '@/lib/site-social-metadata';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ServicePageView from '@/components/v2/ServicePageView';
import { serviceBySlug, servicePages } from '@/lib/v2-pages';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return servicePages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = serviceBySlug.get(slug);
  if (!page) return {};
  return withSiteSocial({
    title: page.name,
    description: page.intro,
    alternates: { canonical: `/services/${page.slug}/` },
    openGraph: {
      title: `${page.name} — ScaleKit`,
      description: page.intro,
      url: `/services/${page.slug}/`,
      images: [{ url: '/assets/hero-ribbon.jpg', width: 880, height: 1184, alt: 'ScaleKit studio artwork' }]
    }
  });
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const page = serviceBySlug.get(slug);
  if (!page) notFound();
  return <ServicePageView page={page} />;
}
