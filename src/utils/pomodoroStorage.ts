import { CoreSubjectId } from '../types';

export type StudyTimerMode = 'pomodoro' | 'countdown' | 'stopwatch';
export type PomodoroPhase = 'focus' | 'shortBreak' | 'longBreak';
export type PomodoroPresetId = 'classic' | 'deep' | 'sprint' | 'custom';
export type PomodoroSubjectTag = CoreSubjectId | 'general';

export interface PomodoroSettings {
  mode: StudyTimerMode;
  presetId: PomodoroPresetId;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  cyclesBeforeLongBreak: number;
  countdownMinutes: number;
  dailyGoalMinutes: number;
  soundEnabled: boolean;
  autoStartNext: boolean;
  subjectTag: PomodoroSubjectTag;
}

export interface PomodoroSessionRecord {
  id: string;
  mode?: StudyTimerMode;
  subjectTag: PomodoroSubjectTag;
  taskLabel: string;
  focusMinutes: number;
  completedAt: string; // ISO string
  dateKey: string; // YYYY-MM-DD local date
}

export interface PomodoroPersistedData {
  settings: PomodoroSettings;
  sessions: PomodoroSessionRecord[];
}

export const POMODORO_PRESETS: Record<
  Exclude<PomodoroPresetId, 'custom'>,
  {
    id: Exclude<PomodoroPresetId, 'custom'>;
    label: string;
    subtitle: string;
    focusMinutes: number;
    shortBreakMinutes: number;
    longBreakMinutes: number;
    cyclesBeforeLongBreak: number;
  }
> = {
  classic: {
    id: 'classic',
    label: '25 / 5 Classic',
    subtitle: 'Traditional Pomodoro',
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    cyclesBeforeLongBreak: 4,
  },
  deep: {
    id: 'deep',
    label: '50 / 10 Deep',
    subtitle: '2-Hr Board Block',
    focusMinutes: 50,
    shortBreakMinutes: 10,
    longBreakMinutes: 20,
    cyclesBeforeLongBreak: 4,
  },
  sprint: {
    id: 'sprint',
    label: '15 / 3 Sprint',
    subtitle: 'Quick Capsules & MCQs',
    focusMinutes: 15,
    shortBreakMinutes: 3,
    longBreakMinutes: 10,
    cyclesBeforeLongBreak: 4,
  },
};

export const STUDY_SUBJECT_OPTIONS: {
  id: PomodoroSubjectTag;
  label: string;
  shortLabel: string;
  barClass: string;
}[] = [
  { id: 'general', label: 'General Study', shortLabel: 'General', barClass: 'bg-slate-600 dark:bg-slate-400' },
  { id: 'his', label: 'History (027)', shortLabel: 'History', barClass: 'bg-amber-600 dark:bg-amber-500' },
  { id: 'pol', label: 'Political Science (028)', shortLabel: 'Pol. Science', barClass: 'bg-indigo-600 dark:bg-indigo-500' },
  { id: 'geo', label: 'Geography (029)', shortLabel: 'Geography', barClass: 'bg-emerald-600 dark:bg-emerald-500' },
  { id: 'eng', label: 'English Elective (001)', shortLabel: 'English Elec.', barClass: 'bg-rose-600 dark:bg-rose-500' },
  { id: 'pe', label: 'Physical Education (048)', shortLabel: 'Physical Ed.', barClass: 'bg-sky-600 dark:bg-sky-500' },
];

const STORAGE_KEY = 'cbse2027_pomodoro_v1';

export const DEFAULT_POMODORO_SETTINGS: PomodoroSettings = {
  mode: 'pomodoro',
  presetId: 'classic',
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  cyclesBeforeLongBreak: 4,
  countdownMinutes: 60,
  dailyGoalMinutes: 240, // 4 hours/day (2 x 2-hr slots)
  soundEnabled: true,
  autoStartNext: false,
  subjectTag: 'general',
};

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadPomodoroData(): PomodoroPersistedData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { settings: { ...DEFAULT_POMODORO_SETTINGS }, sessions: [] };
    }
    const parsed = JSON.parse(raw) as Partial<PomodoroPersistedData>;
    const rawMode = parsed.settings?.mode;
    const mode: StudyTimerMode =
      rawMode === 'countdown' || rawMode === 'stopwatch' ? rawMode : 'pomodoro';

    const settings: PomodoroSettings = {
      ...DEFAULT_POMODORO_SETTINGS,
      ...(parsed.settings ?? {}),
      mode,
      focusMinutes: Math.max(1, Math.min(180, Number(parsed.settings?.focusMinutes) || 25)),
      shortBreakMinutes: Math.max(
        1,
        Math.min(60, Number(parsed.settings?.shortBreakMinutes) || 5)
      ),
      longBreakMinutes: Math.max(
        1,
        Math.min(60, Number(parsed.settings?.longBreakMinutes) || 15)
      ),
      cyclesBeforeLongBreak: Math.max(
        2,
        Math.min(8, Number(parsed.settings?.cyclesBeforeLongBreak) || 4)
      ),
      countdownMinutes: Math.max(
        1,
        Math.min(240, Number(parsed.settings?.countdownMinutes) || 60)
      ),
      dailyGoalMinutes: Math.max(
        15,
        Math.min(720, Number(parsed.settings?.dailyGoalMinutes) || 240)
      ),
    };
    const sessions = Array.isArray(parsed.sessions) ? parsed.sessions.slice(0, 150) : [];
    return { settings, sessions };
  } catch {
    return { settings: { ...DEFAULT_POMODORO_SETTINGS }, sessions: [] };
  }
}

export function savePomodoroData(data: PomodoroPersistedData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota errors gracefully
  }
}
