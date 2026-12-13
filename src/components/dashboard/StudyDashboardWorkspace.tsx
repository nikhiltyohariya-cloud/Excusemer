import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardList,
  Download,
  Flame,
  History,
  Layers,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Target,
  Trophy,
} from 'lucide-react';
import { CORE_PAPERS, PAPER_BY_ID } from '../../data/papers';
import { PLANNER_SUBJECTS, formatReadableDate, parseLocalDate } from '../../data/plannerSyllabus';
import {
  AttemptRecord,
  CoreSubjectId,
  PlannerState,
  QuestionStats,
  SubjectPaper,
  WorkspaceTab,
} from '../../types';
import { formatDuration } from '../../utils/scoring';
import { computeStudyDashboardAnalytics } from '../../utils/studyAnalytics';
import { StudyDashboardCharts } from './StudyDashboardCharts';
import { StudyPdfExportPreset } from '../shared/StudyPdfExportModal';

interface StudyDashboardWorkspaceProps {
  plannerState: PlannerState;
  attempts: AttemptRecord[];
  questionStats: QuestionStats;
  bookmarks: string[];
  revisedCapsules: string[];
  theme: 'light' | 'dark';
  onTogglePlannerSlot: (dayNumber: number, slotNumber: 1 | 2) => void;
  onConfigureSubjectTest: (paper: SubjectPaper) => void;
  onOpenAttemptResult: (attempt: AttemptRecord) => void;
  onOpenHistory: () => void;
  onNavigateWorkspace: (tab: WorkspaceTab) => void;
  onOpenPdfExport: (preset: StudyPdfExportPreset) => void;
  onLoadFullDemoProgress: () => void;
  onResetAllProgress: () => void;
}

type ChapterStatusFilter = 'all' | 'pending' | 'completed';

export function StudyDashboardWorkspace({
  plannerState,
  attempts,
  questionStats,
  bookmarks,
  revisedCapsules,
  theme,
  onTogglePlannerSlot,
  onConfigureSubjectTest,
  onOpenAttemptResult,
  onOpenHistory,
  onNavigateWorkspace,
  onOpenPdfExport,
  onLoadFullDemoProgress,
  onResetAllProgress,
}: StudyDashboardWorkspaceProps) {
  const [chapterSubject, setChapterSubject] = useState<CoreSubjectId | 'all'>('all');
  const [chapterStatus, setChapterStatus] = useState<ChapterStatusFilter>('all');
  const [chapterSearch, setChapterSearch] = useState('');
  const [showAllChapters, setShowAllChapters] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const analytics = useMemo(
    () =>
      computeStudyDashboardAnalytics(
        plannerState,
        attempts,
        questionStats,
        bookmarks,
        revisedCapsules
      ),
    [plannerState, attempts, questionStats, bookmarks, revisedCapsules]
  );

  // Filtered chapters for the interactive chapter tracker
  const filteredChapters = useMemo(() => {
    const q = chapterSearch.trim().toLowerCase();
    return analytics.flattenedChapters.filter((item) => {
      if (chapterSubject !== 'all' && item.slot.subjectId !== chapterSubject) return false;
      if (chapterStatus === 'completed' && !item.slot.completed) return false;
      if (chapterStatus === 'pending' && item.slot.completed) return false;
      if (q) {
        const subjName = PLANNER_SUBJECTS[item.slot.subjectId].name.toLowerCase();
        const hay = `${item.slot.topic} ${item.slot.bookTag} ${subjName} day ${item.dayNumber}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [analytics.flattenedChapters, chapterSubject, chapterStatus, chapterSearch]);

  const visibleChapters = showAllChapters
    ? filteredChapters
    : filteredChapters.slice(0, 12);

  // Circular gauge SVG math for Overall Study Rating
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (Math.min(100, analytics.overallRating) / 100) * circumference;

  const gaugeStrokeClass =
    analytics.overallRating >= 74
      ? 'text-emerald-600 dark:text-emerald-400'
      : analytics.overallRating >= 45
        ? 'text-blue-700 dark:text-blue-400'
        : analytics.overallRating > 0
          ? 'text-amber-600 dark:text-amber-400'
          : 'text-slate-300 dark:text-slate-700';

  const formatTimedHours = (seconds: number) => {
    const mins = Math.round(seconds / 60);
    const hrs = Math.floor(mins / 60);
    const rem = mins % 60;
    if (hrs === 0) return `${rem}m`;
    return `${hrs}h ${rem}m`;
  };

  const handleRecommendationAction = (
    actionType: string,
    subjectId?: CoreSubjectId
  ) => {
    if (actionType === 'practice-subject' && subjectId) {
      onConfigureSubjectTest(PAPER_BY_ID[subjectId]);
    } else if (actionType === 'open-planner') {
      onNavigateWorkspace('planner');
    } else if (actionType === 'open-capsules') {
      onNavigateWorkspace('capsules');
    } else if (actionType === 'open-notes') {
      onNavigateWorkspace('notes');
    } else {
      onNavigateWorkspace('papers');
    }
  };

  const fullStars = Math.floor(analytics.starRating);
  const hasHalfStar = analytics.starRating - fullStars >= 0.4;

  return (
    <div className="space-y-8">
      {/* Page Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            CBSE Class 12 Arts · 2026–27 Board Preparation Overview
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 mt-1">
            Study Progress &amp; Score Dashboard
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Live summary of chapters completed, PYQs attempted, exam scores, and your overall study rating.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onLoadFullDemoProgress}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            Demo Progress
          </button>

          {confirmReset ? (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-xs">
              <span className="text-rose-700 dark:text-rose-300 font-medium">
                Reset all stats?
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetAllProgress();
                  setConfirmReset(false);
                }}
                className="px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-700 text-white font-medium cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-1.5 py-0.5 rounded text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Report
          </button>
        </div>
      </div>

      {/* Dominant Focal Anchor: Rate My Study Card */}
      <section
        aria-label="Overall study rating"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
          {/* Left: Circular Study Rating Gauge & Star Verdict */}
          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-5 lg:border-r lg:border-slate-200 lg:dark:border-slate-800 lg:pr-6">
            <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
              <svg
                className="w-36 h-36 -rotate-90"
                viewBox="0 0 132 132"
                aria-hidden="true"
              >
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  className="text-slate-100 dark:text-slate-800"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className={`${gaugeStrokeClass} transition-all duration-500`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono tabular-nums text-3xl font-bold text-slate-900 dark:text-slate-50 leading-none">
                  {analytics.overallRating}
                </span>
                <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-1">
                  out of 100
                </span>
              </div>
            </div>

            <div className="text-center sm:text-left lg:text-center xl:text-left">
              <div className="flex items-center justify-center sm:justify-start lg:justify-center xl:justify-start gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>Study Rating</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                  Grade {analytics.grade}
                </span>
              </div>

              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-50 mt-1">
                {analytics.verdictTitle}
              </h2>

              {/* 5-Star Visual Rating */}
              <div
                className="flex items-center justify-center sm:justify-start lg:justify-center xl:justify-start gap-1 mt-2"
                aria-label={`Rated ${analytics.starRating.toFixed(1)} out of 5 stars`}
              >
                {[1, 2, 3, 4, 5].map((starIdx) => {
                  const filled = starIdx <= fullStars;
                  const half = !filled && starIdx === fullStars + 1 && hasHalfStar;
                  return (
                    <Star
                      key={starIdx}
                      className={`w-4 h-4 ${
                        filled
                          ? 'fill-amber-500 text-amber-500'
                          : half
                            ? 'fill-amber-300 text-amber-500 dark:fill-amber-500/50'
                            : 'text-slate-300 dark:text-slate-700'
                      }`}
                    />
                  );
                })}
                <span className="ml-1.5 font-mono tabular-nums text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {analytics.starRating.toFixed(1)} / 5.0
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2.5 leading-relaxed">
                {analytics.verdictSummary}
              </p>
            </div>
          </div>

          {/* Center: 4 Transparent Study Rating Pillars */}
          <div className="lg:col-span-4 space-y-3.5">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium text-slate-800 dark:text-slate-200">
                Rating Breakdown (4 Pillars)
              </span>
              <span className="font-mono tabular-nums">25 pts each</span>
            </div>

            {analytics.pillars.map((pillar) => (
              <div key={pillar.id} className="space-y-1">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {pillar.label}
                  </span>
                  <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {pillar.points.toFixed(1)} / {pillar.maxPoints}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      pillar.percent >= 70
                        ? 'bg-emerald-600 dark:bg-emerald-500'
                        : pillar.percent >= 40
                          ? 'bg-blue-700 dark:bg-blue-500'
                          : 'bg-amber-500 dark:bg-amber-400'
                    }`}
                    style={{ width: `${pillar.percent}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {pillar.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Right: Personalized Next Best Actions */}
          <div className="lg:col-span-4 space-y-3 lg:border-l lg:border-slate-200 lg:dark:border-slate-800 lg:pl-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                Next Best Actions
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {analytics.daysToFirstExam}d to 1st Exam
              </span>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {analytics.recommendations.map((rec) => (
                <div key={rec.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {rec.title}
                    </p>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap shrink-0 ${
                        rec.priority === 'high'
                          ? 'text-rose-600 dark:text-rose-400'
                          : rec.priority === 'positive'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-blue-700 dark:text-blue-400'
                      }`}
                    >
                      {rec.priority === 'high'
                        ? 'Priority'
                        : rec.priority === 'positive'
                          ? 'On Track'
                          : 'Suggested'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {rec.detail}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      handleRecommendationAction(rec.actionType, rec.subjectId)
                    }
                    className="no-print mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    {rec.actionLabel}
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Full-Width KPI Strip */}
      <section
        aria-label="Key study metrics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {/* KPI 1: Chapters Completed */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Chapters Completed</span>
            <BookOpen className="w-4 h-4 text-blue-700 dark:text-blue-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-slate-50">
              {analytics.completedChapters}
            </span>
            <span className="font-mono tabular-nums text-sm text-slate-500 dark:text-slate-400">
              / {analytics.totalChapters} slots
            </span>
            <span className="ml-auto font-mono tabular-nums text-xs font-semibold text-blue-700 dark:text-blue-400">
              {analytics.chaptersPercent}%
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-blue-700 dark:bg-blue-500 transition-all duration-300"
              style={{ width: `${analytics.chaptersPercent}%` }}
            />
          </div>
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            Phase 1: {analytics.phase1Completed}/{analytics.phase1Total} · Phase 2:{' '}
            {analytics.phase2Completed}/{analytics.phase2Total}
          </p>
        </div>

        {/* KPI 2: PYQs Attempted */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>PYQs Attempted</span>
            <ClipboardList className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-slate-50">
              {analytics.attemptedPyqs}
            </span>
            <span className="font-mono tabular-nums text-sm text-slate-500 dark:text-slate-400">
              / {analytics.totalPyqs} PYQs
            </span>
            <span className="ml-auto font-mono tabular-nums text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {analytics.pyqCoveragePercent}%
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-600 dark:bg-emerald-500 transition-all duration-300"
              style={{ width: `${analytics.pyqCoveragePercent}%` }}
            />
          </div>
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {analytics.masteredPyqs} mastered · {analytics.flaggedPyqs} flagged to revise
          </p>
        </div>

        {/* KPI 3: Average & Best Score */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>My Test Score</span>
            <Trophy className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-slate-50">
              {analytics.averageScorePercent !== null
                ? `${analytics.averageScorePercent}%`
                : '—'}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              average
            </span>
            {analytics.bestScorePercent !== null && (
              <span className="ml-auto font-mono tabular-nums text-xs font-semibold text-amber-600 dark:text-amber-400">
                Best {analytics.bestScorePercent}%
              </span>
            )}
          </div>
          <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-amber-500 dark:bg-amber-400 transition-all duration-300"
              style={{ width: `${analytics.averageScorePercent ?? 0}%` }}
            />
          </div>
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {analytics.totalAttempts} paper{analytics.totalAttempts === 1 ? '' : 's'} completed
            {analytics.overallMcqAccuracy !== null
              ? ` · ${analytics.overallMcqAccuracy}% MCQ accuracy`
              : ''}
          </p>
        </div>

        {/* KPI 4: Streak & Timed Practice */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Streak &amp; Practice</span>
            <Flame className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-slate-50">
              {analytics.studyStreakDays}d
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              study streak
            </span>
            <span className="ml-auto font-mono tabular-nums text-xs font-semibold text-slate-700 dark:text-slate-300">
              {formatTimedHours(analytics.totalTimedSeconds)}
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-rose-600 dark:bg-rose-500 transition-all duration-300"
              style={{ width: `${Math.min(100, (analytics.subjectsTouchedCount / 5) * 100)}%` }}
            />
          </div>
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {analytics.subjectsTouchedCount}/5 subjects active · {analytics.daysToFirstExam}d to 18 Feb
          </p>
        </div>
      </section>

      {/* Chart.js Analytics Suite */}
      <StudyDashboardCharts
        analytics={analytics}
        theme={theme}
        onStartFirstTest={() => onConfigureSubjectTest(CORE_PAPERS[0])}
      />

      {/* Subject-by-Subject Command Table (All 5 Subjects) */}
      <section
        aria-label="Subject-wise breakdown"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
              Subject-by-Subject Board Readiness
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Ordered chronologically by your 2027 CBSE Board Exam schedule
            </p>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            5 Core Arts Subjects
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 px-5">Subject &amp; Exam Date</th>
                <th className="py-3 px-4">Chapters Done</th>
                <th className="py-3 px-4">PYQs Attempted</th>
                <th className="py-3 px-4 text-right">Avg / Best Score</th>
                <th className="py-3 px-4 text-right">Study Rating</th>
                <th className="py-3 px-5 text-right no-print">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {analytics.subjects.map((sub) => {
                const statusColor =
                  sub.readinessLabel === 'Board Ready'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : sub.readinessLabel === 'Revision Stage'
                      ? 'text-blue-700 dark:text-blue-400'
                      : sub.readinessLabel === 'In Progress'
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-slate-500 dark:text-slate-400';

                return (
                  <tr
                    key={sub.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-5">
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        {sub.name}{' '}
                        <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                          ({sub.code})
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
                        {sub.examDate} · {sub.daysUntilExam}d left
                      </div>
                    </td>

                    <td className="py-3.5 px-4 min-w-[160px]">
                      <div className="flex items-baseline justify-between text-xs font-mono tabular-nums">
                        <span className="text-slate-800 dark:text-slate-200 font-medium">
                          {sub.chaptersCompleted}/{sub.chaptersTotal}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {sub.chaptersPercent}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${sub.barClass}`}
                          style={{ width: `${sub.chaptersPercent}%` }}
                        />
                      </div>
                    </td>

                    <td className="py-3.5 px-4 min-w-[160px]">
                      <div className="flex items-baseline justify-between text-xs font-mono tabular-nums">
                        <span className="text-slate-800 dark:text-slate-200 font-medium">
                          {sub.pyqAttempted}/{sub.pyqTotal}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {sub.pyqPercent}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-600 dark:bg-emerald-500"
                          style={{ width: `${sub.pyqPercent}%` }}
                        />
                      </div>
                      {sub.pyqFlagged > 0 && (
                        <div className="text-[11px] text-amber-700 dark:text-amber-400 mt-1 font-mono tabular-nums">
                          {sub.pyqFlagged} flagged
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {sub.avgScorePercent !== null ? `${sub.avgScorePercent}%` : '—'}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {sub.bestScorePercent !== null
                          ? `Best ${sub.bestScorePercent}% · ${sub.attemptCount}x`
                          : 'No attempts'}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {sub.subjectRating}/100{' '}
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          ({sub.subjectGrade})
                        </span>
                      </div>
                      <div className={`text-xs font-medium mt-0.5 ${statusColor}`}>
                        {sub.readinessLabel}
                      </div>
                    </td>

                    <td className="py-3.5 px-5 text-right no-print">
                      <button
                        type="button"
                        onClick={() => onConfigureSubjectTest(PAPER_BY_ID[sub.id])}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Practice PYQs
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Chapter Completion Checklist (Synced Live with 60-Day Study Planner) */}
      <section
        aria-label="Chapter completion tracker"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
              Chapter Completion Tracker
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Tick off completed NCERT chapters &amp; revision slots here — synced live with your 60-Day Study Planner
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            {/* Live Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={chapterSearch}
                onChange={(e) => setChapterSearch(e.target.value)}
                placeholder="Search chapter or book..."
                aria-label="Search chapters"
                className="pl-8 pr-3 py-1.5 w-48 sm:w-56 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
              />
            </div>

            {/* Status Segmented Filter */}
            <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'pending', label: 'Pending' },
                  { id: 'completed', label: 'Completed' },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setChapterStatus(st.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    chapterStatus === st.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Subject Filter Tabs */}
        <div className="no-print flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setChapterSubject('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              chapterSubject === 'all'
                ? 'bg-blue-700 text-white dark:bg-blue-600'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            All Subjects ({analytics.completedChapters}/{analytics.totalChapters})
          </button>
          {analytics.subjects.map((sub) => (
            <button
              key={sub.id}
              type="button"
              onClick={() => setChapterSubject(sub.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                chapterSubject === sub.id
                  ? 'bg-blue-700 text-white dark:bg-blue-600'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {sub.shortName} ({sub.chaptersCompleted}/{sub.chaptersTotal})
            </button>
          ))}
        </div>

        {/* Chapter List */}
        {visibleChapters.length === 0 ? (
          <div className="py-10 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              No chapters match your current filter
            </p>
            <button
              type="button"
              onClick={() => {
                setChapterSubject('all');
                setChapterStatus('all');
                setChapterSearch('');
              }}
              className="mt-2 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
            {visibleChapters.map((item) => {
              const subjMeta = PLANNER_SUBJECTS[item.slot.subjectId];
              const isDone = item.slot.completed;
              return (
                <div
                  key={item.slot.id}
                  className="py-3 flex items-start sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 px-2 rounded-md transition-colors"
                >
                  <button
                    type="button"
                    onClick={() =>
                      onTogglePlannerSlot(item.dayNumber, item.slot.slotNumber)
                    }
                    className="flex items-start gap-3 text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        isDone
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                      }`}
                    >
                      {isDone && <Check className="w-3.5 h-3.5" />}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-medium leading-snug ${
                          isDone
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {item.slot.topic}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {subjMeta.shortName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.slot.bookTag}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          Day {item.dayNumber} ({formatReadableDate(parseLocalDate(item.dateISO))})
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Phase {item.phase}</span>
                      </div>
                    </div>
                  </button>

                  <span
                    className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                      isDone
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {isDone ? 'Completed' : 'Pending'}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Footer Controls */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono tabular-nums">
            Showing {visibleChapters.length} of {filteredChapters.length} study slots
          </span>

          <div className="flex items-center gap-4">
            {filteredChapters.length > 12 && (
              <button
                type="button"
                onClick={() => setShowAllChapters((v) => !v)}
                className="font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
              >
                {showAllChapters
                  ? 'Show Compact List (12)'
                  : `Show All ${filteredChapters.length} Chapters`}
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigateWorkspace('planner')}
              className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-200 hover:underline cursor-pointer"
            >
              Open Full 60-Day Schedule
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Bottom Split: Recent PYQ Scores + Revision Resources Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent PYQ Attempts & Scores */}
        <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
                Recent PYQ Scores &amp; Paper Attempts
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Review marking schemes, self-evaluate subjective answers, or track score gains
              </p>
            </div>
            {attempts.length > 0 && (
              <button
                type="button"
                onClick={onOpenHistory}
                className="no-print inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <History className="w-3.5 h-3.5" />
                View All ({attempts.length})
              </button>
            )}
          </div>

          {attempts.length === 0 ? (
            <div className="p-8 text-center flex-1 flex flex-col items-center justify-center">
              <Target className="w-7 h-7 text-slate-400 dark:text-slate-500 mb-2.5" />
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                No PYQ papers attempted yet
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
                Take a chapter-wise PYQ test or a 3-hour board mock to record your scores and unlock full analytics.
              </p>
              <button
                type="button"
                onClick={() => onNavigateWorkspace('papers')}
                className="no-print mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors cursor-pointer"
              >
                Browse Board Papers
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-5">Paper / Scope</th>
                    <th className="py-2.5 px-4 text-right">Marks</th>
                    <th className="py-2.5 px-4 text-right">Score %</th>
                    <th className="py-2.5 px-4 text-right">Time</th>
                    <th className="py-2.5 px-5 text-right no-print">Review</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                  {attempts.slice(0, 6).map((att) => {
                    const pct = Math.round(att.summary.percentage * 10) / 10;
                    const dt = new Date(att.completedAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                    });
                    const scopeText =
                      att.chapters && att.chapters.length > 0
                        ? `${att.chapters.length} Ch. PYQs`
                        : att.scope === 'full'
                          ? 'Full Paper'
                          : att.scope === 'mcq'
                            ? 'MCQs Only'
                            : 'Subjective';

                    return (
                      <tr
                        key={att.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-3 px-5">
                          <div className="font-medium text-slate-900 dark:text-slate-100">
                            {att.subjectName}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                            {scopeText} · {att.setId ?? 'Standard'} · {dt}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-700 dark:text-slate-300">
                          {att.summary.totalScored}/{att.summary.maxPossibleMarks}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                          <span
                            className={
                              pct >= 75
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : pct >= 50
                                  ? 'text-blue-700 dark:text-blue-400'
                                  : 'text-amber-700 dark:text-amber-400'
                            }
                          >
                            {pct}%
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                          {formatDuration(att.durationSeconds)}
                        </td>
                        <td className="py-3 px-5 text-right no-print">
                          <button
                            type="button"
                            onClick={() => onOpenAttemptResult(att)}
                            className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Review
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Study Notes & Quick Capsules Summary */}
        <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-col justify-between gap-6">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
              Revision Assets Progress
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Topper notes &amp; active-recall flashcards supporting your study rating
            </p>

            <div className="mt-5 space-y-5">
              {/* Study Notes */}
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                    Study Notes Bookmarked
                  </span>
                  <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {analytics.notesBookmarked} / {analytics.notesTotal}
                  </span>
                </div>
                <div className="mt-2 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-blue-700 dark:bg-blue-500 transition-all duration-300"
                    style={{
                      width: `${
                        analytics.notesTotal > 0
                          ? Math.round((analytics.notesBookmarked / analytics.notesTotal) * 100)
                          : 0
                      }%`,
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateWorkspace('notes')}
                  className="no-print mt-2 inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  Open Study Notes
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              {/* Quick Capsules */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    Quick Capsules Revised
                  </span>
                  <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {analytics.capsulesRevised} / {analytics.capsulesTotal}
                  </span>
                </div>
                <div className="mt-2 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-600 dark:bg-emerald-500 transition-all duration-300"
                    style={{
                      width: `${
                        analytics.capsulesTotal > 0
                          ? Math.round((analytics.capsulesRevised / analytics.capsulesTotal) * 100)
                          : 0
                      }%`,
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateWorkspace('capsules')}
                  className="no-print mt-2 inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  Revise Quick Capsules
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() =>
                onOpenPdfExport({
                  contentMode: 'combined',
                  subjectScope: 'all',
                  singleChapterId: null,
                })
              }
              className="no-print w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Notes &amp; Capsules PDF
            </button>

            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Auto-saved locally
              </span>
              <span className="font-mono tabular-nums">
                2027 CBSE Arts
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
