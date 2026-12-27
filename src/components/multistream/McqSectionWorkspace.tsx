import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookMarked,
  CheckCircle2,
  Layers,
  RotateCcw,
  Target,
  XCircle,
} from 'lucide-react';
import { MCQ_1000_BANK } from '../../data/mcq1000';
import { McqMegaDrillWorkspace } from './McqMegaDrillWorkspace';

interface McqSectionWorkspaceProps {
  mcqAnswers: Record<string, { selectedIndex: number; isCorrect: boolean }>;
  targetPercent?: number;
  onSelectMcqOption: (
    questionId: string,
    selectedIndex: number,
    correctOptionIndex: number
  ) => void;
  onClearMcqAnswers: (questionIds: string[]) => void;
  onOpenMistakeBook?: () => void;
}

export function McqSectionWorkspace({
  mcqAnswers,
  targetPercent = 95,
  onSelectMcqOption,
  onClearMcqAnswers,
  onOpenMistakeBook,
}: McqSectionWorkspaceProps) {
  const [focusSubject, setFocusSubject] = useState<string>('all');
  const [focusChapter, setFocusChapter] = useState<string>('all');
  const [navVersion, setNavVersion] = useState(0);
  const [confirmRetryAllWrong, setConfirmRetryAllWrong] = useState(false);

  const summary = useMemo(() => {
    let attempted = 0;
    let correct = 0;
    let wrong = 0;
    const wrongIds: string[] = [];
    const chapterWrongMap = new Map<
      string,
      { subjectId: string; subjectName: string; chapter: string; wrong: number; attempted: number }
    >();

    for (const q of MCQ_1000_BANK) {
      const ans = mcqAnswers[q.id];
      if (!ans) continue;
      attempted += 1;
      const key = `${q.subjectId}::${q.chapter}`;
      const bucket = chapterWrongMap.get(key) ?? {
        subjectId: q.subjectId,
        subjectName: q.subjectName,
        chapter: q.chapter,
        wrong: 0,
        attempted: 0,
      };
      bucket.attempted += 1;

      if (ans.isCorrect) {
        correct += 1;
      } else {
        wrong += 1;
        wrongIds.push(q.id);
        bucket.wrong += 1;
      }
      chapterWrongMap.set(key, bucket);
    }

    const total = MCQ_1000_BANK.length;
    const remaining = Math.max(0, total - attempted);
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : null;

    const topMistakeChapters = Array.from(chapterWrongMap.values())
      .filter((c) => c.wrong > 0)
      .sort((a, b) => b.wrong - a.wrong)
      .slice(0, 6);

    return {
      total,
      attempted,
      correct,
      wrong,
      remaining,
      accuracy,
      wrongIds,
      topMistakeChapters,
    };
  }, [mcqAnswers]);

  const handleJumpChapter = (subjectId: string, chapter: string) => {
    setFocusSubject(subjectId);
    setFocusChapter(chapter);
    setNavVersion((v) => v + 1);
  };

  const handleRetryAllWrong = () => {
    if (summary.wrongIds.length === 0) return;
    onClearMcqAnswers(summary.wrongIds);
    setConfirmRetryAllWrong(false);
  };

  const scoreTone =
    summary.accuracy === null
      ? 'text-[#1F080C] dark:text-[#FBF5E9]'
      : summary.accuracy >= targetPercent
      ? 'text-emerald-700 dark:text-emerald-400'
      : summary.accuracy >= 70
      ? 'text-amber-700 dark:text-[#E5C158]'
      : 'text-rose-700 dark:text-rose-400';

  return (
    <div className="space-y-5">
      {/* 1. TOP SCORE & MISTAKES DASHBOARD */}
      <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A1222] dark:text-[#E5C158]">
              <Layers className="w-3.5 h-3.5" />
              <span>Dedicated Section · 2023–2026 Competency PYQs</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              {summary.total} MCQ Arena (2023–2026)
            </h1>
            <p className="text-xs sm:text-sm text-[#5C3B40] dark:text-[#D5BFA8]">
              New-pattern CBSE Board &amp; SQP MCQs (Assertion-Reason, Statement, Match, Chronology &amp; Case) with live score and mistake tracking across all 5 Arts subjects.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {summary.wrong > 0 && !confirmRetryAllWrong && (
              <button
                type="button"
                onClick={() => setConfirmRetryAllWrong(true)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl border border-rose-400/50 bg-rose-500/10 text-rose-700 dark:text-rose-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear &amp; Retry {summary.wrong} Mistakes</span>
              </button>
            )}
            {confirmRetryAllWrong && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500 bg-rose-50 dark:bg-rose-950/60 text-xs">
                <span className="font-semibold text-rose-800 dark:text-rose-200">
                  Reset {summary.wrong} wrong?
                </span>
                <button
                  type="button"
                  onClick={handleRetryAllWrong}
                  className="min-h-[28px] px-2.5 rounded-lg bg-rose-700 text-white font-bold cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmRetryAllWrong(false)}
                  className="min-h-[28px] px-1.5 text-rose-800 dark:text-rose-200 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}

            {onOpenMistakeBook && (
              <button
                type="button"
                onClick={onOpenMistakeBook}
                className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#7A1222]/40 dark:border-[#D4AF37]/40 bg-[#FAF7F2] dark:bg-[#160306] text-[#7A1222] dark:text-[#E5C158] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <BookMarked className="w-3.5 h-3.5" />
                <span>Mistake Book</span>
              </button>
            )}
          </div>
        </div>

        {/* 4 Top Score & Mistake KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] p-3.5 space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#5C3B40] dark:text-[#D5BFA8]">
              <Target className="w-3.5 h-3.5 text-[#7A1222] dark:text-[#E5C158]" />
              <span>MCQ Score / Accuracy</span>
            </div>
            <div className={`font-mono tabular-nums text-2xl sm:text-3xl font-bold ${scoreTone}`}>
              {summary.accuracy !== null ? `${summary.accuracy}%` : '—'}
            </div>
            <div className="font-mono tabular-nums text-[11px] text-[#5C3B40] dark:text-[#D5BFA8]">
              {summary.correct}/{summary.attempted} correct · Goal {targetPercent}%
            </div>
          </div>

          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5 space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Correct Answers</span>
            </div>
            <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-emerald-700 dark:text-emerald-400">
              {summary.correct}
            </div>
            <div className="text-[11px] text-[#5C3B40] dark:text-[#D5BFA8]">
              Marks earned in drill
            </div>
          </div>

          <div className="rounded-xl border border-rose-500/35 bg-rose-500/5 p-3.5 space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-rose-800 dark:text-rose-300">
              <XCircle className="w-3.5 h-3.5" />
              <span>Mistakes / Wrong</span>
            </div>
            <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-rose-700 dark:text-rose-400">
              {summary.wrong}
            </div>
            <div className="text-[11px] text-[#5C3B40] dark:text-[#D5BFA8]">
              Synced to Mistake Book
            </div>
          </div>

          <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] p-3.5 space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#5C3B40] dark:text-[#D5BFA8]">
              <Layers className="w-3.5 h-3.5 text-[#7A1222] dark:text-[#E5C158]" />
              <span>Remaining Bank</span>
            </div>
            <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              {summary.remaining}
            </div>
            <div className="font-mono tabular-nums text-[11px] text-[#5C3B40] dark:text-[#D5BFA8]">
              of {summary.total} total MCQs
            </div>
          </div>
        </div>

        {/* Live Top Mistake Chapters Strip */}
        <div className="pt-3 border-t border-[#EFE5D7] dark:border-[#D4AF37]/15 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#7A1222] dark:text-[#E5C158]">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>
              Top Mistake Chapters {summary.topMistakeChapters.length > 0 ? '(Click to Drill)' : ''}
            </span>
          </div>

          {summary.topMistakeChapters.length === 0 ? (
            <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
              {summary.attempted === 0
                ? 'Start answering MCQs below — your live score and weak chapters appear right here automatically.'
                : `Zero mistakes across attempted MCQs! Keep pushing toward all ${summary.total}.`}
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {summary.topMistakeChapters.map((ch) => (
                <button
                  key={`${ch.subjectId}-${ch.chapter}`}
                  type="button"
                  onClick={() => handleJumpChapter(ch.subjectId, ch.chapter)}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl border border-rose-400/45 bg-rose-500/10 hover:bg-rose-500/15 text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <span className="text-[#7A1222] dark:text-[#E5C158] font-bold">
                    {ch.subjectName}
                  </span>
                  <span className="truncate max-w-[180px]">{ch.chapter}</span>
                  <span className="font-mono tabular-nums text-rose-700 dark:text-rose-300 font-bold">
                    {ch.wrong} wrong
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 2. Full 1,015 MCQ Mega Drill */}
      <McqMegaDrillWorkspace
        key={`${navVersion}-${focusSubject}-${focusChapter}`}
        mcqAnswers={mcqAnswers}
        controlledSubjectId={focusSubject}
        controlledChapter={focusChapter}
        onSelectSubject={(subj) => {
          setFocusSubject(subj);
          setFocusChapter('all');
        }}
        onSelectMcqOption={onSelectMcqOption}
        onClearMcqAnswers={onClearMcqAnswers}
      />
    </div>
  );
}
