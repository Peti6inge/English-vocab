import assert from 'node:assert/strict';
import { applySwipe, buildQueue } from '../src/lib/queue';
import type { ProgressMap, WordEntry } from '../src/types';

const words: WordEntry[] = [
  { id: '1', word: 'the', rank: 1, translationFr: 'le', example: 'The end.' },
  { id: '2', word: 'be', rank: 2, translationFr: 'être', example: 'Be kind.' },
  { id: '3', word: 'and', rank: 3, translationFr: 'et', example: 'You and I.' },
  { id: '4', word: 'of', rank: 4, translationFr: 'de', example: 'Cup of tea.' },
  { id: '5', word: 'a', rank: 5, translationFr: 'un', example: 'A day.' },
];

const hours = (h: number) => h * 60 * 60 * 1000;
const now = Date.parse('2026-01-01T12:00:00.000Z');

function isoAgo(ms: number) {
  return new Date(now - ms).toISOString();
}

const progress: ProgressMap = {
  '1': { knowledgeIndex: 5, lastReviewedAt: isoAgo(hours(1000)) },
  '2': { knowledgeIndex: 4, lastReviewedAt: isoAgo(hours(400)) }, // due (>384h)
  '3': { knowledgeIndex: 1, lastReviewedAt: isoAgo(hours(30)) }, // due (>24h)
  '4': { knowledgeIndex: 0, lastReviewedAt: isoAgo(hours(9)) }, // due (>8h)
  '5': { knowledgeIndex: 0, lastReviewedAt: null },
};

const queue = buildQueue(words, progress, now);
assert.deepEqual(
  queue.map((w) => w.id),
  ['2', '3', '4', '5'],
  'queue order should be due4, due1, due0, then null0; index5 excluded',
);

const immediate = applySwipe(
  { ...words[4], knowledgeIndex: 0, lastReviewedAt: null },
  false,
  'left',
  new Date(now),
);
assert.equal(immediate.knowledgeIndex, 2, 'pre-reveal left adds +2 from index 0');

const preRevealCapped = applySwipe(
  { ...words[1], knowledgeIndex: 4, lastReviewedAt: isoAgo(hours(400)) },
  false,
  'left',
  new Date(now),
);
assert.equal(preRevealCapped.knowledgeIndex, 5, 'pre-reveal left is capped at max');

const afterRevealUp = applySwipe(
  { ...words[3], knowledgeIndex: 0, lastReviewedAt: isoAgo(hours(9)) },
  true,
  'left',
  new Date(now),
);
assert.equal(afterRevealUp.knowledgeIndex, 1);

const afterRevealDown = applySwipe(
  { ...words[2], knowledgeIndex: 1, lastReviewedAt: isoAgo(hours(30)) },
  true,
  'right',
  new Date(now),
);
assert.equal(afterRevealDown.knowledgeIndex, 0);

assert.throws(() =>
  applySwipe(
    { ...words[4], knowledgeIndex: 0, lastReviewedAt: null },
    false,
    'right',
    new Date(now),
  ),
);

console.log('queue tests passed');
