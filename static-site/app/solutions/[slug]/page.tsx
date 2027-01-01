import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { solutionPages as pages } from '@/lib/local-landing';
import LocalLanding from '@/components/experience/LocalLanding';
import { withSiteSocial } from '@/lib/site-social-metadata';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return pages.map(page => ({slug: page.slug})); }
export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {slug} = await params;
  const page = pages.find(item=>item.slug===slug);
  if(!page) return {};
  return withSiteSocial({title:page.title,description:page.description,alternates:{canonical:`/solutions/${slug}/`}});
}
export default async function Page({params}: Props) {
  const {slug} = await params;
  const page = pages.find(item=>item.slug===slug);
  if(!page) notFound();
  return <LocalLanding page={page} section="solutions" />;
}
