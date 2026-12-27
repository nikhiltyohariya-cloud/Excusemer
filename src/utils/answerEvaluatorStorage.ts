export type EvaluatorSubject =
  | 'History'
  | 'Political Science'
  | 'Geography'
  | 'English Elective'
  | 'Physical Education';

export type EvaluatorModelId =
  | 'gemini-helium'
  | 'gemini-4-hydrogen'
  | 'gemini-3.5-flash-lite';

export const EVALUATOR_SUBJECTS: EvaluatorSubject[] = [
  'History',
  'Political Science',
  'Geography',
  'English Elective',
  'Physical Education',
];

export const EVALUATOR_MODELS: {
  id: EvaluatorModelId;
  label: string;
  note: string;
}[] = [
  {
    id: 'gemini-helium',
    label: 'Gemini Helium (Default)',
    note: 'Fast, accurate vision & strict CBSE rubric grading',
  },
  {
    id: 'gemini-4-hydrogen',
    label: 'Gemini 4 Hydrogen',
    note: 'Strong analytical depth for 6 & 8 mark answers',
  },
  {
    id: 'gemini-3.5-flash-lite',
    label: 'Gemini 3.5 Flash Lite',
    note: 'Quickest response for rapid self-checks',
  },
];

export interface EvaluatorBreakdown {
  contentAccuracy: string;
  structurePresentation: string;
  completeness: string;
}

export interface EvaluatorResult {
  transcription: string;
  marksAwarded: number;
  maxMarks: number;
  breakdown: EvaluatorBreakdown;
  strengths: string[];
  gaps: string[];
  howToGetFullMarks: string;
  shortQuestionSummary: string;
  keyMistakeShort: string;
  areaToImproveShort: string;
}

export interface SavedEvaluatedAnswer {
  id: string;
  questionId?: string;
  dateISO: string; // YYYY-MM-DD
  timestampISO: string;
  subject: EvaluatorSubject;
  question: string;
  thumbDataUrl?: string;
  result: EvaluatorResult;
}

export interface PreparedPhotoPayload {
  apiBase64: string;
  apiMimeType: string;
  previewUrl: string;
  thumbDataUrl: string;
  fileName: string;
}

const TRACKER_KEY = 'vvv_cbse_evaluator_tracker_v1';
const MODEL_KEY = 'vvv_cbse_evaluator_model_v1';
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_SOURCE_BYTES = 12 * 1024 * 1024;
const API_MAX_DIM = 1600;
const THUMB_MAX_DIM = 220;

export function getScorePercentage(marksAwarded: number, maxMarks: number): number {
  if (!Number.isFinite(maxMarks) || maxMarks <= 0) return 0;
  return Math.round((marksAwarded / maxMarks) * 100);
}

export function getScoreColorClasses(percent: number): {
  badge: string;
  text: string;
  bar: string;
  label: string;
} {
  if (percent >= 80) {
    return {
      badge:
        'border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
      text: 'text-emerald-700 dark:text-emerald-400',
      bar: 'bg-emerald-600 dark:bg-emerald-400',
      label: 'Board Ready',
    };
  }
  if (percent >= 50) {
    return {
      badge:
        'border-amber-500/55 bg-amber-500/15 text-amber-800 dark:text-amber-300',
      text: 'text-amber-700 dark:text-amber-400',
      bar: 'bg-amber-500',
      label: 'Needs Polish',
    };
  }
  return {
    badge:
      'border-rose-500/55 bg-rose-500/15 text-rose-800 dark:text-rose-300',
    text: 'text-rose-700 dark:text-rose-400',
    bar: 'bg-rose-600',
    label: 'Major Gaps',
  };
}

export function loadEvaluatorModel(): EvaluatorModelId {
  try {
    const raw = localStorage.getItem(MODEL_KEY);
    if (
      raw === 'gemini-helium' ||
      raw === 'gemini-4-hydrogen' ||
      raw === 'gemini-3.5-flash-lite'
    ) {
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  return 'gemini-helium';
}

export function saveEvaluatorModel(model: EvaluatorModelId): void {
  try {
    localStorage.setItem(MODEL_KEY, model);
  } catch {
    // ignore storage errors
  }
}

export async function prepareUploadImage(file: File): Promise<PreparedPhotoPayload> {
  if (!ALLOWED_MIME.has(file.type.toLowerCase())) {
    throw new Error('Please upload a JPG, PNG, or WebP photo of your answer.');
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new Error('Image is too large (max 12 MB). Choose a smaller photo.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not decode image file.'));
    el.src = dataUrl;
  });

  // High-res image for accurate handwriting OCR by Gemini Vision
  const apiScale = Math.min(1, API_MAX_DIM / Math.max(img.width, img.height));
  const apiCanvas = document.createElement('canvas');
  apiCanvas.width = Math.max(1, Math.round(img.width * apiScale));
  apiCanvas.height = Math.max(1, Math.round(img.height * apiScale));
  const apiCtx = apiCanvas.getContext('2d');
  if (!apiCtx) throw new Error('Canvas image processing is unavailable.');
  apiCtx.drawImage(img, 0, 0, apiCanvas.width, apiCanvas.height);

  let previewUrl = apiCanvas.toDataURL('image/jpeg', 0.85);
  let apiBase64 = previewUrl.slice(previewUrl.indexOf(',') + 1);
  if (apiBase64.length > 6_500_000) {
    previewUrl = apiCanvas.toDataURL('image/jpeg', 0.65);
    apiBase64 = previewUrl.slice(previewUrl.indexOf(',') + 1);
  }

  // Tiny thumbnail for localStorage persistence so quota is never exceeded
  const thumbScale = Math.min(1, THUMB_MAX_DIM / Math.max(img.width, img.height));
  const thumbCanvas = document.createElement('canvas');
  thumbCanvas.width = Math.max(1, Math.round(img.width * thumbScale));
  thumbCanvas.height = Math.max(1, Math.round(img.height * thumbScale));
  const thumbCtx = thumbCanvas.getContext('2d');
  const thumbDataUrl = thumbCtx
    ? (thumbCtx.drawImage(img, 0, 0, thumbCanvas.width, thumbCanvas.height),
      thumbCanvas.toDataURL('image/jpeg', 0.6))
    : '';

  return {
    apiBase64,
    apiMimeType: 'image/jpeg',
    previewUrl,
    thumbDataUrl,
    fileName: file.name || 'handwritten-answer.jpg',
  };
}

export async function evaluateHandwrittenAnswer(payload: {
  subject: EvaluatorSubject;
  maxMarks: number;
  question: string;
  model: EvaluatorModelId;
  studentAnswer?: string;
  markingScheme?: string;
  imageBase64?: string;
  imageMimeType?: string;
}): Promise<EvaluatorResult> {
  const res = await fetch('/api/evaluate-answer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    // non-JSON response
  }

  if (!res.ok) {
    const msg =
      data &&
      typeof data === 'object' &&
      'error' in data &&
      typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : 'Network or server error while evaluating answer.';
    throw new Error(msg);
  }

  return data as EvaluatorResult;
}

function isValidRecord(item: unknown): item is SavedEvaluatedAnswer {
  if (!item || typeof item !== 'object') return false;
  const r = item as Partial<SavedEvaluatedAnswer>;
  return (
    typeof r.id === 'string' &&
    typeof r.dateISO === 'string' &&
    typeof r.subject === 'string' &&
    typeof r.question === 'string' &&
    Boolean(r.result) &&
    typeof r.result?.marksAwarded === 'number' &&
    typeof r.result?.maxMarks === 'number' &&
    Boolean(r.result?.breakdown)
  );
}

export function loadEvaluatedAnswers(): SavedEvaluatedAnswer[] {
  try {
    const raw = localStorage.getItem(TRACKER_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidRecord);
  } catch {
    return [];
  }
}

export function saveEvaluatedAnswers(items: SavedEvaluatedAnswer[]): {
  savedWithoutThumbs?: boolean;
} {
  try {
    localStorage.setItem(TRACKER_KEY, JSON.stringify(items));
    return {};
  } catch {
    // Quota fallback: strip thumbnails so text evaluations are permanently preserved
    try {
      const textOnly = items.map(({ thumbDataUrl: _drop, ...rest }) => rest);
      localStorage.setItem(TRACKER_KEY, JSON.stringify(textOnly));
      return { savedWithoutThumbs: true };
    } catch {
      return {};
    }
  }
}

export interface TrackerCumulativeStats {
  totalAnswers: number;
  avgScorePercent: number;
  highestSubject: string;
  highestSubjectAvg: number;
  mostCommonWeakSpot: string;
  mostCommonWeakSpotCount: number;
}

export function computeTrackerStats(
  items: SavedEvaluatedAnswer[]
): TrackerCumulativeStats {
  if (items.length === 0) {
    return {
      totalAnswers: 0,
      avgScorePercent: 0,
      highestSubject: '—',
      highestSubjectAvg: 0,
      mostCommonWeakSpot: '—',
      mostCommonWeakSpotCount: 0,
    };
  }

  let totalPct = 0;
  const subjMap = new Map<string, { sumPct: number; count: number }>();
  const weakFreq = new Map<string, { label: string; count: number }>();

  for (const item of items) {
    const pct = getScorePercentage(item.result.marksAwarded, item.result.maxMarks);
    totalPct += pct;

    const existingSubj = subjMap.get(item.subject) ?? { sumPct: 0, count: 0 };
    existingSubj.sumPct += pct;
    existingSubj.count += 1;
    subjMap.set(item.subject, existingSubj);

    const rawTag = (item.result.areaToImproveShort || item.result.keyMistakeShort || '').trim();
    if (rawTag) {
      const norm = rawTag.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
      if (norm) {
        const prev = weakFreq.get(norm) ?? { label: rawTag, count: 0 };
        prev.count += 1;
        weakFreq.set(norm, prev);
      }
    }
  }

  let highestSubject = '—';
  let highestSubjectAvg = -1;
  for (const [subj, data] of subjMap.entries()) {
    const avg = Math.round(data.sumPct / data.count);
    if (avg > highestSubjectAvg) {
      highestSubjectAvg = avg;
      highestSubject = subj;
    }
  }

  let mostCommonWeakSpot = '—';
  let mostCommonWeakSpotCount = 0;
  for (const entry of weakFreq.values()) {
    if (entry.count > mostCommonWeakSpotCount) {
      mostCommonWeakSpotCount = entry.count;
      mostCommonWeakSpot = entry.label;
    }
  }

  return {
    totalAnswers: items.length,
    avgScorePercent: Math.round(totalPct / items.length),
    highestSubject,
    highestSubjectAvg: Math.max(0, highestSubjectAvg),
    mostCommonWeakSpot,
    mostCommonWeakSpotCount,
  };
}

function csvCell(value: string | number): string {
  let str = String(value ?? '');
  // Guard against spreadsheet formula injection
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export function exportTrackerToCsv(items: SavedEvaluatedAnswer[]): void {
  const headers = [
    '#',
    'Date',
    'Subject',
    'Question Summary',
    'Marks Awarded',
    'Max Marks',
    'Percent',
    'Key Mistake / Gap',
    'Area to Improve',
    'Full Question',
  ];
  const rows = items.map((item, idx) => [
    csvCell(idx + 1),
    csvCell(item.dateISO),
    csvCell(item.subject),
    csvCell(item.result.shortQuestionSummary),
    csvCell(item.result.marksAwarded),
    csvCell(item.result.maxMarks),
    csvCell(`${getScorePercentage(item.result.marksAwarded, item.result.maxMarks)}%`),
    csvCell(item.result.keyMistakeShort),
    csvCell(item.result.areaToImproveShort),
    csvCell(item.question),
  ]);

  const csvContent = [headers.map(csvCell).join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `CBSE-Answer-Tracker-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportTrackerToJson(items: SavedEvaluatedAnswer[]): void {
  const blob = new Blob([JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), items }, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `CBSE-Answer-Tracker-Backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export function parseImportedTrackerJson(rawJson: string): SavedEvaluatedAnswer[] {
  const parsed = JSON.parse(rawJson) as unknown;
  const rawList = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as { items?: unknown }).items)
    ? (parsed as { items: unknown[] }).items
    : null;
  if (!rawList) {
    throw new Error('Invalid backup JSON: expected an array of evaluated answers.');
  }
  const valid = rawList.filter(isValidRecord);
  if (valid.length === 0 && rawList.length > 0) {
    throw new Error('No valid evaluation records found in this JSON file.');
  }
  return valid;
}
