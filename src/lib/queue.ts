import { MAX_KNOWLEDGE, REVIEW_DELAYS_HOURS } from './constants';
import type { KnowledgeIndex, StudiableWord, WordEntry, WordProgress } from '../types';

const HOUR_MS = 60 * 60 * 1000;

function isDue(
  progress: WordProgress,
  index: Exclude<KnowledgeIndex, 5>,
  now: number,
): boolean {
  if (progress.knowledgeIndex !== index) return false;

  if (progress.lastReviewedAt === null) {
    // Only index 0 nulls are submitted (new words), and only after higher indices.
    return index === 0;
  }

  const delayMs = REVIEW_DELAYS_HOURS[index] * HOUR_MS;
  return now - Date.parse(progress.lastReviewedAt) >= delayMs;
}

function byRank(a: StudiableWord, b: StudiableWord): number {
  return a.rank - b.rank;
}

/**
 * Builds the next-word queue at load (and after each swipe).
 * Order: due index 4 → 3 → 2 → 1 → 0 (with age > Dn, by frequency),
 * then index 0 with null lastReviewedAt by frequency.
 * Index 5 is never submitted.
 */
export function buildQueue(
  words: WordEntry[],
  progress: Record<string, WordProgress>,
  now = Date.now(),
): StudiableWord[] {
  const enriched: StudiableWord[] = words.map((word) => {
    const p = progress[word.id] ?? { knowledgeIndex: 0 as const, lastReviewedAt: null };
    return { ...word, ...p };
  });

  const queue: StudiableWord[] = [];

  for (const index of [4, 3, 2, 1, 0] as const) {
    const due = enriched
      .filter((w) => isDue(w, index, now) && w.lastReviewedAt !== null)
      .sort(byRank);
    queue.push(...due);
  }

  const fresh = enriched
    .filter((w) => w.knowledgeIndex === 0 && w.lastReviewedAt === null)
    .sort(byRank);
  queue.push(...fresh);

  return queue;
}

export function applySwipe(
  current: StudiableWord,
  revealed: boolean,
  direction: 'left' | 'right',
  now = new Date(),
): WordProgress {
  const iso = now.toISOString();

  if (!revealed) {
    if (direction === 'right') {
      throw new Error('Right swipe is disabled before reveal');
    }
    const next = Math.min(
      MAX_KNOWLEDGE,
      current.knowledgeIndex + 2,
    ) as KnowledgeIndex;
    return { knowledgeIndex: next, lastReviewedAt: iso };
  }

  if (direction === 'left') {
    const next = Math.min(5, current.knowledgeIndex + 1) as KnowledgeIndex;
    return { knowledgeIndex: next, lastReviewedAt: iso };
  }

  const next = Math.max(0, current.knowledgeIndex - 1) as KnowledgeIndex;
  return { knowledgeIndex: next, lastReviewedAt: iso };
}
