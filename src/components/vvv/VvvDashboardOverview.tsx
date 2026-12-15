import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  FileText,
  Flame,
  Layers,
  Minus,
  Plus,
  Timer,
} from 'lucide-react';
import {
  formatShortDate,
  PreBoardDay,
  VVV_SUBJECT_MAP,
  VVV_SUBJECTS,
  VvvSubjectId,
} from '../../data/preboard2Data';
import { GRAMMAR_DRILLS, GRAMMAR_RULES } from '../../data/englishGrammarData';
import { QuestionStats } from '../../types';
import { CORE_PAPERS } from '../../data/papers';
import {
  computeCurrentStreak,
  getLocalTodayISO,
  GrammarProgressState,
  PreBoardExamConfig,
  StudyStreakState,
  SubjectPyqTally,
} from '../../utils/vvvStorage';

export type VvvPrimaryTab = 'dashboard' | 'planner' | 'grammar';
export type VvvToolkitTab = 'timer' | 'papers' | 'notes' | 'capsules';

interface VvvDashboardOverviewProps {
  preBoardDays: PreBoardDay[];
  examConfig: PreBoardExamConfig;
  streakState: StudyStreakState;
  pyqTally: SubjectPyqTally;
  grammarProgress: GrammarProgressState;
  questionStats: QuestionStats;
  onUpdateExamConfig: (next: PreBoardExamConfig) => void;
  onTogglePreBoardTask: (dayNumber: number, taskId: string) => void;
  onAdjustPyqTally: (subjectId: VvvSubjectId, delta: number) => void;
  onUpdatePyqTarget: (subjectId: VvvSubjectId, target: number) => void;
  onCheckInToday: () => void;
  onNavigateTab: (tab: VvvPrimaryTab) => void;
  onOpenToolkit: (tool: VvvToolkitTab) => void;
}

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function getCountdownParts(examDateISO: string): CountdownParts {
  const [y, m, d] = examDateISO.split('-').map(Number);
  const target = new Date(y, (m || 1) - 1, d || 1, 9, 0, 0).getTime();
  const diff = target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, isPast: false };
}

function getLast7DaysISO(todayISO: string): { iso: string; shortDay: string }[] {
  const [y, m, d] = todayISO.split('-').map(Number);
  const result: { iso: string; shortDay: string }[] = [];
  for (let offset = -6; offset <= 0; offset += 1) {
    const dt = new Date(Date.UTC(y, m - 1, d + offset));
    const iso = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(
      dt.getUTCDate()
    ).padStart(2, '0')}`;
    const shortDay = dt.toLocaleDateString('en-US', { weekday: 'narrow', timeZone: 'UTC' });
    result.push({ iso, shortDay });
  }
  return result;
}

export function VvvDashboardOverview({
  preBoardDays,
  examConfig,
  streakState,
  pyqTally,
  grammarProgress,
  questionStats,
  onUpdateExamConfig,
  onTogglePreBoardTask,
  onAdjustPyqTally,
  onUpdatePyqTarget,
  onCheckInToday,
  onNavigateTab,
  onOpenToolkit,
}: VvvDashboardOverviewProps) {
  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    getCountdownParts(examConfig.examDateISO)
  );
  const [editingExam, setEditingExam] = useState(false);
  const [draftTitle, setDraftTitle] = useState(examConfig.examTitle);
  const [draftDate, setDraftDate] = useState(examConfig.examDateISO);
  const [editingTargetSubject, setEditingTargetSubject] = useState<VvvSubjectId | null>(null);
  const [draftTargetVal, setDraftTargetVal] = useState('80');

  useEffect(() => {
    setCountdown(getCountdownParts(examConfig.examDateISO));
    const id = window.setInterval(() => {
      setCountdown(getCountdownParts(examConfig.examDateISO));
    }, 1000);
    return () => window.clearInterval(id);
  }, [examConfig.examDateISO]);

  const todayISO = getLocalTodayISO();
  const checkedInToday = streakState.activeDates.includes(todayISO);
  const currentStreak = computeCurrentStreak(streakState.activeDates, todayISO);
  const last7Days = useMemo(() => getLast7DaysISO(todayISO), [todayISO]);

  // Determine active sprint day (matches today if within Dec 15 – Jan 13, else clamps cleanly)
  const activeDay = useMemo(() => {
    const exact = preBoardDays.find((d) => d.dateISO === todayISO);
    if (exact) return exact;
    if (todayISO < preBoardDays[0].dateISO) return preBoardDays[0];
    return preBoardDays[preBoardDays.length - 1];
  }, [preBoardDays, todayISO]);

  const activeDayDate = formatShortDate(activeDay.dateISO);
  const todayCompletedCount = activeDay.tasks.filter((t) => t.completed).length;
  const todayTotalCount = activeDay.tasks.length;
  const todayProgressPct =
    todayTotalCount > 0 ? Math.round((todayCompletedCount / todayTotalCount) * 100) : 0;

  // Overall 30-day sprint stats
  const sprintStats = useMemo(() => {
    let total = 0;
    let completed = 0;
    for (const day of preBoardDays) {
      total += day.tasks.length;
      completed += day.tasks.filter((t) => t.completed).length;
    }
    return {
      total,
      completed,
      pct: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  }, [preBoardDays]);

  // Combine manual PYQ tally with any questions solved inside the interactive Board Papers Arena
  const arenaSolvedBySubject = useMemo(() => {
    const counts: Record<VvvSubjectId, number> = { his: 0, pol: 0, geo: 0, eng: 0, pe: 0 };
    for (const paper of CORE_PAPERS) {
      const id = paper.id as VvvSubjectId;
      if (id in counts) {
        counts[id] = paper.questions.filter((q) => (questionStats.seen[q.id] ?? 0) > 0).length;
      }
    }
    return counts;
  }, [questionStats]);

  const totalPyqsSolved = VVV_SUBJECTS.reduce(
    (sum, s) => sum + pyqTally[s.id].solved + arenaSolvedBySubject[s.id],
    0
  );
  const totalPyqsTarget = VVV_SUBJECTS.reduce((sum, s) => sum + pyqTally[s.id].target, 0);
  const overallPyqPct =
    totalPyqsTarget > 0 ? Math.min(100, Math.round((totalPyqsSolved / totalPyqsTarget) * 100)) : 0;

  // Grammar summary
  const grammarAnswered = Object.keys(grammarProgress.answeredDrills).length;
  const grammarCorrect = Object.values(grammarProgress.answeredDrills).filter(
    (a) => a.isCorrect
  ).length;
  const grammarAccuracy =
    grammarAnswered > 0 ? Math.round((grammarCorrect / grammarAnswered) * 100) : 0;

  // SVG Ring Math (radius = 52)
  const ringRadius = 52;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - todayProgressPct / 100);

  const handleSaveExam = () => {
    if (!draftDate) return;
    onUpdateExamConfig({
      examTitle: draftTitle.trim() || '2nd Pre-Board Examination',
      examDateISO: draftDate,
    });
    setEditingExam(false);
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Row 1: Focal Hero Split — Countdown (Left 7 cols) + Daily Ring & Streak (Right 5 cols) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Countdown Card */}
        <div className="lg:col-span-7 rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#7A1222] dark:text-[#E5C158]">
                CBSE Class 12 Arts · Target Milestone
              </p>
              <h1 className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-wide text-[#1F080C] dark:text-[#FBF5E9]">
                {examConfig.examTitle}
              </h1>
              <p className="mt-1 text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                Exam Date: {formatShortDate(examConfig.examDateISO).fullLabel} · 9:00 AM
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setDraftTitle(examConfig.examTitle);
                setDraftDate(examConfig.examDateISO);
                setEditingExam((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 text-xs font-medium text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9] hover:bg-[#FAF7F2] dark:hover:bg-[#340A11] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{editingExam ? 'Cancel' : 'Edit Date'}</span>
            </button>
          </div>

          {editingExam && (
            <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-6">
                <label className="block text-xs font-medium text-[#5C3B40] dark:text-[#D5BFA8] mb-1">
                  Exam Title
                </label>
                <input
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#2B060B] text-sm text-[#1F080C] dark:text-[#FBF5E9] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-xs font-medium text-[#5C3B40] dark:text-[#D5BFA8] mb-1">
                  Exam Date
                </label>
                <input
                  type="date"
                  value={draftDate}
                  onChange={(e) => setDraftDate(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#2B060B] text-sm font-mono text-[#1F080C] dark:text-[#FBF5E9] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="button"
                  onClick={handleSaveExam}
                  className="w-full min-h-[42px] px-3 rounded-lg bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs font-semibold transition-colors cursor-pointer"
                >
                  Save
                </button>
              </div>
            </div>
          )}

          {/* Tabular Live Countdown Grid */}
          {countdown.isPast ? (
            <div className="py-4 border-y border-[#E5D8C5] dark:border-[#D4AF37]/20">
              <p className="font-display text-lg font-semibold text-[#7A1222] dark:text-[#E5C158]">
                Exam Day Has Arrived — Execute With Calm Precision
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-2 sm:gap-4 py-4 border-y border-[#E5D8C5] dark:border-[#D4AF37]/20">
              {(
                [
                  { label: 'Days', value: String(countdown.days).padStart(2, '0') },
                  { label: 'Hours', value: String(countdown.hours).padStart(2, '0') },
                  { label: 'Minutes', value: String(countdown.minutes).padStart(2, '0') },
                  { label: 'Seconds', value: String(countdown.seconds).padStart(2, '0') },
                ] as const
              ).map((unit) => (
                <div key={unit.label} className="text-center">
                  <div className="font-mono tabular-nums text-2xl sm:text-4xl font-semibold text-[#7A1222] dark:text-[#E5C158]">
                    {unit.value}
                  </div>
                  <div className="mt-1 text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 30-Day Pre-Board 2 Sprint Overall Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[#5C3B40] dark:text-[#D5BFA8]">
                Pre-Board 2 Sprint (Dec 15 – Jan 13)
              </span>
              <span className="font-mono tabular-nums font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
                {sprintStats.completed}/{sprintStats.total} tasks · {sprintStats.pct}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#EFE6D8] dark:bg-[#3B0C14] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#7A1222] dark:bg-[#D4AF37] transition-all duration-300"
                style={{ width: `${sprintStats.pct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Daily Progress Ring + Streak Counter Card */}
        <div className="lg:col-span-5 rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="grid grid-cols-2 gap-4 items-center">
            {/* Daily Progress Ring */}
            <div className="flex flex-col items-center">
              <div className="relative w-32 h-32">
                <svg viewBox="0 0 128 128" className="w-full h-full -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r={ringRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="9"
                    className="text-[#EFE6D8] dark:text-[#3B0C14]"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r={ringRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="text-[#7A1222] dark:text-[#D4AF37] transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-mono tabular-nums text-2xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                    {todayProgressPct}%
                  </span>
                  <span className="font-mono tabular-nums text-[11px] text-[#5C3B40] dark:text-[#D5BFA8]">
                    {todayCompletedCount}/{todayTotalCount} done
                  </span>
                </div>
              </div>
              <p className="mt-2 text-xs font-medium text-[#5C3B40] dark:text-[#D5BFA8]">
                Daily Progress · Day {activeDay.dayNumber}
              </p>
            </div>

            {/* Study Streak Counter */}
            <div className="flex flex-col items-start justify-center border-l border-[#E5D8C5] dark:border-[#D4AF37]/20 pl-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#7A1222] dark:text-[#E5C158]">
                <Flame className="w-4 h-4 shrink-0" />
                <span>Study Streak</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono tabular-nums text-3xl sm:text-4xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                  {currentStreak}
                </span>
                <span className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                  {currentStreak === 1 ? 'day' : 'days'}
                </span>
              </div>
              <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8] font-mono tabular-nums">
                Best: {Math.max(streakState.bestStreak, currentStreak)}d · Total:{' '}
                {streakState.activeDates.length}d
              </p>
              <button
                type="button"
                onClick={onCheckInToday}
                disabled={checkedInToday}
                className={`min-h-[40px] w-full px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  checkedInToday
                    ? 'border border-emerald-600/35 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300 cursor-default'
                    : 'bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306]'
                }`}
              >
                {checkedInToday ? 'Checked In Today' : 'Log Today Check-In'}
              </button>
            </div>
          </div>

          {/* 7-Day Activity Cadence */}
          <div className="pt-3 border-t border-[#E5D8C5] dark:border-[#D4AF37]/20">
            <div className="flex items-center justify-between text-xs text-[#5C3B40] dark:text-[#D5BFA8] mb-2">
              <span>Last 7 Days Cadence</span>
              <span>{checkedInToday ? 'Active today' : 'Pending check-in'}</span>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {last7Days.map((day) => {
                const isActive = streakState.activeDates.includes(day.iso);
                const isToday = day.iso === todayISO;
                return (
                  <div key={day.iso} className="flex flex-col items-center gap-1">
                    <div
                      title={`${day.iso}: ${isActive ? 'Studied' : 'No log'}`}
                      className={`w-full h-7 rounded-md flex items-center justify-center text-xs font-mono transition-colors ${
                        isActive
                          ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306] font-semibold'
                          : isToday
                            ? 'border border-dashed border-[#7A1222]/60 dark:border-[#D4AF37]/60 text-[#5C3B40] dark:text-[#D5BFA8]'
                            : 'bg-[#FAF7F2] dark:bg-[#160306] text-[#8A6D71] dark:text-[#8E7466]'
                      }`}
                    >
                      {isActive ? <Check className="w-3.5 h-3.5" /> : day.shortDay}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Row 2: Today's Active Pre-Board 2 Tasks + Grammar Mastery Quick Glance */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5D8C5] dark:border-[#D4AF37]/20">
            <div>
              <p className="text-xs text-[#7A1222] dark:text-[#E5C158] font-medium">
                Day {activeDay.dayNumber} of 30 · {activeDayDate.fullLabel}
              </p>
              <h2 className="mt-0.5 font-display text-lg font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
                {activeDay.focusHeading}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('planner')}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/30 text-xs font-medium text-[#1F080C] dark:text-[#FBF5E9] hover:bg-[#FAF7F2] dark:hover:bg-[#340A11] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Full 30-Day Planner</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#7A1222] dark:text-[#E5C158]" />
            </button>
          </div>

          <div className="divide-y divide-[#EFE6D8] dark:divide-[#D4AF37]/15">
            {activeDay.tasks.map((task) => {
              const subj = VVV_SUBJECT_MAP[task.subjectId];
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => onTogglePreBoardTask(activeDay.dayNumber, task.id)}
                  className="w-full min-h-[60px] py-3.5 flex items-start gap-3.5 text-left hover:bg-[#FAF7F2]/70 dark:hover:bg-[#340A11]/50 transition-colors cursor-pointer"
                >
                  <span
                    className={`mt-0.5 w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      task.completed
                        ? 'bg-[#7A1222] border-[#7A1222] dark:bg-[#D4AF37] dark:border-[#D4AF37] text-white dark:text-[#160306]'
                        : 'border-[#C9B79C] dark:border-[#D4AF37]/45 bg-transparent'
                    }`}
                  >
                    {task.completed && <Check className="w-4 h-4" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-medium leading-snug ${
                        task.completed
                          ? 'line-through text-[#8A6D71] dark:text-[#9A8174]'
                          : 'text-[#1F080C] dark:text-[#FBF5E9]'
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                      <span className="font-medium text-[#7A1222] dark:text-[#E5C158]">
                        {subj.name}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{task.slotLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{task.targetMinutes} min</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Grammar Mastery & Quick Study Summary */}
        <div className="lg:col-span-4 rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div>
            <p className="text-xs font-medium text-[#7A1222] dark:text-[#E5C158]">
              Section 3 · English Grammar
            </p>
            <h2 className="mt-1 font-display text-lg font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
              Grammar &amp; Writing Readiness
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#5C3B40] dark:text-[#D5BFA8]">
              Master Tenses, Modals, Voice, Reported Speech, Transformation, and Editing drills for full accuracy.
            </p>
          </div>

          <div className="space-y-3 py-4 border-y border-[#E5D8C5] dark:border-[#D4AF37]/20">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#5C3B40] dark:text-[#D5BFA8]">Board Drills Completed</span>
              <span className="font-mono tabular-nums font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
                {grammarAnswered}/{GRAMMAR_DRILLS.length}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#5C3B40] dark:text-[#D5BFA8]">Drill Accuracy</span>
              <span className="font-mono tabular-nums font-semibold text-[#7A1222] dark:text-[#E5C158]">
                {grammarAnswered > 0 ? `${grammarAccuracy}%` : 'Not attempted'}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#5C3B40] dark:text-[#D5BFA8]">Golden Rules Mastered</span>
              <span className="font-mono tabular-nums font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
                {grammarProgress.masteredRuleIds.length}/{GRAMMAR_RULES.length}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('grammar')}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs font-semibold transition-colors cursor-pointer"
          >
            <span>Practice English Grammar</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Row 3: Subject-Wise PYQ Tally (All 5 CBSE Class 12 Arts Subjects) */}
      <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E5D8C5] dark:border-[#D4AF37]/20">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
              Subject-Wise PYQ Tally
            </h2>
            <p className="mt-0.5 text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
              Tap +1 or +5 after every previous year question solved · Auto-synced with Board Papers Arena
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
            <span className="font-semibold text-[#7A1222] dark:text-[#E5C158]">
              {totalPyqsSolved} / {totalPyqsTarget} PYQs ({overallPyqPct}%)
            </span>
          </div>
        </div>

        <div className="divide-y divide-[#EFE6D8] dark:divide-[#D4AF37]/15">
          {VVV_SUBJECTS.map((subj) => {
            const entry = pyqTally[subj.id];
            const arenaCount = arenaSolvedBySubject[subj.id];
            const totalSolved = entry.solved + arenaCount;
            const pct = Math.min(100, Math.round((totalSolved / Math.max(1, entry.target)) * 100));
            const isEditingTarget = editingTargetSubject === subj.id;

            return (
              <div
                key={subj.id}
                className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3.5"
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
                        {subj.name}
                      </span>
                      <span className="text-xs font-mono text-[#5C3B40] dark:text-[#D5BFA8]">
                        Code {subj.code}
                      </span>
                      {arenaCount > 0 && (
                        <span className="text-xs text-[#7A1222] dark:text-[#E5C158] font-mono tabular-nums">
                          · +{arenaCount} Arena
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
                      <span className="font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
                        {totalSolved}
                      </span>
                      <span className="text-[#5C3B40] dark:text-[#D5BFA8]">/</span>
                      {isEditingTarget ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const parsed = parseInt(draftTargetVal, 10);
                            if (!Number.isNaN(parsed) && parsed >= 10) {
                              onUpdatePyqTarget(subj.id, parsed);
                            }
                            setEditingTargetSubject(null);
                          }}
                          className="inline-flex items-center gap-1"
                        >
                          <input
                            type="number"
                            min={10}
                            max={500}
                            value={draftTargetVal}
                            onChange={(e) => setDraftTargetVal(e.target.value)}
                            className="w-16 px-1.5 py-0.5 rounded border border-[#D4AF37]/40 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-mono text-[#1F080C] dark:text-[#FBF5E9]"
                          />
                          <button
                            type="submit"
                            className="px-2 py-0.5 rounded bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306] text-[11px] font-semibold cursor-pointer"
                          >
                            Set
                          </button>
                        </form>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTargetSubject(subj.id);
                            setDraftTargetVal(String(entry.target));
                          }}
                          title="Edit PYQ target"
                          className="text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#7A1222] dark:hover:text-[#E5C158] underline decoration-dotted cursor-pointer"
                        >
                          {entry.target}
                        </button>
                      )}
                      <span className="text-[#5C3B40] dark:text-[#D5BFA8]">({pct}%)</span>
                    </div>
                  </div>

                  <div className="h-2 rounded-full bg-[#EFE6D8] dark:bg-[#3B0C14] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#7A1222] dark:bg-[#D4AF37] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Tactile 44px Touch Tally Controls */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onAdjustPyqTally(subj.id, -1)}
                    disabled={entry.solved === 0}
                    aria-label={`Decrease ${subj.name} PYQ count`}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 text-[#5C3B40] dark:text-[#D5BFA8] hover:bg-[#FAF7F2] dark:hover:bg-[#340A11] disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onAdjustPyqTally(subj.id, 1)}
                    aria-label={`Add 1 ${subj.name} PYQ`}
                    className="min-w-[56px] min-h-[44px] inline-flex items-center justify-center gap-1 px-3 rounded-lg bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs font-mono font-semibold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>1</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAdjustPyqTally(subj.id, 5)}
                    aria-label={`Add 5 ${subj.name} PYQs`}
                    className="min-w-[56px] min-h-[44px] inline-flex items-center justify-center gap-1 px-3 rounded-lg border border-[#7A1222]/35 dark:border-[#D4AF37]/40 text-[#7A1222] dark:text-[#E5C158] hover:bg-[#7A1222]/10 dark:hover:bg-[#D4AF37]/15 text-xs font-mono font-semibold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>5</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Row 4: Integrated Study Toolkit Access (Preserves Timer, Board Papers, Notes, Capsules) */}
      <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
              Integrated Study Toolkit
            </h2>
            <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
              Launch full-screen board exam resources right inside VENI•VIDI•VECI
            </p>
          </div>
          <CheckCircle2 className="w-4 h-4 text-[#7A1222] dark:text-[#E5C158] shrink-0" />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {(
            [
              {
                id: 'timer',
                title: 'Study Timer',
                subtitle: 'Pomodoro & Stopwatch',
                icon: Timer,
              },
              {
                id: 'papers',
                title: 'Board PYQ Arena',
                subtitle: '330 PYQs · Timed Mocks',
                icon: FileText,
              },
              {
                id: 'notes',
                title: 'Topper Notes',
                subtitle: 'NCERT + PDF Export',
                icon: BookOpen,
              },
              {
                id: 'capsules',
                title: 'Quick Capsules',
                subtitle: '3D Recall Flashcards',
                icon: Layers,
              },
            ] as const
          ).map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onOpenToolkit(tool.id)}
                className="min-h-[68px] p-3.5 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2] dark:bg-[#1A0408] hover:border-[#7A1222]/50 dark:hover:border-[#D4AF37]/55 text-left transition-colors flex items-center gap-3 cursor-pointer"
              >
                <span className="w-9 h-9 rounded-lg bg-[#7A1222]/10 dark:bg-[#D4AF37]/15 text-[#7A1222] dark:text-[#E5C158] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-[#1F080C] dark:text-[#FBF5E9] truncate">
                    {tool.title}
                  </span>
                  <span className="block text-xs text-[#5C3B40] dark:text-[#D5BFA8] truncate">
                    {tool.subtitle}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quiet metadata footer row inside dashboard */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C3B40] dark:text-[#D5BFA8] px-1">
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-[#7A1222] dark:text-[#E5C158]" />
          <span>Pre-Board 2 Window: Dec 15, 2026 – Jan 13, 2027</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-[#7A1222] dark:text-[#E5C158]" />
          <span>All progress persisted locally on device</span>
        </span>
      </div>
    </div>
  );
}
