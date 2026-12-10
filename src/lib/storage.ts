import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEY } from './constants';
import type { ProgressMap, WordProgress } from '../types';

export async function loadProgress(): Promise<ProgressMap> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as ProgressMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export async function saveProgress(progress: ProgressMap): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export async function upsertProgress(
  progress: ProgressMap,
  wordId: string,
  next: WordProgress,
): Promise<ProgressMap> {
  const updated = { ...progress, [wordId]: next };
  await saveProgress(updated);
  return updated;
}

export async function replaceProgress(progress: ProgressMap): Promise<void> {
  await saveProgress(progress);
}

/** Restores one word's progress to a prior value (e.g. swipe undo). */
export async function restoreWordProgress(
  progress: ProgressMap,
  wordId: string,
  before: WordProgress,
  hadStoredEntry: boolean,
): Promise<ProgressMap> {
  const updated = { ...progress };
  if (hadStoredEntry) {
    updated[wordId] = before;
  } else {
    delete updated[wordId];
  }
  await saveProgress(updated);
  return updated;
}
