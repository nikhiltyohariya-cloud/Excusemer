import { useEffect, useMemo, useRef, useState } from 'react';
import Chart from 'chart.js/auto';
import {
  AlertCircle,
  Award,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Edit3,
  FileCheck2,
  LineChart,
  Lock,
  Plus,
  Target,
  TrendingUp,
} from 'lucide-react';
import { StreamDefinition } from '../../data/multiStreamData';
import { PyqScoreLogEntry } from '../../utils/multiStreamStorage';

export interface InteractivePyqDiagnosticSummary {
  totalPracticed: number;
  mcqAttempted: number;
  mcqCorrect: number;
  weakChapters: { chapter: string; subjectName: string; missCount: number }[];
}

interface PyqScoreTrackerPanelProps {
  stream: StreamDefinition;
  scores: PyqScoreLogEntry[];
  totalQueueCount: number;
  attachedPdfCount: number;
  selectedSubjectId: string; // 'all' | subject.id
  targetPercent: number;
  streakDays?: number;
  interactiveSummary?: InteractivePyqDiagnosticSummary;
  onSelectSubject: (subjectId: string) => void;
  onUpdateTargetPercent: (nextTarget: number) => void;
  onOpenQuickLog: () => void;
}

export function PyqScoreTrackerPanel({
  stream,
  scores,
  totalQueueCount,
  attachedPdfCount,
  selectedSubjectId,
  targetPercent,
  streakDays = 0,
  interactiveSummary,
  onSelectSubject,
  onUpdateTargetPercent,
  onOpenQuickLog,
}: PyqScoreTrackerPanelProps) {
  const [chartOpen, setChartOpen] = useState(true);
  const [chartType, setChartType] = useState<'line' | 'bar'>('line');
  const [chartScope, setChartScope] = useState<'synced' | 'all'>('synced');
  const [editingTarget, setEditingTarget] = useState(false);
  const [targetDraft, setTargetDraft] = useState(String(targetPercent));

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<Chart | null>(null);

  useEffect(() => {
    setTargetDraft(String(targetPercent));
  }, [targetPercent]);

  // Overall & per-subject KPI metrics
  const overallAvg = useMemo(() => {
    if (scores.length === 0) return null;
    const sum = scores.reduce((acc, s) => acc + s.percent, 0);
    return Math.round((sum / scores.length) * 10) / 10;
  }, [scores]);

  const highestEntry = useMemo(() => {
    if (scores.length === 0) return null;
    return scores.reduce((best, cur) => (cur.percent > best.percent ? cur : best), scores[0]);
  }, [scores]);

  const subjectStats = useMemo(() => {
    return stream.subjects.map((subj) => {
      const subScores = scores.filter((s) => s.subjectId === subj.id);
      const avg =
        subScores.length > 0
          ? Math.round((subScores.reduce((a, b) => a + b.percent, 0) / subScores.length) * 10) / 10
          : null;
      return {
        subject: subj,
        solved: subScores.length,
        avg,
      };
    });
  }, [stream.subjects, scores]);

  // Achievements computed live from PYQ logs, interactive bank & streak
  const achievements = useMemo(() => {
    const distinctSubjects = new Set(scores.map((s) => s.subjectId)).size;
    const hasDistinction = scores.some((s) => s.percent >= 85);
    const hasTargetAvg = overallAvg !== null && overallAvg >= targetPercent;
    const interactivePracticed = interactiveSummary?.totalPracticed ?? 0;

    return [
      {
        id: 'first-paper',
        title: 'Dec 18 Igniter',
        desc: 'Solve & log 1st PYQ paper',
        unlocked: scores.length >= 1,
        progress: `${Math.min(1, scores.length)}/1 paper`,
      },
      {
        id: 'paper-trio',
        title: 'Consistent Solver',
        desc: 'Log 5+ full or sprint PYQs',
        unlocked: scores.length >= 5,
        progress: `${Math.min(5, scores.length)}/5 papers`,
      },
      {
        id: 'distinction',
        title: 'Distinction (85%+)',
        desc: 'Score 85%+ in any PYQ',
        unlocked: hasDistinction,
        progress: highestEntry ? `Best ${highestEntry.percent}%` : 'Log a paper',
      },
      {
        id: 'all-rounder',
        title: '5-Subject Balance',
        desc: 'Log PYQs across 3+ subjects',
        unlocked: distinctSubjects >= 3,
        progress: `${distinctSubjects}/3 subjects`,
      },
      {
        id: 'bank-grinder',
        title: 'Bank Grinder',
        desc: 'Practice 20+ Bank PYQs',
        unlocked: interactivePracticed >= 20,
        progress: `${Math.min(20, interactivePracticed)}/20 Qs`,
      },
      {
        id: 'board-pace',
        title: `${targetPercent}% Board Pace`,
        desc: streakDays >= 3 ? `${streakDays}d streak · Target avg` : `Average ≥ ${targetPercent}%`,
        unlocked: hasTargetAvg,
        progress: overallAvg !== null ? `${overallAvg}% avg` : 'Not logged',
      },
    ];
  }, [scores, overallAvg, targetPercent, highestEntry, interactiveSummary, streakDays]);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  // Where to Improve diagnostics computed live
  const improvementInsights = useMemo(() => {
    // 1. Weak chapters aggregated from logged PYQ self-evaluations + missed interactive MCQs
    const weakChapterMap = new Map<string, { label: string; hits: number; subjectId?: string }>();
    for (const entry of scores) {
      for (const ch of entry.weakChapters) {
        const key = `${entry.subjectName}: ${ch}`;
        const prev = weakChapterMap.get(key);
        weakChapterMap.set(key, {
          label: key,
          hits: (prev?.hits ?? 0) + 1,
          subjectId: entry.subjectId,
        });
      }
    }
    for (const mc of interactiveSummary?.weakChapters ?? []) {
      const key = `${mc.subjectName}: ${mc.chapter}`;
      const prev = weakChapterMap.get(key);
      const subj = stream.subjects.find(
        (s) => s.name.toLowerCase() === mc.subjectName.toLowerCase()
      );
      weakChapterMap.set(key, {
        label: key,
        hits: (prev?.hits ?? 0) + mc.missCount,
        subjectId: prev?.subjectId ?? subj?.id,
      });
    }

    const topWeakChapters = Array.from(weakChapterMap.values())
      .sort((a, b) => b.hits - a.hits)
      .slice(0, 4);

    // 2. Lowest-scoring / lagging subjects below target
    const weakSubjects = subjectStats
      .filter((st) => st.avg !== null && st.avg < targetPercent)
      .sort((a, b) => (a.avg ?? 0) - (b.avg ?? 0))
      .slice(0, 3);

    // 3. Unattempted subjects in logged PYQs
    const unattemptedSubjects = subjectStats.filter((st) => st.solved === 0);

    // 4. Latest mistake notes
    const recentNotes = scores
      .filter((s) => s.mistakesNote.trim().length > 0)
      .slice(0, 2);

    return {
      topWeakChapters,
      weakSubjects,
      unattemptedSubjects,
      recentNotes,
    };
  }, [scores, interactiveSummary, subjectStats, targetPercent, stream.subjects]);

  const chartScores = useMemo(() => {
    const base =
      chartScope === 'all' || selectedSubjectId === 'all'
        ? scores
        : scores.filter((s) => s.subjectId === selectedSubjectId);
    return [...base].sort((a, b) => {
      const cmp = a.dateISO.localeCompare(b.dateISO);
      return cmp !== 0 ? cmp : a.loggedAtISO.localeCompare(b.loggedAtISO);
    });
  }, [scores, chartScope, selectedSubjectId]);

  // Render Chart.js Score Trend Chart with dashed Target % horizontal line
  useEffect(() => {
    if (!chartOpen || !canvasRef.current || chartScores.length === 0) {
      chartInstanceRef.current?.destroy();
      chartInstanceRef.current = null;
      return;
    }

    chartInstanceRef.current?.destroy();
    const isDark = document.documentElement.classList.contains('dark');
    const textColor = isDark ? '#D5BFA8' : '#3D181E';
    const gridColor = isDark ? 'rgba(212, 175, 55, 0.14)' : 'rgba(122, 18, 34, 0.08)';
    const primaryStroke = isDark ? '#E5C158' : '#7A1222';
    const targetStroke = isDark ? '#34D399' : '#059669';

    const labels = chartScores.map((s) => {
      const d = s.dateISO.slice(5);
      return `${d} · ${s.subjectName.slice(0, 4)}`;
    });
    const values = chartScores.map((s) => s.percent);
    const targetSeries = chartScores.map(() => targetPercent);

    chartInstanceRef.current = new Chart(canvasRef.current, {
      type: chartType,
      data: {
        labels,
        datasets: [
          {
            type: chartType,
            label: 'PYQ Score %',
            data: values,
            borderColor: primaryStroke,
            backgroundColor:
              chartType === 'bar'
                ? isDark
                  ? 'rgba(229, 193, 88, 0.78)'
                  : 'rgba(122, 18, 34, 0.8)'
                : isDark
                ? 'rgba(229, 193, 88, 0.16)'
                : 'rgba(122, 18, 34, 0.12)',
            borderWidth: 2,
            tension: 0.25,
            fill: chartType === 'line',
            pointRadius: 4,
            pointBackgroundColor: primaryStroke,
            borderRadius: chartType === 'bar' ? 5 : 0,
            maxBarThickness: 28,
          },
          {
            type: 'line',
            label: `Target (${targetPercent}%)`,
            data: targetSeries,
            borderColor: targetStroke,
            borderWidth: 1.75,
            borderDash: [6, 5],
            pointRadius: 0,
            fill: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: textColor,
              boxWidth: 12,
              padding: 12,
              font: { size: 11, family: 'Plus Jakarta Sans, sans-serif' },
            },
          },
          tooltip: {
            backgroundColor: isDark ? '#24060B' : '#FFFFFF',
            titleColor: isDark ? '#FBF5E9' : '#1F080C',
            bodyColor: isDark ? '#D5BFA8' : '#3D181E',
            borderColor: isDark ? 'rgba(212, 175, 55, 0.4)' : '#E5D8C5',
            borderWidth: 1,
            callbacks: {
              afterBody: (items) => {
                const idx = items[0]?.dataIndex ?? -1;
                const entry = chartScores[idx];
                if (!entry) return '';
                return `${entry.subjectName}: ${entry.marksObtained}/${entry.maxMarks} · ${entry.paperCode}`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: textColor,
              font: { size: 10, family: 'IBM Plex Mono, monospace' },
            },
          },
          y: {
            min: 0,
            max: 100,
            grid: { color: gridColor },
            ticks: {
              color: textColor,
              stepSize: 20,
              callback: (v) => `${v}%`,
              font: { size: 10, family: 'IBM Plex Mono, monospace' },
            },
          },
        },
      },
    });

    return () => {
      chartInstanceRef.current?.destroy();
      chartInstanceRef.current = null;
    };
  }, [chartOpen, chartType, chartScores, targetPercent]);

  const solvedPct =
    totalQueueCount > 0 ? Math.min(100, Math.round((scores.length / totalQueueCount) * 100)) : 0;

  const avgTone =
    overallAvg === null
      ? { color: 'text-[#1F080C] dark:text-[#FBF5E9]', label: 'No logs yet' }
      : overallAvg >= 85
      ? { color: 'text-emerald-700 dark:text-emerald-400', label: 'On Track (≥85%)' }
      : overallAvg >= 70
      ? { color: 'text-amber-700 dark:text-[#E5C158]', label: 'Steady (70–84%)' }
      : { color: 'text-rose-700 dark:text-rose-400', label: 'Needs Focus (<70%)' };

  const targetGap =
    overallAvg !== null ? Math.round((overallAvg - targetPercent) * 10) / 10 : null;

  const selectedSubjObj = stream.subjects.find((s) => s.id === selectedSubjectId);

  return (
    <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] p-5 sm:p-6 space-y-5">
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EFE5D7] dark:border-[#D4AF37]/15">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A1222] dark:text-[#E5C158]">
            Score, Achievements &amp; Improvement Diagnostics
          </p>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
            {stream.shortName} Board PYQs &amp; Dec 18 Routine
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
            <span className="font-mono tabular-nums">
              Papers Logged: <strong className="text-[#1F080C] dark:text-[#FBF5E9]">{scores.length} / {totalQueueCount}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums inline-flex items-center gap-1">
              <FileCheck2 className="w-3.5 h-3.5 text-[#7A1222] dark:text-[#E5C158]" />
              PDFs Auto-Attached: <strong className="text-[#1F080C] dark:text-[#FBF5E9]">{attachedPdfCount}</strong>
            </span>
            {interactiveSummary && interactiveSummary.mcqAttempted > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  Bank MCQs:{' '}
                  <strong className="text-[#1F080C] dark:text-[#FBF5E9]">
                    {interactiveSummary.mcqCorrect}/{interactiveSummary.mcqAttempted}
                  </strong>
                </span>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenQuickLog}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>+ Quick Log Score</span>
        </button>
      </div>

      {/* 4 KPI Summary Cards (Score) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* KPI 1: Overall Average % */}
        <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] p-4 space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C3B40] dark:text-[#D5BFA8]">
            Overall Score %
          </div>
          <div className={`font-mono tabular-nums text-2xl sm:text-3xl font-bold leading-none ${avgTone.color}`}>
            {overallAvg !== null ? `${overallAvg}%` : '—'}
          </div>
          <div className={`text-xs font-semibold ${avgTone.color}`}>{avgTone.label}</div>
        </div>

        {/* KPI 2: Papers Solved X / Total + Progress Bar */}
        <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] p-4 flex flex-col justify-between gap-2">
          <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C3B40] dark:text-[#D5BFA8]">
            Papers Solved
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#1F080C] dark:text-[#FBF5E9] leading-none">
              {scores.length}
              <span className="text-sm font-normal text-[#5C3B40] dark:text-[#D5BFA8]">
                /{totalQueueCount}
              </span>
            </span>
            <span className="font-mono tabular-nums text-xs font-semibold text-[#7A1222] dark:text-[#E5C158]">
              {solvedPct}%
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#E5D8C5] dark:bg-[#3A0A12] overflow-hidden">
            <div
              className="h-full bg-[#7A1222] dark:bg-[#E5C158] transition-all duration-300"
              style={{ width: `${solvedPct}%` }}
            />
          </div>
        </div>

        {/* KPI 3: Highest Score */}
        <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] p-4 space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C3B40] dark:text-[#D5BFA8]">
            Highest Score
          </div>
          <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#7A1222] dark:text-[#E5C158] leading-none">
            {highestEntry ? `${highestEntry.marksObtained}/${highestEntry.maxMarks}` : '—'}
          </div>
          <div className="text-xs text-[#5C3B40] dark:text-[#D5BFA8] truncate">
            {highestEntry
              ? `${highestEntry.percent}% · ${highestEntry.subjectName} (${highestEntry.paperCode})`
              : 'Log your first solved paper'}
          </div>
        </div>

        {/* KPI 4: Board Target Gap (Editable Target %) */}
        <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] p-4 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C3B40] dark:text-[#D5BFA8] inline-flex items-center gap-1">
              <Target className="w-3.5 h-3.5 text-[#7A1222] dark:text-[#E5C158]" />
              Board Target Gap
            </span>
            {!editingTarget ? (
              <button
                type="button"
                onClick={() => setEditingTarget(true)}
                className="text-[11px] font-semibold text-[#7A1222] dark:text-[#E5C158] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
              >
                <Edit3 className="w-3 h-3" />
                <span>{targetPercent}%</span>
              </button>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const val = Number(targetDraft);
                  if (Number.isFinite(val)) onUpdateTargetPercent(val);
                  setEditingTarget(false);
                }}
                className="flex items-center gap-1"
              >
                <input
                  type="number"
                  min={40}
                  max={100}
                  value={targetDraft}
                  onChange={(e) => setTargetDraft(e.target.value)}
                  className="w-14 px-1.5 py-0.5 rounded border border-[#7A1222] dark:border-[#E5C158] bg-white dark:bg-[#24060B] font-mono text-xs"
                />
                <button
                  type="submit"
                  className="px-2 py-0.5 rounded bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306] text-[10px] font-bold cursor-pointer"
                >
                  Set
                </button>
              </form>
            )}
          </div>
          <div
            className={`font-mono tabular-nums text-2xl sm:text-3xl font-bold leading-none ${
              targetGap === null
                ? 'text-[#1F080C] dark:text-[#FBF5E9]'
                : targetGap >= 0
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-amber-700 dark:text-[#E5C158]'
            }`}
          >
            {targetGap === null
              ? `${targetPercent}%`
              : targetGap >= 0
              ? `+${targetGap}%`
              : `${targetGap}%`}
          </div>
          <div className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
            {targetGap === null
              ? `Goal set to ${targetPercent}%`
              : targetGap >= 0
              ? `Above ${targetPercent}% board target`
              : `${targetGap}% to ${targetPercent}% target`}
          </div>
        </div>
      </div>

      {/* Achievements & Where to Improve Two-Column Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left: Achievements */}
        <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#7A1222] dark:text-[#E5C158]" />
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-[0.08em] text-[#1F080C] dark:text-[#FBF5E9]">
                Achievements
              </h2>
            </div>
            <span className="font-mono tabular-nums text-xs font-bold text-[#7A1222] dark:text-[#E5C158]">
              {unlockedCount} / {achievements.length} Unlocked
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className={`rounded-lg border px-3 py-2 flex items-start gap-2.5 transition-colors ${
                  ach.unlocked
                    ? 'border-emerald-500/45 bg-emerald-500/10'
                    : 'border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-white/70 dark:bg-[#24060B]/70 opacity-80'
                }`}
              >
                {ach.unlocked ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-[#5C3B40] dark:text-[#C5AE98] shrink-0 mt-0.5" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-[#1F080C] dark:text-[#FBF5E9] truncate">
                      {ach.title}
                    </span>
                    <span className="text-[10px] font-mono tabular-nums text-[#5C3B40] dark:text-[#D5BFA8] shrink-0">
                      {ach.progress}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5C3B40] dark:text-[#D5BFA8] leading-snug">
                    {ach.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Where to Improve */}
        <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] p-4 space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#7A1222] dark:text-[#E5C158]" />
                <h2 className="text-xs sm:text-sm font-bold uppercase tracking-[0.08em] text-[#1F080C] dark:text-[#FBF5E9]">
                  Where to Improve
                </h2>
              </div>
              <span className="text-[11px] font-mono text-[#5C3B40] dark:text-[#D5BFA8]">
                Live Weak-Spot Audit
              </span>
            </div>

            {improvementInsights.topWeakChapters.length === 0 &&
            improvementInsights.weakSubjects.length === 0 &&
            improvementInsights.recentNotes.length === 0 ? (
              <div className="rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-white/70 dark:bg-[#24060B]/70 p-3.5 text-xs text-[#5C3B40] dark:text-[#D5BFA8] space-y-1.5">
                <p className="font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
                  No weak spots flagged yet
                </p>
                <p>
                  Start solving from the <strong className="text-[#7A1222] dark:text-[#E5C158]">Dec 18 Daily PYQ Routine</strong> below or test yourself in the Question Bank — weak chapters, score gaps below {targetPercent}%, and mistake notes will automatically surface here.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 text-xs">
                {improvementInsights.topWeakChapters.length > 0 && (
                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7A1222] dark:text-[#E5C158]">
                      Priority Weak Chapters
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {improvementInsights.topWeakChapters.map((wc) => (
                        <button
                          key={wc.label}
                          type="button"
                          onClick={() => wc.subjectId && onSelectSubject(wc.subjectId)}
                          className="text-left rounded-lg border border-rose-500/35 bg-rose-500/8 hover:bg-rose-500/15 px-2.5 py-1.5 flex items-center justify-between gap-2 cursor-pointer transition-colors"
                        >
                          <span className="truncate font-medium text-[#1F080C] dark:text-[#FBF5E9]">
                            {wc.label}
                          </span>
                          <span className="font-mono text-[10px] font-bold text-rose-700 dark:text-rose-300 shrink-0">
                            {wc.hits}x
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {improvementInsights.weakSubjects.length > 0 && (
                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7A1222] dark:text-[#E5C158]">
                      Subjects Below {targetPercent}% Target
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {improvementInsights.weakSubjects.map((ws) => (
                        <button
                          key={ws.subject.id}
                          type="button"
                          onClick={() => onSelectSubject(ws.subject.id)}
                          className="px-2.5 py-1 rounded-lg border border-amber-500/40 bg-amber-500/10 text-[11px] font-semibold text-amber-900 dark:text-amber-200 cursor-pointer"
                        >
                          {ws.subject.shortName}: {ws.avg}% (
                          {Math.round(((ws.avg ?? 0) - targetPercent) * 10) / 10}%)
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {improvementInsights.recentNotes.length > 0 && (
                  <div className="rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-white/70 dark:bg-[#24060B]/70 px-3 py-2 space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#5C3B40] dark:text-[#D5BFA8]">
                      Recent Mistake Notes
                    </div>
                    {improvementInsights.recentNotes.map((rn) => (
                      <p
                        key={rn.id}
                        className="text-[11px] text-[#1F080C] dark:text-[#FBF5E9] truncate"
                      >
                        <strong>{rn.subjectName}:</strong> {rn.mistakesNote}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {improvementInsights.unattemptedSubjects.length > 0 && (
            <div className="pt-2 border-t border-[#E5D8C5] dark:border-[#D4AF37]/15 text-[11px] text-[#5C3B40] dark:text-[#D5BFA8] flex flex-wrap items-center gap-1.5">
              <span>Not logged yet:</span>
              {improvementInsights.unattemptedSubjects.map((u) => (
                <button
                  key={u.subject.id}
                  type="button"
                  onClick={() => onSelectSubject(u.subject.id)}
                  className="font-semibold text-[#7A1222] dark:text-[#E5C158] hover:underline cursor-pointer"
                >
                  {u.subject.shortName}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Subject-Wise Score Filter Strip */}
      <div className="space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C3B40] dark:text-[#D5BFA8]">
          Filter Chart &amp; Daily Queue by Subject
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => onSelectSubject('all')}
            className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedSubjectId === 'all'
                ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
            }`}
          >
            <span>All Subjects</span>
            <span className="ml-1.5 font-mono tabular-nums opacity-85">
              ({scores.length})
            </span>
          </button>

          {subjectStats.map(({ subject, solved, avg }) => {
            const active = selectedSubjectId === subject.id;
            return (
              <button
                key={subject.id}
                type="button"
                onClick={() => onSelectSubject(subject.id)}
                className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                    : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
                }`}
              >
                <span>
                  {subject.shortName} ({subject.code})
                </span>
                <span className="ml-1.5 font-mono tabular-nums opacity-90">
                  · {avg !== null ? `${avg}%` : '—'} · {solved}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Collapsible Compact Score Trend Chart */}
      <div className="pt-2 border-t border-[#EFE5D7] dark:border-[#D4AF37]/15">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setChartOpen((o) => !o)}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9] cursor-pointer"
          >
            <TrendingUp className="w-4 h-4 text-[#7A1222] dark:text-[#E5C158]" />
            <span>
              Score Trend Chart{' '}
              {chartScope === 'synced' && selectedSubjObj
                ? `(${selectedSubjObj.shortName})`
                : '(All Subjects)'}
            </span>
            {chartOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {chartOpen && (
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center p-0.5 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306]">
                <button
                  type="button"
                  onClick={() => setChartScope('all')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                    chartScope === 'all'
                      ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                      : 'text-[#5C3B40] dark:text-[#D5BFA8]'
                  }`}
                >
                  All Subjects
                </button>
                <button
                  type="button"
                  onClick={() => setChartScope('synced')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                    chartScope === 'synced'
                      ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                      : 'text-[#5C3B40] dark:text-[#D5BFA8]'
                  }`}
                >
                  Selected Filter
                </button>
              </div>

              <div className="flex items-center p-0.5 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306]">
                <button
                  type="button"
                  onClick={() => setChartType('line')}
                  aria-label="Line chart"
                  className={`p-1.5 rounded-md cursor-pointer ${
                    chartType === 'line'
                      ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                      : 'text-[#5C3B40] dark:text-[#D5BFA8]'
                  }`}
                >
                  <LineChart className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setChartType('bar')}
                  aria-label="Bar chart"
                  className={`p-1.5 rounded-md cursor-pointer ${
                    chartType === 'bar'
                      ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                      : 'text-[#5C3B40] dark:text-[#D5BFA8]'
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {chartOpen && (
          <div className="mt-3">
            {chartScores.length === 0 ? (
              <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2] dark:bg-[#160306] py-6 px-4 text-center space-y-2">
                <p className="text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
                  No PYQ scores logged yet for this view
                </p>
                <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                  Solve any paper in Split-Screen Mode or click “+ Quick Log Score” to plot your progress against your {targetPercent}% board target.
                </p>
              </div>
            ) : (
              <div className="h-52 w-full">
                <canvas ref={canvasRef} />
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
