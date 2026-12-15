import {
  createDefaultPreBoard2Days,
  PreBoardDay,
  VVV_SUBJECTS,
  VvvSubjectId,
} from '../data/preboard2Data';

const VVV_KEYS = {
  PREBOARD_DAYS: 'vvv_preboard2_days_v1',
  EXAM_CONFIG: 'vvv_preboard2_exam_v1',
  STREAK: 'vvv_study_streak_v1',
  PYQ_TALLY: 'vvv_pyq_tally_v1',
  GRAMMAR_PROGRESS: 'vvv_grammar_progress_v1',
} as const;

export interface PreBoardExamConfig {
  examTitle: string;
  examDateISO: string; // YYYY-MM-DD (default: '2027-01-14')
}

export interface StudyStreakState {
  activeDates: string[]; // Array of 'YYYY-MM-DD'
  bestStreak: number;
}

export interface SubjectPyqTallyEntry {
  solved: number;
  target: number;
}

export type SubjectPyqTally = Record<VvvSubjectId, SubjectPyqTallyEntry>;

export interface GrammarProgressState {
  masteredRuleIds: string[];
  answeredDrills: Record<string, { selectedIndex: number; isCorrect: boolean }>;
  checkedFormats: string[];
}

export function getLocalTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadPreBoardDays(): PreBoardDay[] {
  try {
    const raw = localStorage.getItem(VVV_KEYS.PREBOARD_DAYS);
    if (!raw) return createDefaultPreBoard2Days();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length === 30) {
      return parsed as PreBoardDay[];
    }
  } catch {
    // ignore storage errors
  }
  return createDefaultPreBoard2Days();
}

export function savePreBoardDays(days: PreBoardDay[]): void {
  try {
    localStorage.setItem(VVV_KEYS.PREBOARD_DAYS, JSON.stringify(days));
  } catch {
    // ignore
  }
}

export function loadExamConfig(): PreBoardExamConfig {
  try {
    const raw = localStorage.getItem(VVV_KEYS.EXAM_CONFIG);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.examDateISO && parsed?.examTitle) {
        return parsed as PreBoardExamConfig;
      }
    }
  } catch {
    // ignore
  }
  return {
    examTitle: '2nd Pre-Board Examination',
    examDateISO: '2027-01-14',
  };
}

export function saveExamConfig(cfg: PreBoardExamConfig): void {
  try {
    localStorage.setItem(VVV_KEYS.EXAM_CONFIG, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}

export function loadStudyStreak(): StudyStreakState {
  try {
    const raw = localStorage.getItem(VVV_KEYS.STREAK);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed?.activeDates)) {
        return {
          activeDates: parsed.activeDates,
          bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
        };
      }
    }
  } catch {
    // ignore
  }
  return { activeDates: [], bestStreak: 0 };
}

export function saveStudyStreak(state: StudyStreakState): void {
  try {
    localStorage.setItem(VVV_KEYS.STREAK, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function computeCurrentStreak(activeDates: string[], todayISO = getLocalTodayISO()): number {
  if (activeDates.length === 0) return 0;
  const set = new Set(activeDates);

  const shiftDate = (iso: string, deltaDays: number): string => {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
    return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(
      dt.getUTCDate()
    ).padStart(2, '0')}`;
  };

  let cursor = set.has(todayISO) ? todayISO : shiftDate(todayISO, -1);
  if (!set.has(cursor)) return 0;

  let streak = 0;
  while (set.has(cursor)) {
    streak += 1;
    cursor = shiftDate(cursor, -1);
  }
  return streak;
}

export function recordStudyActivityToday(prev: StudyStreakState): StudyStreakState {
  const today = getLocalTodayISO();
  const nextDates = prev.activeDates.includes(today)
    ? prev.activeDates
    : [...prev.activeDates, today].sort();
  const current = computeCurrentStreak(nextDates, today);
  return {
    activeDates: nextDates,
    bestStreak: Math.max(prev.bestStreak, current),
  };
}

export function createDefaultPyqTally(): SubjectPyqTally {
  return VVV_SUBJECTS.reduce((acc, subj) => {
    acc[subj.id] = { solved: 0, target: subj.defaultPyqTarget };
    return acc;
  }, {} as SubjectPyqTally);
}

export function loadPyqTally(): SubjectPyqTally {
  const defaults = createDefaultPyqTally();
  try {
    const raw = localStorage.getItem(VVV_KEYS.PYQ_TALLY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    for (const subj of VVV_SUBJECTS) {
      const item = parsed?.[subj.id];
      if (item && typeof item.solved === 'number' && typeof item.target === 'number') {
        defaults[subj.id] = {
          solved: Math.max(0, item.solved),
          target: Math.max(10, item.target),
        };
      }
    }
  } catch {
    // ignore
  }
  return defaults;
}

export function savePyqTally(tally: SubjectPyqTally): void {
  try {
    localStorage.setItem(VVV_KEYS.PYQ_TALLY, JSON.stringify(tally));
  } catch {
    // ignore
  }
}

export function loadGrammarProgress(): GrammarProgressState {
  try {
    const raw = localStorage.getItem(VVV_KEYS.GRAMMAR_PROGRESS);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        masteredRuleIds: Array.isArray(parsed?.masteredRuleIds) ? parsed.masteredRuleIds : [],
        answeredDrills:
          parsed?.answeredDrills && typeof parsed.answeredDrills === 'object'
            ? parsed.answeredDrills
            : {},
        checkedFormats: Array.isArray(parsed?.checkedFormats) ? parsed.checkedFormats : [],
      };
    }
  } catch {
    // ignore
  }
  return {
    masteredRuleIds: [],
    answeredDrills: {},
    checkedFormats: [],
  };
}

export function saveGrammarProgress(state: GrammarProgressState): void {
  try {
    localStorage.setItem(VVV_KEYS.GRAMMAR_PROGRESS, JSON.stringify(state));
  } catch {
    // ignore
  }
}
