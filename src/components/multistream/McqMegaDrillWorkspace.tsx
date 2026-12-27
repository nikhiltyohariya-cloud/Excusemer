import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { ArtsSubjectId } from '../../data/chapterRevisionData';
import {
  ExamYear23to26,
  MCQ_1000_BANK,
  MCQ_1000_SUBJECT_TABS,
  McqFormat,
  MegaMcqItem,
} from '../../data/mcq1000';

interface McqMegaDrillWorkspaceProps {
  mcqAnswers: Record<string, { selectedIndex: number; isCorrect: boolean }>;
  controlledSubjectId?: string; // 'all' | 'his' | 'pol' | 'geo' | 'eng' | 'pe'
  controlledChapter?: string; // 'all' | chapter title
  onSelectSubject?: (subjectId: string) => void;
  onSelectMcqOption: (
    questionId: string,
    selectedIndex: number,
    correctOptionIndex: number
  ) => void;
  onClearMcqAnswers: (questionIds: string[]) => void;
}

type DrillStatusFilter = 'all' | 'unattempted' | 'wrong' | 'correct';
type FormatFilter = 'all' | 'competency' | McqFormat;
const PAGE_SIZE = 20;
const YEAR_OPTIONS: ('all' | ExamYear23to26)[] = ['all', 2026, 2025, 2024, 2023];
const FORMAT_OPTIONS: McqFormat[] = [
  'Assertion-Reason',
  'Statement I & II',
  'Match Pairs',
  'Chronology',
  'Case / Source',
  'Applied Competency',
  'Incorrect / Exception',
  'Concept PYQ',
];

export function McqMegaDrillWorkspace({
  mcqAnswers,
  controlledSubjectId = 'all',
  controlledChapter = 'all',
  onSelectSubject,
  onSelectMcqOption,
  onClearMcqAnswers,
}: McqMegaDrillWorkspaceProps) {
  const [localSubject, setLocalSubject] = useState<'all' | ArtsSubjectId>(
    controlledSubjectId === 'his' ||
      controlledSubjectId === 'pol' ||
      controlledSubjectId === 'geo' ||
      controlledSubjectId === 'eng' ||
      controlledSubjectId === 'pe'
      ? controlledSubjectId
      : 'all'
  );
  const [chapterFilter, setChapterFilter] = useState<string>(controlledChapter || 'all');
  const [yearFilter, setYearFilter] = useState<'all' | ExamYear23to26>('all');
  const [formatFilter, setFormatFilter] = useState<FormatFilter>('all');
  const [statusFilter, setStatusFilter] = useState<DrillStatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);

  // Sync controlled filters if parent navigates here from Weak Chapters or Subject Pills
  useEffect(() => {
    if (
      controlledSubjectId === 'all' ||
      controlledSubjectId === 'his' ||
      controlledSubjectId === 'pol' ||
      controlledSubjectId === 'geo' ||
      controlledSubjectId === 'eng' ||
      controlledSubjectId === 'pe'
    ) {
      setLocalSubject(controlledSubjectId);
      setPage(0);
    }
  }, [controlledSubjectId]);

  useEffect(() => {
    if (controlledChapter) {
      setChapterFilter(controlledChapter);
      setPage(0);
    }
  }, [controlledChapter]);

  const handleChooseSubject = (subj: 'all' | ArtsSubjectId) => {
    setLocalSubject(subj);
    setChapterFilter('all');
    setPage(0);
    setConfirmReset(false);
    if (onSelectSubject) {
      onSelectSubject(subj);
    }
  };

  // Per-subject & Global progress across the 1,000+ MCQ bank
  const bankStats = useMemo(() => {
    let totalAttempted = 0;
    let totalCorrect = 0;
    let totalWrong = 0;
    const perSubj: Record<
      ArtsSubjectId,
      { total: number; attempted: number; correct: number; wrong: number; accuracy: number | null }
    > = {
      his: { total: 0, attempted: 0, correct: 0, wrong: 0, accuracy: null },
      pol: { total: 0, attempted: 0, correct: 0, wrong: 0, accuracy: null },
      geo: { total: 0, attempted: 0, correct: 0, wrong: 0, accuracy: null },
      eng: { total: 0, attempted: 0, correct: 0, wrong: 0, accuracy: null },
      pe: { total: 0, attempted: 0, correct: 0, wrong: 0, accuracy: null },
    };

    for (const q of MCQ_1000_BANK) {
      perSubj[q.subjectId].total += 1;
      const ans = mcqAnswers[q.id];
      if (ans) {
        totalAttempted += 1;
        perSubj[q.subjectId].attempted += 1;
        if (ans.isCorrect) {
          totalCorrect += 1;
          perSubj[q.subjectId].correct += 1;
        } else {
          totalWrong += 1;
          perSubj[q.subjectId].wrong += 1;
        }
      }
    }

    for (const tab of MCQ_1000_SUBJECT_TABS) {
      const b = perSubj[tab.id];
      b.accuracy = b.attempted > 0 ? Math.round((b.correct / b.attempted) * 1000) / 10 : null;
    }

    const overallAcc =
      totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 1000) / 10 : null;

    return {
      totalCount: MCQ_1000_BANK.length,
      totalAttempted,
      totalCorrect,
      totalWrong,
      overallAcc,
      perSubj,
    };
  }, [mcqAnswers]);

  const subjectPool = useMemo<MegaMcqItem[]>(() => {
    if (localSubject === 'all') return MCQ_1000_BANK;
    return MCQ_1000_BANK.filter((q) => q.subjectId === localSubject);
  }, [localSubject]);

  const availableChapters = useMemo(() => {
    const set = new Set<string>();
    for (const q of subjectPool) {
      set.add(q.chapter);
    }
    return Array.from(set);
  }, [subjectPool]);

  const competencyCountInScope = useMemo(
    () => subjectPool.filter((q) => q.isCompetency).length,
    [subjectPool]
  );

  const filteredQuestions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return subjectPool.filter((q) => {
      if (chapterFilter !== 'all' && q.chapter !== chapterFilter) return false;
      if (yearFilter !== 'all' && q.examYear !== yearFilter) return false;
      if (formatFilter === 'competency' && !q.isCompetency) return false;
      if (
        formatFilter !== 'all' &&
        formatFilter !== 'competency' &&
        q.format !== formatFilter
      ) {
        return false;
      }
      const ans = mcqAnswers[q.id];
      if (statusFilter === 'unattempted' && ans) return false;
      if (statusFilter === 'wrong' && (!ans || ans.isCorrect)) return false;
      if (statusFilter === 'correct' && (!ans || !ans.isCorrect)) return false;
      if (query) {
        const hay = `${q.prompt} ${q.chapter} ${q.subjectName} ${q.explanation} ${q.pyqYear} ${q.format}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [
    subjectPool,
    chapterFilter,
    yearFilter,
    formatFilter,
    statusFilter,
    searchQuery,
    mcqAnswers,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visibleQuestions = useMemo(() => {
    const start = safePage * PAGE_SIZE;
    return filteredQuestions.slice(start, start + PAGE_SIZE);
  }, [filteredQuestions, safePage]);

  const wrongIdsInScope = useMemo(() => {
    const ids: string[] = [];
    for (const q of subjectPool) {
      if (chapterFilter !== 'all' && q.chapter !== chapterFilter) continue;
      const ans = mcqAnswers[q.id];
      if (ans && !ans.isCorrect) ids.push(q.id);
    }
    return ids;
  }, [subjectPool, chapterFilter, mcqAnswers]);

  const handleRetryMissed = () => {
    if (wrongIdsInScope.length === 0) return;
    setStatusFilter('wrong');
    setPage(0);
  };

  const handleResetScopeAnswers = () => {
    const targetIds = subjectPool
      .filter((q) => (chapterFilter === 'all' ? true : q.chapter === chapterFilter))
      .map((q) => q.id);
    onClearMcqAnswers(targetIds);
    setConfirmReset(false);
    setPage(0);
  };

  const activeScopeStats =
    localSubject === 'all'
      ? {
          label: 'All 5 Arts Subjects',
          total: bankStats.totalCount,
          attempted: bankStats.totalAttempted,
          correct: bankStats.totalCorrect,
          wrong: bankStats.totalWrong,
          accuracy: bankStats.overallAcc,
        }
      : {
          label:
            MCQ_1000_SUBJECT_TABS.find((t) => t.id === localSubject)?.name ?? 'Subject',
          ...bankStats.perSubj[localSubject],
        };

  return (
    <div className="space-y-5">
      {/* 1. Mega Bank Summary Header + Subject Tabs */}
      <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A1222] dark:text-[#E5C158]">
              <Layers className="w-3.5 h-3.5" />
              <span>
                {bankStats.totalCount} MCQs · 2023–2026 Competency PYQs · Live Auto-Scored
              </span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              2023–2026 Competency MCQ Drill ({activeScopeStats.label})
            </h2>
            <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
              Covers strictly 2023–2026 Board &amp; SQP patterns — Assertion-Reason, Statement I &amp; II, Match Pairs, Chronology &amp; Case MCQs.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] px-3 py-2 text-center">
              <div className="font-mono tabular-nums text-lg sm:text-xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                {activeScopeStats.attempted}
                <span className="text-xs font-normal text-[#5C3B40] dark:text-[#D5BFA8]">
                  /{activeScopeStats.total}
                </span>
              </div>
              <div className="text-[10px] uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8]">
                Solved
              </div>
            </div>

            <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] px-3 py-2 text-center">
              <div className="font-mono tabular-nums text-lg sm:text-xl font-bold text-emerald-700 dark:text-emerald-400">
                {activeScopeStats.accuracy !== null ? `${activeScopeStats.accuracy}%` : '—'}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8]">
                Accuracy
              </div>
            </div>

            <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] px-3 py-2 text-center">
              <div className="font-mono tabular-nums text-lg sm:text-xl font-bold text-rose-700 dark:text-rose-400">
                {activeScopeStats.wrong}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8]">
                Missed
              </div>
            </div>
          </div>
        </div>

        {/* Subject Pills (All + 5 Subjects) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          <button
            type="button"
            onClick={() => handleChooseSubject('all')}
            className={`min-h-[54px] px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer flex flex-col justify-between ${
              localSubject === 'all'
                ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#1F080C] dark:text-[#FBF5E9]'
            }`}
          >
            <span className="text-xs font-bold">All 5 Subjects</span>
            <span className="font-mono tabular-nums text-[11px] opacity-85">
              {bankStats.totalAttempted}/{bankStats.totalCount} Qs
            </span>
          </button>

          {MCQ_1000_SUBJECT_TABS.map((tab) => {
            const st = bankStats.perSubj[tab.id];
            const active = localSubject === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleChooseSubject(tab.id)}
                className={`min-h-[54px] px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer flex flex-col justify-between ${
                  active
                    ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                    : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#1F080C] dark:text-[#FBF5E9] hover:border-[#7A1222]/60 dark:hover:border-[#E5C158]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold truncate">{tab.shortName}</span>
                  <span className="font-mono text-[10px] opacity-80">{tab.code}</span>
                </div>
                <div className="flex items-center justify-between gap-1 font-mono tabular-nums text-[11px] opacity-90">
                  <span>
                    {st.attempted}/{st.total}
                  </span>
                  {st.accuracy !== null && <span>{st.accuracy}%</span>}
                </div>
              </button>
            );
          })}
        </div>

        {/* Filters, Search & Quick Retry Controls */}
        <div className="pt-3 border-t border-[#EFE5D7] dark:border-[#D4AF37]/15 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: `All (${subjectPool.length})` },
                { id: 'unattempted', label: 'Unattempted' },
                { id: 'wrong', label: `Wrong (${wrongIdsInScope.length})` },
                { id: 'correct', label: 'Correct' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setStatusFilter(f.id);
                  setPage(0);
                }}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                  statusFilter === f.id
                    ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                    : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#5C3B40] dark:text-[#D5BFA8]'
                }`}
              >
                {f.label}
              </button>
            ))}

            <select
              aria-label="Filter MCQ Bank by exam year"
              value={yearFilter === 'all' ? 'all' : String(yearFilter)}
              onChange={(e) => {
                setYearFilter(
                  e.target.value === 'all'
                    ? 'all'
                    : (Number(e.target.value) as ExamYear23to26)
                );
                setPage(0);
              }}
              className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] cursor-pointer"
            >
              {YEAR_OPTIONS.map((yr) => (
                <option key={String(yr)} value={String(yr)}>
                  {yr === 'all' ? 'All 2023–26' : `Year ${yr}`}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter MCQ Bank by question format"
              value={formatFilter}
              onChange={(e) => {
                setFormatFilter(e.target.value as FormatFilter);
                setPage(0);
              }}
              className="min-h-[38px] max-w-[205px] px-2.5 py-1.5 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] cursor-pointer"
            >
              <option value="all">All Formats</option>
              <option value="competency">
                Competency Only ({competencyCountInScope})
              </option>
              {FORMAT_OPTIONS.map((fmt) => (
                <option key={fmt} value={fmt}>
                  {fmt}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter MCQ Bank by chapter"
              value={chapterFilter}
              onChange={(e) => {
                setChapterFilter(e.target.value);
                setPage(0);
              }}
              className="min-h-[38px] max-w-[230px] px-2.5 py-1.5 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] cursor-pointer"
            >
              <option value="all">All Chapters ({availableChapters.length})</option>
              {availableChapters.map((ch) => (
                <option key={ch} value={ch}>
                  {ch}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 text-[#5C3B40] dark:text-[#D5BFA8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(0);
                }}
                placeholder="Search 2023–2026 MCQs..."
                className="w-full min-h-[38px] pl-9 pr-3 py-1.5 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs text-[#1F080C] dark:text-[#FBF5E9] placeholder:text-[#5C3B40]/60 dark:placeholder:text-[#D5BFA8]/50 focus:outline-none focus:border-[#7A1222] dark:focus:border-[#E5C158]"
              />
            </div>

            {wrongIdsInScope.length > 0 && statusFilter !== 'wrong' && (
              <button
                type="button"
                onClick={handleRetryMissed}
                className="min-h-[38px] px-3 py-1.5 rounded-xl border border-amber-500/50 bg-amber-500/10 text-xs font-semibold text-amber-900 dark:text-amber-200 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Review Missed ({wrongIdsInScope.length})</span>
              </button>
            )}

            {!confirmReset ? (
              <button
                type="button"
                disabled={activeScopeStats.attempted === 0}
                onClick={() => setConfirmReset(true)}
                className="min-h-[38px] px-3 py-1.5 rounded-xl border border-rose-300 dark:border-rose-500/40 text-xs font-semibold text-rose-700 dark:text-rose-300 disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Scope</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl border border-rose-400 dark:border-rose-500/60 bg-rose-50 dark:bg-rose-950/50 text-xs">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-300" />
                <span className="text-rose-800 dark:text-rose-200 font-medium">
                  Clear {activeScopeStats.attempted > 0 ? 'answers' : ''}?
                </span>
                <button
                  type="button"
                  onClick={handleResetScopeAnswers}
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

      {/* 2. 20-MCQ Set Navigator (Top Bar) */}
      {filteredQuestions.length > 0 && (
        <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="text-xs font-mono tabular-nums text-[#5C3B40] dark:text-[#D5BFA8]">
            Showing{' '}
            <strong className="text-[#1F080C] dark:text-[#FBF5E9]">
              Q{safePage * PAGE_SIZE + 1}–{Math.min((safePage + 1) * PAGE_SIZE, filteredQuestions.length)}
            </strong>{' '}
            of{' '}
            <strong className="text-[#1F080C] dark:text-[#FBF5E9]">
              {filteredQuestions.length}
            </strong>{' '}
            matching MCQs (Set {safePage + 1} / {totalPages})
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="min-h-[36px] px-3 py-1 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev 20</span>
            </button>

            <select
              aria-label="Jump to 20-MCQ Set"
              value={safePage}
              onChange={(e) => setPage(Number(e.target.value))}
              className="min-h-[36px] px-2.5 py-1 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] font-mono text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] cursor-pointer"
            >
              {Array.from({ length: totalPages }).map((_, idx) => (
                <option key={idx} value={idx}>
                  Set {idx + 1} (Q{idx * PAGE_SIZE + 1}–
                  {Math.min((idx + 1) * PAGE_SIZE, filteredQuestions.length)})
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={safePage >= totalPages - 1}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              className="min-h-[36px] px-3 py-1 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Next 20</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* 3. MCQ Question List */}
      {visibleQuestions.length === 0 ? (
        <div className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-8 text-center space-y-2.5">
          <Sparkles className="w-6 h-6 mx-auto text-[#7A1222] dark:text-[#E5C158]" />
          <p className="text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9]">
            No MCQs match the active filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('all');
              setYearFilter('all');
              setFormatFilter('all');
              setChapterFilter('all');
              setSearchQuery('');
              setPage(0);
            }}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306] text-xs font-bold cursor-pointer"
          >
            Show All Filtered MCQs
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleQuestions.map((q) => {
            const saved = mcqAnswers[q.id];
            return (
              <article
                key={q.id}
                className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-4 sm:p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7A1222] dark:text-[#E5C158]">
                    <span>
                      {q.subjectName} ({q.subjectCode}) · #{q.number} · {q.pyqYear} · {q.chapter}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md border text-[10px] font-bold tracking-[0.06em] normal-case ${
                        q.isCompetency
                          ? 'border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#7A1222] dark:text-[#F2D37B]'
                          : 'border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2] dark:bg-[#160306] text-[#5C3B40] dark:text-[#D5BFA8]'
                      }`}
                    >
                      {q.format}
                    </span>
                  </div>

                  {saved && (
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold ${
                          saved.isCorrect
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {saved.isCorrect ? (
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
                      <button
                        type="button"
                        onClick={() => onClearMcqAnswers([q.id])}
                        className="text-[11px] font-semibold text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#7A1222] dark:hover:text-[#E5C158] underline cursor-pointer"
                      >
                        Retry
                      </button>
                    </div>
                  )}
                </div>

                <p className="text-sm sm:text-base font-semibold text-[#1F080C] dark:text-[#FBF5E9] leading-relaxed">
                  {q.prompt}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, idx) => {
                    const letter = String.fromCharCode(65 + idx);
                    const isSelected = saved?.selectedIndex === idx;
                    const isRight = idx === q.correctOptionIndex;

                    let cls =
                      'border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2]/60 dark:bg-[#160306]/70 hover:bg-[#FAF7F2] dark:hover:bg-[#3A0A12]/60 text-[#1F080C] dark:text-[#FBF5E9]';

                    if (saved) {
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
                          onSelectMcqOption(q.id, idx, q.correctOptionIndex)
                        }
                        className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left flex items-start gap-2.5 transition-colors cursor-pointer ${cls}`}
                      >
                        <span className="font-mono text-xs font-bold mt-0.5 shrink-0">
                          {letter}.
                        </span>
                        <span className="text-xs sm:text-sm leading-snug flex-1">{opt}</span>
                        {saved && isRight && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        )}
                        {saved && isSelected && !isRight && (
                          <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {saved && (
                  <div
                    className={`rounded-xl border px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                      saved.isCorrect
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-950 dark:text-emerald-100'
                        : 'border-rose-500/40 bg-rose-500/10 text-rose-950 dark:text-rose-100'
                    }`}
                  >
                    <span className="font-bold">Board Explanation: </span>
                    {q.explanation}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Bottom Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-2 pt-2">
          <button
            type="button"
            disabled={safePage === 0}
            onClick={() => {
              setPage((p) => Math.max(0, p - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] text-xs font-bold text-[#1F080C] dark:text-[#FBF5E9] disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous 20 MCQs</span>
          </button>

          <span className="font-mono text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8]">
            Set {safePage + 1} / {totalPages}
          </span>

          <button
            type="button"
            disabled={safePage >= totalPages - 1}
            onClick={() => {
              setPage((p) => Math.min(totalPages - 1, p + 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306] text-xs font-bold disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>Next 20 MCQs</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
