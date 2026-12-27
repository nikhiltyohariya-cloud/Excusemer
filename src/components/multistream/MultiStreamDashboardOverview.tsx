import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookMarked,
  BookOpenCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  FileText,
  Flame,
  Gamepad2,
  Layers,
  Lock,
  Plus,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  SLOT_1_DAY_TIME,
  SLOT_1_NIGHT_TIME,
  SLOT_2_TIME,
  SLOT_CHECKLIST_LABELS,
  StreamDefinition,
} from '../../data/multiStreamData';
import {
  GRAMMAR_LEARN_CARDS,
  GRAMMAR_QUIZ_QUESTIONS,
} from '../../data/grammarLabData';
import {
  computeCurrentStreak,
  computeStreamStats,
  getActiveDayForStream,
  getLast7DaysActivity,
  getSlotChecks,
  getTodayLocalISO,
  GrammarLabProgressState,
  MultiStreamStreakState,
  StreamProgressData,
} from '../../utils/multiStreamStorage';
import { UnifiedAutoDiagnostics } from '../../utils/autoDiagnostics';

export type AppSection =
  | 'dashboard'
  | 'subjective'
  | 'mcq'
  | 'papers'
  | 'planner'
  | 'revise'
  | 'games'
  | 'grammar';

interface MultiStreamDashboardOverviewProps {
  stream: StreamDefinition;
  streamProgress: StreamProgressData;
  streakState: MultiStreamStreakState;
  grammarProgress: GrammarLabProgressState;
  slot1NightMode: boolean;
  solvedPapersCount: number;
  revisedTopicsPercent: number;
  openMistakesCount: number;
  targetPercent: number;
  autoDiagnostics: UnifiedAutoDiagnostics;
  onToggleSlotCheck: (
    dayNumber: number,
    slotIndex: 1 | 2,
    checkIndex: 0 | 1 | 2
  ) => void;
  onAdjustPyqCount: (subjectId: string, delta: number) => void;
  onCheckInToday: () => void;
  onNavigateSection: (
    section: AppSection,
    pyqLink?: { mode?: 'routine' | 'mega' | 'subj' | 'bank' | 'ai'; subjectId?: string; chapter?: string }
  ) => void;
}

function getCountdownToNextExam(stream: StreamDefinition, nowMs: number) {
  const upcoming = stream.exams
    .map((exam) => ({
      exam,
      diffMs: new Date(`${exam.dateISO}T10:30:00+05:30`).getTime() - nowMs,
    }))
    .find((entry) => entry.diffMs > 0);

  const chosen = upcoming ?? {
    exam: stream.exams[stream.exams.length - 1],
    diffMs: 0,
  };

  const totalSec = Math.max(0, Math.floor(chosen.diffMs / 1000));
  return {
    nextExam: chosen.exam,
    finished: !upcoming,
    days: Math.floor(totalSec / 86400),
    hours: Math.floor((totalSec % 86400) / 3600),
    mins: Math.floor((totalSec % 3600) / 60),
    secs: totalSec % 60,
  };
}

export function MultiStreamDashboardOverview({
  stream,
  streamProgress,
  streakState,
  grammarProgress,
  slot1NightMode,
  solvedPapersCount,
  revisedTopicsPercent,
  openMistakesCount,
  targetPercent,
  autoDiagnostics,
  onToggleSlotCheck,
  onAdjustPyqCount,
  onCheckInToday,
  onNavigateSection,
}: MultiStreamDashboardOverviewProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const activeStats = useMemo(
    () => computeStreamStats(stream.id, streamProgress),
    [stream.id, streamProgress]
  );

  const activeDay = useMemo(() => getActiveDayForStream(stream), [stream]);
  const s1Checks = getSlotChecks(streamProgress, activeDay.dayNumber, 1);
  const s2Checks = getSlotChecks(streamProgress, activeDay.dayNumber, 2);
  const todayCompleted = s1Checks.filter(Boolean).length + s2Checks.filter(Boolean).length;
  const todayPercent = Math.round((todayCompleted / 6) * 100);

  const countdown = useMemo(
    () => getCountdownToNextExam(stream, nowMs),
    [stream, nowMs]
  );

  const currentStreak = computeCurrentStreak(streakState.activeDates);
  const last7Days = getLast7DaysActivity(streakState.activeDates);
  const checkedInToday = streakState.activeDates.includes(getTodayLocalISO());

  // Grammar Mastery Summary
  const grammarLearnedCount = grammarProgress.learnedRuleIds.length;
  const grammarTotalRules = GRAMMAR_LEARN_CARDS.length;
  const grammarMasteryPct = Math.round((grammarLearnedCount / grammarTotalRules) * 100);
  const grammarAnswered = Object.values(grammarProgress.quizAnswers);
  const grammarCorrect = grammarAnswered.filter((a) => a.isCorrect).length;
  const grammarAccuracy =
    grammarAnswered.length > 0
      ? Math.round((grammarCorrect / grammarAnswered.length) * 100)
      : 0;

  // SVG Ring Math
  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - todayPercent / 100);

  return (
    <div className="space-y-6">
      {/* 1. Dedicated Stream Board 2027 Hero Countdown & 5-Exam Datesheet */}
      <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-5 border-b border-[#EFE5D7] dark:border-[#D4AF37]/15">
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A1222] dark:text-[#E5C158]">
              CBSE Class 12 · {stream.name} · Feb–Mar 2027
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-[#1F080C] dark:text-[#FBF5E9]">
              {countdown.finished
                ? `${stream.shortName} Board 2027 Complete`
                : `Next Board Exam: ${countdown.nextExam.subject}`}
            </h1>
            <p className="text-xs sm:text-sm text-[#5C3B40] dark:text-[#D5BFA8]">
              {countdown.nextExam.dateLabel}, 2027 · {stream.tagline}
            </p>
          </div>

          <div className="grid grid-cols-4 gap-2 sm:gap-3 shrink-0">
            {[
              { label: 'Days', value: String(countdown.days).padStart(2, '0') },
              { label: 'Hours', value: String(countdown.hours).padStart(2, '0') },
              { label: 'Mins', value: String(countdown.mins).padStart(2, '0') },
              { label: 'Secs', value: String(countdown.secs).padStart(2, '0') },
            ].map((u) => (
              <div
                key={u.label}
                className="min-w-[66px] sm:min-w-[78px] rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] px-2.5 py-2.5 text-center"
              >
                <div className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#7A1222] dark:text-[#E5C158] leading-none">
                  {u.value}
                </div>
                <div className="mt-1 text-[10px] uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8]">
                  {u.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5-Exam Board 2027 Schedule Strip (10:30 AM IST) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {stream.exams.map((exam) => {
            const targetMs = new Date(`${exam.dateISO}T10:30:00+05:30`).getTime();
            const daysRemaining = Math.ceil((targetMs - nowMs) / 86400000);
            const isNext = !countdown.finished && countdown.nextExam.id === exam.id;
            const isDone = daysRemaining < 0;

            return (
              <div
                key={exam.id}
                className={`rounded-xl border px-3 py-2.5 transition-colors ${
                  isNext
                    ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222]/5 dark:bg-[#D4AF37]/10'
                    : 'border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2]/80 dark:bg-[#160306]/80'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[11px] font-mono tabular-nums">
                  <span className="font-semibold text-[#7A1222] dark:text-[#E5C158]">
                    {exam.dateLabel}
                  </span>
                  <span className="text-[#5C3B40] dark:text-[#C5AE98]">
                    {isDone ? 'Done' : daysRemaining === 0 ? 'Today' : `${daysRemaining}d`}
                  </span>
                </div>
                <div className="mt-1 text-xs sm:text-sm font-semibold text-[#1F080C] dark:text-[#FBF5E9] truncate">
                  {exam.subject} ({exam.code})
                </div>
                <div className="text-[10px] text-[#5C3B40] dark:text-[#D5BFA8]">
                  {exam.timeLabel}
                </div>
              </div>
            );
          })}
        </div>

        {/* Primary Action Row */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => onNavigateSection('papers')}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>Open {stream.shortName} PYQs &amp; 95+ Routine (Dec 26)</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('planner')}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] text-[#1F080C] dark:text-[#FBF5E9] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            <CalendarDays className="w-4 h-4 text-[#7A1222] dark:text-[#E5C158]" />
            <span>95+ PYQ Planner (Dec 26)</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('revise')}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] text-[#1F080C] dark:text-[#FBF5E9] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            <BookMarked className="w-4 h-4 text-[#7A1222] dark:text-[#E5C158]" />
            <span>Topics &amp; Mistake Book</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('mcq')}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#7A1222]/40 dark:border-[#D4AF37]/45 bg-[#FAF7F2] dark:bg-[#160306] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] text-[#7A1222] dark:text-[#E5C158] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Layers className="w-4 h-4" />
            <span>
              MCQs ({autoDiagnostics.interactiveSummary.megaMcqAttempted}/
              {autoDiagnostics.interactiveSummary.megaMcqTotal})
            </span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('subjective')}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#7A1222]/10 dark:bg-[#D4AF37]/15 border border-[#7A1222]/45 dark:border-[#D4AF37]/50 hover:bg-[#7A1222]/15 dark:hover:bg-[#D4AF37]/25 text-[#7A1222] dark:text-[#E5C158] text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              Subjective + AI ({autoDiagnostics.interactiveSummary.megaSubjPracticed}/
              {autoDiagnostics.interactiveSummary.megaSubjTotal})
            </span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('games')}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] text-[#1F080C] dark:text-[#FBF5E9] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Gamepad2 className="w-4 h-4 text-[#7A1222] dark:text-[#E5C158]" />
            <span>2D Study Games</span>
          </button>
        </div>
      </section>

      {/* 1B. Auto-Fetched Score, Achievements & Where to Improve Summary */}
      <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#EFE5D7] dark:border-[#D4AF37]/15">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A1222] dark:text-[#E5C158]">
              Live Performance Snapshot
            </p>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              Auto-Fetched Score, Achievements &amp; Where to Improve
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigateSection('papers', { mode: 'mega' })}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>1,000+ MCQs</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('papers', { mode: 'subj' })}
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#7A1222]/40 dark:border-[#D4AF37]/45 bg-[#FAF7F2] dark:bg-[#160306] text-[#7A1222] dark:text-[#E5C158] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>1,000+ Subjective</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('revise')}
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Mistake Book ({openMistakesCount})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Card A: Auto Score & 1,000+ MCQ Progress */}
          <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C3B40] dark:text-[#D5BFA8]">
                Auto-Fetched Score
              </span>
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono tabular-nums text-3xl font-bold text-[#7A1222] dark:text-[#E5C158]">
                  {autoDiagnostics.scorePercent !== null
                    ? `${autoDiagnostics.scorePercent}%`
                    : '—'}
                </span>
                <span className="text-xs font-mono text-[#5C3B40] dark:text-[#D5BFA8]">
                  Target: {targetPercent}%
                </span>
              </div>
              <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                {autoDiagnostics.scoreSourceLabel}
              </p>
            </div>

            <div className="pt-2.5 border-t border-[#E5D8C5] dark:border-[#D4AF37]/15 space-y-2">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                  <span className="text-[#5C3B40] dark:text-[#D5BFA8]">1,000+ MCQ Bank</span>
                  <span className="font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                    {autoDiagnostics.interactiveSummary.megaMcqAttempted}/
                    {autoDiagnostics.interactiveSummary.megaMcqTotal}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#E5D8C5] dark:bg-[#3A0A12] overflow-hidden">
                  <div
                    className="h-full bg-[#7A1222] dark:bg-[#E5C158] transition-all duration-300"
                    style={{
                      width: `${
                        autoDiagnostics.interactiveSummary.megaMcqTotal > 0
                          ? Math.min(
                              100,
                              Math.round(
                                (autoDiagnostics.interactiveSummary.megaMcqAttempted /
                                  autoDiagnostics.interactiveSummary.megaMcqTotal) *
                                  100
                              )
                            )
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                  <span className="text-[#5C3B40] dark:text-[#D5BFA8]">1,000+ Subjective</span>
                  <span className="font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                    {autoDiagnostics.interactiveSummary.megaSubjPracticed}/
                    {autoDiagnostics.interactiveSummary.megaSubjTotal}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#E5D8C5] dark:bg-[#3A0A12] overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 dark:bg-emerald-400 transition-all duration-300"
                    style={{
                      width: `${
                        autoDiagnostics.interactiveSummary.megaSubjTotal > 0
                          ? Math.min(
                              100,
                              Math.round(
                                (autoDiagnostics.interactiveSummary.megaSubjPracticed /
                                  autoDiagnostics.interactiveSummary.megaSubjTotal) *
                                  100
                              )
                            )
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card B: Auto-Synced Achievements */}
          <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C3B40] dark:text-[#D5BFA8] inline-flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-[#7A1222] dark:text-[#E5C158]" />
                Achievements
              </span>
              <span className="font-mono text-xs font-bold text-[#7A1222] dark:text-[#E5C158]">
                {autoDiagnostics.unlockedAchievementsCount}/{autoDiagnostics.achievements.length}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {autoDiagnostics.achievements.slice(0, 6).map((ach) => (
                <div
                  key={ach.id}
                  className={`rounded-lg border px-2 py-1.5 flex items-center gap-1.5 text-[11px] ${
                    ach.unlocked
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-[#1F080C] dark:text-[#FBF5E9] font-semibold'
                      : 'border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-white/60 dark:bg-[#24060B]/60 text-[#5C3B40] dark:text-[#C5AE98] opacity-80'
                  }`}
                >
                  {ach.unlocked ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <Lock className="w-3 h-3 shrink-0" />
                  )}
                  <span className="truncate">{ach.title}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Card C: Auto-Detected Where to Improve */}
          <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] p-4 space-y-2.5 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C3B40] dark:text-[#D5BFA8] inline-flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-[#7A1222] dark:text-[#E5C158]" />
                  Where to Improve
                </span>
                <span className="text-[10px] font-mono text-[#5C3B40] dark:text-[#D5BFA8]">
                  Live Audit
                </span>
              </div>

              {autoDiagnostics.improvementInsights.topWeakChapters.length > 0 ? (
                <div className="space-y-1.5">
                  {autoDiagnostics.improvementInsights.topWeakChapters.slice(0, 3).map((wc) => (
                    <button
                      key={wc.label}
                      type="button"
                      onClick={() =>
                        onNavigateSection('papers', {
                          mode: 'mega',
                          subjectId: wc.subjectId,
                          chapter: wc.hasMegaMatch ? wc.chapter : 'all',
                        })
                      }
                      className="w-full text-left rounded-lg border border-rose-500/35 bg-rose-500/8 hover:bg-rose-500/15 px-2.5 py-1.5 flex items-center justify-between gap-2 text-xs cursor-pointer transition-colors"
                    >
                      <span className="truncate font-medium text-[#1F080C] dark:text-[#FBF5E9]">
                        {wc.label}
                      </span>
                      <span className="font-mono text-[10px] font-bold text-rose-700 dark:text-rose-300 shrink-0">
                        {wc.hits}x · Drill
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8] leading-relaxed">
                  {autoDiagnostics.improvementInsights.actionNudges[0] ??
                    'Solve MCQs in the 1,000+ MCQ Mega Drill to surface chapter-level improvement areas automatically.'}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigateSection('papers', { mode: 'mega' })}
              className="text-xs font-semibold text-[#7A1222] dark:text-[#E5C158] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>View Full Diagnostics &amp; Score Chart</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 2. Three Core Metric Cards: Daily Progress Ring | Study Streak | Stream PYQs Solved */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Daily Progress Ring */}
        <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-5 flex items-center gap-5">
          <div className="relative w-28 h-28 shrink-0">
            <svg viewBox="0 0 112 112" className="w-full h-full -rotate-90">
              <circle
                cx="56"
                cy="56"
                r={ringRadius}
                fill="none"
                strokeWidth="8"
                className="stroke-[#EFE5D7] dark:stroke-[#3A0A12]"
              />
              <circle
                cx="56"
                cy="56"
                r={ringRadius}
                fill="none"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="stroke-[#7A1222] dark:stroke-[#E5C158] transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono tabular-nums text-xl font-bold text-[#1F080C] dark:text-[#FBF5E9] leading-none">
                {todayPercent}%
              </span>
              <span className="mt-1 font-mono tabular-nums text-[11px] text-[#5C3B40] dark:text-[#D5BFA8]">
                {todayCompleted}/6
              </span>
            </div>
          </div>

          <div className="min-w-0 space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7A1222] dark:text-[#E5C158]">
              Daily Progress Ring
            </p>
            <h2 className="text-base font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              {activeDay.dateShort} · Day {activeDay.dayNumber}
            </h2>
            <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8] leading-relaxed">
              {stream.shortName} plan overall:{' '}
              <span className="font-mono font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
                {activeStats.percent}%
              </span>{' '}
              ({activeStats.completedSlots}/{activeStats.totalSlots} slots)
            </p>
          </div>
        </section>

        {/* Study Streak Counter */}
        <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7A1222] dark:text-[#E5C158]">
                Study Streak
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-mono tabular-nums text-3xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                  {currentStreak}
                </span>
                <span className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                  day{currentStreak === 1 ? '' : 's'} · Best {streakState.bestStreak}d
                </span>
              </div>
            </div>
            <Flame className="w-6 h-6 text-[#7A1222] dark:text-[#E5C158] shrink-0" />
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {last7Days.map((d) => (
              <div
                key={d.dateISO}
                className={`py-1.5 rounded-lg border text-center text-[10px] font-mono font-semibold ${
                  d.active
                    ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                    : d.isToday
                    ? 'border-[#7A1222]/50 dark:border-[#D4AF37]/50 bg-[#FAF7F2] dark:bg-[#160306] text-[#1F080C] dark:text-[#FBF5E9]'
                    : 'border-[#E5D8C5] dark:border-[#D4AF37]/15 bg-[#FAF7F2]/60 dark:bg-[#160306]/50 text-[#5C3B40] dark:text-[#C5AE98]'
                }`}
              >
                {d.shortDay}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={onCheckInToday}
            disabled={checkedInToday}
            className={`min-h-[40px] w-full rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              checkedInToday
                ? 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 cursor-default'
                : 'bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306]'
            }`}
          >
            {checkedInToday ? 'Checked In Today' : 'Log Today’s Study Check-In'}
          </button>
        </section>

        {/* Stream Subject-Wise PYQ Tally */}
        <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-5 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7A1222] dark:text-[#E5C158]">
                {stream.shortName} PYQs Solved
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-mono tabular-nums text-3xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                  {activeStats.totalPyqs}
                </span>
                <span className="text-xs font-mono tabular-nums text-[#5C3B40] dark:text-[#D5BFA8]">
                  / {activeStats.totalTargetPyqs} target
                </span>
              </div>
            </div>
            <Target className="w-6 h-6 text-[#7A1222] dark:text-[#E5C158] shrink-0" />
          </div>

          <div className="space-y-1.5">
            {stream.subjects.map((subj) => {
              const count = streamProgress.pyqCounts[subj.id] ?? 0;
              return (
                <div
                  key={subj.id}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="text-[#1F080C] dark:text-[#FBF5E9] truncate">
                    {subj.shortName}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono tabular-nums text-[#5C3B40] dark:text-[#D5BFA8]">
                      {count}/{subj.defaultTargetPyqs}
                    </span>
                    <button
                      type="button"
                      aria-label={`Add 1 PYQ to ${subj.name}`}
                      onClick={() => onAdjustPyqCount(subj.id, 1)}
                      className="min-w-[32px] min-h-[30px] px-2 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] text-[#7A1222] dark:text-[#E5C158] font-mono font-bold inline-flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />1
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 3. Today's 2 Study Slots Quick Action Card */}
      <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#EFE5D7] dark:border-[#D4AF37]/15 flex flex-wrap items-center justify-between gap-2 bg-[#FAF7F2]/70 dark:bg-[#1B0408]">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              Today’s Focus · {stream.shortName} ({activeDay.dateShort}, {activeDay.weekday})
            </h2>
            <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
              {stream.balanceRule}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateSection('planner')}
            className="text-xs font-semibold text-[#7A1222] dark:text-[#E5C158] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>View Full Board Schedule</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#EFE5D7] dark:divide-[#D4AF37]/15">
          {activeDay.slots.map((slot) => {
            const checks = slot.slotIndex === 1 ? s1Checks : s2Checks;
            const slotWindow =
              slot.slotIndex === 1
                ? slot1NightMode
                  ? SLOT_1_NIGHT_TIME
                  : SLOT_1_DAY_TIME
                : SLOT_2_TIME;
            return (
              <div key={slot.slotIndex} className="p-4 sm:p-5 space-y-3">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7A1222] dark:text-[#E5C158]">
                    Focus Block {slot.slotIndex} ({slotWindow}) · {slot.subject}
                  </div>
                  <h3 className="mt-0.5 text-sm sm:text-base font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
                    {slot.topic}
                  </h3>
                </div>

                <div className="space-y-2">
                  {SLOT_CHECKLIST_LABELS.map((label, idx) => {
                    const checkIdx = idx as 0 | 1 | 2;
                    const checked = checks[checkIdx];
                    return (
                      <button
                        key={label}
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() =>
                          onToggleSlotCheck(activeDay.dayNumber, slot.slotIndex, checkIdx)
                        }
                        className={`w-full min-h-[44px] px-3 py-2 rounded-xl border text-left flex items-center gap-3 transition-colors cursor-pointer ${
                          checked
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-[#1F080C] dark:text-[#FBF5E9]'
                            : 'border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2]/60 dark:bg-[#160306]/70 hover:bg-[#FAF7F2] dark:hover:bg-[#3A0A12]/50 text-[#1F080C] dark:text-[#FBF5E9]'
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                            checked
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-[#B9A38A] dark:border-[#D4AF37]/50 bg-white dark:bg-[#24060B]'
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5" strokeWidth={2.75} />}
                        </span>
                        <span
                          className={`text-xs sm:text-sm ${
                            checked ? 'line-through opacity-75' : ''
                          }`}
                        >
                          {label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Complete Dedicated Stream Toolkit */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigateSection('subjective')}
          className="rounded-2xl border border-[#D4AF37]/45 hover:border-[#7A1222] dark:hover:border-[#E5C158] bg-white dark:bg-[#24060B] p-4 text-left flex flex-col justify-between gap-3 transition-colors cursor-pointer"
        >
          <div className="space-y-1.5">
            <Sparkles className="w-5 h-5 text-[#7A1222] dark:text-[#E5C158]" />
            <h3 className="text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              Subjective + AI Evaluator
            </h3>
            <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
              1,001 subjective Qs with built-in AI grading (typed or photo) &amp; permanent answer tracker.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#7A1222] dark:text-[#E5C158] inline-flex items-center gap-1">
            Open Subjective + AI <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateSection('mcq')}
          className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 hover:border-[#7A1222] dark:hover:border-[#E5C158] bg-white dark:bg-[#24060B] p-4 text-left flex flex-col justify-between gap-3 transition-colors cursor-pointer"
        >
          <div className="space-y-1.5">
            <Layers className="w-5 h-5 text-[#7A1222] dark:text-[#E5C158]" />
            <h3 className="text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              MCQ Arena (Score &amp; Mistakes)
            </h3>
            <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
              Live accuracy, mistake count &amp; weak-chapter jumper right above 1,015 board MCQs.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#7A1222] dark:text-[#E5C158] inline-flex items-center gap-1">
            Open MCQ Arena <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateSection('papers')}
          className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 hover:border-[#7A1222] dark:hover:border-[#E5C158] bg-white dark:bg-[#24060B] p-4 text-left flex flex-col justify-between gap-3 transition-colors cursor-pointer"
        >
          <div className="space-y-1.5">
            <FileText className="w-5 h-5 text-[#7A1222] dark:text-[#E5C158]" />
            <h3 className="text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              {stream.shortName} Board PYQs
            </h3>
            <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
              {solvedPapersCount} logged · Top Score, Achievements, Weak-Spot Audit &amp; Dec 26 Practical 95+ PYQ Routine.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#7A1222] dark:text-[#E5C158] inline-flex items-center gap-1">
            Open PYQs <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateSection('planner')}
          className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 hover:border-[#7A1222] dark:hover:border-[#E5C158] bg-white dark:bg-[#24060B] p-4 text-left flex flex-col justify-between gap-3 transition-colors cursor-pointer"
        >
          <div className="space-y-1.5">
            <CalendarDays className="w-5 h-5 text-[#7A1222] dark:text-[#E5C158]" />
            <h3 className="text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              4-Phase 95+ PYQ Planner
            </h3>
            <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
              {activeStats.percent}% complete · Dec 26 – Mar 27 95+ PYQ schedule &amp; A4 PDF plan export.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#7A1222] dark:text-[#E5C158] inline-flex items-center gap-1">
            Open Planner <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateSection('revise')}
          className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 hover:border-[#7A1222] dark:hover:border-[#E5C158] bg-white dark:bg-[#24060B] p-4 text-left flex flex-col justify-between gap-3 transition-colors cursor-pointer"
        >
          <div className="space-y-1.5">
            <BookMarked className="w-5 h-5 text-[#7A1222] dark:text-[#E5C158]" />
            <h3 className="text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              Topics &amp; Mistake Book
            </h3>
            <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
              {revisedTopicsPercent}% sub-topics revised · {openMistakesCount} active mistakes to fix across all 5 subjects.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#7A1222] dark:text-[#E5C158] inline-flex items-center gap-1">
            Open Topics &amp; Mistakes <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateSection('games')}
          className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 hover:border-[#7A1222] dark:hover:border-[#E5C158] bg-white dark:bg-[#24060B] p-4 text-left flex flex-col justify-between gap-3 transition-colors cursor-pointer"
        >
          <div className="space-y-1.5">
            <Gamepad2 className="w-5 h-5 text-[#7A1222] dark:text-[#E5C158]" />
            <h3 className="text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              2D Study Games
            </h3>
            <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
              Chronicle Catcher arcade, Matrix Card Match &amp; Concept Forge across all 5 subjects.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#7A1222] dark:text-[#E5C158] inline-flex items-center gap-1">
            Play Games <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateSection('grammar')}
          className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 hover:border-[#7A1222] dark:hover:border-[#E5C158] bg-white dark:bg-[#24060B] p-4 text-left flex flex-col justify-between gap-3 transition-colors cursor-pointer"
        >
          <div className="space-y-1.5">
            <BookOpenCheck className="w-5 h-5 text-[#7A1222] dark:text-[#E5C158]" />
            <h3 className="text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              English Grammar Lab
            </h3>
            <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
              {grammarMasteryPct}% rules mastered · {grammarAnswered.length}/{GRAMMAR_QUIZ_QUESTIONS.length} quiz Qs ({grammarAccuracy}% acc).
            </p>
          </div>
          <span className="text-xs font-semibold text-[#7A1222] dark:text-[#E5C158] inline-flex items-center gap-1">
            Open Grammar Lab <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>
      </section>

      {/* 5. Dedicated Arts Board 2027 Rule Strip */}
      <section className="no-print rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-white/70 dark:bg-[#24060B]/70 px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
          Active Track:{' '}
          <strong className="text-[#1F080C] dark:text-[#FBF5E9]">{stream.name}</strong> ·
          2 Focused PYQ Blocks Daily (~5.5 hrs/day) · Dec 26, 2026 – Mar 27, 2027.
        </div>
      </section>
    </div>
  );
}
