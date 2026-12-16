import { useEffect, useMemo, useRef, useState } from 'react';
import Chart from 'chart.js/auto';
import {
  BarChart3,
  ChevronDown,
  ChevronUp,
  Edit3,
  FileCheck2,
  LineChart,
  Plus,
  Target,
  TrendingUp,
} from 'lucide-react';
import { StreamDefinition } from '../../data/multiStreamData';
import { PyqScoreLogEntry } from '../../utils/multiStreamStorage';

interface PyqScoreTrackerPanelProps {
  stream: StreamDefinition;
  scores: PyqScoreLogEntry[];
  totalQueueCount: number;
  attachedPdfCount: number;
  selectedSubjectId: string; // 'all' | subject.id
  targetPercent: number;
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
            Daily PYQ Analytics &amp; Score Tracker
          </p>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
            Daily PYQ Paper Solver ({stream.shortName})
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
            <span className="font-mono tabular-nums">
              Papers Solved: <strong className="text-[#1F080C] dark:text-[#FBF5E9]">{scores.length} / {totalQueueCount}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums inline-flex items-center gap-1">
              <FileCheck2 className="w-3.5 h-3.5 text-[#7A1222] dark:text-[#E5C158]" />
              PDFs Attached: <strong className="text-[#1F080C] dark:text-[#FBF5E9]">{attachedPdfCount}</strong>
            </span>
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

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* KPI 1: Overall Average % */}
        <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] p-4 space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C3B40] dark:text-[#D5BFA8]">
            Overall Average %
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
