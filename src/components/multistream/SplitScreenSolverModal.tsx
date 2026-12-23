import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Shield,
  ShieldAlert,
  Sparkles,
  Timer,
  X,
  XCircle,
} from 'lucide-react';
import { BOARD_PYQ_PAPERS_BY_STREAM } from '../../data/commerceSciencePapers';
import { StreamDefinition } from '../../data/multiStreamData';
import { DailyPyqQueueItem, PyqTargetMode } from '../../data/pyqSolverQueueData';
import { useFocusShield } from '../../hooks/useFocusShield';
import { selectQuestionsForSet } from '../../utils/boardPyqPdfExporter';
import { PyqScoreLogEntry } from '../../utils/multiStreamStorage';

interface SplitScreenSolverModalProps {
  item: DailyPyqQueueItem | null;
  activeSlotKey: string;
  activeTitle: string;
  stream: StreamDefinition;
  existingScore?: PyqScoreLogEntry;
  mcqAnswers: Record<string, { selectedIndex: number; isCorrect: boolean }>;
  practicedSubjectiveIds: string[];
  subjectiveNotes: Record<string, string>;
  onSelectMcqOption: (questionId: string, optIdx: number, correctIdx: number) => void;
  onTogglePracticedSubjective: (questionId: string) => void;
  onUpdateNote: (questionId: string, text: string) => void;
  onClose: () => void;
  onSaveScore: (entry: PyqScoreLogEntry) => void;
}

type MobileTab = 'paper' | 'timer' | 'evaluate';

function playFinishChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t0 = ctx.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.15, t0 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.48);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.5);
    });
  } catch {
    // ignore audio restrictions
  }
}

export function SplitScreenSolverModal({
  item,
  activeSlotKey,
  activeTitle,
  stream,
  existingScore,
  mcqAnswers,
  practicedSubjectiveIds,
  subjectiveNotes,
  onSelectMcqOption,
  onTogglePracticedSubjective,
  onUpdateNote,
  onClose,
  onSaveScore,
}: SplitScreenSolverModalProps) {
  const [mobileTab, setMobileTab] = useState<MobileTab>('paper');
  const [questionFilter, setQuestionFilter] = useState<'all' | 'mcq' | 'subjective'>('all');
  const [showAllSolutions, setShowAllSolutions] = useState(false);
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  const [mode, setMode] = useState<PyqTargetMode>('Full 3-Hr Paper');
  const [secondsLeft, setSecondsLeft] = useState(180 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [showEvalForm, setShowEvalForm] = useState(false);

  // Evaluation form state (auto-synced from solved Qs unless manually edited)
  const [marksObtained, setMarksObtained] = useState('');
  const [manualMarksTouched, setManualMarksTouched] = useState(false);
  const [maxMarks, setMaxMarks] = useState(80);
  const [selectedChapters, setSelectedChapters] = useState<string[]>([]);
  const [customWeakTags, setCustomWeakTags] = useState('');
  const [mistakesNote, setMistakesNote] = useState('');
  const [manualNoteTouched, setManualNoteTouched] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [evalSavedNotice, setEvalSavedNotice] = useState(false);

  const focusShield = useFocusShield(isRunning);

  const subjectDef = useMemo(
    () =>
      stream.subjects.find((s) => s.id === item?.subjectId) ?? stream.subjects[0],
    [stream.subjects, item?.subjectId]
  );

  const bankPaper = useMemo(() => {
    if (!item) return null;
    const list = BOARD_PYQ_PAPERS_BY_STREAM[stream.id] ?? [];
    return list.find((p) => p.subjectKey === item.subjectId) ?? list[0] ?? null;
  }, [stream.id, item]);

  const bankSetSeed = useMemo(() => {
    if (!item) return 1;
    const sessionOffset = item.sessionTime === 'evening' ? 37 : 0;
    const extraOffset = activeSlotKey.endsWith('-set2')
      ? 11
      : activeSlotKey.endsWith('-set3')
      ? 23
      : 0;
    return Math.max(1, item.dayNumber + sessionOffset + extraOffset);
  }, [item, activeSlotKey]);

  const paperQuestions = useMemo(() => {
    if (!bankPaper) return [];
    return selectQuestionsForSet(bankPaper, bankSetSeed, 24);
  }, [bankPaper, bankSetSeed]);

  const filteredQuestions = useMemo(() => {
    if (questionFilter === 'all') return paperQuestions;
    return paperQuestions.filter((q) => q.type === questionFilter);
  }, [paperQuestions, questionFilter]);

  // Live auto-computation from interactive MCQ & subjective answers in this paper
  const livePaperMetrics = useMemo(() => {
    let mcqTotal = 0;
    let mcqAttempted = 0;
    let mcqCorrect = 0;
    let subjTotal = 0;
    let subjPracticed = 0;
    let rawPossibleMarks = 0;
    let rawEarnedMarks = 0;
    const missedChaptersSet = new Set<string>();
    const missedSummaryList: string[] = [];

    for (const q of paperQuestions) {
      rawPossibleMarks += q.marks;
      if (q.type === 'mcq') {
        mcqTotal += 1;
        const ans = mcqAnswers[q.id];
        if (ans) {
          mcqAttempted += 1;
          if (ans.isCorrect) {
            mcqCorrect += 1;
            rawEarnedMarks += q.marks;
          } else {
            missedChaptersSet.add(q.chapter);
            missedSummaryList.push(`Q${q.number} (${q.chapter})`);
          }
        }
      } else {
        subjTotal += 1;
        if (practicedSubjectiveIds.includes(q.id)) {
          subjPracticed += 1;
          rawEarnedMarks += q.marks;
        }
      }
    }

    const totalAttempted = mcqAttempted + subjPracticed;
    const paperMax = item?.defaultMaxMarks ?? maxMarks;
    const estimatedScaledMarks =
      rawPossibleMarks > 0 && totalAttempted > 0
        ? Math.round(((rawEarnedMarks / rawPossibleMarks) * paperMax) * 2) / 2
        : null;

    return {
      mcqTotal,
      mcqAttempted,
      mcqCorrect,
      subjTotal,
      subjPracticed,
      totalAttempted,
      estimatedScaledMarks,
      missedChapters: Array.from(missedChaptersSet),
      missedSummary:
        missedSummaryList.length > 0
          ? `Missed MCQs in: ${missedSummaryList.slice(0, 4).join(', ')}${
              missedSummaryList.length > 4 ? ` (+${missedSummaryList.length - 4} more)` : ''
            }`
          : '',
    };
  }, [paperQuestions, mcqAnswers, practicedSubjectiveIds, item?.defaultMaxMarks, maxMarks]);

  // Reset modal session when opening a different slot
  useEffect(() => {
    if (!item) return;

    setMode(item.targetMode);
    setSecondsLeft(item.defaultDurationMinutes * 60);
    setIsRunning(false);
    setShowEvalForm(false);
    setEvalSavedNotice(false);
    setEvalError(null);
    setQuestionFilter('all');
    setShowAllSolutions(false);
    setRevealedIds([]);
    setMaxMarks(item.defaultMaxMarks);
    setManualMarksTouched(Boolean(existingScore));
    setMarksObtained(existingScore ? String(existingScore.marksObtained) : '');
    setSelectedChapters(existingScore?.weakChapters ?? []);
    setCustomWeakTags('');
    setManualNoteTouched(Boolean(existingScore?.mistakesNote));
    setMistakesNote(existingScore?.mistakesNote ?? '');
    setMobileTab('paper');
    focusShield.resetDistractions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item?.id, activeSlotKey]);

  // Auto-sync score, weak chapters & mistake notes from solved questions inside the Solver
  useEffect(() => {
    if (!item) return;
    if (!manualMarksTouched && livePaperMetrics.estimatedScaledMarks !== null) {
      setMarksObtained(String(livePaperMetrics.estimatedScaledMarks));
    }
    if (livePaperMetrics.missedChapters.length > 0) {
      setSelectedChapters((prev) =>
        Array.from(new Set([...prev, ...livePaperMetrics.missedChapters]))
      );
    }
    if (!manualNoteTouched && livePaperMetrics.missedSummary) {
      setMistakesNote(livePaperMetrics.missedSummary);
    }
  }, [
    item,
    livePaperMetrics.estimatedScaledMarks,
    livePaperMetrics.missedChapters,
    livePaperMetrics.missedSummary,
    manualMarksTouched,
    manualNoteTouched,
  ]);

  // Countdown tick
  useEffect(() => {
    if (!isRunning || !item) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          playFinishChime();
          setShowEvalForm(true);
          setMobileTab('evaluate');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, item]);

  if (!item) return null;

  const totalSeconds = (mode === 'Full 3-Hr Paper' ? 180 : 90) * 60;
  const elapsedSeconds = Math.max(60, totalSeconds - secondsLeft);
  const elapsedMins = Math.max(1, Math.round(elapsedSeconds / 60));

  const hrs = Math.floor(secondsLeft / 3600);
  const mins = Math.floor((secondsLeft % 3600) / 60);
  const secs = secondsLeft % 60;
  const formattedClock = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(
    2,
    '0'
  )}:${String(secs).padStart(2, '0')}`;
  const elapsedPct = Math.min(
    100,
    Math.max(0, Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100))
  );

  const handleSwitchMode = (nextMode: PyqTargetMode) => {
    setMode(nextMode);
    setIsRunning(false);
    setSecondsLeft((nextMode === 'Full 3-Hr Paper' ? 180 : 90) * 60);
  };

  const handleToggleRun = async () => {
    if (!isRunning && !focusShield.shieldActive) {
      await focusShield.enableShield();
    }
    setIsRunning((r) => !r);
  };

  const handleAutoFetchFromPaper = () => {
    if (livePaperMetrics.estimatedScaledMarks !== null) {
      setMarksObtained(String(livePaperMetrics.estimatedScaledMarks));
      setManualMarksTouched(false);
    }
    if (livePaperMetrics.missedChapters.length > 0) {
      setSelectedChapters((prev) =>
        Array.from(new Set([...prev, ...livePaperMetrics.missedChapters]))
      );
    }
    if (livePaperMetrics.missedSummary) {
      setMistakesNote(livePaperMetrics.missedSummary);
      setManualNoteTouched(false);
    }
  };

  const handleSaveEvaluation = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedMarks = Number(marksObtained);
    const parsedMax = Number(maxMarks) || item.defaultMaxMarks;
    if (
      marksObtained.trim() === '' ||
      !Number.isFinite(parsedMarks) ||
      parsedMarks < 0 ||
      parsedMarks > parsedMax
    ) {
      setEvalError(`Enter valid marks between 0 and ${parsedMax} (or attempt questions on the left to auto-calculate).`);
      return;
    }

    const extraTags = customWeakTags
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const weakChapters = Array.from(new Set([...selectedChapters, ...extraTags]));
    const percent = Math.round((parsedMarks / parsedMax) * 1000) / 10;

    onSaveScore({
      id: `score-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      streamId: stream.id,
      queueItemId: item.id,
      dateISO: item.dateISO,
      subjectId: item.subjectId,
      subjectName: item.subjectName,
      subjectCode: item.subjectCode,
      paperCode: activeTitle,
      marksObtained: parsedMarks,
      maxMarks: parsedMax,
      percent,
      timeTakenMins: elapsedMins,
      weakChapters,
      mistakesNote: mistakesNote.trim(),
      loggedAtISO: new Date().toISOString(),
    });
    setEvalSavedNotice(true);
    setEvalError(null);
  };

  const cleanChapterOptions = Array.from(
    new Set([...subjectDef.chapters, ...livePaperMetrics.missedChapters])
  );

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#FAF7F2] text-[#1F080C] dark:bg-[#160306] dark:text-[#FBF5E9]"
      role="dialog"
      aria-modal="true"
      aria-label={`Interactive PYQ Solver for ${activeTitle}`}
    >
      {/* Top Bar */}
      <header className="shrink-0 border-b border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex items-center gap-3">
          <FileText className="w-5 h-5 text-[#7A1222] dark:text-[#E5C158] shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7A1222] dark:text-[#E5C158] truncate">
              {item.dateShort} ({item.weekday}) · {item.sessionLabel} · {item.subjectName} ({item.subjectCode})
            </div>
            <h2 className="text-sm sm:text-base font-bold truncate">{activeTitle}</h2>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void focusShield.toggleShield()}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              focusShield.shieldActive
                ? 'border-emerald-600 bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
                : 'border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-[#5C3B40] dark:text-[#D5BFA8]'
            }`}
          >
            {focusShield.shieldActive ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
            <span>{focusShield.shieldActive ? 'Focus Shield On' : 'Enable Focus Shield'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (focusShield.shieldActive) void focusShield.disableShield();
              onClose();
            }}
            className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Exit Solver</span>
          </button>
        </div>
      </header>

      {/* Mobile Tab Switcher */}
      <div className="lg:hidden shrink-0 grid grid-cols-3 border-b border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B]">
        {(
          [
            { id: 'paper', label: `Questions (${paperQuestions.length})` },
            { id: 'timer', label: `Timer (${formattedClock})` },
            { id: 'evaluate', label: 'Score & Log' },
          ] as { id: MobileTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMobileTab(tab.id)}
            className={`min-h-[44px] px-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              mobileTab === tab.id
                ? 'border-[#7A1222] dark:border-[#E5C158] text-[#7A1222] dark:text-[#E5C158]'
                : 'border-transparent text-[#5C3B40] dark:text-[#D5BFA8]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Split Body */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT PANE: Interactive Question Paper Solver */}
        <section
          className={`lg:col-span-7 flex flex-col min-h-0 border-r border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#120205] ${
            mobileTab === 'paper' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Paper Filter & Live Tally Toolbar */}
          <div className="shrink-0 px-4 py-2.5 border-b border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-white dark:bg-[#24060B] flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 flex-wrap">
              {(
                [
                  { id: 'all', label: `All (${paperQuestions.length})` },
                  { id: 'mcq', label: `MCQs (${livePaperMetrics.mcqTotal})` },
                  { id: 'subjective', label: `Subjective (${livePaperMetrics.subjTotal})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setQuestionFilter(f.id)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                    questionFilter === f.id
                      ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                      : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#5C3B40] dark:text-[#D5BFA8]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono tabular-nums text-[11px] text-[#5C3B40] dark:text-[#D5BFA8]">
                MCQ: <strong>{livePaperMetrics.mcqCorrect}/{livePaperMetrics.mcqAttempted}</strong> · Subj:{' '}
                <strong>{livePaperMetrics.subjPracticed}/{livePaperMetrics.subjTotal}</strong>
              </span>

              <button
                type="button"
                onClick={() => setShowAllSolutions((s) => !s)}
                className={`min-h-[32px] px-2.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                  showAllSolutions
                    ? 'border-emerald-600 bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
                    : 'border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-[#7A1222] dark:text-[#E5C158]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{showAllSolutions ? 'Hide Answer Key' : 'Answer Key'}</span>
              </button>
            </div>
          </div>

          {/* Scrollable Question Cards */}
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
            {filteredQuestions.map((q) => {
              const mcqSaved = mcqAnswers[q.id];
              const isPracticed = practicedSubjectiveIds.includes(q.id);
              const isRevealed = showAllSolutions || revealedIds.includes(q.id);

              return (
                <article
                  key={q.id}
                  className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7A1222] dark:text-[#E5C158]">
                      Q{q.number} · Sec {q.section} · {q.marks}M · {q.pyqYear} · {q.chapter}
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
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Correct</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Missed (Auto-tagged weak)</span>
                          </>
                        )}
                      </span>
                    )}

                    {q.type === 'subjective' && (
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={isPracticed}
                        onClick={() => onTogglePracticedSubjective(q.id)}
                        className={`min-h-[32px] px-2.5 py-1 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                          isPracticed
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-[#1F080C] dark:text-[#FBF5E9]'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{isPracticed ? 'Solved' : 'Mark Solved'}</span>
                      </button>
                    )}
                  </div>

                  {q.passage && (
                    <blockquote className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2] dark:bg-[#160306] px-3.5 py-2.5 text-xs text-[#5C3B40] dark:text-[#D5BFA8] leading-relaxed">
                      {q.passage}
                    </blockquote>
                  )}

                  <p className="text-sm font-semibold text-[#1F080C] dark:text-[#FBF5E9] leading-relaxed">
                    {q.prompt}
                  </p>

                  {q.type === 'mcq' && q.options && typeof q.correctOptionIndex === 'number' && (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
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
                                onSelectMcqOption(q.id, idx, q.correctOptionIndex!)
                              }
                              className={`min-h-[40px] px-3 py-2 rounded-xl border text-left flex items-start gap-2 text-xs transition-colors cursor-pointer ${cls}`}
                            >
                              <span className="font-mono font-bold shrink-0">{letter}.</span>
                              <span className="flex-1 leading-snug">{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      {(mcqSaved || showAllSolutions) && (
                        <div
                          className={`rounded-xl border px-3 py-2 text-xs leading-relaxed ${
                            mcqSaved && !mcqSaved.isCorrect
                              ? 'border-rose-500/40 bg-rose-500/10 text-rose-950 dark:text-rose-100'
                              : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-950 dark:text-emerald-100'
                          }`}
                        >
                          <strong>
                            Ans ({String.fromCharCode(65 + q.correctOptionIndex)}):
                          </strong>{' '}
                          {q.explanation}
                        </div>
                      )}
                    </>
                  )}

                  {q.type === 'subjective' && (
                    <div className="space-y-2.5">
                      <textarea
                        rows={2}
                        value={subjectiveNotes[q.id] ?? ''}
                        onChange={(e) => onUpdateNote(q.id, e.target.value)}
                        placeholder="Write your rough points, formulas, or outline here..."
                        className="w-full rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2]/60 dark:bg-[#160306] px-3 py-2 text-xs text-[#1F080C] dark:text-[#FBF5E9] focus:outline-none focus:border-[#7A1222] dark:focus:border-[#E5C158]"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setRevealedIds((prev) =>
                            prev.includes(q.id)
                              ? prev.filter((id) => id !== q.id)
                              : [...prev, q.id]
                          )
                        }
                        className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-[#7A1222]/40 dark:border-[#D4AF37]/40 bg-[#FAF7F2] dark:bg-[#160306] text-[#7A1222] dark:text-[#E5C158] text-xs font-semibold cursor-pointer"
                      >
                        {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        <span>{isRevealed ? 'Hide Marking Scheme' : 'Show CBSE Marking Scheme'}</span>
                      </button>

                      {isRevealed && (
                        <div className="rounded-xl border border-[#D4AF37]/40 bg-[#FAF7F2] dark:bg-[#160306] p-3 space-y-2 text-xs">
                          {q.markingScheme && q.markingScheme.length > 0 && (
                            <ul className="list-disc pl-4 space-y-0.5 text-[#1F080C] dark:text-[#FBF5E9]">
                              {q.markingScheme.map((pt, idx) => (
                                <li key={idx}>{pt}</li>
                              ))}
                            </ul>
                          )}
                          {q.modelAnswer && (
                            <p className="pt-1.5 border-t border-[#E5D8C5] dark:border-[#D4AF37]/15 text-[#5C3B40] dark:text-[#D5BFA8] leading-relaxed whitespace-pre-line">
                              <strong className="text-emerald-700 dark:text-emerald-400">
                                Model Answer:{' '}
                              </strong>
                              {q.modelAnswer}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* RIGHT PANE: Exam Timer + Focus Shield + Auto-Fetched Self-Evaluation */}
        <section
          className={`lg:col-span-5 flex flex-col min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4 bg-white dark:bg-[#24060B] ${
            mobileTab !== 'paper' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Timer + Focus Shield Section */}
          <div
            className={`space-y-4 ${
              mobileTab === 'timer' ? 'block' : 'hidden lg:block'
            }`}
          >
            {/* Duration Mode Switcher */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306]">
              <button
                type="button"
                onClick={() => handleSwitchMode('Full 3-Hr Paper')}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  mode === 'Full 3-Hr Paper'
                    ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                    : 'text-[#5C3B40] dark:text-[#D5BFA8]'
                }`}
              >
                Full 3-Hr Paper (3:00:00)
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMode('2-PYQ Timed Drill')}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  mode === '2-PYQ Timed Drill'
                    ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                    : 'text-[#5C3B40] dark:text-[#D5BFA8]'
                }`}
              >
                2-PYQ Drill (1:30:00)
              </button>
            </div>

            {/* Digital Exam Clock */}
            <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] p-4 text-center space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C3B40] dark:text-[#D5BFA8]">
                <span className="inline-flex items-center gap-1">
                  <Timer className="w-3.5 h-3.5 text-[#7A1222] dark:text-[#E5C158]" />
                  Exam Clock
                </span>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                  {focusShield.distractions > 0 ? (
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  ) : (
                    <Shield className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  )}
                  Distractions: {focusShield.distractions}
                </span>
              </div>

              <div className="font-mono tabular-nums text-4xl sm:text-5xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                {formattedClock}
              </div>

              <div className="h-1.5 w-full rounded-full bg-[#E5D8C5] dark:bg-[#3A0A12] overflow-hidden">
                <div
                  className="h-full bg-[#7A1222] dark:bg-[#E5C158] transition-all duration-300"
                  style={{ width: `${elapsedPct}%` }}
                />
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void handleToggleRun()}
                  className="col-span-2 min-h-[42px] rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isRunning ? 'Pause Paper' : 'Start Timed Paper'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsRunning(false);
                    setSecondsLeft(totalSeconds);
                  }}
                  className="min-h-[42px] rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {focusShield.lastAlertMessage && (
              <div className="rounded-xl border border-amber-500/50 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200 flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{focusShield.lastAlertMessage}</span>
                </div>
                <button
                  type="button"
                  onClick={focusShield.dismissAlert}
                  className="text-[11px] font-bold underline shrink-0 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setShowEvalForm(true);
                handleAutoFetchFromPaper();
                setMobileTab('evaluate');
              }}
              className="w-full min-h-[42px] rounded-xl border border-[#7A1222] dark:border-[#E5C158] text-[#7A1222] dark:text-[#E5C158] hover:bg-[#7A1222]/10 dark:hover:bg-[#D4AF37]/10 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Finish Paper &amp; Auto-Calculate Score</span>
            </button>
          </div>

          {/* Self-Evaluation Form (Auto-Fetched from Left Pane) */}
          <div
            className={`pt-3 border-t border-[#EFE5D7] dark:border-[#D4AF37]/20 space-y-3 ${
              showEvalForm || mobileTab === 'evaluate' ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9] inline-flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#7A1222] dark:text-[#E5C158]" />
                <span>Auto-Fetched Score &amp; Mistakes</span>
              </h3>
              <span className="font-mono text-[11px] text-[#5C3B40] dark:text-[#D5BFA8]">
                Elapsed: {elapsedMins}m
              </span>
            </div>

            {evalSavedNotice && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Score, Achievements &amp; Weak Spots updated on your PYQ dashboard!</span>
              </div>
            )}

            <form onSubmit={handleSaveEvaluation} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1 block">
                  <span className="text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8]">
                    Score Obtained
                  </span>
                  <input
                    type="number"
                    step="0.5"
                    min={0}
                    max={maxMarks}
                    required
                    value={marksObtained}
                    onChange={(e) => {
                      setMarksObtained(e.target.value);
                      setManualMarksTouched(true);
                      setEvalSavedNotice(false);
                      setEvalError(null);
                    }}
                    placeholder={`e.g. ${Math.round(maxMarks * 0.88)}`}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] font-mono tabular-nums text-sm font-bold"
                  />
                </label>

                <label className="space-y-1 block">
                  <span className="text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8]">
                    Max Marks
                  </span>
                  <input
                    type="number"
                    min={10}
                    max={100}
                    value={maxMarks}
                    onChange={(e) => setMaxMarks(Number(e.target.value) || item.defaultMaxMarks)}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] font-mono tabular-nums text-sm"
                  />
                </label>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8] block">
                  Weak Chapters (auto-tagged from missed MCQs + manual)
                </span>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                  {cleanChapterOptions.map((ch) => {
                    const active = selectedChapters.includes(ch);
                    return (
                      <button
                        key={ch}
                        type="button"
                        onClick={() =>
                          setSelectedChapters((prev) =>
                            prev.includes(ch) ? prev.filter((c) => c !== ch) : [...prev, ch]
                          )
                        }
                        className={`px-2 py-1 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer ${
                          active
                            ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                            : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#5C3B40] dark:text-[#D5BFA8]'
                        }`}
                      >
                        {active && <Check className="w-3 h-3" />}
                        <span>{ch}</span>
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={customWeakTags}
                  onChange={(e) => setCustomWeakTags(e.target.value)}
                  placeholder="Extra tags (comma-separated)"
                  className="w-full min-h-[36px] px-3 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs"
                />
              </div>

              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8]">
                  Mistakes Note
                </span>
                <textarea
                  rows={2}
                  value={mistakesNote}
                  onChange={(e) => {
                    setMistakesNote(e.target.value);
                    setManualNoteTouched(true);
                  }}
                  placeholder="Auto-filled from missed questions, or write custom revision reminders..."
                  className="w-full px-3 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs"
                />
              </label>

              {evalError && (
                <p className="text-xs font-semibold text-rose-700 dark:text-rose-400">
                  {evalError}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[42px] rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs font-bold cursor-pointer transition-colors"
              >
                Save Paper Score to Dashboard
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
