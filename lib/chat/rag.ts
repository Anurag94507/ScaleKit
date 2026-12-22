import 'server-only';
import { getDb } from '@/lib/db';

export type KnowledgeChunk = {
  id: number;
  documentId: number;
  documentTitle: string;
  content: string;
  category: string;
};

/**
 * Simple text-based RAG retrieval from published knowledge documents.
 * Uses SQLite FTS-like LIKE search since we don't have pgvector.
 * Returns relevant chunks for the user's query.
 */
export function retrieveKnowledge(query: string, limit = 5): KnowledgeChunk[] {
  const db = getDb();

  // Get all published knowledge documents
  const docs = db
    .prepare(
      `SELECT id, title, category, content FROM knowledge_documents WHERE published = 1`
    )
    .all() as { id: number; title: string; category: string; content: string }[];

  if (docs.length === 0) return [];

  // Simple relevance scoring based on keyword overlap
  const queryTerms = query
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 2);

  const scored = docs.map((doc) => {
    const text = `${doc.title} ${doc.category} ${doc.content}`.toLowerCase();
    let score = 0;
    for (const term of queryTerms) {
      const regex = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      const matches = text.match(regex);
      if (matches) score += matches.length;
    }
    // Also check for exact phrase matches
    if (text.includes(query.toLowerCase())) score += 10;
    return { doc, score };
  });

  // Sort by score, take top results
  scored.sort((a, b) => b.score - a.score);
  const topDocs = scored.filter((s) => s.score > 0).slice(0, limit);

  // If no matches, return all published docs (limited)
  if (topDocs.length === 0) {
    return docs.slice(0, 3).map((doc) => ({
      id: doc.id,
      documentId: doc.id,
      documentTitle: doc.title,
      content: doc.content.slice(0, 1000),
      category: doc.category
    }));
  }

  return topDocs.map(({ doc }) => ({
    id: doc.id,
    documentId: doc.id,
    documentTitle: doc.title,
    content: doc.content.slice(0, 1000),
    category: doc.category
  }));
}

/**
 * Format retrieved knowledge as context for the LLM.
 */
export function formatKnowledgeContext(chunks: KnowledgeChunk[]): string {
  if (chunks.length === 0) return '';

  return chunks
    .map((c) => `[${c.documentTitle} (${c.category})]: ${c.content}`)
    .join('\n\n');
}