import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import words from '../data/words.json';
import { exportProgressCsv, importProgressCsv } from '../lib/csv';
import { applySwipe, buildQueue } from '../lib/queue';
import { loadProgress, replaceProgress, restoreWordProgress, upsertProgress } from '../lib/storage';
import type { ProgressMap, StudiableWord, WordEntry, WordProgress } from '../types';

const CORPUS = words as WordEntry[];

type UndoSnapshot = {
  wordId: string;
  progressBefore: WordProgress;
  revealedBefore: boolean;
  hadStoredEntry: boolean;
};

const corpusById = new Map(CORPUS.map((w) => [w.id, w]));

export function useVocabSession() {
  const [progress, setProgress] = useState<ProgressMap>({});
  const [ready, setReady] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [queue, setQueue] = useState<StudiableWord[]>([]);
  const [undoSnapshot, setUndoSnapshot] = useState<UndoSnapshot | null>(null);

  const rebuild = useCallback((nextProgress: ProgressMap) => {
    setQueue(buildQueue(CORPUS, nextProgress));
    setRevealed(false);
    setUndoSnapshot(null);
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const loaded = await loadProgress();
      if (!mounted) return;
      setProgress(loaded);
      setQueue(buildQueue(CORPUS, loaded));
      setReady(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const current = queue[0] ?? null;

  const onReveal = useCallback(() => {
    setUndoSnapshot(null);
    setRevealed(true);
  }, []);

  const commitSwipe = useCallback(
    async (direction: 'left' | 'right') => {
      if (!current) return;
      if (!revealed && direction === 'right') return;

      setUndoSnapshot({
        wordId: current.id,
        progressBefore: {
          knowledgeIndex: current.knowledgeIndex,
          lastReviewedAt: current.lastReviewedAt,
        },
        revealedBefore: revealed,
        hadStoredEntry: current.id in progress,
      });

      const next = applySwipe(current, revealed, direction);
      const updated = await upsertProgress(progress, current.id, next);
      setProgress(updated);
      setQueue(buildQueue(CORPUS, updated));
      setRevealed(false);
    },
    [current, progress, revealed],
  );

  const undoLastSwipe = useCallback(async () => {
    if (!undoSnapshot) return;

    const entry = corpusById.get(undoSnapshot.wordId);
    if (!entry) {
      setUndoSnapshot(null);
      return;
    }

    const updated = await restoreWordProgress(
      progress,
      undoSnapshot.wordId,
      undoSnapshot.progressBefore,
      undoSnapshot.hadStoredEntry,
    );
    const restored: StudiableWord = { ...entry, ...undoSnapshot.progressBefore };
    const rest = buildQueue(CORPUS, updated).filter((w) => w.id !== restored.id);

    setProgress(updated);
    setQueue([restored, ...rest]);
    setRevealed(undoSnapshot.revealedBefore);
    setUndoSnapshot(null);
  }, [progress, undoSnapshot]);

  const onSwipeLeft = useCallback(async () => {
    await commitSwipe('left');
  }, [commitSwipe]);

  const onSwipeRight = useCallback(async () => {
    if (undoSnapshot && !revealed) {
      await undoLastSwipe();
      return;
    }
    await commitSwipe('right');
  }, [commitSwipe, revealed, undoLastSwipe, undoSnapshot]);

  const undoAvailable = Boolean(undoSnapshot) && !revealed;

  const onExport = useCallback(async () => {
    try {
      await exportProgressCsv(CORPUS, progress);
    } catch (error) {
      Alert.alert('Export impossible', error instanceof Error ? error.message : 'Erreur inconnue');
    }
  }, [progress]);

  const onImport = useCallback(async () => {
    try {
      const imported = await importProgressCsv();
      if (!imported) return;
      const merged: ProgressMap = { ...progress, ...imported };
      await replaceProgress(merged);
      setProgress(merged);
      rebuild(merged);
      Alert.alert('Import réussi', `${Object.keys(imported).length} entrées mises à jour.`);
    } catch (error) {
      Alert.alert('Import impossible', error instanceof Error ? error.message : 'Erreur inconnue');
    }
  }, [progress, rebuild]);

  const remaining = useMemo(() => queue.length, [queue.length]);

  return {
    ready,
    corpus: CORPUS,
    current,
    revealed,
    remaining,
    onReveal,
    onSwipeLeft,
    onSwipeRight,
    undoAvailable,
    onExport,
    onImport,
  };
}