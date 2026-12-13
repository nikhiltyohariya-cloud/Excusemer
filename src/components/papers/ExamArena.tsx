import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Eye,
  Grid,
  Pause,
  Play,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import {
  AttemptRecord,
  GeneratedPaperSet,
  QuestionResponse,
  SubjectPaper,
  TestConfig,
} from '../../types';
import {
  computeAttemptSummary,
  countWords,
  formatDuration,
  getQuestionsForScope,
  isQuestionAttempted,
} from '../../utils/scoring';

interface ExamArenaProps {
  paper: SubjectPaper;
  config: TestConfig;
  paperSet?: GeneratedPaperSet;
  onExit: () => void;
  onSubmitAttempt: (attempt: AttemptRecord) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function ExamArena({ paper, config, paperSet, onExit, onSubmitAttempt }: ExamArenaProps) {
  const isChapterMode = Array.isArray(config.chapters) && config.chapters.length > 0;
  const chapterLabel = isChapterMode
    ? config.chapters!.length === 1
      ? config.chapters![0]
      : `${config.chapters!.length} Combined Chapters`
    : null;

  const questions = useMemo(
    () => paperSet?.questions ?? getQuestionsForScope(paper, config.scope, config.chapters),
    [paper, paperSet, config.scope, config.chapters]
  );

  const [currentIdx, setCurrentIdx] = useState(0);
  const [responses, setResponses] = useState<Record<string, QuestionResponse>>({});
  const [isPaused, setIsPaused] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showMobilePalette, setShowMobilePalette] = useState(false);
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});

  // Reading phase vs Writing phase
  const [phase, setPhase] = useState<'reading' | 'writing'>(
    config.includeReadingTime ? 'reading' : 'writing'
  );
  const [readingSecondsLeft, setReadingSecondsLeft] = useState(
    config.includeReadingTime ? 15 * 60 : 0
  );
  const [writingSecondsLeft, setWritingSecondsLeft] = useState(config.durationMinutes * 60);

  const startedAtRef = useRef<string>(new Date().toISOString());
  const elapsedWritingRef = useRef<number>(0);
  const submittedRef = useRef<boolean>(false);

  const currentQuestion = questions[currentIdx];
  const currentResp = responses[currentQuestion.id] ?? {
    questionId: currentQuestion.id,
    selectedChoice: 'main' as const,
  };

  // Sections present in active scope
  const activeSections = useMemo(() => {
    const seen = new Set<string>();
    const list: { id: string; title: string; firstIndex: number; count: number }[] = [];
    questions.forEach((q, idx) => {
      if (!seen.has(q.section)) {
        seen.add(q.section);
        const secMeta = paper.sections.find((s) => s.id === q.section);
        list.push({
          id: q.section,
          title: secMeta ? `Sec ${secMeta.id}` : `Sec ${q.section}`,
          firstIndex: idx,
          count: questions.filter((item) => item.section === q.section).length,
        });
      }
    });
    return list;
  }, [paper.sections, questions]);

  const finalizeAndSubmit = useCallback(() => {
    if (submittedRef.current) return;
    submittedRef.current = true;

    const summary = computeAttemptSummary(
      paper,
      questions,
      responses,
      config.scope,
      isChapterMode
    );
    const attempt: AttemptRecord = {
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      setId: paperSet?.setId ?? 'SET-STD',
      subjectId: paper.id,
      subjectName: paper.name,
      subjectCode: paper.code,
      chapters: isChapterMode ? [...config.chapters!] : undefined,
      mode: config.mode,
      scope: config.scope,
      startedAt: startedAtRef.current,
      completedAt: new Date().toISOString(),
      durationSeconds: Math.max(1, elapsedWritingRef.current),
      plannedMinutes: config.durationMinutes,
      includeReadingTime: config.includeReadingTime,
      questionIds: questions.map((q) => q.id),
      questionsSnapshot: questions,
      responses,
      summary,
    };
    onSubmitAttempt(attempt);
  }, [config, isChapterMode, onSubmitAttempt, paper, paperSet, questions, responses]);

  // Countdown tick
  useEffect(() => {
    if (isPaused || showSubmitModal) return;

    const interval = window.setInterval(() => {
      if (phase === 'reading') {
        setReadingSecondsLeft((prev) => {
          if (prev <= 1) {
            setPhase('writing');
            return 0;
          }
          return prev - 1;
        });
      } else {
        elapsedWritingRef.current += 1;
        setWritingSecondsLeft((prev) => {
          if (prev <= 1) {
            window.setTimeout(() => finalizeAndSubmit(), 0);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [finalizeAndSubmit, isPaused, phase, showSubmitModal]);

  const updateResponse = useCallback(
    (questionId: string, patch: Partial<QuestionResponse>) => {
      setResponses((prev) => ({
        ...prev,
        [questionId]: {
          selectedChoice: 'main',
          ...prev[questionId],
          ...patch,
          questionId,
        },
      }));
    },
    []
  );

  // Keyboard shortcuts: A-D / 1-4 for MCQ selection, Left/Right arrows for navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isPaused || showSubmitModal) return;
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'TEXTAREA' ||
          target.tagName === 'INPUT' ||
          target.isContentEditable);

      if (isTyping) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentIdx((i) => Math.min(questions.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentIdx((i) => Math.max(0, i - 1));
      } else if (phase === 'writing' && currentQuestion.type === 'mcq') {
        const lower = e.key.toLowerCase();
        const keyMap: Record<string, number> = {
          a: 0,
          b: 1,
          c: 2,
          d: 3,
          '1': 0,
          '2': 1,
          '3': 2,
          '4': 3,
        };
        if (lower in keyMap && currentQuestion.options && keyMap[lower] < currentQuestion.options.length) {
          e.preventDefault();
          updateResponse(currentQuestion.id, { selectedOption: keyMap[lower] });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentQuestion, isPaused, phase, questions.length, showSubmitModal, updateResponse]);

  const attemptedCount = questions.filter((q) => isQuestionAttempted(q, responses[q.id])).length;
  const markedCount = questions.filter((q) => responses[q.id]?.markedForReview).length;

  const totalPhaseSeconds = phase === 'reading' ? 15 * 60 : config.durationMinutes * 60;
  const remainingSeconds = phase === 'reading' ? readingSecondsLeft : writingSecondsLeft;
  const progressPercent = Math.min(
    100,
    Math.max(0, ((totalPhaseSeconds - remainingSeconds) / Math.max(1, totalPhaseSeconds)) * 100)
  );
  const isLowTime = phase === 'writing' && writingSecondsLeft <= 300;

  const activeChoice = currentResp.selectedChoice ?? 'main';
  const activePrompt =
    activeChoice === 'or' && currentQuestion.orAlternative
      ? currentQuestion.orAlternative.prompt
      : currentQuestion.prompt;
  const activeWordLimit =
    activeChoice === 'or' && currentQuestion.orAlternative
      ? currentQuestion.orAlternative.wordLimit
      : currentQuestion.wordLimit;
  const activeMarkingScheme =
    activeChoice === 'or' && currentQuestion.orAlternative
      ? currentQuestion.orAlternative.markingScheme
      : currentQuestion.markingScheme;
  const activeModelAnswer =
    activeChoice === 'or' && currentQuestion.orAlternative
      ? currentQuestion.orAlternative.modelAnswer
      : currentQuestion.modelAnswer;

  const wordCount = countWords(currentResp.subjectiveText ?? '');

  return (
    <div className="space-y-5">
      {/* Top Exam Control Bar */}
      <div className="sticky top-16 z-30 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs shadow-xs overflow-hidden">
        <div className="px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono font-medium text-slate-800 dark:text-slate-200">
                {paper.name} ({paper.code})
              </span>
              {chapterLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-emerald-700 dark:text-emerald-400 truncate max-w-[240px]">
                    {chapterLabel}
                  </span>
                </>
              )}
              {paperSet?.setId && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono font-medium text-blue-700 dark:text-blue-400">
                    {paperSet.setId}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{config.mode === 'board' ? 'Board Exam Mode' : 'Practice Mode'}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {attemptedCount}/{questions.length} Answered
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Live Countdown Display */}
            <div
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono text-sm font-semibold tabular-nums ${
                phase === 'reading'
                  ? 'border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                  : isLowTime
                    ? 'border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
              }`}
            >
              <Clock className="w-4 h-4 shrink-0" />
              <span>{phase === 'reading' ? 'Reading' : 'Time Left'}:</span>
              <span>{formatDuration(remainingSeconds)}</span>
            </div>

            {phase === 'reading' && (
              <button
                type="button"
                onClick={() => setPhase('writing')}
                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                Begin Writing Now
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsPaused(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5" />
              Pause
            </button>

            <button
              type="button"
              onClick={() => setShowMobilePalette(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <Grid className="w-3.5 h-3.5" />
              Palette
            </button>

            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Submit Paper
            </button>
          </div>
        </div>

        {/* Live Timer Progress Bar */}
        <div className="h-1 w-full bg-slate-100 dark:bg-slate-800">
          <div
            className={`h-full transition-transform duration-300 origin-left ${
              phase === 'reading'
                ? 'bg-amber-500'
                : isLowTime
                  ? 'bg-rose-600'
                  : 'bg-blue-600'
            }`}
            style={{ transform: `scaleX(${progressPercent / 100})` }}
          />
        </div>
      </div>

      {/* Section Jump Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {activeSections.map((sec) => {
          const isCurrentSec = currentQuestion.section === sec.id;
          const secAttempted = questions.filter(
            (q) => q.section === sec.id && isQuestionAttempted(q, responses[q.id])
          ).length;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => setCurrentIdx(sec.firstIndex)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                isCurrentSec
                  ? 'border-blue-600 bg-blue-700 text-white dark:bg-blue-600'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {sec.title} ·{' '}
              <span className="font-mono tabular-nums">
                {secAttempted}/{sec.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Reading Time Notice */}
      {phase === 'reading' && (
        <div className="rounded-lg border border-amber-200 dark:border-amber-800/80 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-900 dark:text-amber-200">
          <span>
            <strong>CBSE 15-Minute Reading Time Active:</strong> Read passages, plan subjective outlines, and preview internal OR choices. Answer entry unlocks automatically when reading time ends, or click &ldquo;Begin Writing Now.&rdquo;
          </span>
        </div>
      )}

      {/* Main 2-Zone Exam Stage: Question Area + Question Palette Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Question Card */}
        <div className="lg:col-span-8 xl:col-span-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
          {/* Question Header Metadata (Unboxed, clean) */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                  Question {currentQuestion.number} of {questions.length}
                </span>
                <span aria-hidden="true">·</span>
                <span>Section {currentQuestion.section}</span>
                <span aria-hidden="true">·</span>
                <span>{currentQuestion.chapter}</span>
                <span aria-hidden="true">·</span>
                <span>{currentQuestion.pyqYear}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
                {currentQuestion.marks} {currentQuestion.marks === 1 ? 'Mark' : 'Marks'}
              </span>
              <button
                type="button"
                onClick={() =>
                  updateResponse(currentQuestion.id, {
                    markedForReview: !currentResp.markedForReview,
                  })
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                  currentResp.markedForReview
                    ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                {currentResp.markedForReview ? 'Marked for Review' : 'Mark Review'}
              </button>
            </div>
          </div>

          {/* Internal OR Choice Toggle */}
          {currentQuestion.orAlternative && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                CBSE Internal Choice (Attempt either Option A or Option B):
              </span>
              <div className="inline-flex rounded-lg bg-slate-200/80 dark:bg-slate-800 p-0.5">
                <button
                  type="button"
                  onClick={() => updateResponse(currentQuestion.id, { selectedChoice: 'main' })}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    activeChoice === 'main'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Choice A (Main)
                </button>
                <button
                  type="button"
                  onClick={() => updateResponse(currentQuestion.id, { selectedChoice: 'or' })}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    activeChoice === 'or'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Choice B (OR)
                </button>
              </div>
            </div>
          )}

          {/* Optional Passage / Source / Case Extract */}
          {currentQuestion.passage && (
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {currentQuestion.passage}
            </div>
          )}

          {/* Question Prompt */}
          <div className="text-base sm:text-lg font-medium text-slate-900 dark:text-slate-50 leading-relaxed whitespace-pre-line">
            {activePrompt}
          </div>

          {/* MCQ Options OR Subjective Answer Editor */}
          {currentQuestion.type === 'mcq' && currentQuestion.options ? (
            <div className="space-y-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = currentResp.selectedOption === idx;
                const isRevealed =
                  config.mode === 'practice' &&
                  (revealedSolutions[currentQuestion.id] || typeof currentResp.selectedOption === 'number');
                const isCorrectOpt = idx === currentQuestion.correctOptionIndex;

                let stateClasses =
                  'border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200';
                if (isRevealed && isCorrectOpt) {
                  stateClasses =
                    'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100';
                } else if (isRevealed && isSelected && !isCorrectOpt) {
                  stateClasses =
                    'border-rose-500 bg-rose-50/70 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100';
                } else if (isSelected) {
                  stateClasses =
                    'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-blue-950 dark:text-blue-100';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={phase === 'reading'}
                    onClick={() => updateResponse(currentQuestion.id, { selectedOption: idx })}
                    className={`w-full text-left flex items-start gap-3.5 p-4 rounded-lg border transition-colors ${stateClasses} ${
                      phase === 'reading' ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-mono font-semibold shrink-0 border ${
                        isSelected
                          ? 'bg-blue-700 border-blue-700 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="text-sm sm:text-base leading-relaxed pt-0.5">{opt}</span>
                  </button>
                );
              })}

              {/* Practice Mode Instant Explanation */}
              {config.mode === 'practice' &&
                (revealedSolutions[currentQuestion.id] ||
                  typeof currentResp.selectedOption === 'number') && (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/70 p-4 space-y-1.5 text-sm">
                    <div className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      Correct Answer: Option {OPTION_LETTERS[currentQuestion.correctOptionIndex ?? 0]}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {currentQuestion.explanation}
                    </p>
                  </div>
                )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  Write your CBSE structured answer below (use bullet/numbered value points).
                </span>
                <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
                  {wordCount} {wordCount === 1 ? 'word' : 'words'}
                  {activeWordLimit ? ` · CBSE Limit: ${activeWordLimit}` : ''}
                </span>
              </div>
              <textarea
                rows={7}
                disabled={phase === 'reading'}
                value={currentResp.subjectiveText ?? ''}
                onChange={(e) =>
                  updateResponse(currentQuestion.id, { subjectiveText: e.target.value })
                }
                placeholder={
                  phase === 'reading'
                    ? 'Reading time in progress — click "Begin Writing Now" above to start typing.'
                    : 'Draft your answer with clear headings and NCERT keywords...'
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 text-sm text-slate-900 dark:text-slate-100 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:opacity-60"
              />

              {/* Practice Mode Marking Scheme Reveal */}
              {config.mode === 'practice' && (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedSolutions((prev) => ({
                        ...prev,
                        [currentQuestion.id]: !prev[currentQuestion.id],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {revealedSolutions[currentQuestion.id]
                      ? 'Hide CBSE Marking Scheme'
                      : 'Peek CBSE Marking Scheme & Model Answer'}
                  </button>

                  {revealedSolutions[currentQuestion.id] && (
                    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/70 p-4 space-y-3 text-xs sm:text-sm">
                      {activeMarkingScheme && (
                        <div className="space-y-1.5">
                          <p className="font-semibold text-slate-900 dark:text-slate-100">
                            CBSE Value Points:
                          </p>
                          <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-slate-300">
                            {activeMarkingScheme.map((pt, i) => (
                              <li key={i}>{pt}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {activeModelAnswer && (
                        <div className="space-y-1 pt-2 border-t border-slate-200 dark:border-slate-800">
                          <p className="font-semibold text-slate-900 dark:text-slate-100">
                            Model Topper Answer:
                          </p>
                          <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                            {activeModelAnswer}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Footer Navigation Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={phase === 'reading'}
                onClick={() =>
                  updateResponse(currentQuestion.id, {
                    selectedOption: undefined,
                    subjectiveText: '',
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear
              </button>
              <span className="hidden sm:inline text-xs text-slate-400 dark:text-slate-500">
                Shortcuts: A–D / 1–4 · ← / →
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-medium transition-colors disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Previous
              </button>
              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  Next
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  Finish &amp; Submit
                  <Send className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Desktop Question Palette Sidebar */}
        <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 sticky top-36">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Question Palette
            </h3>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {attemptedCount}/{questions.length}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2 max-h-[340px] overflow-y-auto pr-1">
            {questions.map((q, idx) => {
              const resp = responses[q.id];
              const answered = isQuestionAttempted(q, resp);
              const marked = Boolean(resp?.markedForReview);
              const isCurrent = idx === currentIdx;

              let btnClass =
                'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300';
              if (marked) {
                btnClass =
                  'border-amber-500 bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200';
              } else if (answered) {
                btnClass =
                  'border-emerald-600 bg-emerald-600 text-white dark:bg-emerald-600';
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-9 rounded-md border text-xs font-mono font-semibold tabular-nums transition-colors cursor-pointer ${btnClass} ${
                    isCurrent ? 'ring-2 ring-blue-600 ring-offset-1 dark:ring-offset-slate-900' : ''
                  }`}
                >
                  {q.number}
                </button>
              );
            })}
          </div>

          {/* Accessible Palette Legend */}
          <div className="grid grid-cols-2 gap-y-2 gap-x-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-xs bg-emerald-600 inline-block shrink-0" />
              <span>Answered ({attemptedCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-xs bg-amber-200 border border-amber-500 inline-block shrink-0" />
              <span>Marked ({markedCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-xs bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 inline-block shrink-0" />
              <span>Pending ({questions.length - attemptedCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-xs border-2 border-blue-600 inline-block shrink-0" />
              <span>Current</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onExit}
            className="w-full py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 hover:border-rose-300 dark:hover:border-rose-800 transition-colors cursor-pointer"
          >
            Exit Without Saving
          </button>
        </aside>
      </div>

      {/* Mobile Palette Slide-Over */}
      {showMobilePalette && (
        <div className="fixed inset-0 z-50 lg:hidden bg-slate-950/60 flex justify-end">
          <div className="w-80 max-w-full bg-white dark:bg-slate-900 h-full p-5 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Question Palette ({attemptedCount}/{questions.length})
                </h3>
                <button
                  type="button"
                  onClick={() => setShowMobilePalette(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {questions.map((q, idx) => {
                  const resp = responses[q.id];
                  const answered = isQuestionAttempted(q, resp);
                  const marked = Boolean(resp?.markedForReview);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        setCurrentIdx(idx);
                        setShowMobilePalette(false);
                      }}
                      className={`h-10 rounded-md border text-xs font-mono font-semibold ${
                        marked
                          ? 'border-amber-500 bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200'
                          : answered
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      } ${idx === currentIdx ? 'ring-2 ring-blue-600' : ''}`}
                    >
                      {q.number}
                    </button>
                  );
                })}
              </div>
            </div>
            <button
              type="button"
              onClick={onExit}
              className="mt-6 w-full py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Exit Without Saving
            </button>
          </div>
        </div>
      )}

      {/* Pause Overlay */}
      {isPaused && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 text-slate-100 p-7 text-center space-y-5">
            <div className="w-12 h-12 rounded-full bg-blue-600/20 text-blue-400 flex items-center justify-center mx-auto">
              <Pause className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl font-semibold">Exam Paused</h2>
              <p className="text-sm text-slate-400">
                Your timer is frozen at{' '}
                <span className="font-mono font-semibold text-slate-100 tabular-nums">
                  {formatDuration(remainingSeconds)}
                </span>
                . Questions are hidden while paused.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <button
                type="button"
                onClick={() => setIsPaused(false)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4" />
                Resume Exam
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPaused(false);
                  setShowSubmitModal(true);
                }}
                className="px-5 py-2.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-300 text-sm font-medium transition-colors cursor-pointer"
              >
                Submit Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 shadow-xl">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-50">
                  Submit {paper.name}?
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  MCQs will be auto-graded with CBSE section caps. Subjective responses can be self-evaluated against official value points on the Analytics screen.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-3">
                <div className="font-mono text-lg font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {attemptedCount}
                </div>
                <div className="text-xs text-slate-500">Answered</div>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-3">
                <div className="font-mono text-lg font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                  {questions.length - attemptedCount}
                </div>
                <div className="text-xs text-slate-500">Unattempted</div>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-3">
                <div className="font-mono text-lg font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
                  {markedCount}
                </div>
                <div className="text-xs text-slate-500">Marked</div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Return to Exam
              </button>
              <button
                type="button"
                onClick={finalizeAndSubmit}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Confirm Submission
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
