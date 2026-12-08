import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import words from '../data/words.json';
import { exportProgressCsv, importProgressCsv } from '../lib/csv';
import { applySwipe, buildQueue } from '../lib/queue';
import { loadProgress, replaceProgress, upsertProgress } from '../lib/storage';
import type { ProgressMap, StudiableWord, WordEntry } from '../types';

const CORPUS = words as WordEntry[];

export function useVocabSession() {
  const [progress, setProgress] = useState<ProgressMap>({});
  const [ready, setReady] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [queue, setQueue] = useState<StudiableWord[]>([]);

  const rebuild = useCallback((nextProgress: ProgressMap) => {
    setQueue(buildQueue(CORPUS, nextProgress));
    setRevealed(false);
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
    setRevealed(true);
  }, []);

  const commitSwipe = useCallback(
    async (direction: 'left' | 'right') => {
      if (!current) return;
      if (!revealed && direction === 'right') return;

      const next = applySwipe(current, revealed, direction);
      const updated = await upsertProgress(progress, current.id, next);
      setProgress(updated);
      rebuild(updated);
    },
    [current, progress, rebuild, revealed],
  );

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
    onSwipeLeft: () => void commitSwipe('left'),
    onSwipeRight: () => void commitSwipe('right'),
    onExport,
    onImport,
  };
}
