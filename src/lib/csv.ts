import { File, Paths } from 'expo-file-system';
import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import type { KnowledgeIndex, ProgressMap, WordEntry } from '../types';

const HEADER =
  'id,rank,word,translation_fr,example,knowledge_index,last_reviewed_at';

function escapeCsv(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      cells.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current);
  return cells;
}

export function buildCsv(words: WordEntry[], progress: ProgressMap): string {
  const rows = words.map((word) => {
    const p = progress[word.id] ?? { knowledgeIndex: 0, lastReviewedAt: null };
    return [
      word.id,
      String(word.rank),
      escapeCsv(word.word),
      escapeCsv(word.translationFr),
      escapeCsv(word.example),
      String(p.knowledgeIndex),
      p.lastReviewedAt ?? '',
    ].join(',');
  });
  return [HEADER, ...rows].join('\n') + '\n';
}

export function parseProgressCsv(csv: string): ProgressMap {
  const lines = csv
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return {};

  const header = parseCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
  const idIdx = header.indexOf('id');
  const indexIdx = header.indexOf('knowledge_index');
  const reviewIdx = header.indexOf('last_reviewed_at');

  if (idIdx < 0 || indexIdx < 0) {
    throw new Error('CSV invalide : colonnes id et knowledge_index requises');
  }

  const progress: ProgressMap = {};
  for (const line of lines.slice(1)) {
    const cells = parseCsvLine(line);
    const id = cells[idIdx]?.trim();
    if (!id) continue;

    const rawIndex = Number(cells[indexIdx] ?? 0);
    const knowledgeIndex = Math.min(
      5,
      Math.max(0, Number.isFinite(rawIndex) ? Math.trunc(rawIndex) : 0),
    ) as KnowledgeIndex;

    const rawReview = reviewIdx >= 0 ? cells[reviewIdx]?.trim() : '';
    const lastReviewedAt =
      rawReview && !Number.isNaN(Date.parse(rawReview)) ? new Date(rawReview).toISOString() : null;

    progress[id] = { knowledgeIndex, lastReviewedAt };
  }
  return progress;
}

export async function exportProgressCsv(
  words: WordEntry[],
  progress: ProgressMap,
): Promise<void> {
  const csv = buildCsv(words, progress);
  const stamp = new Date().toISOString().slice(0, 10);
  const file = new File(Paths.cache, `lexis-progress-${stamp}.csv`);
  file.create({ overwrite: true });
  await file.write(csv);

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    throw new Error('Partage de fichiers indisponible sur cet appareil');
  }
  await Sharing.shareAsync(file.uri, {
    mimeType: 'text/csv',
    dialogTitle: 'Exporter la progression Lexis',
    UTI: 'public.comma-separated-values-text',
  });
}

export async function importProgressCsv(): Promise<ProgressMap | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['text/csv', 'text/comma-separated-values', 'text/plain', '*/*'],
    copyToCacheDirectory: true,
    multiple: false,
  });

  if (result.canceled || !result.assets?.[0]) return null;

  const asset = result.assets[0];
  const file = new File(asset.uri);
  const text = await file.text();
  return parseProgressCsv(text);
}
