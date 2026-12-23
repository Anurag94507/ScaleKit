import 'server-only';
import { dbAll, dbGet, dbRun, dbTransaction, type Queryable } from '@/lib/db';

export type KnowledgeDoc = {
  id: number;
  title: string;
  category: string;
  content: string;
  version: number;
  published: boolean;
  created_at: string | Date;
  updated_at: string | Date;
  chunk_count?: number;
};

const SEED_DOCS = [
  {
    title: 'Scalekit Company Overview',
    category: 'company',
    content: 'Scalekit is an independent digital growth studio that connects brand, marketing, websites and digital products. Marketing and product are built as one loop: attention needs a destination, and a destination needs attention. The studio provides: social media marketing and management, Meta Ads and Google Ads, lead generation and performance marketing, creative advertising, reels and content strategy, websites and e-commerce development, custom web applications, Android and iOS app development, and UI/UX design. The studio takes on a limited number of projects at a time. A person reviews every brief.'
  },
  {
    title: 'Scalekit Services Overview',
    category: 'services',
    content: 'Scalekit offers eight core services: 1) Social media marketing and management - channel strategy, editorial planning, content production, community management. 2) Meta Ads and Google Ads - full-funnel paid media, creative testing, measurement across Meta and Google. 3) Lead generation and performance marketing - offer design, landing experiences, lead qualification, CRM handoff. 4) Creative advertising, reels and content strategy - campaign concepts, short-form video, copy direction, production direction. 5) Websites and e-commerce development - responsive marketing sites and storefronts, commerce systems, CMS, analytics. 6) Custom web applications - product discovery, UX architecture, full-stack builds, launch and support. 7) Android and iOS app development - mobile product design, cross-platform builds, API integration, store release. 8) UI/UX design - research, flows, interface design, design systems, prototypes.'
  },
  {
    title: 'Scalekit Process',
    category: 'process',
    content: 'Scalekit works in four moves: Listen (understand the business, audience and category), Frame (define positioning and creative direction), Make (design and build the campaign, site or product with a senior team), Grow (connect media, content and product learning into one improvement loop). A project starts with a short brief and a clear scope. Strategy, design, media and engineering sit in the same team, so the idea and the build stay connected.'
  },
  {
    title: 'Scalekit Pricing and Commercial',
    category: 'commercial',
    content: 'Pricing depends on scope. Scalekit does not publish a universal price because a landing page, a full campaign system and a custom app are different pieces of work. A short brief or call is used to agree a clear scope and fixed proposal. The studio takes on a limited number of projects at a time. The project brief is the best way to check availability. Contact: use the project brief on the website or email hello@scalekit.studio. A person reviews every brief.'
  },
  {
    title: 'Scalekit Proof and Results Policy',
    category: 'proof',
    content: 'Concept projects on the site are clearly labelled as concept work. Scalekit does not publish invented client results or testimonials. Real client work and verified numbers are shared only with client permission. The studio never guarantees revenue, leads, rankings or advertising performance.'
  },
  {
    title: 'Scalekit Languages',
    category: 'languages',
    content: 'Scalekit Assistant supports English, Hindi and Hinglish. Reply in English, Hindi or Hinglish, matching the language and script the visitor uses. Hinglish means natural Hindi written in Latin script.'
  },
  {
    title: 'Scalekit Contact and Support',
    category: 'contact',
    content: 'Contact Scalekit via the project brief form on the website or email hello@scalekit.studio. WhatsApp contact is available when a verified business number is configured. A person reviews every brief. For a human conversation, direct the visitor to the project brief or email hello@scalekit.studio. The studio does not request passwords, OTPs, card details or advertising account credentials.'
  }
];

export function splitIntoChunks(text: string, maxLength = 900): string[] {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);
  const chunks: string[] = [];
  let current = '';
  for (const paragraph of paragraphs) {
    if (!current) {
      current = paragraph;
    } else if (current.length + paragraph.length + 2 <= maxLength) {
      current += `\n\n${paragraph}`;
    } else {
      chunks.push(current);
      current = paragraph;
    }
    while (current.length > maxLength) {
      chunks.push(current.slice(0, maxLength));
      current = current.slice(maxLength);
    }
  }
  if (current) chunks.push(current);
  return chunks.length ? chunks : [text.slice(0, maxLength)];
}

export async function rebuildChunks(
  q: Queryable,
  doc: { id: number; title: string; category: string; content: string }
) {
  await q.run('DELETE FROM knowledge_chunks WHERE document_id = ?', [doc.id]);
  const chunks = splitIntoChunks(doc.content);
  const now = new Date().toISOString();
  for (let index = 0; index < chunks.length; index += 1) {
    await q.run(
      `INSERT INTO knowledge_chunks (document_id, content, metadata, created_at) VALUES (?, ?, ?, ?)`,
      [doc.id, chunks[index], { title: doc.title, category: doc.category, chunk: index }, now]
    );
  }
  return chunks.length;
}

export async function seedKnowledgeBaseIfEmpty() {
  const countRow = await dbGet<{ count: number }>('SELECT COUNT(*) AS count FROM knowledge_documents');
  if (Number(countRow?.count ?? 0) > 0) return false;
  const now = new Date().toISOString();
  await dbTransaction(async (q) => {
    for (const doc of SEED_DOCS) {
      const inserted = await q.get<{ id: number }>(
        `INSERT INTO knowledge_documents (title, category, content, version, published, created_at, updated_at)
         VALUES (?, ?, ?, 1, ?, ?, ?) RETURNING id`,
        [doc.title, doc.category, doc.content, true, now, now]
      );
      await rebuildChunks(q, { id: Number(inserted?.id), ...doc });
    }
  });
  return true;
}

export async function listKnowledge(params: { search?: string; category?: string; page?: number; pageSize?: number }) {
  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(params.pageSize) || 20));
  const offset = (page - 1) * pageSize;
  const conditions: string[] = [];
  const values: unknown[] = [];
  const search = (params.search || '').trim().slice(0, 100);
  if (search) {
    conditions.push('(lower(d.title) LIKE ? OR lower(d.content) LIKE ?)');
    values.push(`%${search.toLowerCase()}%`, `%${search.toLowerCase()}%`);
  }
  if (params.category) {
    conditions.push('d.category = ?');
    values.push(params.category);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const totalRow = await dbGet<{ count: number }>(
    `SELECT COUNT(*) AS count FROM knowledge_documents d ${where}`,
    values as never[]
  );
  const rows = await dbAll<KnowledgeDoc>(
    `SELECT d.*, (SELECT COUNT(*) FROM knowledge_chunks c WHERE c.document_id = d.id) AS chunk_count
     FROM knowledge_documents d ${where}
     ORDER BY d.updated_at DESC, d.id DESC LIMIT ? OFFSET ?`,
    [...values, pageSize, offset] as never[]
  );
  return { documents: rows.map(normalizeDoc), total: Number(totalRow?.count ?? 0), page, pageSize };
}

function normalizeDoc(row: KnowledgeDoc) {
  return {
    ...row,
    published: Boolean(row.published),
    version: Number(row.version),
    chunk_count: Number(row.chunk_count ?? 0)
  };
}

export async function createKnowledge(input: {
  title: string;
  category: string;
  content: string;
  published: boolean;
}) {
  const now = new Date().toISOString();
  return dbTransaction(async (q) => {
    const inserted = await q.get<{ id: number }>(
      `INSERT INTO knowledge_documents (title, category, content, version, published, created_at, updated_at)
       VALUES (?, ?, ?, 1, ?, ?, ?) RETURNING id`,
      [input.title, input.category, input.content, input.published, now, now]
    );
    const id = Number(inserted?.id);
    await rebuildChunks(q, { id, ...input });
    return id;
  });
}

export async function updateKnowledge(
  id: number,
  updates: { title?: string; category?: string; content?: string; published?: boolean }
) {
  return dbTransaction(async (q) => {
    const existing = await q.get<KnowledgeDoc>('SELECT * FROM knowledge_documents WHERE id = ?', [id]);
    if (!existing) return { ok: false as const, error: 'Document not found.' };
    const next = {
      title: updates.title ?? existing.title,
      category: updates.category ?? existing.category,
      content: updates.content ?? existing.content,
      published: updates.published ?? Boolean(existing.published)
    };
    await q.run(
      `UPDATE knowledge_documents SET title = ?, category = ?, content = ?, published = ?, version = version + 1, updated_at = ? WHERE id = ?`,
      [next.title, next.category, next.content, next.published, new Date().toISOString(), id]
    );
    if (updates.content !== undefined) {
      await rebuildChunks(q, { id, ...next });
    }
    return { ok: true as const };
  });
}

export async function deleteKnowledge(id: number) {
  const res = await dbRun('DELETE FROM knowledge_documents WHERE id = ?', [id]);
  return res.rowCount > 0;
}

export async function getPublishedChunks() {
  const chunks = await dbAll<{
    id: number;
    document_id: number;
    content: string;
    metadata: unknown;
    title: string;
    category: string;
  }>(
    `SELECT c.id, c.document_id, c.content, c.metadata, d.title, d.category
     FROM knowledge_chunks c JOIN knowledge_documents d ON d.id = c.document_id
     WHERE d.published = ? ORDER BY c.id ASC LIMIT 500`,
    [true]
  );
  if (chunks.length > 0) return chunks;
  const docs = await dbAll<{ id: number; title: string; category: string; content: string }>(
    'SELECT id, title, category, content FROM knowledge_documents WHERE published = ? LIMIT 100',
    [true]
  );
  return docs.map((doc) => ({
    id: doc.id,
    document_id: doc.id,
    content: doc.content,
    metadata: null,
    title: doc.title,
    category: doc.category
  }));
}
