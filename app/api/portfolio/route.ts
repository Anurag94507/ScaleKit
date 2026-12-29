import { NextResponse } from 'next/server';
import { publicPreflight, withPublicCors } from '@/lib/cors';
import { getPublishedProjects } from '@/lib/data/public-portfolio';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Read-only public portfolio feed.
 * Only published entries are returned. Drafts, client records and admin fields
 * never leave the backend. The static site consumes this at build time.
 */
async function handleGet() {
  const projects = await getPublishedProjects();
  return NextResponse.json(
    {
      projects: projects.map((project) => ({
        slug: project.slug,
        name: project.name,
        category: project.category,
        year: project.year,
        image: project.image,
        alt: project.alt,
        summary: project.summary,
        scope: project.scope,
        accent: project.accent
      }))
    },
    { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } }
  );
}

export const GET = withPublicCors(handleGet);
export const OPTIONS = publicPreflight;
