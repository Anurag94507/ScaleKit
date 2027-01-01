import { withSiteSocial } from '@/lib/site-social-metadata';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import InteractiveDemo from '@/components/v2/InteractiveDemo';
import '../../v2-demos.css';
import '../../v41.css';
import '../../demos-v3.css';
import '../../demos-v3b.css';
import '../../flagship.css';
import '../../demo-scroll.css';

const slugs = ['medinova', 'aurevia', 'restaurants', 'gyms', 'salons', 'real-estate', 'education', 'ecommerce'] as const;

export const dynamicParams = false;

export function generateStaticParams() {
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  if (!slugs.includes(slug as (typeof slugs)[number])) return {};
  const titles: Record<string, string> = {
    gyms: 'Gym & fitness website demo', restaurants: 'Restaurant website demo', salons: 'Salon booking website demo', 'real-estate': 'Real estate property website demo', education: 'Education and academy website demo', ecommerce: 'E-commerce storefront demo',
    medinova: 'MediNova — pharmacy storefront and pharmacy OS',
    aurevia: 'Aurevia — university site, admissions and college ERP'
  };
  return withSiteSocial({
    title: titles[slug] ?? `${slug} demo`,
    description: ({ medinova: 'Explore ScaleKit’s medical store website and pharmacy OS: medicine catalogue, prescription review, GST POS, inventory and order tracking in an interactive concept demo.', aurevia: 'Explore ScaleKit’s advanced college website and ERP concept: online admissions, admin, faculty attendance, marks and student portal.' } as Record<string,string>)[slug] || `Explore a working ${titles[slug] || slug} by ScaleKit with responsive design, scrolling animation and interactive business workflows.`,
    alternates: { canonical: `/demos/${slug}/` }
  });
}

export default async function DemoDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!slugs.includes(slug as (typeof slugs)[number])) notFound();
  return <InteractiveDemo slug={slug as (typeof slugs)[number]} />;
}
