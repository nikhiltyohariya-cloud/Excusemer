import { STREAMS, StreamDaySeed, StreamDefinition, StreamId } from '../data/multiStreamData';

const KEYS = {
  lockedStream: 'vvv_ms_v2_locked_stream',
  streamProgress: 'vvv_ms_v2_stream_progress_95plus',
  streak: 'vvv_ms_v1_streak',
  grammar: 'vvv_ms_v1_grammar',
  timerSessions: 'vvv_ms_v2_timer_sessions',
  slot1NightMode: 'vvv_ms_v2_slot1_night_mode',
  customSlotSubjects: 'vvv_ms_v3_custom_slot_subjects_95plus',
  pyqSolverScores: 'vvv_pyq_solver_scores_v1',
  boardTargetPercent: 'vvv_pyq_target_percent_v1',
  boardPyqProgress: 'vvv_ms_v1_board_pyq_progress',
  chapterRevision: 'vvv_arts_chapter_revision_v1',
  mistakeBook: 'vvv_arts_mistake_book_v1',
} as const;

export interface PyqScoreLogEntry {
  id: string;
  streamId: StreamId;
  queueItemId?: string;
  dateISO: string;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  paperCode: string;
  marksObtained: number;
  maxMarks: number;
  percent: number;
  timeTakenMins: number;
  weakChapters: string[];
  mistakesNote: string;
  loggedAtISO: string;
}

export type CustomSlotSubjectsMap = Record<string, { slot1?: string; slot2?: string }>;

export interface StreamTimerSession {
  id: string;
  streamId: StreamId;
  subjectName: string;
  presetLabel: string;
  minutes: number;
  completedAtISO: string;
}

export type SlotCheckTriple = [boolean, boolean, boolean];

export interface StreamProgressData {
  slots: Record<string, SlotCheckTriple>;
  pyqCounts: Record<string, number>;
}

export type AllStreamsProgress = Record<StreamId, StreamProgressData>;

export interface MultiStreamStreakState {
  activeDates: string[]; // YYYY-MM-DD local dates
  bestStreak: number;
}

export interface GrammarLabQuizAnswer {
  selectedIndex: number;
  isCorrect: boolean;
}

export interface GrammarLabProgressState {
  learnedRuleIds: string[];
  quizAnswers: Record<string, GrammarLabQuizAnswer>;
}

export function getTodayLocalISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function slotKey(dayNumber: number, slotIndex: 1 | 2): string {
  return `${dayNumber}-s${slotIndex}`;
}

export function getSlotChecks(
  progress: StreamProgressData,
  dayNumber: number,
  slotIndex: 1 | 2
): SlotCheckTriple {
  const existing = progress.slots[slotKey(dayNumber, slotIndex)];
  if (
    Array.isArray(existing) &&
    existing.length === 3 &&
    typeof existing[0] === 'boolean' &&
    typeof existing[1] === 'boolean' &&
    typeof existing[2] === 'boolean'
  ) {
    return existing;
  }
  return [false, false, false];
}

export function createEmptyStreamProgress(streamId: StreamId): StreamProgressData {
  const stream = STREAMS[streamId];
  const pyqCounts: Record<string, number> = {};
  for (const subj of stream.subjects) {
    pyqCounts[subj.id] = 0;
  }
  return {
    slots: {},
    pyqCounts,
  };
}

export function createDefaultAllStreamsProgress(): AllStreamsProgress {
  return {
    arts: createEmptyStreamProgress('arts'),
  };
}

export function loadLockedStream(): StreamId | null {
  return 'arts';
}

export function saveLockedStream(streamId: StreamId): void {
  try {
    localStorage.setItem(KEYS.lockedStream, streamId);
  } catch {
    // ignore storage errors
  }
}

export function clearLockedStream(): void {
  try {
    localStorage.removeItem(KEYS.lockedStream);
  } catch {
    // ignore storage errors
  }
}

export function loadStreamTimerSessions(streamId: StreamId): StreamTimerSession[] {
  try {
    const raw = localStorage.getItem(`${KEYS.timerSessions}_${streamId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is StreamTimerSession =>
        item &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.subjectName === 'string' &&
        typeof item.minutes === 'number'
    );
  } catch {
    return [];
  }
}

export function saveStreamTimerSessions(
  streamId: StreamId,
  sessions: StreamTimerSession[]
): void {
  try {
    localStorage.setItem(`${KEYS.timerSessions}_${streamId}`, JSON.stringify(sessions.slice(0, 40)));
  } catch {
    // ignore storage errors
  }
}

export function loadAllStreamsProgress(): AllStreamsProgress {
  const fallback = createDefaultAllStreamsProgress();
  try {
    const raw = localStorage.getItem(KEYS.streamProgress);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AllStreamsProgress>;
    const ids: StreamId[] = ['arts'];
    const merged: AllStreamsProgress = createDefaultAllStreamsProgress();
    for (const id of ids) {
      const saved = parsed[id];
      if (saved && typeof saved === 'object') {
        const cleanSlots: Record<string, SlotCheckTriple> = {};
        if (saved.slots && typeof saved.slots === 'object') {
          for (const [k, v] of Object.entries(saved.slots)) {
            if (Array.isArray(v) && v.length === 3) {
              cleanSlots[k] = [Boolean(v[0]), Boolean(v[1]), Boolean(v[2])];
            }
          }
        }
        const cleanPyqs: Record<string, number> = { ...merged[id].pyqCounts };
        if (saved.pyqCounts && typeof saved.pyqCounts === 'object') {
          for (const subj of STREAMS[id].subjects) {
            const val = saved.pyqCounts[subj.id];
            if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
              cleanPyqs[subj.id] = Math.floor(val);
            }
          }
        }
        merged[id] = { slots: cleanSlots, pyqCounts: cleanPyqs };
      }
    }
    return merged;
  } catch {
    return fallback;
  }
}

export function saveAllStreamsProgress(progress: AllStreamsProgress): void {
  try {
    localStorage.setItem(KEYS.streamProgress, JSON.stringify(progress));
  } catch {
    // ignore storage errors
  }
}

export function loadMultiStreamStreak(): MultiStreamStreakState {
  try {
    const raw = localStorage.getItem(KEYS.streak);
    if (!raw) return { activeDates: [], bestStreak: 0 };
    const parsed = JSON.parse(raw) as Partial<MultiStreamStreakState>;
    return {
      activeDates: Array.isArray(parsed.activeDates)
        ? parsed.activeDates.filter((d): d is string => typeof d === 'string')
        : [],
      bestStreak:
        typeof parsed.bestStreak === 'number' && parsed.bestStreak >= 0
          ? parsed.bestStreak
          : 0,
    };
  } catch {
    return { activeDates: [], bestStreak: 0 };
  }
}

export function saveMultiStreamStreak(state: MultiStreamStreakState): void {
  try {
    localStorage.setItem(KEYS.streak, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

function addDaysISO(baseISO: string, deltaDays: number): string {
  const [y, m, d] = baseISO.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function computeCurrentStreak(activeDates: string[]): number {
  if (activeDates.length === 0) return 0;
  const set = new Set(activeDates);
  const today = getTodayLocalISO();
  const yesterday = addDaysISO(today, -1);

  let cursor = set.has(today) ? today : set.has(yesterday) ? yesterday : null;
  if (!cursor) return 0;

  let streak = 0;
  while (cursor && set.has(cursor)) {
    streak += 1;
    cursor = addDaysISO(cursor, -1);
  }
  return streak;
}

export function recordStudyActivityToday(
  state: MultiStreamStreakState
): MultiStreamStreakState {
  const today = getTodayLocalISO();
  const set = new Set(state.activeDates);
  set.add(today);
  const activeDates = Array.from(set).sort();
  const current = computeCurrentStreak(activeDates);
  return {
    activeDates,
    bestStreak: Math.max(state.bestStreak, current),
  };
}

export function getLast7DaysActivity(
  activeDates: string[]
): { dateISO: string; shortDay: string; active: boolean; isToday: boolean }[] {
  const set = new Set(activeDates);
  const today = getTodayLocalISO();
  const days: { dateISO: string; shortDay: string; active: boolean; isToday: boolean }[] = [];
  for (let offset = -6; offset <= 0; offset += 1) {
    const iso = addDaysISO(today, offset);
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    const shortDay = dt.toLocaleDateString('en-US', {
      weekday: 'short',
      timeZone: 'UTC',
    });
    days.push({
      dateISO: iso,
      shortDay: shortDay.slice(0, 2),
      active: set.has(iso),
      isToday: offset === 0,
    });
  }
  return days;
}

export function loadGrammarLabProgress(): GrammarLabProgressState {
  try {
    const raw = localStorage.getItem(KEYS.grammar);
    if (!raw) return { learnedRuleIds: [], quizAnswers: {} };
    const parsed = JSON.parse(raw) as Partial<GrammarLabProgressState>;
    const learnedRuleIds = Array.isArray(parsed.learnedRuleIds)
      ? parsed.learnedRuleIds.filter((id): id is string => typeof id === 'string')
      : [];
    const quizAnswers: Record<string, GrammarLabQuizAnswer> = {};
    if (parsed.quizAnswers && typeof parsed.quizAnswers === 'object') {
      for (const [qId, ans] of Object.entries(parsed.quizAnswers)) {
        if (
          ans &&
          typeof ans === 'object' &&
          typeof ans.selectedIndex === 'number' &&
          typeof ans.isCorrect === 'boolean'
        ) {
          quizAnswers[qId] = {
            selectedIndex: ans.selectedIndex,
            isCorrect: ans.isCorrect,
          };
        }
      }
    }
    return { learnedRuleIds, quizAnswers };
  } catch {
    return { learnedRuleIds: [], quizAnswers: {} };
  }
}

export function saveGrammarLabProgress(state: GrammarLabProgressState): void {
  try {
    localStorage.setItem(KEYS.grammar, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function getActiveDayForStream(stream: StreamDefinition): StreamDaySeed {
  const today = getTodayLocalISO();
  const exact = stream.days.find((d) => d.dateISO === today);
  if (exact) return exact;
  if (today < stream.days[0].dateISO) return stream.days[0];
  return stream.days[stream.days.length - 1];
}

export function computeStreamStats(streamId: StreamId, progress: StreamProgressData) {
  const stream = STREAMS[streamId];
  const totalSlots = stream.days.length * 2;
  const totalChecks = totalSlots * 3;
  let completedChecks = 0;
  let completedSlots = 0;

  for (const day of stream.days) {
    for (const slot of day.slots) {
      const checks = getSlotChecks(progress, day.dayNumber, slot.slotIndex);
      const count = checks.filter(Boolean).length;
      completedChecks += count;
      if (count === 3) completedSlots += 1;
    }
  }

  let totalPyqs = 0;
  let totalTargetPyqs = 0;
  for (const subj of stream.subjects) {
    totalPyqs += progress.pyqCounts[subj.id] ?? 0;
    totalTargetPyqs += subj.defaultTargetPyqs;
  }

  return {
    totalSlots,
    completedSlots,
    totalChecks,
    completedChecks,
    percent: totalChecks > 0 ? Math.round((completedChecks / totalChecks) * 100) : 0,
    totalPyqs,
    totalTargetPyqs,
  };
}

export function loadSlot1NightMode(): boolean {
  try {
    return localStorage.getItem(KEYS.slot1NightMode) === '1';
  } catch {
    return false;
  }
}

export function saveSlot1NightMode(isNight: boolean): void {
  try {
    localStorage.setItem(KEYS.slot1NightMode, isNight ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

export function loadCustomSlotSubjects(streamId: StreamId): CustomSlotSubjectsMap {
  try {
    const raw = localStorage.getItem(`${KEYS.customSlotSubjects}_${streamId}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as CustomSlotSubjectsMap;
  } catch {
    return {};
  }
}

export function saveCustomSlotSubjects(
  streamId: StreamId,
  map: CustomSlotSubjectsMap
): void {
  try {
    localStorage.setItem(`${KEYS.customSlotSubjects}_${streamId}`, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export function loadPyqSolverScores(streamId: StreamId): PyqScoreLogEntry[] {
  try {
    const raw = localStorage.getItem(`${KEYS.pyqSolverScores}_${streamId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is PyqScoreLogEntry =>
        item &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.marksObtained === 'number' &&
        typeof item.maxMarks === 'number'
    );
  } catch {
    return [];
  }
}

export function savePyqSolverScores(
  streamId: StreamId,
  entries: PyqScoreLogEntry[]
): void {
  try {
    localStorage.setItem(`${KEYS.pyqSolverScores}_${streamId}`, JSON.stringify(entries));
  } catch {
    // ignore storage errors
  }
}

export function loadBoardTargetPercent(): number {
  try {
    const raw = localStorage.getItem(KEYS.boardTargetPercent);
    if (!raw) return 95;
    const val = Number(raw);
    return Number.isFinite(val) && val >= 40 && val <= 100 ? Math.round(val) : 95;
  } catch {
    return 95;
  }
}

export function saveBoardTargetPercent(target: number): void {
  try {
    const clamped = Math.min(100, Math.max(40, Math.round(target)));
    localStorage.setItem(KEYS.boardTargetPercent, String(clamped));
  } catch {
    // ignore storage errors
  }
}

export interface BoardPyqProgressStore {
  mcqAnswers: Record<string, { selectedIndex: number; isCorrect: boolean }>;
  practicedSubjectiveIds: string[];
  subjectiveNeedsRevisionIds?: string[];
  notes: Record<string, string>;
}

export function loadPyqProgress(): BoardPyqProgressStore {
  try {
    const raw = localStorage.getItem(KEYS.boardPyqProgress);
    if (!raw) {
      return {
        mcqAnswers: {},
        practicedSubjectiveIds: [],
        subjectiveNeedsRevisionIds: [],
        notes: {},
      };
    }
    const parsed = JSON.parse(raw) as Partial<BoardPyqProgressStore>;
    return {
      mcqAnswers:
        parsed.mcqAnswers && typeof parsed.mcqAnswers === 'object' ? parsed.mcqAnswers : {},
      practicedSubjectiveIds: Array.isArray(parsed.practicedSubjectiveIds)
        ? parsed.practicedSubjectiveIds.filter((x): x is string => typeof x === 'string')
        : [],
      subjectiveNeedsRevisionIds: Array.isArray(parsed.subjectiveNeedsRevisionIds)
        ? parsed.subjectiveNeedsRevisionIds.filter((x): x is string => typeof x === 'string')
        : [],
      notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
    };
  } catch {
    return {
      mcqAnswers: {},
      practicedSubjectiveIds: [],
      subjectiveNeedsRevisionIds: [],
      notes: {},
    };
  }
}

export function savePyqProgress(store: BoardPyqProgressStore): void {
  try {
    localStorage.setItem(KEYS.boardPyqProgress, JSON.stringify(store));
  } catch {
    // ignore storage errors
  }
}

export interface ChapterRevisionProgressStore {
  checkedTopicIds: string[];
  reRevisionChapterIds: string[];
  chapterNotes: Record<string, string>;
}

export function loadChapterRevisionProgress(): ChapterRevisionProgressStore {
  try {
    const raw = localStorage.getItem(KEYS.chapterRevision);
    if (!raw) {
      return { checkedTopicIds: [], reRevisionChapterIds: [], chapterNotes: {} };
    }
    const parsed = JSON.parse(raw) as Partial<ChapterRevisionProgressStore>;
    return {
      checkedTopicIds: Array.isArray(parsed.checkedTopicIds)
        ? parsed.checkedTopicIds.filter((x): x is string => typeof x === 'string')
        : [],
      reRevisionChapterIds: Array.isArray(parsed.reRevisionChapterIds)
        ? parsed.reRevisionChapterIds.filter((x): x is string => typeof x === 'string')
        : [],
      chapterNotes:
        parsed.chapterNotes && typeof parsed.chapterNotes === 'object'
          ? parsed.chapterNotes
          : {},
    };
  } catch {
    return { checkedTopicIds: [], reRevisionChapterIds: [], chapterNotes: {} };
  }
}

export function saveChapterRevisionProgress(store: ChapterRevisionProgressStore): void {
  try {
    localStorage.setItem(KEYS.chapterRevision, JSON.stringify(store));
  } catch {
    // ignore storage errors
  }
}

export type MistakeSeverity = 'high' | 'medium' | 'low';

export interface ManualMistakeEntry {
  id: string;
  subjectId: string;
  chapterName: string;
  mistakeText: string;
  correctFix: string;
  severity: MistakeSeverity;
  tag: string;
  resolved: boolean;
  createdAtISO: string;
}

export interface MistakeBookStore {
  manualEntries: ManualMistakeEntry[];
  resolvedAutoIds: string[];
}

export function loadMistakeBook(): MistakeBookStore {
  try {
    const raw = localStorage.getItem(KEYS.mistakeBook);
    if (!raw) return { manualEntries: [], resolvedAutoIds: [] };
    const parsed = JSON.parse(raw) as Partial<MistakeBookStore>;
    return {
      manualEntries: Array.isArray(parsed.manualEntries)
        ? parsed.manualEntries.filter(
            (e): e is ManualMistakeEntry =>
              e &&
              typeof e === 'object' &&
              typeof e.id === 'string' &&
              typeof e.subjectId === 'string' &&
              typeof e.mistakeText === 'string'
          )
        : [],
      resolvedAutoIds: Array.isArray(parsed.resolvedAutoIds)
        ? parsed.resolvedAutoIds.filter((x): x is string => typeof x === 'string')
        : [],
    };
  } catch {
    return { manualEntries: [], resolvedAutoIds: [] };
  }
}

export function saveMistakeBook(store: MistakeBookStore): void {
  try {
    localStorage.setItem(KEYS.mistakeBook, JSON.stringify(store));
  } catch {
    // ignore storage errors
  }
}

