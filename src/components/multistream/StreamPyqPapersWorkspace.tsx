import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CalendarClock,
  Check,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileText,
  Layers,
  RefreshCw,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { StreamDefinition } from '../../data/multiStreamData';
import {
  BOARD_PYQ_PAPERS_BY_STREAM,
  BoardPyqPaper,
} from '../../data/commerceSciencePapers';
import { GRAMMAR_RULES } from '../../data/englishGrammarData';
import { buildDailyPyqQueue } from '../../data/pyqSolverQueueData';
import { exportBoardPyqPaperToPdf } from '../../utils/boardPyqPdfExporter';
import {
  computeCurrentStreak,
  computeStreamStats,
  GrammarLabProgressState,
  loadStreamTimerSessions,
  MultiStreamStreakState,
  PyqScoreLogEntry,
  StreamProgressData,
} from '../../utils/multiStreamStorage';
import { DailyPyqSolverWorkspace } from './DailyPyqSolverWorkspace';
import {
  InteractivePyqDiagnosticSummary,
  PyqScoreTrackerPanel,
  SubjectDiagnosticStat,
} from './PyqScoreTrackerPanel';
import { QuickScoreLogModal } from './QuickScoreLogModal';

const PYQ_STORAGE_KEY = 'vvv_ms_v1_board_pyq_progress';

interface BoardPyqProgressStore {
  mcqAnswers: Record<string, { selectedIndex: number; isCorrect: boolean }>;
  practicedSubjectiveIds: string[];
  notes: Record<string, string>;
}

function loadPyqProgress(): BoardPyqProgressStore {
  try {
    const raw = localStorage.getItem(PYQ_STORAGE_KEY);
    if (!raw) return { mcqAnswers: {}, practicedSubjectiveIds: [], notes: {} };
    const parsed = JSON.parse(raw) as Partial<BoardPyqProgressStore>;
    return {
      mcqAnswers:
        parsed.mcqAnswers && typeof parsed.mcqAnswers === 'object'
          ? parsed.mcqAnswers
          : {},
      practicedSubjectiveIds: Array.isArray(parsed.practicedSubjectiveIds)
        ? parsed.practicedSubjectiveIds.filter((x): x is string => typeof x === 'string')
        : [],
      notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
    };
  } catch {
    return { mcqAnswers: {}, practicedSubjectiveIds: [], notes: {} };
  }
}

function savePyqProgress(store: BoardPyqProgressStore): void {
  try {
    localStorage.setItem(PYQ_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore storage errors
  }
}

interface StreamPyqPapersWorkspaceProps {
  stream: StreamDefinition;
  streamProgress: StreamProgressData;
  grammarProgress: GrammarLabProgressState;
  streakState: MultiStreamStreakState;
  slot1NightMode?: boolean;
  scores: PyqScoreLogEntry[];
  targetPercent: number;
  streakDays: number;
  onUpdateTargetPercent: (nextTarget: number) => void;
  onAddScore: (entry: PyqScoreLogEntry) => void;
  onDeleteScore: (scoreId: string) => void;
  onActivity: () => void;
}

type PyqSectionMode = 'routine' | 'bank';

export function StreamPyqPapersWorkspace({
  stream,
  streamProgress,
  grammarProgress,
  streakState,
  slot1NightMode = false,
  scores,
  targetPercent,
  streakDays,
  onUpdateTargetPercent,
  onAddScore,
  onDeleteScore,
  onActivity,
}: StreamPyqPapersWorkspaceProps) {
  const streamId = stream.id;
  const streamShortName = stream.shortName;
  const papers = BOARD_PYQ_PAPERS_BY_STREAM[streamId];
  const queue = useMemo(() => buildDailyPyqQueue(streamId), [streamId]);

  const [pyqMode, setPyqMode] = useState<PyqSectionMode>('routine');
  const [trackerSubjectId, setTrackerSubjectId] = useState<string>('all');
  const [quickLogOpen, setQuickLogOpen] = useState(false);

  const [selectedPaperId, setSelectedPaperId] = useState<string>(papers[0].id);
  const [typeFilter, setTypeFilter] = useState<'all' | 'mcq' | 'subjective'>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [chapterFilter, setChapterFilter] = useState<string>('all');
  const [revealedIds, setRevealedIds] = useState<string[]>([]);
  const [retryMcqIds, setRetryMcqIds] = useState<string[] | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const [store, setStore] = useState<BoardPyqProgressStore>(() => loadPyqProgress());

  useEffect(() => {
    savePyqProgress(store);
  }, [store]);

  // Reset selected paper cleanly when switching streams
  useEffect(() => {
    setTrackerSubjectId('all');
    setSelectedPaperId(papers[0].id);
    setTypeFilter('all');
    setYearFilter('all');
    setChapterFilter('all');
    setRetryMcqIds(null);
    setConfirmReset(false);
    setRevealedIds([]);
  }, [streamId, papers]);

  // Keep Question Bank paper synced if the user picks a subject in the top strip
  const handleSelectTrackerSubject = (subjectId: string) => {
    setTrackerSubjectId(subjectId);
    if (subjectId !== 'all') {
      const matchingPaper = papers.find((p) => p.subjectKey === subjectId);
      if (matchingPaper) {
        setSelectedPaperId(matchingPaper.id);
      }
    }
  };

  // Auto-fetch unified diagnostics across Question Bank, Interactive Solver, Planner, Focus Timer, Grammar Lab & Streak
  const interactiveSummary = useMemo<InteractivePyqDiagnosticSummary>(() => {
    let mcqAttempted = 0;
    let mcqCorrect = 0;
    let subjPracticed = 0;
    const missMap = new Map<string, { chapter: string; subjectName: string; missCount: number }>();
    const subjectDiagnostics: SubjectDiagnosticStat[] = [];

    for (const subj of stream.subjects) {
      const p = papers.find((paper) => paper.subjectKey === subj.id);
      let subjMcqAttempted = 0;
      let subjMcqCorrect = 0;
      let subjPracticedCount = 0;
      let subjTotalCount = 0;

      if (p) {
        for (const q of p.questions) {
          if (q.type === 'mcq') {
            const ans = store.mcqAnswers[q.id];
            if (ans) {
              mcqAttempted += 1;
              subjMcqAttempted += 1;
              if (ans.isCorrect) {
                mcqCorrect += 1;
                subjMcqCorrect += 1;
              } else {
                const key = `${p.name}::${q.chapter}`;
                const prev = missMap.get(key);
                missMap.set(key, {
                  chapter: q.chapter,
                  subjectName: p.name,
                  missCount: (prev?.missCount ?? 0) + 1,
                });
              }
            }
          } else {
            subjTotalCount += 1;
            if (store.practicedSubjectiveIds.includes(q.id)) {
              subjPracticed += 1;
              subjPracticedCount += 1;
            }
          }
        }
      }

      subjectDiagnostics.push({
        subjectId: subj.id,
        subjectName: subj.name,
        shortName: subj.shortName,
        code: subj.code,
        mcqAttempted: subjMcqAttempted,
        mcqCorrect: subjMcqCorrect,
        mcqAccuracy:
          subjMcqAttempted > 0
            ? Math.round((subjMcqCorrect / subjMcqAttempted) * 1000) / 10
            : null,
        subjPracticed: subjPracticedCount,
        subjTotal: subjTotalCount,
        plannerPyqCount: streamProgress.pyqCounts[subj.id] ?? 0,
        plannerTargetPyqs: subj.defaultTargetPyqs,
      });
    }

    const plannerStats = computeStreamStats(streamId, streamProgress);
    const timerSessions = loadStreamTimerSessions(streamId);
    const timerTotalMinutes = timerSessions.reduce((acc, s) => acc + s.minutes, 0);

    const grammarAnswers = Object.values(grammarProgress.quizAnswers);
    const grammarQuizAttempted = grammarAnswers.length;
    const grammarQuizCorrect = grammarAnswers.filter((a) => a.isCorrect).length;
    const grammarAccuracy =
      grammarQuizAttempted > 0
        ? Math.round((grammarQuizCorrect / grammarQuizAttempted) * 1000) / 10
        : null;

    const currentStreakDays = Math.max(
      streakDays,
      computeCurrentStreak(streakState.activeDates)
    );

    return {
      totalPracticed: mcqAttempted + subjPracticed,
      mcqAttempted,
      mcqCorrect,
      mcqAccuracy:
        mcqAttempted > 0 ? Math.round((mcqCorrect / mcqAttempted) * 1000) / 10 : null,
      weakChapters: Array.from(missMap.values()),
      subjectDiagnostics,
      plannerPercent: plannerStats.percent,
      plannerCompletedChecks: plannerStats.completedChecks,
      plannerTotalChecks: plannerStats.totalChecks,
      plannerPyqsTotal: plannerStats.totalPyqs,
      plannerTargetPyqsTotal: plannerStats.totalTargetPyqs,
      timerSessionsCount: timerSessions.length,
      timerTotalMinutes,
      grammarRulesLearned: grammarProgress.learnedRuleIds.length,
      grammarRulesTotal: GRAMMAR_RULES.length,
      grammarQuizAttempted,
      grammarQuizCorrect,
      grammarAccuracy,
      currentStreakDays,
      bestStreakDays: Math.max(streakState.bestStreak, currentStreakDays),
    };
  }, [
    stream.subjects,
    streamId,
    papers,
    store,
    streamProgress,
    grammarProgress,
    streakState,
    streakDays,
  ]);

  const activePaper: BoardPyqPaper =
    papers.find((p) => p.id === selectedPaperId) ?? papers[0];

  const availableYears = useMemo(() => {
    const set = new Set<string>();
    for (const q of activePaper.questions) {
      set.add(q.pyqYear);
    }
    return Array.from(set);
  }, [activePaper]);

  const availableChapters = useMemo(() => {
    const set = new Set<string>();
    for (const q of activePaper.questions) {
      set.add(q.chapter);
    }
    return Array.from(set);
  }, [activePaper]);

  const filteredQuestions = useMemo(() => {
    if (retryMcqIds && retryMcqIds.length > 0) {
      const retrySet = new Set(retryMcqIds);
      return activePaper.questions.filter((q) => retrySet.has(q.id));
    }
    return activePaper.questions.filter((q) => {
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      if (yearFilter !== 'all' && q.pyqYear !== yearFilter) return false;
      if (chapterFilter !== 'all' && q.chapter !== chapterFilter) return false;
      return true;
    });
  }, [activePaper, typeFilter, yearFilter, chapterFilter, retryMcqIds]);

  const paperStats = useMemo(() => {
    const mcqs = activePaper.questions.filter((q) => q.type === 'mcq');
    const subjectives = activePaper.questions.filter((q) => q.type === 'subjective');
    let mcqAttempted = 0;
    let mcqCorrect = 0;
    const wrongMcqIds: string[] = [];

    for (const q of mcqs) {
      const ans = store.mcqAnswers[q.id];
      if (ans) {
        mcqAttempted += 1;
        if (ans.isCorrect) mcqCorrect += 1;
        else wrongMcqIds.push(q.id);
      }
    }

    const practicedSubj = subjectives.filter((q) =>
      store.practicedSubjectiveIds.includes(q.id)
    ).length;

    return {
      mcqTotal: mcqs.length,
      mcqAttempted,
      mcqCorrect,
      wrongMcqIds,
      mcqAccuracy:
        mcqAttempted > 0 ? Math.round((mcqCorrect / mcqAttempted) * 100) : 0,
      subjTotal: subjectives.length,
      practicedSubj,
    };
  }, [activePaper, store]);

  const handleSelectMcqOption = (
    questionId: string,
    optIdx: number,
    correctIdx: number
  ) => {
    setStore((prev) => ({
      ...prev,
      mcqAnswers: {
        ...prev.mcqAnswers,
        [questionId]: {
          selectedIndex: optIdx,
          isCorrect: optIdx === correctIdx,
        },
      },
    }));
    onActivity();
  };

  const handleTogglePracticedSubjective = (questionId: string) => {
    setStore((prev) => {
      const exists = prev.practicedSubjectiveIds.includes(questionId);
      return {
        ...prev,
        practicedSubjectiveIds: exists
          ? prev.practicedSubjectiveIds.filter((id) => id !== questionId)
          : [...prev.practicedSubjectiveIds, questionId],
      };
    });
    onActivity();
  };

  const handleUpdateNote = (questionId: string, text: string) => {
    setStore((prev) => ({
      ...prev,
      notes: {
        ...prev.notes,
        [questionId]: text,
      },
    }));
  };

  const handleToggleRevealAnswer = (questionId: string) => {
    setRevealedIds((prev) =>
      prev.includes(questionId)
        ? prev.filter((id) => id !== questionId)
        : [...prev, questionId]
    );
  };

  const handleRetryWrongMcqs = () => {
    if (paperStats.wrongMcqIds.length === 0) return;
    const ids = [...paperStats.wrongMcqIds];
    setStore((prev) => {
      const nextMcqs = { ...prev.mcqAnswers };
      for (const id of ids) delete nextMcqs[id];
      return { ...prev, mcqAnswers: nextMcqs };
    });
    setRetryMcqIds(ids);
  };

  const handleResetActivePaper = () => {
    const qIds = new Set(activePaper.questions.map((q) => q.id));
    setStore((prev) => {
      const nextMcqs = { ...prev.mcqAnswers };
      const nextNotes = { ...prev.notes };
      for (const id of qIds) {
        delete nextMcqs[id];
        delete nextNotes[id];
      }
      return {
        mcqAnswers: nextMcqs,
        practicedSubjectiveIds: prev.practicedSubjectiveIds.filter((id) => !qIds.has(id)),
        notes: nextNotes,
      };
    });
    setRetryMcqIds(null);
    setRevealedIds([]);
    setConfirmReset(false);
  };

  return (
    <div className="space-y-6">
      {/* Pinned Top Panel: Score, Achievements, Where to Improve & Score Trend */}
      <PyqScoreTrackerPanel
        stream={stream}
        scores={scores}
        totalQueueCount={queue.length}
        selectedSubjectId={trackerSubjectId}
        targetPercent={targetPercent}
        streakDays={streakDays}
        interactiveSummary={interactiveSummary}
        onSelectSubject={handleSelectTrackerSubject}
        onUpdateTargetPercent={onUpdateTargetPercent}
        onOpenQuickLog={() => setQuickLogOpen(true)}
      />

      {/* Mode Switcher: Daily 2-PYQ Routine (Starts Jan 1) vs Subject Question Bank */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-1.5 rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B]">
        <button
          type="button"
          onClick={() => setPyqMode('routine')}
          className={`min-h-[46px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            pyqMode === 'routine'
              ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
              : 'text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
          }`}
        >
          <CalendarClock className="w-4 h-4 shrink-0" />
          <span>1. Daily 2-PYQ Routine (Starts Jan 1 · {queue.length} PYQs)</span>
        </button>
        <button
          type="button"
          onClick={() => setPyqMode('bank')}
          className={`min-h-[46px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            pyqMode === 'bank'
              ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
              : 'text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
          }`}
        >
          <Layers className="w-4 h-4 shrink-0" />
          <span>2. Subject Question Bank &amp; Marking Schemes</span>
        </button>
      </div>

      {pyqMode === 'routine' ? (
        <DailyPyqSolverWorkspace
          stream={stream}
          scores={scores}
          targetPercent={targetPercent}
          slot1NightMode={slot1NightMode}
          hideTopTracker
          controlledSubjectId={trackerSubjectId}
          mcqAnswers={store.mcqAnswers}
          practicedSubjectiveIds={store.practicedSubjectiveIds}
          subjectiveNotes={store.notes}
          onSelectMcqOption={handleSelectMcqOption}
          onTogglePracticedSubjective={handleTogglePracticedSubjective}
          onUpdateNote={handleUpdateNote}
          onControlledSelectSubject={handleSelectTrackerSubject}
          onUpdateTargetPercent={onUpdateTargetPercent}
          onAddScore={onAddScore}
          onDeleteScore={onDeleteScore}
          onActivity={onActivity}
        />
      ) : (
        <div className="space-y-5">
      {/* 1. 5-Subject Selector Grid for Active Stream */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold tracking-wide text-[#1F080C] dark:text-[#FBF5E9]">
            CBSE Class 12 {streamShortName} Board Previous Year Question Papers
          </h2>
          <span className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
            Select subject to solve or download PDF
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {papers.map((p) => {
            const isSelected = p.id === activePaper.id;
            const solvedCount = p.questions.filter((q) =>
              q.type === 'mcq'
                ? Boolean(store.mcqAnswers[q.id])
                : store.practicedSubjectiveIds.includes(q.id)
            ).length;

            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedPaperId(p.id);
                  setTypeFilter('all');
                  setYearFilter('all');
                  setChapterFilter('all');
                  setRetryMcqIds(null);
                  setConfirmReset(false);
                }}
                className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                  isSelected
                    ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222]/8 dark:bg-[#D4AF37]/15'
                    : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] hover:border-[#7A1222]/60 dark:hover:border-[#E5C158]/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 text-[11px] font-mono tabular-nums text-[#7A1222] dark:text-[#E5C158] font-semibold">
                    <span>Code {p.code}</span>
                    <span>{p.totalMarks}M</span>
                  </div>
                  <div className="mt-1 text-xs sm:text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9] leading-snug">
                    {p.name}
                  </div>
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[#5C3B40] dark:text-[#D5BFA8]">
                  <span>{p.examDate}</span>
                  <span>
                    {solvedCount}/{p.questions.length}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Selected Paper Header, Stats & PDF Export Controls */}
      <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7A1222] dark:text-[#E5C158]">
              <FileText className="w-3.5 h-3.5" />
              <span>
                CBSE Code {activePaper.code} · {activePaper.yearSpan} · Board Exam:{' '}
                {activePaper.examDate}
              </span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              {activePaper.name} — Previous Year Board Paper
            </h3>
            <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
              Max Marks: {activePaper.totalMarks} · Duration: {activePaper.durationMinutes} mins ·{' '}
              <span className="font-mono font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
                {activePaper.questions.length} curated Board PYQs
              </span>{' '}
              (MCQs + CBSE Marking Scheme Subjective Questions)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => exportBoardPyqPaperToPdf(activePaper, false)}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Paper PDF</span>
            </button>

            <button
              type="button"
              onClick={() => exportBoardPyqPaperToPdf(activePaper, true)}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#7A1222]/40 dark:border-[#D4AF37]/40 bg-[#FAF7F2] dark:bg-[#160306] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] text-[#7A1222] dark:text-[#E5C158] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>PDF + Solutions</span>
            </button>
          </div>
        </div>

        {/* Metrics + Retry Wrong + Reset */}
        <div className="pt-3.5 border-t border-[#EFE5D7] dark:border-[#D4AF37]/15 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-mono tabular-nums">
            <span className="text-[#5C3B40] dark:text-[#D5BFA8]">
              MCQs:{' '}
              <strong className="text-[#1F080C] dark:text-[#FBF5E9]">
                {paperStats.mcqCorrect}/{paperStats.mcqAttempted}
              </strong>{' '}
              ({paperStats.mcqAccuracy}% acc · {paperStats.mcqTotal} total)
            </span>
            <span className="text-[#5C3B40] dark:text-[#D5BFA8]">
              Subjective Practiced:{' '}
              <strong className="text-[#1F080C] dark:text-[#FBF5E9]">
                {paperStats.practicedSubj}/{paperStats.subjTotal}
              </strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {retryMcqIds && (
              <button
                type="button"
                onClick={() => setRetryMcqIds(null)}
                className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] cursor-pointer"
              >
                Show All
              </button>
            )}
            <button
              type="button"
              disabled={paperStats.wrongMcqIds.length === 0}
              onClick={handleRetryWrongMcqs}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] disabled:opacity-40 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Missed MCQs ({paperStats.wrongMcqIds.length})</span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-300 dark:border-rose-500/40 text-xs font-semibold text-rose-700 dark:text-rose-300 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Paper</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl border border-rose-400 dark:border-rose-500/60 bg-rose-50 dark:bg-rose-950/50 text-xs">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-300" />
                <span className="text-rose-800 dark:text-rose-200 font-medium">
                  Clear {activePaper.shortName}?
                </span>
                <button
                  type="button"
                  onClick={handleResetActivePaper}
                  className="px-2 py-0.5 rounded bg-rose-700 text-white font-semibold cursor-pointer"
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-1.5 py-0.5 text-rose-800 dark:text-rose-200 cursor-pointer"
                >
                  No
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. Question Type & PYQ Year Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {(
            [
              { id: 'all', label: `All (${activePaper.questions.length})` },
              { id: 'mcq', label: `MCQs (${paperStats.mcqTotal})` },
              { id: 'subjective', label: `Subjective & Numericals (${paperStats.subjTotal})` },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setTypeFilter(f.id);
                setRetryMcqIds(null);
              }}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                typeFilter === f.id && !retryMcqIds
                  ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                  : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] text-[#5C3B40] dark:text-[#D5BFA8]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setYearFilter('all')}
            className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
              yearFilter === 'all'
                ? 'border-[#7A1222] dark:border-[#E5C158] text-[#7A1222] dark:text-[#E5C158] bg-[#7A1222]/5 dark:bg-[#D4AF37]/10'
                : 'border-[#E5D8C5] dark:border-[#D4AF37]/20 text-[#5C3B40] dark:text-[#D5BFA8] bg-white dark:bg-[#24060B]'
            }`}
          >
            All Years
          </button>
          {availableYears.map((yr) => (
            <button
              key={yr}
              type="button"
              onClick={() => setYearFilter(yr)}
              className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
                yearFilter === yr
                  ? 'border-[#7A1222] dark:border-[#E5C158] text-[#7A1222] dark:text-[#E5C158] bg-[#7A1222]/5 dark:bg-[#D4AF37]/10'
                  : 'border-[#E5D8C5] dark:border-[#D4AF37]/20 text-[#5C3B40] dark:text-[#D5BFA8] bg-white dark:bg-[#24060B]'
              }`}
            >
              {yr}
            </button>
          ))}

          <select
            aria-label="Filter by chapter"
            value={chapterFilter}
            onChange={(e) => {
              setChapterFilter(e.target.value);
              setRetryMcqIds(null);
            }}
            className="min-h-[36px] max-w-[210px] px-2.5 py-1 rounded-lg text-xs font-semibold border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] text-[#1F080C] dark:text-[#FBF5E9] shrink-0 cursor-pointer"
          >
            <option value="all">All Chapters ({availableChapters.length})</option>
            {availableChapters.map((ch) => (
              <option key={ch} value={ch}>
                {ch}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 4. Interactive Board PYQ Question Cards */}
      <div className="space-y-4">
        {filteredQuestions.map((q) => {
          const mcqSaved = store.mcqAnswers[q.id];
          const isPracticed = store.practicedSubjectiveIds.includes(q.id);
          const isRevealed = revealedIds.includes(q.id);

          return (
            <article
              key={q.id}
              className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-4 sm:p-5 space-y-3.5"
            >
              {/* Question Metadata Row */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7A1222] dark:text-[#E5C158]">
                  Q{q.number} · Section {q.section} · {q.marks} Mark{q.marks > 1 ? 's' : ''} ·{' '}
                  {q.pyqYear} · {q.chapter}
                </div>

                {q.type === 'mcq' && mcqSaved && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-bold ${
                      mcqSaved.isCorrect
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {mcqSaved.isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Correct</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        <span>Incorrect</span>
                      </>
                    )}
                  </span>
                )}

                {q.type === 'subjective' && (
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={isPracticed}
                    onClick={() => handleTogglePracticedSubjective(q.id)}
                    className={`min-h-[36px] px-3 py-1 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      isPracticed
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-[#1F080C] dark:text-[#FBF5E9]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{isPracticed ? 'Practiced' : 'Mark Practiced'}</span>
                  </button>
                )}
              </div>

              {/* Optional Case / Extract Box */}
              {q.passage && (
                <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2] dark:bg-[#160306] px-4 py-3 text-xs sm:text-sm text-[#5C3B40] dark:text-[#D5BFA8] leading-relaxed">
                  {q.passage}
                </div>
              )}

              {/* Prompt */}
              <p className="text-sm sm:text-base font-semibold text-[#1F080C] dark:text-[#FBF5E9] leading-relaxed">
                {q.prompt}
              </p>

              {/* MCQ Options */}
              {q.type === 'mcq' && q.options && typeof q.correctOptionIndex === 'number' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, idx) => {
                      const letter = String.fromCharCode(65 + idx);
                      const isSelected = mcqSaved?.selectedIndex === idx;
                      const isRight = idx === q.correctOptionIndex;

                      let cls =
                        'border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2]/60 dark:bg-[#160306]/70 hover:bg-[#FAF7F2] dark:hover:bg-[#3A0A12]/60 text-[#1F080C] dark:text-[#FBF5E9]';

                      if (mcqSaved) {
                        if (isRight) {
                          cls =
                            'border-emerald-600 bg-emerald-500/15 text-emerald-950 dark:text-emerald-100';
                        } else if (isSelected && !isRight) {
                          cls =
                            'border-rose-600 bg-rose-500/15 text-rose-950 dark:text-rose-100';
                        } else {
                          cls =
                            'border-[#E5D8C5]/60 dark:border-[#D4AF37]/10 bg-[#FAF7F2]/30 dark:bg-[#160306]/40 text-[#5C3B40] dark:text-[#C5AE98] opacity-75';
                        }
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() =>
                            handleSelectMcqOption(q.id, idx, q.correctOptionIndex!)
                          }
                          className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left flex items-start gap-2.5 transition-colors cursor-pointer ${cls}`}
                        >
                          <span className="font-mono text-xs font-bold mt-0.5 shrink-0">
                            {letter}.
                          </span>
                          <span className="text-xs sm:text-sm leading-snug flex-1">{opt}</span>
                          {mcqSaved && isRight && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          )}
                          {mcqSaved && isSelected && !isRight && (
                            <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {mcqSaved && (
                    <div
                      className={`rounded-xl border px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                        mcqSaved.isCorrect
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-950 dark:text-emerald-100'
                          : 'border-rose-500/40 bg-rose-500/10 text-rose-950 dark:text-rose-100'
                      }`}
                    >
                      <span className="font-bold">Board Explanation: </span>
                      {q.explanation}
                    </div>
                  )}
                </>
              )}

              {/* Subjective Answer Scratchpad + CBSE Marking Scheme Toggle */}
              {q.type === 'subjective' && (
                <div className="space-y-3">
                  <textarea
                    rows={3}
                    value={store.notes[q.id] ?? ''}
                    onChange={(e) => handleUpdateNote(q.id, e.target.value)}
                    placeholder="Jot down your formula, key steps, or value points here before checking the CBSE Marking Scheme..."
                    className="w-full rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2]/60 dark:bg-[#160306] px-3.5 py-2.5 text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9] placeholder:text-[#5C3B40]/60 dark:placeholder:text-[#D5BFA8]/50 focus:outline-none focus:border-[#7A1222] dark:focus:border-[#E5C158]"
                  />

                  <button
                    type="button"
                    onClick={() => handleToggleRevealAnswer(q.id)}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#7A1222]/40 dark:border-[#D4AF37]/40 bg-[#FAF7F2] dark:bg-[#160306] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] text-[#7A1222] dark:text-[#E5C158] text-xs font-semibold cursor-pointer transition-colors"
                  >
                    {isRevealed ? (
                      <>
                        <EyeOff className="w-4 h-4" />
                        <span>Hide CBSE Marking Scheme &amp; Model Answer</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4" />
                        <span>Show CBSE Marking Scheme &amp; Model Answer</span>
                      </>
                    )}
                  </button>

                  {isRevealed && (
                    <div className="rounded-xl border border-[#D4AF37]/40 bg-[#FAF7F2] dark:bg-[#160306] p-4 space-y-3">
                      {q.markingScheme && q.markingScheme.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#7A1222] dark:text-[#E5C158]">
                            CBSE Official Marking Scheme (Value Points)
                          </div>
                          <ul className="space-y-1 text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9] list-disc pl-5">
                            {q.markingScheme.map((point, idx) => (
                              <li key={idx} className="leading-relaxed">
                                {point}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {q.modelAnswer && (
                        <div className="space-y-1 pt-2 border-t border-[#E5D8C5] dark:border-[#D4AF37]/15">
                          <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-400">
                            Topper Model Solution
                          </div>
                          <p className="text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9] leading-relaxed whitespace-pre-line">
                            {q.modelAnswer}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
        </div>
      )}

      {/* Quick Score Log Modal accessible from top tracker */}
      <QuickScoreLogModal
        isOpen={quickLogOpen}
        stream={stream}
        initialContext={
          trackerSubjectId !== 'all' ? { subjectId: trackerSubjectId } : undefined
        }
        onClose={() => setQuickLogOpen(false)}
        onSaveScore={(entry) => {
          onAddScore(entry);
          onActivity();
        }}
      />
    </div>
  );
}
