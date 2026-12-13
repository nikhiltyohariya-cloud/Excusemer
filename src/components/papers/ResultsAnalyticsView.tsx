import { useEffect, useMemo, useRef, useState } from 'react';
import Chart from 'chart.js/auto';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  Info,
  RotateCcw,
  Target,
  Trophy,
  XCircle,
} from 'lucide-react';
import { PAPER_BY_ID } from '../../data/papers';
import { AttemptRecord, Question } from '../../types';
import {
  computeAttemptSummary,
  formatDuration,
  isQuestionAttempted,
} from '../../utils/scoring';

interface ResultsAnalyticsViewProps {
  attempt: AttemptRecord;
  theme: 'light' | 'dark';
  onUpdateAttempt: (updated: AttemptRecord) => void;
  onBackToDashboard: () => void;
  onRetake: () => void;
}

type SolutionFilter = 'all' | 'correct' | 'incorrect' | 'subjective' | 'unattempted';
const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function getEvalOptions(maxMarks: number): number[] {
  if (maxMarks <= 3) {
    const opts: number[] = [];
    for (let m = 0; m <= maxMarks; m += 0.5) {
      opts.push(m);
    }
    return opts;
  }
  const opts: number[] = [];
  for (let m = 0; m <= maxMarks; m += 1) {
    opts.push(m);
  }
  return opts;
}

export function ResultsAnalyticsView({
  attempt,
  theme,
  onUpdateAttempt,
  onBackToDashboard,
  onRetake,
}: ResultsAnalyticsViewProps) {
  const paper = PAPER_BY_ID[attempt.subjectId];
  const questions: Question[] = useMemo(() => {
    if (attempt.questionsSnapshot && attempt.questionsSnapshot.length > 0) {
      return attempt.questionsSnapshot;
    }
    const idSet = new Set(attempt.questionIds);
    return paper.questions.filter((q) => idSet.has(q.id));
  }, [attempt.questionIds, attempt.questionsSnapshot, paper.questions]);

  const [filter, setFilter] = useState<SolutionFilter>('all');
  const [sectionFilter, setSectionFilter] = useState<string>('ALL');

  const doughnutRef = useRef<HTMLCanvasElement | null>(null);
  const barRef = useRef<HTMLCanvasElement | null>(null);
  const doughnutChartRef = useRef<Chart | null>(null);
  const barChartRef = useRef<Chart | null>(null);

  const summary = attempt.summary;

  const mcqAttempted = summary.mcqCorrect + summary.mcqIncorrect;
  const mcqAccuracy =
    mcqAttempted > 0 ? Math.round((summary.mcqCorrect / mcqAttempted) * 1000) / 10 : 0;
  const totalAttempted = mcqAttempted + summary.subjectiveAttempted;
  const attemptRate =
    questions.length > 0 ? Math.round((totalAttempted / questions.length) * 100) : 0;

  // Render / update Chart.js Doughnut and Bar charts
  useEffect(() => {
    const isDark = theme === 'dark';
    const textColor = isDark ? '#cbd5e1' : '#334155';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.08)';

    // Doughnut Chart: Question Breakdown
    if (doughnutRef.current) {
      doughnutChartRef.current?.destroy();
      const subjEvaluated = summary.subjectiveEvaluated;
      const subjPendingEval = Math.max(0, summary.subjectiveAttempted - summary.subjectiveEvaluated);
      const totalUnattempted =
        summary.mcqUnattempted + Math.max(0, summary.subjectiveTotal - summary.subjectiveAttempted);

      doughnutChartRef.current = new Chart(doughnutRef.current, {
        type: 'doughnut',
        data: {
          labels: [
            'MCQ Correct',
            'Subjective Self-Evaluated',
            'Subjective Awaiting Self-Eval',
            'MCQ Incorrect',
            'Unattempted',
          ],
          datasets: [
            {
              data: [
                summary.mcqCorrect,
                subjEvaluated,
                subjPendingEval,
                summary.mcqIncorrect,
                totalUnattempted,
              ],
              backgroundColor: [
                '#059669', // emerald
                '#2563eb', // blue
                '#d97706', // amber
                '#dc2626', // rose
                isDark ? '#334155' : '#cbd5e1', // slate
              ],
              borderWidth: 0,
              hoverOffset: 4,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '64%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                color: textColor,
                boxWidth: 12,
                padding: 14,
                font: { family: "'Plus Jakarta Sans', sans-serif", size: 11 },
              },
            },
          },
        },
      });
    }

    // Bar Chart: Section-wise Marks Scored vs. Max Capped Marks
    if (barRef.current) {
      barChartRef.current?.destroy();
      barChartRef.current = new Chart(barRef.current, {
        type: 'bar',
        data: {
          labels: summary.sectionBreakdowns.map((s) => `Sec ${s.sectionId}`),
          datasets: [
            {
              label: 'Marks Scored (Capped)',
              data: summary.sectionBreakdowns.map((s) => s.scored),
              backgroundColor: isDark ? '#3b82f6' : '#1d4ed8',
              borderRadius: 6,
              barPercentage: 0.65,
            },
            {
              label: 'Max Section Marks',
              data: summary.sectionBreakdowns.map((s) => s.maxMarks),
              backgroundColor: isDark ? 'rgba(148, 163, 184, 0.25)' : 'rgba(148, 163, 184, 0.35)',
              borderRadius: 6,
              barPercentage: 0.65,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: textColor, font: { family: "'IBM Plex Mono', monospace", size: 11 } },
            },
            y: {
              beginAtZero: true,
              grid: { color: gridColor },
              ticks: { color: textColor, font: { family: "'IBM Plex Mono', monospace", size: 11 } },
            },
          },
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                color: textColor,
                boxWidth: 12,
                padding: 14,
                font: { family: "'Plus Jakarta Sans', sans-serif", size: 11 },
              },
            },
          },
        },
      });
    }

    return () => {
      doughnutChartRef.current?.destroy();
      barChartRef.current?.destroy();
    };
  }, [summary, theme]);

  const handleSelfEvaluate = (questionId: string, marks: number) => {
    const nextResponses = {
      ...attempt.responses,
      [questionId]: {
        selectedChoice: 'main' as const,
        ...attempt.responses[questionId],
        questionId,
        selfEvalMarks: marks,
      },
    };
    const isChapterMode = Array.isArray(attempt.chapters) && attempt.chapters.length > 0;
    const nextSummary = computeAttemptSummary(
      paper,
      questions,
      nextResponses,
      attempt.scope,
      isChapterMode
    );
    onUpdateAttempt({
      ...attempt,
      responses: nextResponses,
      summary: nextSummary,
    });
  };

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (sectionFilter !== 'ALL' && q.section !== sectionFilter) return false;
      const res = attempt.responses[q.id];
      const attempted = isQuestionAttempted(q, res);

      if (filter === 'all') return true;
      if (filter === 'unattempted') return !attempted;
      if (filter === 'subjective') return q.type === 'subjective';
      if (filter === 'correct') {
        if (q.type === 'mcq') return attempted && res?.selectedOption === q.correctOptionIndex;
        return typeof res?.selfEvalMarks === 'number' && res.selfEvalMarks >= q.marks * 0.8;
      }
      if (filter === 'incorrect') {
        if (q.type === 'mcq') return attempted && res?.selectedOption !== q.correctOptionIndex;
        return typeof res?.selfEvalMarks === 'number' && res.selfEvalMarks < q.marks * 0.5;
      }
      return true;
    });
  }, [attempt.responses, filter, questions, sectionFilter]);

  return (
    <div className="space-y-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Board Papers
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50">
            Results &amp; CBSE Analytics — {attempt.subjectName} ({attempt.subjectCode})
          </h1>
          {attempt.chapters && attempt.chapters.length > 0 && (
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Chapter-Wise Test:{' '}
              {attempt.chapters.length === 1
                ? attempt.chapters[0]
                : `${attempt.chapters.length} Combined Chapters (${attempt.chapters.join(' · ')})`}
            </p>
          )}
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {attempt.setId ? `${attempt.setId} · ` : ''}
            {attempt.mode === 'board' ? 'Board Exam Mode' : 'Practice Mode'} ·{' '}
            {attempt.scope === 'full'
              ? 'Full Paper'
              : attempt.scope === 'mcq'
                ? 'MCQs Only'
                : 'Subjective Only'}{' '}
            · Completed{' '}
            {new Date(attempt.completedAt).toLocaleString('en-IN', {
              day: '2-digit',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>

        <button
          type="button"
          onClick={onRetake}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Retake This Paper
        </button>
      </div>

      {/* 4 KPI Cards Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Total CBSE Score</span>
            <Trophy className="w-4 h-4 text-blue-700 dark:text-blue-400" />
          </div>
          <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
            {summary.totalScored} / {summary.maxPossibleMarks}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            {summary.percentage}% overall · Section-capped
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>MCQ Accuracy</span>
            <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
            {mcqAccuracy}%
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            {summary.mcqCorrect} correct · {summary.mcqIncorrect} wrong · {summary.mcqUnattempted} skipped
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Subjective Self-Eval</span>
            <ClipboardCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
            {summary.subjectiveMarks} / {summary.subjectiveMaxMarks}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            {summary.subjectiveEvaluated} of {summary.subjectiveTotal} graded below
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Time &amp; Attempt Rate</span>
            <Clock className="w-4 h-4 text-slate-600 dark:text-slate-400" />
          </div>
          <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
            {formatDuration(attempt.durationSeconds)}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            {totalAttempted}/{questions.length} attempted ({attemptRate}%) · Plan: {attempt.plannedMinutes}m
          </div>
        </div>
      </section>

      {/* Chart.js Doughnut + Bar Analytics */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Question Outcome Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Updates live as you self-evaluate subjective answers below
            </p>
          </div>
          <div className="h-64 relative">
            <canvas ref={doughnutRef} aria-label="Question breakdown doughnut chart" />
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Section-Wise Capped CBSE Marks
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Compares marks scored (capped at CBSE best-N section limit) against maximum section marks
            </p>
          </div>
          <div className="h-64 relative">
            <canvas ref={barRef} aria-label="Section-wise marks bar chart" />
          </div>
        </div>
      </section>

      {/* Section-Capped CBSE Scoring Table */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            CBSE Section-Capped Scoring Breakdown
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Info className="w-3.5 h-3.5" />
            Best-N scoring rule automatically applied to sections with optional questions
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-4 font-medium">Section</th>
                <th className="py-2.5 px-3 font-medium">Attempted / Cap</th>
                <th className="py-2.5 px-3 font-medium">Marks Scored</th>
                <th className="py-2.5 pl-3 font-medium">CBSE Rule Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {summary.sectionBreakdowns.map((sec) => (
                <tr key={sec.sectionId}>
                  <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100">
                    {sec.sectionTitle}
                  </td>
                  <td className="py-3 px-3 font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                    {sec.attemptedCount} attempted · Best {sec.maxAttemptable} of {sec.totalCount} counted
                  </td>
                  <td className="py-3 px-3 font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {sec.scored} / {sec.maxMarks}
                  </td>
                  <td className="py-3 pl-3 text-xs text-slate-600 dark:text-slate-400">
                    {sec.wasCapped
                      ? `Section cap applied (top ${sec.maxAttemptable} scores counted)`
                      : sec.maxAttemptable < sec.totalCount
                        ? `Optional section (max ${sec.maxAttemptable} counted)`
                        : 'All compulsory'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Filterable Solutions & Interactive Subjective Self-Evaluation */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-50">
              Detailed Solutions &amp; Self-Evaluation
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Compare your subjective drafts against CBSE value points and click marks to recalculate your score live.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'correct', label: 'Correct' },
                  { id: 'incorrect', label: 'Incorrect' },
                  { id: 'subjective', label: 'Subjective' },
                  { id: 'unattempted', label: 'Skipped' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    filter === tab.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by section"
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="ALL">All Sections</option>
              {summary.sectionBreakdowns.map((s) => (
                <option key={s.sectionId} value={s.sectionId}>
                  Section {s.sectionId}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredQuestions.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No questions match this filter combination.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredQuestions.map((q) => {
              const res = attempt.responses[q.id];
              const attempted = isQuestionAttempted(q, res);
              const choice = res?.selectedChoice ?? 'main';
              const activePrompt =
                choice === 'or' && q.orAlternative ? q.orAlternative.prompt : q.prompt;
              const activeScheme =
                choice === 'or' && q.orAlternative ? q.orAlternative.markingScheme : q.markingScheme;
              const activeModel =
                choice === 'or' && q.orAlternative ? q.orAlternative.modelAnswer : q.modelAnswer;

              const isMcqCorrect =
                q.type === 'mcq' && attempted && res?.selectedOption === q.correctOptionIndex;

              return (
                <article
                  key={q.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                        Q{q.number}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Section {q.section}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.chapter}</span>
                      {choice === 'or' && q.orAlternative && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-blue-700 dark:text-blue-400">
                            OR Alternative Attempted
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-xs font-medium">
                      {q.type === 'mcq' ? (
                        !attempted ? (
                          <span className="text-slate-500 dark:text-slate-400">
                            Unattempted · 0/{q.marks}
                          </span>
                        ) : isMcqCorrect ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="w-4 h-4" />
                            Correct · +{q.marks}/{q.marks}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-400">
                            <XCircle className="w-4 h-4" />
                            Incorrect · 0/{q.marks}
                          </span>
                        )
                      ) : (
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums text-blue-700 dark:text-blue-400">
                          <FileCheck2 className="w-4 h-4" />
                          {typeof res?.selfEvalMarks === 'number'
                            ? `Self-Eval: ${res.selfEvalMarks}/${q.marks}`
                            : `Awaiting Self-Eval (Max ${q.marks})`}
                        </span>
                      )}
                    </div>
                  </div>

                  {q.passage && (
                    <div className="rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-3.5 text-xs text-slate-600 dark:text-slate-400 whitespace-pre-line">
                      {q.passage}
                    </div>
                  )}

                  <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 whitespace-pre-line leading-relaxed">
                    {activePrompt}
                  </p>

                  {q.type === 'mcq' && q.options ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, idx) => {
                          const isCorrect = idx === q.correctOptionIndex;
                          const isPicked = res?.selectedOption === idx;
                          let cls =
                            'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300';
                          if (isCorrect) {
                            cls =
                              'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 font-medium';
                          } else if (isPicked && !isCorrect) {
                            cls =
                              'border-rose-500 bg-rose-50/70 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100';
                          }
                          return (
                            <div
                              key={idx}
                              className={`p-3 rounded-lg border text-xs sm:text-sm flex items-start gap-2.5 ${cls}`}
                            >
                              <span className="font-mono font-semibold shrink-0">
                                {OPTION_LETTERS[idx]}.
                              </span>
                              <span className="flex-1">{opt}</span>
                              {isCorrect && (
                                <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                                  Correct
                                </span>
                              )}
                              {isPicked && !isCorrect && (
                                <span className="text-[11px] font-semibold text-rose-700 dark:text-rose-400 shrink-0">
                                  Your Pick
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/60 p-3.5 rounded-lg border border-slate-200 dark:border-slate-800">
                        <strong className="text-slate-900 dark:text-slate-100">Explanation: </strong>
                        {q.explanation}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Student Response */}
                      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-1.5">
                        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Your Written Response
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                          {res?.subjectiveText?.trim()
                            ? res.subjectiveText
                            : 'No written answer entered (you can still self-evaluate if you wrote on paper).'}
                        </p>
                      </div>

                      {/* Official Marking Scheme & Model Answer */}
                      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 p-4 space-y-3">
                        {activeScheme && (
                          <div className="space-y-1.5">
                            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                              Official CBSE Marking Scheme (Value Points)
                            </div>
                            <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                              {activeScheme.map((point, idx) => (
                                <li key={idx}>{point}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {activeModel && (
                          <div className="space-y-1 pt-2 border-t border-slate-200 dark:border-slate-800">
                            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                              Topper Model Answer
                            </div>
                            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                              {activeModel}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Interactive Self-Evaluation Controls */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          Self-Evaluate Your Answer (Marks out of {q.marks}):
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {getEvalOptions(q.marks).map((val) => {
                            const selected = res?.selfEvalMarks === val;
                            return (
                              <button
                                key={val}
                                type="button"
                                onClick={() => handleSelfEvaluate(q.id, val)}
                                className={`min-w-[36px] px-2.5 py-1.5 rounded-md border text-xs font-mono font-semibold tabular-nums transition-colors cursor-pointer ${
                                  selected
                                    ? 'border-blue-600 bg-blue-700 text-white dark:bg-blue-600'
                                    : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-blue-500'
                                }`}
                              >
                                {val}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
