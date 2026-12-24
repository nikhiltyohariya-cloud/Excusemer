import { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileText,
  Layers,
  Moon,
  Play,
  Search,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Trash2,
} from 'lucide-react';
import { BOARD_PYQ_PAPERS_BY_STREAM } from '../../data/commerceSciencePapers';
import {
  PHASE_META,
  PreBoardPhase,
  StreamDefinition,
} from '../../data/multiStreamData';
import {
  buildDailyPyqQueue,
  DAILY_FIVE_PYQ_WINDOWS,
  DailyPyqQueueItem,
  PyqSessionTime,
} from '../../data/pyqSolverQueueData';
import { selectQuestionsForSet } from '../../utils/boardPyqPdfExporter';
import { PyqScoreLogEntry } from '../../utils/multiStreamStorage';
import { PyqScoreTrackerPanel } from './PyqScoreTrackerPanel';
import { QuickScoreInitialContext, QuickScoreLogModal } from './QuickScoreLogModal';
import { SplitScreenSolverModal } from './SplitScreenSolverModal';

interface DailyPyqSolverWorkspaceProps {
  stream: StreamDefinition;
  scores: PyqScoreLogEntry[];
  targetPercent: number;
  slot1NightMode?: boolean;
  hideTopTracker?: boolean;
  controlledSubjectId?: string;
  mcqAnswers: Record<string, { selectedIndex: number; isCorrect: boolean }>;
  practicedSubjectiveIds: string[];
  subjectiveNotes: Record<string, string>;
  onSelectMcqOption: (questionId: string, optIdx: number, correctIdx: number) => void;
  onTogglePracticedSubjective: (questionId: string) => void;
  onUpdateNote: (questionId: string, text: string) => void;
  onControlledSelectSubject?: (subjectId: string) => void;
  onUpdateTargetPercent: (nextTarget: number) => void;
  onAddScore: (entry: PyqScoreLogEntry) => void;
  onDeleteScore: (scoreId: string) => void;
  onActivity: () => void;
}

type StatusFilter = 'all' | 'solved' | 'pending';
type SessionFilter = 'all' | PyqSessionTime;

const DAYS_PAGE_SIZE = 12;

function displayPaperTitle(rawName: string): string {
  return rawName.replace(/\.pdf$/i, '').trim();
}

function SessionIcon({ sessionTime }: { sessionTime: PyqSessionTime }) {
  if (sessionTime === 'early') return <Sunrise className="w-3.5 h-3.5" />;
  if (sessionTime === 'morning') return <Sun className="w-3.5 h-3.5" />;
  if (sessionTime === 'afternoon') return <Clock className="w-3.5 h-3.5" />;
  if (sessionTime === 'evening') return <Sunset className="w-3.5 h-3.5" />;
  return <Moon className="w-3.5 h-3.5" />;
}

export function DailyPyqSolverWorkspace({
  stream,
  scores,
  targetPercent,
  slot1NightMode = false,
  hideTopTracker = false,
  controlledSubjectId,
  mcqAnswers,
  practicedSubjectiveIds,
  subjectiveNotes,
  onSelectMcqOption,
  onTogglePracticedSubjective,
  onUpdateNote,
  onControlledSelectSubject,
  onUpdateTargetPercent,
  onAddScore,
  onDeleteScore,
  onActivity,
}: DailyPyqSolverWorkspaceProps) {
  const queue = useMemo(() => buildDailyPyqQueue(stream.id), [stream.id]);
  const streamPapers = BOARD_PYQ_PAPERS_BY_STREAM[stream.id] ?? [];

  const [internalSubjectId, setInternalSubjectId] = useState<string>('all');
  const selectedSubjectId = controlledSubjectId ?? internalSubjectId;
  const setSelectedSubjectId = (nextId: string) => {
    setInternalSubjectId(nextId);
    onControlledSelectSubject?.(nextId);
  };
  const [phaseFilter, setPhaseFilter] = useState<'all' | PreBoardPhase>(1);
  const [sessionFilter, setSessionFilter] = useState<SessionFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [visibleDaysLimit, setVisibleDaysLimit] = useState<number>(DAYS_PAGE_SIZE);
  const [expandedExtraDrawers, setExpandedExtraDrawers] = useState<Record<string, boolean>>({});

  // Modals
  const [quickLogContext, setQuickLogContext] = useState<QuickScoreInitialContext | undefined>(
    undefined
  );
  const [quickLogOpen, setQuickLogOpen] = useState(false);

  const [activeSolver, setActiveSolver] = useState<{
    item: DailyPyqQueueItem;
    slotKey: string;
    title: string;
  } | null>(null);

  useEffect(() => {
    setSelectedSubjectId('all');
    setPhaseFilter(1);
    setSessionFilter('all');
    setStatusFilter('all');
    setSearchQuery('');
    setVisibleDaysLimit(DAYS_PAGE_SIZE);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stream.id]);

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleDaysLimit(DAYS_PAGE_SIZE);
  }, [selectedSubjectId, phaseFilter, sessionFilter, statusFilter, searchQuery]);

  const scoreByQueueId = useMemo(() => {
    const map = new Map<string, PyqScoreLogEntry>();
    for (const s of scores) {
      if (s.queueItemId) {
        const prev = map.get(s.queueItemId);
        if (!prev || s.loggedAtISO > prev.loggedAtISO) {
          map.set(s.queueItemId, s);
        }
      }
    }
    return map;
  }, [scores]);

  const filteredQueue = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return queue.filter((item) => {
      if (selectedSubjectId !== 'all' && item.subjectId !== selectedSubjectId) return false;
      if (phaseFilter !== 'all' && item.phase !== phaseFilter) return false;
      if (sessionFilter !== 'all' && item.sessionTime !== sessionFilter) return false;

      const isSolved = scoreByQueueId.has(item.id);
      if (statusFilter === 'solved' && !isSolved) return false;
      if (statusFilter === 'pending' && isSolved) return false;

      if (q) {
        const hay = `${item.subjectName} ${item.subjectCode} ${item.sessionLabel} ${item.timeWindow} ${displayPaperTitle(
          item.paperCodeOrFilename
        )} ${item.dateShort}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    queue,
    selectedSubjectId,
    phaseFilter,
    sessionFilter,
    statusFilter,
    searchQuery,
    scoreByQueueId,
  ]);

  // Group filtered PYQ items by Day (each day has up to 5 subject PYQ sets)
  const groupedDays = useMemo(() => {
    const map = new Map<
      string,
      {
        dateISO: string;
        dateShort: string;
        weekday: string;
        dayNumber: number;
        phase: PreBoardPhase;
        items: DailyPyqQueueItem[];
      }
    >();

    for (const item of filteredQueue) {
      let group = map.get(item.dateISO);
      if (!group) {
        group = {
          dateISO: item.dateISO,
          dateShort: item.dateShort,
          weekday: item.weekday,
          dayNumber: item.dayNumber,
          phase: item.phase,
          items: [],
        };
        map.set(item.dateISO, group);
      }
      group.items.push(item);
    }

    return Array.from(map.values());
  }, [filteredQueue]);

  const visibleGroupedDays = useMemo(
    () => groupedDays.slice(0, visibleDaysLimit),
    [groupedDays, visibleDaysLimit]
  );

  const handleSaveScoreAndTouch = (entry: PyqScoreLogEntry) => {
    onAddScore(entry);
    onActivity();
  };

  const renderSessionCard = (item: DailyPyqQueueItem) => {
    const paperTitle = displayPaperTitle(item.paperCodeOrFilename);
    const logged = scoreByQueueId.get(item.id);
    const extraDrawerOpen = Boolean(expandedExtraDrawers[item.id]);
    const displayWindow =
      item.sessionTime === 'morning' && slot1NightMode && item.nightShiftWindow
        ? item.nightShiftWindow
        : item.timeWindow;

    const bankPaper =
      streamPapers.find((p) => p.subjectKey === item.subjectId) ?? streamPapers[0];
    const setQuestions = bankPaper
      ? selectQuestionsForSet(bankPaper, item.setSeed, 24)
      : [];
    const solvedInteractiveCount = setQuestions.filter((q) =>
      q.type === 'mcq'
        ? Boolean(mcqAnswers[q.id])
        : practicedSubjectiveIds.includes(q.id)
    ).length;

    return (
      <div
        key={item.id}
        className={`rounded-xl border p-3.5 sm:p-4 flex flex-col justify-between gap-3 transition-colors ${
          logged
            ? 'border-emerald-500/45 bg-emerald-500/5'
            : solvedInteractiveCount > 0
            ? 'border-[#7A1222]/60 dark:border-[#E5C158]/60 bg-[#FAF7F2]/80 dark:bg-[#160306]/85'
            : 'border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2]/60 dark:bg-[#160306]/70'
        }`}
      >
        <div className="space-y-2">
          {/* Adjusted Daily Time Window + Score */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#7A1222] dark:text-[#E5C158]">
              <SessionIcon sessionTime={item.sessionTime} />
              <span>
                {item.sessionLabel} · {displayWindow}
              </span>
            </span>

            {logged && (
              <span className="inline-flex items-center gap-1 font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {logged.marksObtained}/{logged.maxMarks} ({logged.percent}%)
              </span>
            )}
          </div>

          {/* Subject & Paper Title */}
          <div>
            <div className="text-[11px] font-semibold text-[#5C3B40] dark:text-[#D5BFA8]">
              {item.subjectName} ({item.subjectCode}) · Max /{item.defaultMaxMarks} · {item.targetMode}
            </div>
            <h3 className="mt-0.5 font-mono text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9] break-all">
              {paperTitle}
            </h3>
          </div>

          {/* Interactive Solver Readiness */}
          <div className="rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-white dark:bg-[#24060B] px-2.5 py-1.5 flex items-center justify-between gap-2 text-[11px] text-[#5C3B40] dark:text-[#D5BFA8]">
            <div className="min-w-0 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#7A1222] dark:text-[#E5C158]" />
              <span className="truncate font-medium">
                {solvedInteractiveCount > 0
                  ? `${solvedInteractiveCount}/${setQuestions.length} Qs Solved`
                  : `${setQuestions.length} Curated CBSE Qs`}
              </span>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1 font-mono tabular-nums">
              <Clock className="w-3 h-3" />
              {item.defaultDurationMinutes === 180 ? '3:00' : '1:30'}
            </span>
          </div>

          {/* Logged Mistakes / Weak Chapters Preview */}
          {logged && (logged.weakChapters.length > 0 || logged.mistakesNote) && (
            <div className="rounded-lg border border-[#EFE5D7] dark:border-[#D4AF37]/20 bg-white dark:bg-[#24060B] px-2.5 py-1.5 text-[11px] space-y-0.5">
              {logged.weakChapters.length > 0 && (
                <div className="text-[#7A1222] dark:text-[#E5C158] font-semibold truncate">
                  Weak: {logged.weakChapters.join(' · ')}
                </div>
              )}
              {logged.mistakesNote && (
                <p className="text-[#5C3B40] dark:text-[#D5BFA8] truncate">{logged.mistakesNote}</p>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="space-y-2 pt-2 border-t border-[#EFE5D7] dark:border-[#D4AF37]/15">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setActiveSolver({
                  item: {
                    ...item,
                    timeWindow: displayWindow,
                  },
                  slotKey: item.id,
                  title: paperTitle,
                })
              }
              className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Solve PYQ</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setQuickLogContext({
                  queueItemId: item.id,
                  subjectId: item.subjectId,
                  paperCode: paperTitle,
                  dateISO: item.dateISO,
                  timeTakenMins: item.defaultDurationMinutes,
                });
                setQuickLogOpen(true);
              }}
              className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9] cursor-pointer"
            >
              {logged ? 'Re-Log' : 'Log'}
            </button>
          </div>

          {item.extraSets && item.extraSets.length > 0 && (
            <div>
              <button
                type="button"
                onClick={() =>
                  setExpandedExtraDrawers((prev) => ({
                    ...prev,
                    [item.id]: !prev[item.id],
                  }))
                }
                className="w-full py-1 text-[11px] font-semibold text-[#7A1222] dark:text-[#E5C158] hover:underline flex items-center justify-between cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  Extra Sets (Sets 2 &amp; 3)
                </span>
                {extraDrawerOpen ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>

              {extraDrawerOpen && (
                <div className="mt-1.5 space-y-1.5 pt-1.5 border-t border-dashed border-[#E5D8C5] dark:border-[#D4AF37]/25">
                  {item.extraSets.map((ex) => {
                    const exTitle = displayPaperTitle(ex.suggestedFileName);
                    return (
                      <div
                        key={ex.slotKey}
                        className="rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-white dark:bg-[#24060B] px-2.5 py-1.5 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-mono font-semibold text-[#1F080C] dark:text-[#FBF5E9] truncate">
                            {exTitle}
                          </div>
                          <div className="text-[10px] text-[#5C3B40] dark:text-[#D5BFA8]">
                            Set {ex.setNumber} · Interactive CBSE Qs
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setActiveSolver({
                              item: {
                                ...item,
                                timeWindow: displayWindow,
                              },
                              slotKey: ex.slotKey,
                              title: exTitle,
                            })
                          }
                          className="px-2.5 py-1 rounded-lg bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <Play className="w-3 h-3" />
                          <span>Set {ex.setNumber}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* 1. Pinned Top Score Tracker Dashboard */}
      {!hideTopTracker && (
        <PyqScoreTrackerPanel
          stream={stream}
          scores={scores}
          totalQueueCount={queue.length}
          selectedSubjectId={selectedSubjectId}
          targetPercent={targetPercent}
          onSelectSubject={setSelectedSubjectId}
          onUpdateTargetPercent={onUpdateTargetPercent}
          onOpenQuickLog={() => {
            setQuickLogContext(
              selectedSubjectId !== 'all' ? { subjectId: selectedSubjectId } : undefined
            );
            setQuickLogOpen(true);
          }}
        />
      )}

      {/* 2. Dec 25 Daily 5-Subject PYQ Routine Controls + Adjusted Daily Timing Guide */}
      <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                Daily 5-Subject PYQ Routine Starting Dec 25, 2026 ({stream.days.length} Days · {queue.length} Sets)
              </h2>
              <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                Every day includes <strong>1 PYQ set of every Arts subject</strong> spaced across 5 adjusted study windows so History &amp; Political Science stay separated between Morning &amp; Evening.
              </p>
            </div>
          </div>

          {/* 5 Adjusted Daily Study Windows Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSessionFilter('all')}
              className={`min-h-[36px] px-3 py-1 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                sessionFilter === 'all'
                  ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                  : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#5C3B40] dark:text-[#D5BFA8]'
              }`}
            >
              All 5 Daily Slots
            </button>
            {DAILY_FIVE_PYQ_WINDOWS.map((win) => (
              <button
                key={win.id}
                type="button"
                onClick={() => setSessionFilter(win.id)}
                className={`min-h-[36px] px-3 py-1 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                  sessionFilter === win.id
                    ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                    : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#5C3B40] dark:text-[#D5BFA8]'
                }`}
              >
                <SessionIcon sessionTime={win.id} />
                <span>{win.shortLabel}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Phase Filter + Status Filter + Search */}
        <div className="pt-3 border-t border-[#EFE5D7] dark:border-[#D4AF37]/15 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {PHASE_META.map((p) => {
              const active = phaseFilter === p.id;
              return (
                <button
                  key={String(p.id)}
                  type="button"
                  onClick={() => setPhaseFilter(p.id)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                      : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#5C3B40] dark:text-[#D5BFA8]'
                  }`}
                >
                  {p.shortLabel} ({p.dateRange})
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter queue by paper status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="min-h-[38px] px-3 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold"
            >
              <option value="all">All PYQs ({queue.length})</option>
              <option value="solved">Solved &amp; Logged</option>
              <option value="pending">Pending Only</option>
            </select>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#5C3B40] dark:text-[#D5BFA8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search paper code or date..."
                className="min-h-[38px] pl-8 pr-3 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs w-48 sm:w-56"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Daily 5-Subject PYQ Schedule Cards (Grouped by Date) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
          <span>
            Showing{' '}
            <strong className="text-[#1F080C] dark:text-[#FBF5E9]">
              {visibleGroupedDays.length}
            </strong>{' '}
            of {groupedDays.length} days ({filteredQueue.length} PYQ sets)
          </span>
        </div>

        {groupedDays.length === 0 ? (
          <div className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-8 text-center space-y-2">
            <FileText className="w-8 h-8 mx-auto text-[#7A1222] dark:text-[#E5C158] opacity-75" />
            <p className="text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              No PYQ schedule cards match this filter
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedSubjectId('all');
                setPhaseFilter(1);
                setSessionFilter('all');
                setStatusFilter('all');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-xl bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306] text-xs font-bold cursor-pointer"
            >
              Reset Queue Filters
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {visibleGroupedDays.map((dayGroup) => {
              const items = dayGroup.items;
              const doneInDay = items.filter((it) => scoreByQueueId.has(it.id)).length;

              return (
                <article
                  key={dayGroup.dateISO}
                  className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] overflow-hidden"
                >
                  <header className="px-4 sm:px-5 py-3 border-b border-[#EFE5D7] dark:border-[#D4AF37]/15 bg-[#FAF7F2]/80 dark:bg-[#1B0408] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <CalendarDays className="w-4 h-4 text-[#7A1222] dark:text-[#E5C158] shrink-0" />
                      <span className="font-mono tabular-nums font-bold text-sm text-[#1F080C] dark:text-[#FBF5E9]">
                        {dayGroup.dateShort} ({dayGroup.weekday})
                      </span>
                      <span className="text-[#5C3B40] dark:text-[#D5BFA8]">
                        · Day {dayGroup.dayNumber} · Phase {dayGroup.phase} · {items.length} Subject{items.length === 1 ? '' : 's'}
                      </span>
                    </div>

                    <span
                      className={`font-mono tabular-nums text-xs font-bold ${
                        doneInDay === items.length
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-[#7A1222] dark:text-[#E5C158]'
                      }`}
                    >
                      {doneInDay}/{items.length} PYQs Logged
                    </span>
                  </header>

                  <div
                    className={`p-4 sm:p-5 grid grid-cols-1 ${
                      items.length >= 3
                        ? 'md:grid-cols-2 xl:grid-cols-3'
                        : items.length === 2
                        ? 'md:grid-cols-2'
                        : ''
                    } gap-3.5`}
                  >
                    {items.map((item) => renderSessionCard(item))}
                  </div>
                </article>
              );
            })}

            {visibleGroupedDays.length < groupedDays.length && (
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleDaysLimit((n) => n + 15)}
                  className="min-h-[42px] px-5 py-2 rounded-xl border border-[#7A1222] dark:border-[#E5C158] bg-white dark:bg-[#24060B] text-xs font-bold text-[#7A1222] dark:text-[#E5C158] hover:bg-[#FAF7F2] dark:hover:bg-[#3A0A12] cursor-pointer"
                >
                  Load Next 15 Days ({groupedDays.length - visibleGroupedDays.length} remaining)
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleDaysLimit(groupedDays.length)}
                  className="min-h-[42px] px-4 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9] cursor-pointer"
                >
                  Show All {groupedDays.length} Days
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 4. Logged Score History Ledger */}
      {scores.length > 0 && (
        <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              Logged Score History ({scores.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#EFE5D7] dark:border-[#D4AF37]/20 text-[#5C3B40] dark:text-[#D5BFA8]">
                  <th className="py-2 pr-3 font-semibold">Date</th>
                  <th className="py-2 pr-3 font-semibold">Subject</th>
                  <th className="py-2 pr-3 font-semibold">Paper</th>
                  <th className="py-2 pr-3 font-semibold text-right">Score</th>
                  <th className="py-2 pr-3 font-semibold text-right">Time</th>
                  <th className="py-2 pr-3 font-semibold">Weak Chapters</th>
                  <th className="py-2 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE5D7] dark:divide-[#D4AF37]/15">
                {scores.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5 pr-3 font-mono tabular-nums whitespace-nowrap">{s.dateISO}</td>
                    <td className="py-2.5 pr-3 font-semibold whitespace-nowrap">
                      {s.subjectName} ({s.subjectCode})
                    </td>
                    <td className="py-2.5 pr-3 font-mono max-w-[180px] truncate">{s.paperCode}</td>
                    <td className="py-2.5 pr-3 font-mono tabular-nums text-right font-bold whitespace-nowrap">
                      <span
                        className={
                          s.percent >= 85
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : s.percent >= 70
                            ? 'text-amber-700 dark:text-[#E5C158]'
                            : 'text-rose-700 dark:text-rose-400'
                        }
                      >
                        {s.marksObtained}/{s.maxMarks} ({s.percent}%)
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 font-mono tabular-nums text-right whitespace-nowrap">
                      {s.timeTakenMins}m
                    </td>
                    <td className="py-2.5 pr-3 max-w-[220px] truncate text-[#5C3B40] dark:text-[#D5BFA8]">
                      {s.weakChapters.length > 0 ? s.weakChapters.join(', ') : s.mistakesNote || '—'}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteScore(s.id)}
                        aria-label={`Delete score log ${s.paperCode}`}
                        className="p-1 text-rose-700 dark:text-rose-300 hover:opacity-75 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Quick Log Score Modal */}
      <QuickScoreLogModal
        isOpen={quickLogOpen}
        stream={stream}
        initialContext={quickLogContext}
        onClose={() => setQuickLogOpen(false)}
        onSaveScore={handleSaveScoreAndTouch}
      />

      {/* Interactive Split-Screen Solver Modal */}
      <SplitScreenSolverModal
        item={activeSolver?.item ?? null}
        activeSlotKey={activeSolver?.slotKey ?? ''}
        activeTitle={activeSolver?.title ?? ''}
        stream={stream}
        existingScore={activeSolver ? scoreByQueueId.get(activeSolver.item.id) : undefined}
        mcqAnswers={mcqAnswers}
        practicedSubjectiveIds={practicedSubjectiveIds}
        subjectiveNotes={subjectiveNotes}
        onSelectMcqOption={onSelectMcqOption}
        onTogglePracticedSubjective={onTogglePracticedSubjective}
        onUpdateNote={onUpdateNote}
        onClose={() => setActiveSolver(null)}
        onSaveScore={handleSaveScoreAndTouch}
      />
    </div>
  );
}
