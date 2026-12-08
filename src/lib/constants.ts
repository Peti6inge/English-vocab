/** Ebbinghaus-inspired review delays in hours. */
export const REVIEW_DELAYS_HOURS = {
  0: 8,
  1: 24,
  2: 72,
  3: 168,
  4: 384,
} as const;

export const MAX_KNOWLEDGE = 5;
export const MIN_KNOWLEDGE = 0;

export const STORAGE_KEY = 'lexis.progress.v1';

export const APP_NAME = 'Lexis';
