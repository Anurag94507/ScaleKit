import 'server-only';
import { getPublishedChunks } from '@/lib/data/knowledge';

export type KnowledgeChunk = {
  id: number;
  documentId: number;
  documentTitle: string;
  content: string;
  category: string;
};

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Keyword-based retrieval over published knowledge chunks. Approved knowledge
 * is treated as data only; callers wrap it with an explicit data notice.
 */
export async function retrieveKnowledge(query: string, limit = 4): Promise<KnowledgeChunk[]> {
  const rows = await getPublishedChunks();
  if (rows.length === 0) return [];

  const normalized = query.toLowerCase().trim();
  const terms = normalized
    .split(/\s+/)
    .map((term) => term.replace(/[^\p{L}\p{N}]/gu, ''))
    .filter((term) => term.length > 2);

  const scored = rows.map((row) => {
    const text = `${row.title} ${row.category} ${row.content}`.toLowerCase();
    let score = 0;
    for (const term of terms) {
      const matches = text.match(new RegExp(escapeRegex(term), 'gi'));
      if (matches) score += matches.length;
    }
    if (normalized.length > 6 && text.includes(normalized)) score += 10;
    return { row, score };
  });

  scored.sort((a, b) => b.score - a.score);
  let top = scored.filter((item) => item.score > 0).slice(0, limit);
  if (top.length === 0) {
    top = scored.slice(0, Math.min(3, limit));
  }
  return top.map(({ row }) => ({
    id: Number(row.id),
    documentId: Number(row.document_id),
    documentTitle: row.title,
    content: row.content.slice(0, 1000),
    category: row.category
  }));
}

export function formatKnowledgeContext(chunks: KnowledgeChunk[]): string {
  if (chunks.length === 0) return '';
  return chunks
    .map((chunk) => `[${chunk.documentTitle} (${chunk.category})]: ${chunk.content}`)
    .join('\n\n');
}
