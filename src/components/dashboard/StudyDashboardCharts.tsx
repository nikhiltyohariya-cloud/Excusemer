import { useEffect, useRef, useState } from 'react';
import Chart from 'chart.js/auto';
import { ArrowRight, BarChart3, LineChart } from 'lucide-react';
import { StudyDashboardAnalytics } from '../../utils/studyAnalytics';

interface StudyDashboardChartsProps {
  analytics: StudyDashboardAnalytics;
  theme: 'light' | 'dark';
  onStartFirstTest: () => void;
}

type RightChartMode = 'trend' | 'radar';

export function StudyDashboardCharts({
  analytics,
  theme,
  onStartFirstTest,
}: StudyDashboardChartsProps) {
  const [rightMode, setRightMode] = useState<RightChartMode>(
    analytics.scoreTrend.length > 0 ? 'trend' : 'radar'
  );

  const barCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const barChartRef = useRef<Chart | null>(null);

  const rightCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rightChartRef = useRef<Chart | null>(null);

  // Switch automatically to score trend when user gets their first attempt (e.g. demo load)
  useEffect(() => {
    if (analytics.scoreTrend.length > 0 && rightMode === 'radar') {
      // Keep user choice if they already interacted; only default if empty earlier
    }
  }, [analytics.scoreTrend.length, rightMode]);

  // 1. Grouped Bar Chart: Subject-Wise Chapters vs PYQs vs Avg Score
  useEffect(() => {
    if (!barCanvasRef.current) return;
    barChartRef.current?.destroy();

    const isDark = theme === 'dark';
    const textColor = isDark ? '#D5BFA8' : '#3D181E';
    const gridColor = isDark ? 'rgba(212, 175, 55, 0.14)' : 'rgba(122, 18, 34, 0.08)';

    const labels = analytics.subjects.map((s) => s.shortName);
    const chapterData = analytics.subjects.map((s) => s.chaptersPercent);
    const pyqData = analytics.subjects.map((s) => s.pyqPercent);
    const scoreData = analytics.subjects.map((s) =>
      s.avgScorePercent !== null ? Math.round(s.avgScorePercent) : 0
    );

    barChartRef.current = new Chart(barCanvasRef.current, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Chapters Completed %',
            data: chapterData,
            backgroundColor: isDark ? '#E5C158' : '#7A1222',
            borderRadius: 5,
            maxBarThickness: 22,
          },
          {
            label: 'PYQs Attempted %',
            data: pyqData,
            backgroundColor: isDark ? '#B31E34' : '#B88A1E',
            borderRadius: 5,
            maxBarThickness: 22,
          },
          {
            label: 'Avg Test Score %',
            data: scoreData,
            backgroundColor: isDark ? '#10B981' : '#059669',
            borderRadius: 5,
            maxBarThickness: 22,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: textColor,
              usePointStyle: true,
              pointStyle: 'rectRounded',
              boxWidth: 10,
              padding: 16,
              font: { size: 11, family: 'Plus Jakarta Sans, sans-serif' },
            },
          },
          tooltip: {
            backgroundColor: isDark ? '#24060B' : '#ffffff',
            titleColor: isDark ? '#FBF5E9' : '#1F080C',
            bodyColor: isDark ? '#D5BFA8' : '#3D181E',
            borderColor: isDark ? 'rgba(212, 175, 55, 0.35)' : '#E5D8C5',
            borderWidth: 1,
            padding: 10,
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y}%`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: textColor,
              font: { size: 11, family: 'Plus Jakarta Sans, sans-serif' },
            },
          },
          y: {
            min: 0,
            max: 100,
            grid: { color: gridColor },
            ticks: {
              stepSize: 25,
              color: textColor,
              callback: (v) => `${v}%`,
              font: { size: 11, family: 'IBM Plex Mono, monospace' },
            },
          },
        },
      },
    });

    return () => {
      barChartRef.current?.destroy();
    };
  }, [analytics.subjects, theme]);

  // 2. Right Chart: Score Trajectory (Line) OR 4-Pillar Study Balance (Radar)
  useEffect(() => {
    if (!rightCanvasRef.current) return;
    rightChartRef.current?.destroy();

    const isDark = theme === 'dark';
    const textColor = isDark ? '#D5BFA8' : '#3D181E';
    const gridColor = isDark ? 'rgba(212, 175, 55, 0.16)' : 'rgba(122, 18, 34, 0.09)';

    if (rightMode === 'trend' && analytics.scoreTrend.length > 0) {
      rightChartRef.current = new Chart(rightCanvasRef.current, {
        type: 'line',
        data: {
          labels: analytics.scoreTrend.map((t) => t.label),
          datasets: [
            {
              label: 'Test Score %',
              data: analytics.scoreTrend.map((t) => t.percent),
              borderColor: isDark ? '#E5C158' : '#7A1222',
              backgroundColor: isDark
                ? 'rgba(229, 193, 88, 0.16)'
                : 'rgba(122, 18, 34, 0.10)',
              fill: true,
              tension: 0.3,
              pointRadius: 4,
              pointHoverRadius: 6,
              pointBackgroundColor: isDark ? '#E5C158' : '#7A1222',
              pointBorderColor: isDark ? '#160306' : '#ffffff',
              pointBorderWidth: 2,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: isDark ? '#24060B' : '#ffffff',
              titleColor: isDark ? '#FBF5E9' : '#1F080C',
              bodyColor: isDark ? '#D5BFA8' : '#3D181E',
              borderColor: isDark ? 'rgba(212, 175, 55, 0.35)' : '#E5D8C5',
              borderWidth: 1,
              padding: 10,
              callbacks: {
                afterLabel: (ctx) => {
                  const pt = analytics.scoreTrend[ctx.dataIndex];
                  return pt ? `Marks: ${pt.marksLabel} · ${pt.dateLabel}` : '';
                },
              },
            },
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: {
                color: textColor,
                font: { size: 11, family: 'Plus Jakarta Sans, sans-serif' },
              },
            },
            y: {
              min: 0,
              max: 100,
              grid: { color: gridColor },
              ticks: {
                stepSize: 25,
                color: textColor,
                callback: (v) => `${v}%`,
                font: { size: 11, family: 'IBM Plex Mono, monospace' },
              },
            },
          },
        },
      });
    } else if (rightMode === 'radar') {
      rightChartRef.current = new Chart(rightCanvasRef.current, {
        type: 'radar',
        data: {
          labels: analytics.pillars.map((p) => p.label),
          datasets: [
            {
              label: 'Pillar Score %',
              data: analytics.pillars.map((p) => p.percent),
              borderColor: isDark ? '#E5C158' : '#7A1222',
              backgroundColor: isDark
                ? 'rgba(229, 193, 88, 0.20)'
                : 'rgba(122, 18, 34, 0.14)',
              borderWidth: 2,
              pointRadius: 3.5,
              pointBackgroundColor: isDark ? '#E5C158' : '#7A1222',
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: isDark ? '#24060B' : '#ffffff',
              titleColor: isDark ? '#FBF5E9' : '#1F080C',
              bodyColor: isDark ? '#D5BFA8' : '#3D181E',
              borderColor: isDark ? 'rgba(212, 175, 55, 0.35)' : '#E5D8C5',
              borderWidth: 1,
              callbacks: {
                label: (ctx) => `${ctx.parsed.r}% mastery`,
              },
            },
          },
          scales: {
            r: {
              min: 0,
              max: 100,
              ticks: {
                stepSize: 25,
                display: false,
              },
              grid: { color: gridColor },
              angleLines: { color: gridColor },
              pointLabels: {
                color: textColor,
                font: { size: 11, family: 'Plus Jakarta Sans, sans-serif' },
              },
            },
          },
        },
      });
    }

    return () => {
      rightChartRef.current?.destroy();
    };
  }, [analytics.pillars, analytics.scoreTrend, rightMode, theme]);

  return (
    <section
      aria-label="Study performance charts"
      className="grid grid-cols-1 lg:grid-cols-12 gap-5"
    >
      {/* Left: Subject-Wise Comparison */}
      <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-col">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
              Subject-Wise Performance Overview
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Chapters completed vs. PYQs attempted vs. average test score across all 5 subjects
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            <BarChart3 className="w-3.5 h-3.5" />
            0–100% scale
          </span>
        </div>

        <div className="relative h-64 sm:h-72 w-full">
          <canvas ref={barCanvasRef} />
        </div>
      </div>

      {/* Right: Score Trend / 4-Pillar Study Rating Radar */}
      <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
              {rightMode === 'trend' ? 'Score Trajectory' : 'Study Rating Balance'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {rightMode === 'trend'
                ? 'Chronological score % across completed PYQ tests'
                : 'Four-pillar breakdown behind your overall rating'}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Chart view selector"
            className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
          >
            <button
              type="button"
              role="tab"
              aria-selected={rightMode === 'trend'}
              onClick={() => setRightMode('trend')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                rightMode === 'trend'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Score Trend
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={rightMode === 'radar'}
              onClick={() => setRightMode('radar')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                rightMode === 'radar'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Rating Radar
            </button>
          </div>
        </div>

        {rightMode === 'trend' && analytics.scoreTrend.length === 0 ? (
          <div className="flex-1 min-h-64 flex flex-col items-center justify-center text-center px-4 py-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
            <LineChart className="w-7 h-7 text-slate-400 dark:text-slate-500 mb-2.5" />
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              No scored PYQ tests yet
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
              Finish a chapter test or full-length board paper to plot your score trajectory over time.
            </p>
            <button
              type="button"
              onClick={onStartFirstTest}
              className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors cursor-pointer"
            >
              Start a PYQ Test
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="relative h-64 sm:h-72 w-full">
            <canvas ref={rightCanvasRef} />
          </div>
        )}
      </div>
    </section>
  );
}
