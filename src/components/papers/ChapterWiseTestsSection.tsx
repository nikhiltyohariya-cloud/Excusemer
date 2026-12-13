import { useMemo, useState } from 'react';
import {
  BookMarked,
  CheckSquare,
  Clock,
  FileText,
  Layers,
  Play,
  Search,
  Square,
  X,
} from 'lucide-react';
import { CORE_PAPERS } from '../../data/papers';
import { CoreSubjectId, QuestionStats, SubjectPaper } from '../../types';
import {
  calculateChapterTimerMinutes,
  extractYearSpan,
  getSubjectChapters,
} from '../../utils/paperGenerator';

interface ChapterWiseTestsSectionProps {
  questionStats: QuestionStats;
  onStartChapterTest: (
    paper: SubjectPaper,
    chapters: string[],
    recommendedMinutes: number
  ) => void;
  onOpenChapterBooklet: (paper: SubjectPaper, chapters: string[]) => void;
}

export function ChapterWiseTestsSection({
  questionStats,
  onStartChapterTest,
  onOpenChapterBooklet,
}: ChapterWiseTestsSectionProps) {
  const [activeSubjectId, setActiveSubjectId] = useState<CoreSubjectId>('pe');
  const [searchQuery, setSearchQuery] = useState('');
  const [combineMode, setCombineMode] = useState(false);
  const [selectedChapters, setSelectedChapters] = useState<string[]>([]);

  const activePaper = useMemo(
    () => CORE_PAPERS.find((p) => p.id === activeSubjectId) ?? CORE_PAPERS[0],
    [activeSubjectId]
  );

  const allSubjectChapters = useMemo(() => {
    const map = new Map<CoreSubjectId, ReturnType<typeof getSubjectChapters>>();
    for (const p of CORE_PAPERS) {
      map.set(p.id as CoreSubjectId, getSubjectChapters(p));
    }
    return map;
  }, []);

  const chapters = allSubjectChapters.get(activeSubjectId) ?? [];

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return chapters;
    return chapters.filter(
      (ch) =>
        ch.name.toLowerCase().includes(q) ||
        `ch ${ch.index}`.includes(q) ||
        `chapter ${ch.index}`.includes(q)
    );
  }, [chapters, searchQuery]);

  const seenMap = questionStats.seen ?? {};
  const missedMap = questionStats.missed ?? {};

  // Combined multi-chapter summary metrics
  const combinedStats = useMemo(() => {
    if (selectedChapters.length === 0) {
      return {
        questionCount: 0,
        totalMarks: 0,
        mcqCount: 0,
        subjCount: 0,
        timerMins: 10,
        yearSpan: 'CBSE PYQs',
      };
    }
    const qs = activePaper.questions.filter((q) => selectedChapters.includes(q.chapter));
    let mcqCount = 0;
    let subjCount = 0;
    let totalMarks = 0;
    for (const q of qs) {
      if (q.type === 'subjective') subjCount++;
      else mcqCount++;
      totalMarks += q.marks;
    }
    return {
      questionCount: qs.length,
      totalMarks,
      mcqCount,
      subjCount,
      timerMins: calculateChapterTimerMinutes(qs),
      yearSpan: extractYearSpan(qs),
    };
  }, [activePaper.questions, selectedChapters]);

  const handleSwitchSubject = (id: CoreSubjectId) => {
    setActiveSubjectId(id);
    setSelectedChapters([]);
    setSearchQuery('');
  };

  const handleToggleCombineMode = () => {
    setCombineMode((prev) => !prev);
    setSelectedChapters([]);
  };

  const toggleChapterSelection = (chapterName: string) => {
    setSelectedChapters((prev) =>
      prev.includes(chapterName)
        ? prev.filter((name) => name !== chapterName)
        : [...prev, chapterName]
    );
  };

  const handleSelectAllVisible = () => {
    setSelectedChapters(filteredChapters.map((c) => c.name));
  };

  return (
    <section
      id="chapter-wise-tests"
      aria-labelledby="chapter-wise-heading"
      className="scroll-mt-20 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5"
    >
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BookMarked className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Focused Unit Practice · Dynamic Shuffled Sets
            </span>
          </div>
          <h2
            id="chapter-wise-heading"
            className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-50"
          >
            Chapter-Wise Test Papers (All 5 Subjects)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Every chapter test includes 100% of its CBSE 2020–2025 &amp; SQP previous year questions ordered by Section (A–E) with shuffled options, auto-timers, and printable booklets.
          </p>
        </div>

        {/* Search Input + Combine Chapters Toggle */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${activePaper.shortName} chapters...`}
              aria-label="Search chapters by keyword"
              className="w-full sm:w-56 pl-8 pr-8 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear chapter search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleToggleCombineMode}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              combineMode
                ? 'border-blue-600 bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white'
                : 'border-blue-200 dark:border-blue-800 bg-blue-50/70 hover:bg-blue-100/80 dark:bg-blue-950/40 dark:hover:bg-blue-950/70 text-blue-800 dark:text-blue-300'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            {combineMode ? 'Exit Combine Mode' : 'Combine Chapters'}
          </button>
        </div>
      </div>

      {/* Subject Filter Tabs (All 5 Core Subjects) */}
      <div
        role="tablist"
        aria-label="Filter chapter-wise test papers by subject"
        className="flex flex-wrap items-center gap-2"
      >
        {CORE_PAPERS.map((paper) => {
          const id = paper.id as CoreSubjectId;
          const isActive = id === activeSubjectId;
          const chCount = (allSubjectChapters.get(id) ?? []).length;

          return (
            <button
              key={paper.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleSwitchSubject(id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer border ${
                isActive
                  ? 'border-slate-900 bg-slate-900 text-white dark:border-blue-500 dark:bg-blue-600'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span>
                {paper.name} ({paper.code})
              </span>
              <span
                className={`px-1.5 py-0.5 rounded font-mono text-[10px] tabular-nums ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {chCount} Ch
              </span>
            </button>
          );
        })}
      </div>

      {/* Multi-Chapter Combined Test Builder Action Bar */}
      {combineMode && (
        <div className="rounded-lg border border-blue-200 dark:border-blue-800/80 bg-blue-50/80 dark:bg-blue-950/35 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-xs sm:text-sm font-semibold text-blue-950 dark:text-blue-100 tabular-nums">
              {selectedChapters.length}{' '}
              {selectedChapters.length === 1 ? 'chapter' : 'chapters'} selected in{' '}
              {activePaper.name}
            </div>
            <p className="text-xs text-blue-800 dark:text-blue-300 tabular-nums">
              {selectedChapters.length > 0
                ? `All ${combinedStats.questionCount} PYQs (${combinedStats.mcqCount} Obj · ${combinedStats.subjCount} Subj) · CBSE ${combinedStats.yearSpan} · ${combinedStats.totalMarks} Marks · Auto Timer: ${combinedStats.timerMins}m`
                : 'Check 2 or more chapters below to assemble a custom All-PYQ multi-chapter test paper.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSelectAllVisible}
              className="px-2.5 py-1.5 rounded-md border border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Select All
            </button>
            <button
              type="button"
              onClick={() => setSelectedChapters([])}
              disabled={selectedChapters.length === 0}
              className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-45 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              disabled={selectedChapters.length === 0}
              onClick={() => onOpenChapterBooklet(activePaper, selectedChapters)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed text-slate-800 dark:text-slate-100 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              Print Combined Paper
            </button>
            <button
              type="button"
              disabled={selectedChapters.length === 0}
              onClick={() =>
                onStartChapterTest(
                  activePaper,
                  selectedChapters,
                  combinedStats.timerMins
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              Start Combined Test
            </button>
          </div>
        </div>
      )}

      {/* Chapter Cards Grid */}
      {filteredChapters.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-2">
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
            No chapters match &ldquo;{searchQuery}&rdquo; in {activePaper.name}.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
          >
            Reset search filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredChapters.map((ch) => {
            const seenCount = ch.questions.filter((q) => seenMap[q.id]).length;
            const missedCount = ch.questions.filter(
              (q) => seenMap[q.id] && missedMap[q.id]
            ).length;
            const masteryPct =
              ch.questions.length > 0
                ? Math.round((seenCount / ch.questions.length) * 100)
                : 0;
            const isSelected = combineMode && selectedChapters.includes(ch.name);

            return (
              <article
                key={ch.name}
                onClick={combineMode ? () => toggleChapterSelection(ch.name) : undefined}
                className={`rounded-lg border p-4 flex flex-col justify-between gap-4 transition-colors ${
                  isSelected
                    ? 'border-blue-600 dark:border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 ring-1 ring-blue-600/25 cursor-pointer'
                    : combineMode
                      ? 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 hover:border-blue-400 dark:hover:border-blue-700 cursor-pointer'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="space-y-3">
                  {/* Top Row: Chapter Number + Marks/Timer + Multi-Select Checkbox */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {combineMode && (
                        <span className="text-blue-700 dark:text-blue-400">
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400" />
                          )}
                        </span>
                      )}
                      <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 font-mono text-[11px] font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                        Ch. {ch.index}
                      </span>
                      <span
                        className="inline-flex items-center px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 font-mono text-[10px] font-semibold text-emerald-800 dark:text-emerald-300 tabular-nums"
                        title="CBSE PYQ year span covered in this chapter"
                      >
                        {ch.yearSpan}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 font-mono text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {ch.totalMarks} {ch.totalMarks === 1 ? 'Mark' : 'Marks'}
                      </span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                        ·
                      </span>
                      <span
                        className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 font-semibold"
                        title="Auto-calculated: 2m per MCQ + 5m per Subjective (min 10m)"
                      >
                        <Clock className="w-3 h-3" />
                        {ch.recommendedMinutes}m
                      </span>
                    </div>
                  </div>

                  {/* Chapter Title & Question Breakdown */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                      {ch.name}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 tabular-nums">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        All {ch.questions.length} {ch.questions.length === 1 ? 'PYQ' : 'PYQs'}
                      </span>{' '}
                      · {ch.mcqCount} Objective · {ch.subjCount} Subjective
                    </p>
                  </div>

                  {/* Live Chapter Mastery Progress Bar (localStorage) */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] tabular-nums">
                      <span className="text-slate-500 dark:text-slate-400">
                        Mastery: {seenCount}/{ch.questions.length}
                        {missedCount > 0 && (
                          <span className="text-amber-700 dark:text-amber-400 font-medium ml-1">
                            ({missedCount} to revise)
                          </span>
                        )}
                      </span>
                      <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                        {masteryPct}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          masteryPct >= 80 && missedCount === 0
                            ? 'bg-emerald-600 dark:bg-emerald-500'
                            : masteryPct > 0
                              ? 'bg-blue-600 dark:bg-blue-500'
                              : 'bg-slate-300 dark:bg-slate-700'
                        }`}
                        style={{ width: `${masteryPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Card Action Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onStartChapterTest(activePaper, [ch.name], ch.recommendedMinutes);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Play className="w-3 h-3" />
                    Start All-PYQ Test
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenChapterBooklet(activePaper, [ch.name]);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <FileText className="w-3 h-3" />
                    Print / View Paper
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
