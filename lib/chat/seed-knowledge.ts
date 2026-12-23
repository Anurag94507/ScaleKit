import 'server-only';
import { seedKnowledgeBaseIfEmpty } from '@/lib/data/knowledge';

/** Kept for compatibility with scripts or older imports. */
export async function seedKnowledgeBase() {
  return seedKnowledgeBaseIfEmpty();
}
