import { AttemptRecord, QuestionStats } from '../types';

const KEYS = {
  THEME: 'cbse2027_theme',
  ATTEMPTS: 'cbse2027_attempts',
  BOOKMARKS: 'cbse2027_note_bookmarks',
  REVISED_CAPSULES: 'cbse2027_revised_capsules',
  QUESTION_STATS: 'cbse2027_question_stats',
} as const;

export function loadTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(KEYS.THEME);
    if (saved === 'dark' || saved === 'light') return saved;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(KEYS.THEME, theme);
  } catch {
    // ignore
  }
}

export function loadAttempts(): AttemptRecord[] {
  try {
    const raw = localStorage.getItem(KEYS.ATTEMPTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAttempts(attempts: AttemptRecord[]): void {
  try {
    localStorage.setItem(KEYS.ATTEMPTS, JSON.stringify(attempts));
  } catch {
    // ignore
  }
}

export function loadBookmarks(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.BOOKMARKS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBookmarks(ids: string[]): void {
  try {
    localStorage.setItem(KEYS.BOOKMARKS, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

export function loadRevisedCapsules(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.REVISED_CAPSULES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRevisedCapsules(ids: string[]): void {
  try {
    localStorage.setItem(KEYS.REVISED_CAPSULES, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

export function loadQuestionStats(): QuestionStats {
  try {
    const raw = localStorage.getItem(KEYS.QUESTION_STATS);
    if (!raw) return { seen: {}, missed: {} };
    const parsed = JSON.parse(raw);
    return {
      seen: parsed?.seen && typeof parsed.seen === 'object' ? parsed.seen : {},
      missed: parsed?.missed && typeof parsed.missed === 'object' ? parsed.missed : {},
    };
  } catch {
    return { seen: {}, missed: {} };
  }
}

export function saveQuestionStats(stats: QuestionStats): void {
  try {
    localStorage.setItem(KEYS.QUESTION_STATS, JSON.stringify(stats));
  } catch {
    // ignore
  }
}
