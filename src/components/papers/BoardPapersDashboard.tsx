import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookCheck,
  BookMarked,
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileText,
  History,
  Layers,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import { CORE_PAPERS, megaMockPaper } from '../../data/papers';
import { AttemptRecord, CoreSubjectId, QuestionStats, SubjectPaper } from '../../types';
import { ChapterWiseTestsSection } from './ChapterWiseTestsSection';

interface BoardPapersDashboardProps {
  attempts: AttemptRecord[];
  questionStats: QuestionStats;
  onConfigureTest: (paper: SubjectPaper) => void;
  onStartChapterTest: (
    paper: SubjectPaper,
    chapters: string[],
    recommendedMinutes: number
  ) => void;
  onOpenBooklet: (paper: SubjectPaper) => void;
  onOpenChapterBooklet: (paper: SubjectPaper, chapters: string[]) => void;
  onOpenHistory: () => void;
  onOpenAttemptResult: (attempt: AttemptRecord) => void;
  onLoadDemoProgress: () => void;
  onResetProgress: () => void;
}

const FIRST_BOARD_EXAM_ISO = '2027-02-18T10:30:00+05:30';
const FINAL_BOARD_EXAM_ISO = '2027-03-27T10:30:00+05:30';

interface ExamScheduleMeta {
  subjectId: CoreSubjectId;
  dateLabel: string;
  dayOfWeek: string;
  dateOnlyISO: string;
  shiftLabel: string;
  prepGap: string | null;
}

const BOARD_SCHEDULE_2027: ExamScheduleMeta[] = [
  {
    subjectId: 'pe',
    dateLabel: '18 Feb 2027',
    dayOfWeek: 'Thu',
    dateOnlyISO: '2027-02-18',
    shiftLabel: '10:30 AM – 01:30 PM IST',
    prepGap: null,
  },
  {
    subjectId: 'geo',
    dateLabel: '25 Feb 2027',
    dayOfWeek: 'Thu',
    dateOnlyISO: '2027-02-25',
    shiftLabel: '10:30 AM – 01:30 PM IST',
    prepGap: '+7d',
  },
  {
    subjectId: 'eng',
    dateLabel: '05 Mar 2027',
    dayOfWeek: 'Fri',
    dateOnlyISO: '2027-03-05',
    shiftLabel: '10:30 AM – 01:30 PM IST',
    prepGap: '+8d',
  },
  {
    subjectId: 'pol',
    dateLabel: '19 Mar 2027',
    dayOfWeek: 'Fri',
    dateOnlyISO: '2027-03-19',
    shiftLabel: '10:30 AM – 01:30 PM IST',
    prepGap: '+14d',
  },
  {
    subjectId: 'his',
    dateLabel: '27 Mar 2027',
    dayOfWeek: 'Sat',
    dateOnlyISO: '2027-03-27',
    shiftLabel: '10:30 AM – 01:30 PM IST',
    prepGap: '+8d',
  },
];

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  passed: boolean;
}

function getCountdown(targetIso: string): CountdownParts {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: true };
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds, passed: false };
}

function getDaysRemainingFromToday(dateOnlyISO: string, nowMs: number): number {
  const now = new Date(nowMs);
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const [y, m, d] = dateOnlyISO.split('-').map(Number);
  const targetMidnight = new Date(y, m - 1, d).getTime();
  return Math.round((targetMidnight - todayMidnight) / 86400000);
}

type ReadinessStatus = 'Not Started' | 'In Progress' | 'Revision Stage' | 'Board Ready';

function getReadinessStatus(
  pct: number,
  seenCount: number,
  missedCount: number,
  attemptCount: number
): ReadinessStatus {
  if (seenCount === 0 && attemptCount === 0) return 'Not Started';
  if (pct >= 80 && missedCount <= 2) return 'Board Ready';
  if (pct >= 50) return 'Revision Stage';
  return 'In Progress';
}

function getReadinessBadgeClasses(status: ReadinessStatus): string {
  switch (status) {
    case 'Board Ready':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800/80';
    case 'Revision Stage':
      return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-800/80';
    case 'In Progress':
      return 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800/80';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  }
}

export function BoardPapersDashboard({
  attempts,
  questionStats,
  onConfigureTest,
  onStartChapterTest,
  onOpenBooklet,
  onOpenChapterBooklet,
  onOpenHistory,
  onOpenAttemptResult,
  onLoadDemoProgress,
  onResetProgress,
}: BoardPapersDashboardProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!statusNotice) return;
    const t = window.setTimeout(() => setStatusNotice(null), 3500);
    return () => window.clearTimeout(t);
  }, [statusNotice]);

  const countdown = getCountdown(FIRST_BOARD_EXAM_ISO);
  const daysToFirstExam = getDaysRemainingFromToday('2027-02-18', nowMs);
  const daysToFinalExam = getDaysRemainingFromToday('2027-03-27', nowMs);

  const todayFormatted = new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(nowMs));

  const getLatestAttemptFor = (subjectId: string) =>
    attempts.find((a) => a.subjectId === subjectId);

  const avgPercent =
    attempts.length > 0
      ? Math.round(
          (attempts.reduce((acc, a) => acc + a.summary.percentage, 0) / attempts.length) * 10
        ) / 10
      : null;

  // --- Syllabus & PYQ Completion Analytics (178-question pool) ---
  const seenMap = questionStats.seen ?? {};
  const missedMap = questionStats.missed ?? {};

  const subjectMetrics = CORE_PAPERS.map((paper) => {
    const poolCount = paper.questions.length;
    let seenCount = 0;
    let missedCount = 0;

    for (const q of paper.questions) {
      if (seenMap[q.id]) {
        seenCount++;
        if (missedMap[q.id]) {
          missedCount++;
        }
      }
    }

    const masteredCount = Math.max(0, seenCount - missedCount);
    const pct = poolCount > 0 ? Math.round((seenCount / poolCount) * 100) : 0;
    const subjAttempts = attempts.filter((a) => a.subjectId === paper.id);
    const bestScore =
      subjAttempts.length > 0
        ? Math.max(...subjAttempts.map((a) => a.summary.percentage))
        : null;
    const status = getReadinessStatus(pct, seenCount, missedCount, subjAttempts.length);

    return {
      paper,
      poolCount,
      seenCount,
      missedCount,
      masteredCount,
      pct,
      attemptCount: subjAttempts.length,
      bestScore,
      status,
    };
  });

  const totalPool = subjectMetrics.reduce((acc, s) => acc + s.poolCount, 0);
  const totalSeen = subjectMetrics.reduce((acc, s) => acc + s.seenCount, 0);
  const totalMissed = subjectMetrics.reduce((acc, s) => acc + s.missedCount, 0);
  const totalMastered = Math.max(0, totalSeen - totalMissed);
  const overallCompletionPct = totalPool > 0 ? Math.round((totalSeen / totalPool) * 100) : 0;
  const masteryPct = totalSeen > 0 ? Math.round((totalMastered / totalSeen) * 100) : 0;
  const subjectsCovered = subjectMetrics.filter(
    (s) => s.seenCount > 0 || s.attemptCount > 0
  ).length;
  const overallBestScore =
    attempts.length > 0
      ? Math.max(...attempts.map((a) => a.summary.percentage))
      : null;

  const totalPracticeSeconds = attempts.reduce((acc, a) => acc + (a.durationSeconds || 0), 0);
  const practiceHours = Math.floor(totalPracticeSeconds / 3600);
  const practiceMinutes = Math.floor((totalPracticeSeconds % 3600) / 60);

  // Determine the next upcoming board exam index
  const scheduleWithDays = BOARD_SCHEDULE_2027.map((item) => {
    const paper = CORE_PAPERS.find((p) => p.id === item.subjectId)!;
    const daysLeft = getDaysRemainingFromToday(item.dateOnlyISO, nowMs);
    return { ...item, paper, daysLeft };
  });
  const nextExamId = scheduleWithDays.find((item) => item.daysLeft >= 0)?.subjectId ?? null;
  const nextExamPaper =
    CORE_PAPERS.find((p) => p.id === nextExamId) ?? CORE_PAPERS[0];

  const handleDemoClick = () => {
    setConfirmingReset(false);
    onLoadDemoProgress();
    setStatusNotice('Sample syllabus progress loaded across all 5 subjects.');
  };

  const handleConfirmReset = () => {
    setConfirmingReset(false);
    onResetProgress();
    setStatusNotice('PYQ completion stats and attempt history reset to 0%.');
  };

  return (
    <div className="space-y-9">
      {/* Hero & Countdown Banner */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
              CBSE Class 12 Board Examination Schedule · Session 2026–27
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 leading-tight">
              PYQ Board Papers &amp; Timed Test Series
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Practice complete CBSE Class 12 previous-year papers ordered strictly by your 2027 board
              timetable—complete with dynamic shuffled sets across {totalPool} PYQs, +15m reading time,
              internal OR choices, official printable booklets, and section-capped marking analytics.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onConfigureTest(nextExamPaper)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-4 h-4" />
                Start Next Board Paper
              </button>
              <button
                type="button"
                onClick={onOpenHistory}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <History className="w-4 h-4" />
                Attempt History ({attempts.length})
              </button>
            </div>
          </div>

          {/* Live Countdown to 18 Feb 2027 */}
          <div className="lg:col-span-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-5 space-y-4">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Countdown to First Board Exam
                </p>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  Physical Education (048) · 18 Feb 2027
                </p>
              </div>
              <Calendar className="w-5 h-5 text-blue-700 dark:text-blue-400 shrink-0" />
            </div>

            {countdown.passed ? (
              <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400 py-2">
                Board Examinations 2027 are underway. Stay calm and focused.
              </p>
            ) : (
              <div className="grid grid-cols-4 gap-3 text-center">
                {[
                  { label: 'Days', value: countdown.days },
                  { label: 'Hours', value: countdown.hours },
                  { label: 'Mins', value: countdown.minutes },
                  { label: 'Secs', value: countdown.seconds },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-3 px-2"
                  >
                    <div className="font-mono text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
                      {String(unit.value).padStart(2, '0')}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 pt-1">
              <span>5 Board Subjects · 18 Feb – 27 Mar 2027</span>
              {avgPercent !== null && (
                <span className="font-mono font-medium text-slate-900 dark:text-slate-200 tabular-nums">
                  Avg: {avgPercent}%
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Top Quick-Jump Bar */}
      <nav
        aria-label="Dashboard quick jump"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="#completion-dashboard"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/80 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors whitespace-nowrap"
          >
            <BookCheck className="w-3.5 h-3.5" />
            Completion Dashboard
          </a>
          <a
            href="#board-dates-countdown"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/80 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors whitespace-nowrap"
          >
            <CalendarClock className="w-3.5 h-3.5" />
            2027 Dates &amp; Remaining Days
          </a>
          <a
            href="#board-papers-grid"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-200/80 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" />
            3-Hour Board Papers
          </a>
          <a
            href="#chapter-wise-tests"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/80 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors whitespace-nowrap"
          >
            <BookMarked className="w-3.5 h-3.5" />
            Chapter-Wise Test Papers
          </a>
        </div>
        <span className="hidden xl:inline text-xs text-slate-500 dark:text-slate-400 font-mono">
          Shift: 10:30 AM – 01:30 PM IST
        </span>
      </nav>

      {/* SECTION 1: SYLLABUS & PYQ COMPLETION DASHBOARD */}
      <section
        id="completion-dashboard"
        aria-labelledby="syllabus-completion-heading"
        className="scroll-mt-20 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-6"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <BookCheck className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                Live Readiness Tracker
              </span>
            </div>
            <h2
              id="syllabus-completion-heading"
              className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-50"
            >
              Syllabus &amp; PYQ Completion Dashboard
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Tracks every practiced and flagged PYQ across your {totalPool}-question bank and saved board attempts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {confirmingReset ? (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 text-xs">
                <span className="font-medium text-rose-800 dark:text-rose-200">
                  Clear all stats?
                </span>
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white font-medium transition-colors cursor-pointer"
                >
                  Yes, Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="px-2 py-1 rounded text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 font-medium transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleDemoClick}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/70 hover:bg-blue-100/80 dark:bg-blue-950/40 dark:hover:bg-blue-950/70 text-blue-800 dark:text-blue-300 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Demo Sample Progress
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(true)}
                  disabled={totalSeen === 0 && attempts.length === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed text-slate-700 dark:text-slate-300 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </>
            )}
          </div>
        </div>

        {statusNotice && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-xs font-medium text-blue-900 dark:text-blue-200"
          >
            <span>{statusNotice}</span>
            <button
              type="button"
              onClick={() => setStatusNotice(null)}
              className="text-blue-700 dark:text-blue-300 hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* 4 Top KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* KPI 1: PYQ Bank Completed */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                PYQ Bank Completed
              </span>
              <Target className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
            </div>
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
                  {totalSeen} / {totalPool}
                </span>
                <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
                  {overallCompletionPct}%
                </span>
              </div>
              <div className="mt-2 h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-blue-600 dark:bg-blue-500 transition-all duration-500"
                  style={{ width: `${overallCompletionPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* KPI 2: Mastered vs Flagged for Revision */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Mastered vs. Revision
              </span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            </div>
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-2xl font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {totalMastered}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-amber-700 dark:text-amber-400 tabular-nums">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {totalMissed} Flagged
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 tabular-nums">
                {totalSeen > 0
                  ? `${masteryPct}% mastery rate · Flagged Qs auto-prioritized in shuffled sets`
                  : 'Complete a mock to track mastery vs. revision flags'}
              </p>
            </div>
          </div>

          {/* KPI 3: Subjects Covered + Papers Completed */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Subjects Covered
              </span>
              <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            </div>
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
                  {subjectsCovered} / 5
                </span>
                <span className="font-mono text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                  {attempts.length} {attempts.length === 1 ? 'Paper' : 'Papers'} Done
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 tabular-nums">
                {overallBestScore !== null
                  ? `Highest Score: ${overallBestScore}% · Avg: ${avgPercent}%`
                  : 'No board papers submitted yet'}
              </p>
            </div>
          </div>

          {/* KPI 4: Total Timed Practice */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Total Timed Practice
              </span>
              <Timer className="w-4 h-4 text-slate-700 dark:text-slate-300 shrink-0" />
            </div>
            <div>
              <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
                {practiceHours}h {practiceMinutes}m
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                {attempts.length > 0
                  ? `Logged across ${attempts.length} timed test ${attempts.length === 1 ? 'session' : 'sessions'}`
                  : 'Start a 3-hr board mock or 45m sprint'}
              </p>
            </div>
          </div>
        </div>

        {/* 5 Per-Subject Completion Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {subjectMetrics.map((m) => (
            <div
              key={m.paper.id}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/50 p-4 flex flex-col justify-between gap-3 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                    CODE {m.paper.code}
                  </span>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] font-semibold whitespace-nowrap ${getReadinessBadgeClasses(
                      m.status
                    )}`}
                  >
                    {m.status}
                  </span>
                </div>

                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                  {m.paper.name}
                </h3>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                    <span className="text-slate-600 dark:text-slate-400">
                      {m.seenCount}/{m.poolCount} PYQs
                    </span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {m.pct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        m.status === 'Board Ready'
                          ? 'bg-emerald-600 dark:bg-emerald-500'
                          : m.status === 'Revision Stage'
                            ? 'bg-blue-600 dark:bg-blue-500'
                            : m.status === 'In Progress'
                              ? 'bg-amber-500 dark:bg-amber-400'
                              : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                      style={{ width: `${m.pct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-[11px] tabular-nums">
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Best Score</div>
                  <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                    {m.bestScore !== null ? `${m.bestScore}%` : '—'}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-slate-500 dark:text-slate-400">Missed Qs</div>
                  <div
                    className={`font-mono font-semibold mt-0.5 ${
                      m.missedCount > 0
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {m.missedCount} flagged
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 2: 2027 BOARD EXAM DATES & REMAINING DAYS COUNTDOWN */}
      <section
        id="board-dates-countdown"
        aria-labelledby="board-dates-heading"
        className="scroll-mt-20 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                Official CBSE Timetable · Today: {todayFormatted}
              </span>
            </div>
            <h2
              id="board-dates-heading"
              className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-50"
            >
              2027 Board Exam Dates &amp; Remaining Days Countdown
            </h2>
          </div>

          {/* Header Countdown Pills for 1st Exam & Final Exam */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 text-xs font-medium text-blue-900 dark:text-blue-200 tabular-nums">
              <span className="font-semibold">1st Exam (18 Feb 2027):</span>
              <span className="font-mono font-bold text-blue-700 dark:text-blue-300">
                {daysToFirstExam > 0
                  ? `${daysToFirstExam} days left`
                  : daysToFirstExam === 0
                    ? 'Today'
                    : 'Completed'}
              </span>
            </span>
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 tabular-nums">
              <span className="font-semibold">Final Exam (27 Mar 2027):</span>
              <span className="font-mono font-bold text-slate-900 dark:text-slate-50">
                {daysToFinalExam > 0
                  ? `${daysToFinalExam} days left`
                  : daysToFinalExam === 0
                    ? 'Today'
                    : 'Completed'}
              </span>
            </span>
          </div>
        </div>

        {/* 5 Chronological Exam Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {scheduleWithDays.map((item) => {
            const isNext = item.subjectId === nextExamId;
            const isPast = item.daysLeft < 0;

            return (
              <div
                key={item.subjectId}
                className={`rounded-lg border p-4 flex flex-col justify-between gap-3.5 transition-colors ${
                  isNext
                    ? 'border-blue-600 dark:border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 ring-1 ring-blue-600/20 dark:ring-blue-400/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-1.5 min-h-[22px]">
                    {isNext ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-blue-700 dark:bg-blue-600 text-white text-[10px] font-bold tracking-wide uppercase">
                        NEXT EXAM
                      </span>
                    ) : (
                      <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        Code {item.paper.code}
                      </span>
                    )}

                    {item.prepGap ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-mono text-[10px] font-semibold tabular-nums">
                        Gap {item.prepGap}
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 font-mono text-[10px] font-medium">
                        1st Paper
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
                      {item.dateLabel} ({item.dayOfWeek})
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mt-1 leading-snug">
                      {item.paper.name} ({item.paper.code})
                    </h3>
                    <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      <Clock className="w-3 h-3 shrink-0" />
                      <span>{item.shiftLabel}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div className="tabular-nums">
                    {isPast ? (
                      <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Completed
                      </span>
                    ) : item.daysLeft === 0 ? (
                      <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                        Exam Day
                      </span>
                    ) : (
                      <>
                        <span className="font-mono text-lg font-bold text-slate-900 dark:text-slate-50">
                          {item.daysLeft}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 ml-1">
                          days left
                        </span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onConfigureTest(item.paper)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      isNext
                        ? 'bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white'
                        : 'bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white'
                    }`}
                  >
                    <Play className="w-3 h-3" />
                    Practice
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Subject Papers Grid (Ordered strictly by 2027 CBSE Board Dates) */}
      <section id="board-papers-grid" className="scroll-mt-20 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-50">
              2027 CBSE Board Subjects
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Ordered chronologically by examination date — launch a timed mock or print the official booklet.
            </p>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {totalPool} Curated PYQs · 380 Total Board Marks
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {CORE_PAPERS.map((paper, idx) => {
            const latest = getLatestAttemptFor(paper.id);
            const subjStat = subjectMetrics[idx];
            return (
              <article
                key={paper.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 transition-colors hover:border-blue-300 dark:hover:border-blue-700"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    <span>
                      0{idx + 1}. Code {paper.code}
                    </span>
                    <span className="font-medium text-blue-700 dark:text-blue-400">
                      {paper.examDate}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                      {paper.name}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 tabular-nums">
                      {paper.totalMarks} Marks · {paper.totalQuestions} Qs/Paper ({paper.questions.length} PYQ Bank) · {paper.sectionsLabel}
                    </p>
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-1.5">
                    {paper.sections.map((sec) => (
                      <div
                        key={sec.id}
                        className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400"
                      >
                        <span className="truncate pr-2">
                          Sec {sec.id}: {sec.title.split('—')[1]?.trim() ?? sec.title}
                        </span>
                        <span className="font-mono tabular-nums shrink-0 text-slate-700 dark:text-slate-300">
                          {sec.maxSectionMarks}m
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  {latest ? (
                    <button
                      type="button"
                      onClick={() => onOpenAttemptResult(latest)}
                      className="w-full flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Trophy className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        Last Score: {latest.summary.totalScored}/{latest.summary.maxPossibleMarks} ({latest.summary.percentage}%)
                      </span>
                      <span className="underline">Review</span>
                    </button>
                  ) : (
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>PYQ Bank Coverage</span>
                      <span className="font-mono">
                        {subjStat.seenCount}/{subjStat.poolCount} ({subjStat.pct}%)
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onConfigureTest(paper)}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Start Test
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenBooklet(paper)}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Booklet PDF
                    </button>
                  </div>
                </div>
              </article>
            );
          })}

          {/* 6th Card: All-Subjects Mega Mock (ALL-5) */}
          <article className="flex flex-col justify-between rounded-xl border border-blue-200 dark:border-blue-900/70 bg-blue-50/50 dark:bg-blue-950/25 p-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                <span className="font-medium text-blue-800 dark:text-blue-300">
                  06. Code {megaMockPaper.code}
                </span>
                <span className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 font-medium">
                  <Zap className="w-3.5 h-3.5" />
                  45-Min Sprint
                </span>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                  {megaMockPaper.name}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 tabular-nums">
                  25 Mixed PYQs · 25 Marks · 5 Subjects × 5 Questions
                </p>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                Rapid cross-subject accuracy drill pulling 5 high-yield board MCQs from each of
                Physical Education, Geography, English Elective, Political Science, and History.
              </p>

              <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 pt-1">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>Recommended duration: 45 minutes · Auto-scored instantly</span>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-blue-200/70 dark:border-blue-900/50 space-y-3">
              {(() => {
                const latestMega = getLatestAttemptFor('mega');
                if (!latestMega) return null;
                return (
                  <button
                    type="button"
                    onClick={() => onOpenAttemptResult(latestMega)}
                    className="w-full flex items-center justify-between text-xs text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer"
                  >
                    <span>
                      Last Sprint: {latestMega.summary.totalScored}/{latestMega.summary.maxPossibleMarks} ({latestMega.summary.percentage}%)
                    </span>
                    <span className="underline">Review</span>
                  </button>
                );
              })()}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onConfigureTest(megaMockPaper)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
                >
                  Launch Sprint
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenBooklet(megaMockPaper)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-blue-300 dark:border-blue-800 hover:bg-blue-100/60 dark:hover:bg-blue-900/40 text-blue-900 dark:text-blue-200 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Booklet PDF
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* SECTION 4: CHAPTER-WISE TEST PAPERS & COMBINED TEST BUILDER */}
      <ChapterWiseTestsSection
        questionStats={questionStats}
        onStartChapterTest={onStartChapterTest}
        onOpenChapterBooklet={onOpenChapterBooklet}
      />
    </div>
  );
}
