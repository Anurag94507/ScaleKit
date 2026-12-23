import 'server-only';
import { dbAll } from '@/lib/db';
import { projects as fallbackProjects, type Project } from '@/lib/content';

type Row = {
  slug?: unknown;
  title?: unknown;
  category?: unknown;
  description?: unknown;
  image?: unknown;
  is_concept?: unknown;
  created_at?: unknown;
};

function text(value: unknown, limit: number): string {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, limit) : '';
}

/**
 * Published portfolio entries, ordered by sort_order.
 *
 * The public page must never go blank because the database is empty or down,
 * so it falls back to the built-in concept projects.
 */
export async function getPublishedProjects(): Promise<Project[]> {
  try {
    const rows = await dbAll<Row>(
      `SELECT slug, title, category, description, image, is_concept, created_at
       FROM portfolio_projects
       WHERE published = ?
       ORDER BY sort_order ASC, id ASC
       LIMIT 12`,
      [true]
    );

    const mapped = rows
      .map((row) => {
        const name = text(row.title, 80);
        const slug = text(row.slug, 80) || name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        if (!name || !slug) return null;
        const image = text(row.image, 500);
        const created = text(row.created_at, 40);
        const year = /^\d{4}/.test(created) ? created.slice(0, 4) : String(new Date().getFullYear());
        return {
          slug,
          name,
          category: text(row.category, 120) || 'Project',
          year,
          image: /^(https?:\/\/|\/)/.test(image) ? image : '/assets/hero-ribbon.jpg',
          alt: `${name} project artwork`,
          summary: text(row.description, 400),
          scope: row.is_concept === false ? 'Client project' : 'Concept project',
          accent: '#303CE9'
        } satisfies Project;
      })
      .filter((item): item is Project => Boolean(item));

    return mapped.length ? mapped : fallbackProjects;
  } catch {
    return fallbackProjects;
  }
}
