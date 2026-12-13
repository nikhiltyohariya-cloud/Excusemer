import { useState } from 'react';
import { BookOpen, Clock, Play, ShieldCheck, X } from 'lucide-react';
import { ExamMode, ExamScope, SubjectPaper, TestConfig } from '../../types';
import { calculateChapterTimerMinutes } from '../../utils/paperGenerator';
import { getQuestionsForScope } from '../../utils/scoring';

interface TestConfigModalProps {
  paper: SubjectPaper;
  chapters?: string[];
  recommendedMinutes?: number;
  onClose: () => void;
  onStart: (config: TestConfig) => void;
}

const TIMER_PRESETS = [
  { label: '15m', minutes: 15 },
  { label: '30m', minutes: 30 },
  { label: '45m', minutes: 45 },
  { label: '1 hr', minutes: 60 },
  { label: '2 hr', minutes: 120 },
  { label: '3 hr', minutes: 180 },
];

export function TestConfigModal({
  paper,
  chapters,
  recommendedMinutes,
  onClose,
  onStart,
}: TestConfigModalProps) {
  const isMega = paper.id === 'mega';
  const isChapterMode = Array.isArray(chapters) && chapters.length > 0;

  const baseQuestions = isChapterMode
    ? getQuestionsForScope(paper, 'full', chapters)
    : paper.questions;

  const autoChapterMins = isChapterMode
    ? (recommendedMinutes ?? calculateChapterTimerMinutes(baseQuestions))
    : paper.defaultDurationMinutes;

  const [mode, setMode] = useState<ExamMode>('board');
  const [scope, setScope] = useState<ExamScope>('full');
  const [durationMinutes, setDurationMinutes] = useState<number>(autoChapterMins);
  const [customMinutes, setCustomMinutes] = useState<string>('');
  const [includeReadingTime, setIncludeReadingTime] = useState<boolean>(
    !isMega && !isChapterMode
  );
  const [shufflePaper, setShufflePaper] = useState<boolean>(true);

  const selectedQuestions = getQuestionsForScope(
    paper,
    isMega ? 'full' : scope,
    isChapterMode ? chapters : undefined
  );
  const mcqCount = baseQuestions.filter((q) => q.type === 'mcq').length;
  const subjCount = baseQuestions.filter((q) => q.type === 'subjective').length;
  const selectedMarks = selectedQuestions.reduce((acc, q) => acc + q.marks, 0);

  const effectiveMinutes =
    customMinutes.trim() !== '' && Number(customMinutes) >= 1 && Number(customMinutes) <= 240
      ? Math.round(Number(customMinutes))
      : durationMinutes;

  const chapterHeading = isChapterMode
    ? chapters.length === 1
      ? chapters[0]
      : `${chapters.length} Combined Chapters`
    : null;

  const handleScopeChange = (nextScope: ExamScope) => {
    setScope(nextScope);
    if (isChapterMode) {
      const nextQs = getQuestionsForScope(paper, nextScope, chapters);
      setDurationMinutes(calculateChapterTimerMinutes(nextQs));
    } else if (nextScope === 'mcq') {
      setDurationMinutes(30);
    } else if (nextScope === 'subjective') {
      setDurationMinutes(120);
    } else {
      setDurationMinutes(paper.defaultDurationMinutes);
    }
    setCustomMinutes('');
  };

  const handleStart = () => {
    if (selectedQuestions.length === 0) return;
    onStart({
      subjectId: paper.id,
      mode,
      scope: isMega ? 'full' : scope,
      durationMinutes: effectiveMinutes,
      includeReadingTime,
      shufflePaper,
      chapters: isChapterMode ? [...chapters] : undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="test-config-title"
    >
      <div className="w-full max-w-xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl overflow-hidden">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-200 dark:border-slate-800">
          <div className="min-w-0">
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {isChapterMode
                ? `${paper.name} (${paper.code}) · Chapter-Wise Test · ${selectedMarks} Marks`
                : `Code ${paper.code} · ${paper.examDate}`}
            </p>
            <h2
              id="test-config-title"
              className="font-display text-xl font-semibold text-slate-900 dark:text-slate-50 mt-0.5 leading-snug"
            >
              {isChapterMode ? chapterHeading : `Configure ${paper.name}`}
            </h2>
            {isChapterMode && chapters.length > 1 && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                Chapters: {chapters.join(' · ')}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close configuration modal"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Exam Mode */}
          <div className="space-y-2.5">
            <label className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
              Test Mode
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMode('board')}
                className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                  mode === 'board'
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-slate-900 dark:text-slate-50'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <ShieldCheck className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                  Board Exam Mode
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Strict exam simulation. Solutions &amp; marking scheme unlock only after submission.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode('practice')}
                className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                  mode === 'practice'
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-slate-900 dark:text-slate-50'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <BookOpen className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  Practice Mode
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Instant MCQ answer check &amp; on-demand CBSE value points while solving.
                </p>
              </button>
            </div>
          </div>

          {/* Paper Scope */}
          {!isMega && (
            <div className="space-y-2.5">
              <label className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
                Question Scope
              </label>
              <div className="grid grid-cols-3 gap-2 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
                {(
                  [
                    {
                      id: 'full',
                      label: isChapterMode
                        ? `All Chapter (${baseQuestions.length})`
                        : `Full Paper (${paper.totalQuestions})`,
                      disabled: baseQuestions.length === 0,
                    },
                    {
                      id: 'mcq',
                      label: `MCQs Only (${mcqCount})`,
                      disabled: mcqCount === 0,
                    },
                    {
                      id: 'subjective',
                      label: `Subjective (${subjCount})`,
                      disabled: subjCount === 0,
                    },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    disabled={item.disabled}
                    onClick={() => handleScopeChange(item.id)}
                    className={`px-3 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
                      scope === item.id
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Timer Presets & Custom Minutes */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Writing Timer
              </label>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                Selected: {effectiveMinutes} min{includeReadingTime ? ' + 15m reading' : ''}
              </span>
            </div>

            {isChapterMode && (
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/70 dark:bg-emerald-950/30 text-xs text-emerald-900 dark:text-emerald-200">
                <span>
                  Auto-calculated timer (2m/MCQ + 5m/Subjective, min 10m):{' '}
                  <strong className="font-mono">{autoChapterMins} min</strong>
                </span>
                {effectiveMinutes !== autoChapterMins && (
                  <button
                    type="button"
                    onClick={() => {
                      setDurationMinutes(autoChapterMins);
                      setCustomMinutes('');
                    }}
                    className="font-semibold underline cursor-pointer shrink-0"
                  >
                    Use Auto
                  </button>
                )}
              </div>
            )}

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {TIMER_PRESETS.map((preset) => {
                const active = customMinutes.trim() === '' && durationMinutes === preset.minutes;
                return (
                  <button
                    key={preset.minutes}
                    type="button"
                    onClick={() => {
                      setDurationMinutes(preset.minutes);
                      setCustomMinutes('');
                    }}
                    className={`py-2 px-2 rounded-lg border text-xs font-mono font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'border-blue-600 bg-blue-700 text-white dark:bg-blue-600'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 pt-1">
              <Clock className="w-4 h-4 text-slate-400 shrink-0" />
              <label htmlFor="custom-minutes" className="text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                Custom minutes (1–240):
              </label>
              <input
                id="custom-minutes"
                type="number"
                min={1}
                max={240}
                placeholder={String(autoChapterMins)}
                value={customMinutes}
                onChange={(e) => setCustomMinutes(e.target.value)}
                className="w-28 px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {/* +15m CBSE Reading Time Option */}
          <label className="flex items-start gap-3 p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 cursor-pointer">
            <input
              type="checkbox"
              checked={includeReadingTime}
              onChange={(e) => setIncludeReadingTime(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <div className="space-y-0.5">
              <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Include +15m CBSE Reading Time (10:15 – 10:30 AM Simulation)
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Starts with a 15-minute read-only phase to review all sections and pick internal OR choices before the writing timer begins (can be skipped anytime).
              </p>
            </div>
          </label>

          {/* Dynamic Shuffled Set Option */}
          <label className="flex items-start gap-3 p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 cursor-pointer">
            <input
              type="checkbox"
              checked={shufflePaper}
              onChange={(e) => setShufflePaper(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <div className="space-y-0.5">
              <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Generate Fresh Shuffled Paper Set (Prioritize Unseen &amp; Missed PYQs)
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Creates a new CBSE set code, shuffles MCQ options safely, and prioritizes questions you haven&apos;t mastered yet.
              </p>
            </div>
          </label>
        </div>

        <div className="flex items-center justify-between gap-4 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
          <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {selectedQuestions.length} Questions · {selectedMarks} Marks
            </span>{' '}
            · Shortcuts: A–D / ←/→
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleStart}
              disabled={selectedQuestions.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-45 text-white text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              Enter Exam Arena
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
