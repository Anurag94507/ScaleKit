import { withSiteSocial } from '@/lib/site-social-metadata';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import IndustryPageView from '@/components/v2/IndustryPageView';
import { industryBySlug, industryPages } from '@/lib/v2-pages';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return industryPages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = industryBySlug.get(slug);
  if (!page) return {};
  return withSiteSocial({
    title: `${page.name} digital growth`,
    description: page.intro,
    alternates: { canonical: `/industries/${page.slug}/` },
    openGraph: {
      title: `${page.name} — Scalekit`,
      description: page.intro,
      url: `/industries/${page.slug}/`,
      images: [{ url: '/assets/hero-ribbon.jpg', width: 880, height: 1184, alt: 'Scalekit studio artwork' }]
    }
  });
}

export default async function IndustryDetailPage({ params }: Props) {
  const { slug } = await params;
  const page = industryBySlug.get(slug);
  if (!page) notFound();
  return <IndustryPageView page={page} />;
}
