import { ChangeEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BookMarked,
  BookOpen,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Flag,
  Loader2,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { ArtsSubjectId } from '../../data/chapterRevisionData';
import {
  ExamYear23to26,
  MegaSubjectiveItem,
  SUBJECTIVE_1000_BANK,
  SUBJECTIVE_1000_SUBJECT_TABS,
  SubjectiveKind,
  SubjectiveMarks,
} from '../../data/subjective1000';
import {
  evaluateHandwrittenAnswer,
  EvaluatorSubject,
  getScoreColorClasses,
  getScorePercentage,
  loadEvaluatedAnswers,
  loadEvaluatorModel,
  PreparedPhotoPayload,
  prepareUploadImage,
  saveEvaluatedAnswers,
  SavedEvaluatedAnswer,
} from '../../utils/answerEvaluatorStorage';
import { ManualMistakeEntry } from '../../utils/multiStreamStorage';
import { EvaluationAccordionDetails } from './CbseAnswerEvaluatorWorkspace';

const ARTS_ID_TO_EVALUATOR_SUBJECT: Record<ArtsSubjectId, EvaluatorSubject> = {
  his: 'History',
  pol: 'Political Science',
  geo: 'Geography',
  eng: 'English Elective',
  pe: 'Physical Education',
};

interface SubjectiveMegaDrillWorkspaceProps {
  practicedSubjectiveIds: string[];
  needsRevisionIds: string[];
  notes: Record<string, string>;
  controlledSubjectId?: string;
  controlledChapter?: string;
  onSelectSubject?: (subjectId: string) => void;
  onTogglePracticed: (questionId: string) => void;
  onToggleNeedsRevision: (questionId: string) => void;
  onUpdateNote: (questionId: string, text: string) => void;
  onClearScope: (questionIds: string[]) => void;
  onAddManualMistake?: (entry: ManualMistakeEntry) => void;
  onTrackerUpdated?: () => void;
  onActivity?: () => void;
}

type StatusFilter = 'all' | 'unpracticed' | 'practiced' | 'flagged';
const PAGE_SIZE = 20;

const KIND_OPTIONS: { id: 'all' | SubjectiveKind; label: string }[] = [
  { id: 'all', label: 'All Types' },
  { id: 'SA', label: 'Short (SA)' },
  { id: 'LA', label: 'Long (LA)' },
  { id: 'Case', label: 'Case / Source' },
  { id: 'Applied', label: 'Applied / Map' },
];

const MARKS_OPTIONS: ('all' | SubjectiveMarks)[] = ['all', 2, 3, 4, 5, 6, 8];
const YEAR_OPTIONS: ('all' | ExamYear23to26)[] = ['all', 2026, 2025, 2024, 2023];

export function SubjectiveMegaDrillWorkspace({
  practicedSubjectiveIds,
  needsRevisionIds,
  notes,
  controlledSubjectId = 'all',
  controlledChapter = 'all',
  onSelectSubject,
  onTogglePracticed,
  onToggleNeedsRevision,
  onUpdateNote,
  onClearScope,
  onAddManualMistake,
  onTrackerUpdated,
  onActivity,
}: SubjectiveMegaDrillWorkspaceProps) {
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
  const [competencyOnly, setCompetencyOnly] = useState(false);
  const [kindFilter, setKindFilter] = useState<'all' | SubjectiveKind>('all');
  const [marksFilter, setMarksFilter] = useState<'all' | SubjectiveMarks>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [revealedIds, setRevealedIds] = useState<string[]>([]);
  const [page, setPage] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);

  // Per-question AI Evaluator state (persisted automatically to Permanent Tracker)
  const [cardPhotos, setCardPhotos] = useState<Record<string, PreparedPhotoPayload>>({});
  const [evaluatingId, setEvaluatingId] = useState<string | null>(null);
  const [cardErrors, setCardErrors] = useState<Record<string, string>>({});
  const [savedByQuestion, setSavedByQuestion] = useState<Record<string, SavedEvaluatedAnswer>>(() => {
    const map: Record<string, SavedEvaluatedAnswer> = {};
    for (const rec of loadEvaluatedAnswers()) {
      if (rec.questionId && !map[rec.questionId]) {
        map[rec.questionId] = rec;
      }
    }
    return map;
  });
  const [openEvalIds, setOpenEvalIds] = useState<Record<string, boolean>>({});
  const [loggedMistakeIds, setLoggedMistakeIds] = useState<Record<string, boolean>>({});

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

  const practicedSet = useMemo(
    () => new Set(practicedSubjectiveIds),
    [practicedSubjectiveIds]
  );
  const flaggedSet = useMemo(() => new Set(needsRevisionIds), [needsRevisionIds]);
  const revealedSet = useMemo(() => new Set(revealedIds), [revealedIds]);

  const handleChooseSubject = (subj: 'all' | ArtsSubjectId) => {
    setLocalSubject(subj);
    setChapterFilter('all');
    setPage(0);
    setConfirmReset(false);
    if (onSelectSubject) {
      onSelectSubject(subj);
    }
  };

  const bankStats = useMemo(() => {
    let totalPracticed = 0;
    let totalFlagged = 0;
    const perSubj: Record<
      ArtsSubjectId,
      { total: number; practiced: number; flagged: number; pct: number }
    > = {
      his: { total: 0, practiced: 0, flagged: 0, pct: 0 },
      pol: { total: 0, practiced: 0, flagged: 0, pct: 0 },
      geo: { total: 0, practiced: 0, flagged: 0, pct: 0 },
      eng: { total: 0, practiced: 0, flagged: 0, pct: 0 },
      pe: { total: 0, practiced: 0, flagged: 0, pct: 0 },
    };

    for (const q of SUBJECTIVE_1000_BANK) {
      perSubj[q.subjectId].total += 1;
      if (practicedSet.has(q.id)) {
        totalPracticed += 1;
        perSubj[q.subjectId].practiced += 1;
      }
      if (flaggedSet.has(q.id)) {
        totalFlagged += 1;
        perSubj[q.subjectId].flagged += 1;
      }
    }

    for (const tab of SUBJECTIVE_1000_SUBJECT_TABS) {
      const b = perSubj[tab.id];
      b.pct = b.total > 0 ? Math.round((b.practiced / b.total) * 100) : 0;
    }

    const totalCount = SUBJECTIVE_1000_BANK.length;
    const overallPct = totalCount > 0 ? Math.round((totalPracticed / totalCount) * 100) : 0;

    return {
      totalCount,
      totalPracticed,
      totalFlagged,
      overallPct,
      perSubj,
    };
  }, [practicedSet, flaggedSet]);

  const subjectPool = useMemo<MegaSubjectiveItem[]>(() => {
    if (localSubject === 'all') return SUBJECTIVE_1000_BANK;
    return SUBJECTIVE_1000_BANK.filter((q) => q.subjectId === localSubject);
  }, [localSubject]);

  const availableChapters = useMemo(() => {
    const set = new Set<string>();
    for (const q of subjectPool) {
      set.add(q.chapter);
    }
    return Array.from(set);
  }, [subjectPool]);

  const availableMarks = useMemo(() => {
    const set = new Set<SubjectiveMarks>();
    for (const q of subjectPool) set.add(q.marks);
    return MARKS_OPTIONS.filter((m) => m === 'all' || set.has(m));
  }, [subjectPool]);

  const scopeFlaggedCount = useMemo(() => {
    let count = 0;
    for (const q of subjectPool) {
      if (chapterFilter !== 'all' && q.chapter !== chapterFilter) continue;
      if (flaggedSet.has(q.id)) count += 1;
    }
    return count;
  }, [subjectPool, chapterFilter, flaggedSet]);

  const competencyCountInScope = useMemo(
    () => subjectPool.filter((q) => q.isCompetency).length,
    [subjectPool]
  );

  const filteredQuestions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return subjectPool.filter((q) => {
      if (chapterFilter !== 'all' && q.chapter !== chapterFilter) return false;
      if (yearFilter !== 'all' && q.examYear !== yearFilter) return false;
      if (competencyOnly && !q.isCompetency) return false;
      if (kindFilter !== 'all' && q.kind !== kindFilter) return false;
      if (marksFilter !== 'all' && q.marks !== marksFilter) return false;
      const isPracticed = practicedSet.has(q.id);
      const isFlagged = flaggedSet.has(q.id);
      if (statusFilter === 'unpracticed' && isPracticed) return false;
      if (statusFilter === 'practiced' && !isPracticed) return false;
      if (statusFilter === 'flagged' && !isFlagged) return false;
      if (query) {
        const hay = `${q.prompt} ${q.chapter} ${q.subjectName} ${q.modelAnswer} ${q.markingPoints.join(' ')} ${q.pyqYear} ${q.isCompetency ? 'competency' : ''}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [
    subjectPool,
    chapterFilter,
    yearFilter,
    competencyOnly,
    kindFilter,
    marksFilter,
    statusFilter,
    searchQuery,
    practicedSet,
    flaggedSet,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visibleQuestions = useMemo(() => {
    const start = safePage * PAGE_SIZE;
    return filteredQuestions.slice(start, start + PAGE_SIZE);
  }, [filteredQuestions, safePage]);

  const allVisibleRevealed =
    visibleQuestions.length > 0 && visibleQuestions.every((q) => revealedSet.has(q.id));

  const handleToggleReveal = (id: string) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleRevealPage = () => {
    const pageIds = visibleQuestions.map((q) => q.id);
    if (allVisibleRevealed) {
      const drop = new Set(pageIds);
      setRevealedIds((prev) => prev.filter((id) => !drop.has(id)));
    } else {
      const merged = new Set([...revealedIds, ...pageIds]);
      setRevealedIds(Array.from(merged));
    }
  };

  const handleCardPhotoSelected = async (
    q: MegaSubjectiveItem,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCardErrors((prev) => ({ ...prev, [q.id]: '' }));
    try {
      const prepared = await prepareUploadImage(file);
      setCardPhotos((prev) => ({ ...prev, [q.id]: prepared }));
    } catch (err) {
      setCardErrors((prev) => ({
        ...prev,
        [q.id]: err instanceof Error ? err.message : 'Could not load image.',
      }));
    }
  };

  const handleEvaluateCard = async (q: MegaSubjectiveItem) => {
    const typed = (notes[q.id] ?? '').trim();
    const attached = cardPhotos[q.id];
    if (!attached && typed.length < 5) {
      setCardErrors((prev) => ({
        ...prev,
        [q.id]: 'Type your answer above or attach a handwritten photo before evaluating.',
      }));
      return;
    }

    setCardErrors((prev) => ({ ...prev, [q.id]: '' }));
    setEvaluatingId(q.id);
    try {
      const evalSubject = ARTS_ID_TO_EVALUATOR_SUBJECT[q.subjectId];
      const result = await evaluateHandwrittenAnswer({
        subject: evalSubject,
        maxMarks: q.marks,
        question: q.prompt,
        model: loadEvaluatorModel(),
        studentAnswer: typed || undefined,
        markingScheme: q.markingPoints.join('\n'),
        imageBase64: attached?.apiBase64,
        imageMimeType: attached?.apiMimeType,
      });

      const now = new Date();
      const dateISO = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
        2,
        '0'
      )}-${String(now.getDate()).padStart(2, '0')}`;

      const record: SavedEvaluatedAnswer = {
        id: `eval-${q.id}-${Date.now()}`,
        questionId: q.id,
        dateISO,
        timestampISO: now.toISOString(),
        subject: evalSubject,
        question: q.prompt,
        thumbDataUrl: attached?.thumbDataUrl || undefined,
        result,
      };

      const existing = loadEvaluatedAnswers();
      const nextAll = [record, ...existing];
      saveEvaluatedAnswers(nextAll);
      onTrackerUpdated?.();
      onActivity?.();

      setSavedByQuestion((prev) => ({ ...prev, [q.id]: record }));
      setOpenEvalIds((prev) => ({ ...prev, [q.id]: true }));
      setLoggedMistakeIds((prev) => ({ ...prev, [q.id]: false }));
    } catch (err) {
      setCardErrors((prev) => ({
        ...prev,
        [q.id]:
          err instanceof Error
            ? err.message
            : 'Evaluation failed. Please check your connection and try again.',
      }));
    } finally {
      setEvaluatingId(null);
    }
  };

  const handleLogCardMistake = (q: MegaSubjectiveItem, rec: SavedEvaluatedAnswer) => {
    if (!onAddManualMistake || loggedMistakeIds[q.id]) return;
    const pct = getScorePercentage(rec.result.marksAwarded, rec.result.maxMarks);
    onAddManualMistake({
      id: `subj-ai-mb-${rec.id}`,
      subjectId: q.subjectId,
      chapterName: q.chapter,
      mistakeText: `${rec.result.marksAwarded}/${rec.result.maxMarks} (${pct}%) — ${rec.result.keyMistakeShort}`,
      correctFix: rec.result.areaToImproveShort,
      severity: pct < 50 ? 'high' : pct < 80 ? 'medium' : 'low',
      tag: 'Evaluator',
      resolved: false,
      createdAtISO: new Date().toISOString(),
    });
    setLoggedMistakeIds((prev) => ({ ...prev, [q.id]: true }));
  };

  const handleResetScope = () => {
    const targetIds = subjectPool
      .filter((q) => (chapterFilter === 'all' ? true : q.chapter === chapterFilter))
      .map((q) => q.id);
    onClearScope(targetIds);
    setConfirmReset(false);
    setPage(0);
  };

  const activeScopeStats =
    localSubject === 'all'
      ? {
          label: 'All 5 Arts Subjects',
          total: bankStats.totalCount,
          practiced: bankStats.totalPracticed,
          flagged: bankStats.totalFlagged,
          pct: bankStats.overallPct,
        }
      : {
          label:
            SUBJECTIVE_1000_SUBJECT_TABS.find((t) => t.id === localSubject)?.name ??
            'Subject',
          ...bankStats.perSubj[localSubject],
        };

  return (
    <div className="space-y-5">
      {/* 1. Header KPIs + Subject Selector */}
      <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A1222] dark:text-[#E5C158]">
              <BookOpen className="w-3.5 h-3.5" />
              <span>
                {bankStats.totalCount} Subjective Qs · 2023–2026 Competency PYQs
              </span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              2023–2026 Subjective Drill ({activeScopeStats.label})
            </h2>
            <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
              Board &amp; SQP questions strictly from 2023–2026 with analytical, case &amp; applied prompts. Attach a photo or type your answer for instant strict AI marking.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] px-3 py-2 text-center">
              <div className="font-mono tabular-nums text-lg sm:text-xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                {activeScopeStats.practiced}
                <span className="text-xs font-normal text-[#5C3B40] dark:text-[#D5BFA8]">
                  /{activeScopeStats.total}
                </span>
              </div>
              <div className="text-[10px] uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8]">
                Practiced
              </div>
            </div>

            <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] px-3 py-2 text-center">
              <div className="font-mono tabular-nums text-lg sm:text-xl font-bold text-emerald-700 dark:text-emerald-400">
                {activeScopeStats.pct}%
              </div>
              <div className="text-[10px] uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8]">
                Coverage
              </div>
            </div>

            <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] px-3 py-2 text-center">
              <div className="font-mono tabular-nums text-lg sm:text-xl font-bold text-amber-700 dark:text-[#E5C158]">
                {activeScopeStats.flagged}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8]">
                Flagged
              </div>
            </div>
          </div>
        </div>

        {/* All + 5 Subjects Grid */}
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
              {bankStats.totalPracticed}/{bankStats.totalCount} Qs
            </span>
          </button>

          {SUBJECTIVE_1000_SUBJECT_TABS.map((tab) => {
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
                    {st.practiced}/{st.total}
                  </span>
                  {st.flagged > 0 && <span>{st.flagged}!</span>}
                </div>
              </button>
            );
          })}
        </div>

        {/* Filters & Search Controls */}
        <div className="pt-3 border-t border-[#EFE5D7] dark:border-[#D4AF37]/15 space-y-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: `All (${subjectPool.length})` },
                { id: 'unpracticed', label: 'Unpracticed' },
                { id: 'practiced', label: 'Practiced' },
                { id: 'flagged', label: `Needs Revision (${scopeFlaggedCount})` },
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
              aria-label="Filter subjective bank by chapter"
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

            <select
              aria-label="Filter subjective bank by question type"
              value={kindFilter}
              onChange={(e) => {
                setKindFilter(e.target.value as 'all' | SubjectiveKind);
                setPage(0);
              }}
              className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] cursor-pointer"
            >
              {KIND_OPTIONS.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter subjective bank by exam year"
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

            <button
              type="button"
              aria-pressed={competencyOnly}
              onClick={() => {
                setCompetencyOnly((v) => !v);
                setPage(0);
              }}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                competencyOnly
                  ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                  : 'border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#7A1222] dark:text-[#F2D37B]'
              }`}
            >
              Competency Only ({competencyCountInScope})
            </button>

            <select
              aria-label="Filter subjective bank by marks"
              value={marksFilter === 'all' ? 'all' : String(marksFilter)}
              onChange={(e) => {
                setMarksFilter(
                  e.target.value === 'all'
                    ? 'all'
                    : (Number(e.target.value) as SubjectiveMarks)
                );
                setPage(0);
              }}
              className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] cursor-pointer"
            >
              {availableMarks.map((m) => (
                <option key={String(m)} value={String(m)}>
                  {m === 'all' ? 'All Marks' : `${m} Marks`}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="relative flex-1 min-w-[200px] sm:max-w-xs">
              <Search className="w-4 h-4 text-[#5C3B40] dark:text-[#D5BFA8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(0);
                }}
                placeholder="Search subjective questions, topics..."
                className="w-full min-h-[38px] pl-9 pr-3 py-1.5 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs text-[#1F080C] dark:text-[#FBF5E9] placeholder:text-[#5C3B40]/60 dark:placeholder:text-[#D5BFA8]/50 focus:outline-none focus:border-[#7A1222] dark:focus:border-[#E5C158]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {visibleQuestions.length > 0 && (
                <button
                  type="button"
                  onClick={handleToggleRevealPage}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#7A1222]/40 dark:border-[#D4AF37]/40 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold text-[#7A1222] dark:text-[#E5C158] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {allVisibleRevealed ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Hide Page Answers</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Show Page Answers</span>
                    </>
                  )}
                </button>
              )}

              {!confirmReset ? (
                <button
                  type="button"
                  disabled={activeScopeStats.practiced === 0 && activeScopeStats.flagged === 0}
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
                    Clear checks &amp; flags?
                  </span>
                  <button
                    type="button"
                    onClick={handleResetScope}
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
        </div>
      </section>

      {/* 2. Top Pagination Bar */}
      {filteredQuestions.length > 0 && (
        <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="text-xs font-mono tabular-nums text-[#5C3B40] dark:text-[#D5BFA8]">
            Showing{' '}
            <strong className="text-[#1F080C] dark:text-[#FBF5E9]">
              Q{safePage * PAGE_SIZE + 1}–
              {Math.min((safePage + 1) * PAGE_SIZE, filteredQuestions.length)}
            </strong>{' '}
            of{' '}
            <strong className="text-[#1F080C] dark:text-[#FBF5E9]">
              {filteredQuestions.length}
            </strong>{' '}
            subjective Qs (Set {safePage + 1} / {totalPages})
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
              aria-label="Jump to 20-question subjective set"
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

      {/* 3. Subjective Question Cards */}
      {visibleQuestions.length === 0 ? (
        <div className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-8 text-center space-y-2.5">
          <Sparkles className="w-6 h-6 mx-auto text-[#7A1222] dark:text-[#E5C158]" />
          <p className="text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9]">
            No subjective questions match the active filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('all');
              setYearFilter('all');
              setCompetencyOnly(false);
              setChapterFilter('all');
              setKindFilter('all');
              setMarksFilter('all');
              setSearchQuery('');
              setPage(0);
            }}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306] text-xs font-bold cursor-pointer"
          >
            Show All Subjective Questions
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleQuestions.map((q) => {
            const isPracticed = practicedSet.has(q.id);
            const isFlagged = flaggedSet.has(q.id);
            const isRevealed = revealedSet.has(q.id);
            const kindLabel =
              q.kind === 'SA'
                ? 'Short Answer'
                : q.kind === 'LA'
                ? 'Long Answer'
                : q.kind === 'Case'
                ? 'Case / Source'
                : 'Applied / Map';

            return (
              <article
                key={q.id}
                className={`rounded-2xl border bg-white dark:bg-[#24060B] p-4 sm:p-5 space-y-3.5 transition-colors ${
                  isFlagged
                    ? 'border-amber-500/60'
                    : isPracticed
                    ? 'border-emerald-600/40'
                    : 'border-[#E5D8C5] dark:border-[#D4AF37]/25'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7A1222] dark:text-[#E5C158]">
                    <span>
                      {q.subjectName} ({q.subjectCode}) · #{q.number} · {q.marks} Marks ·{' '}
                      {kindLabel} · {q.pyqYear} · {q.chapter}
                    </span>
                    {q.isCompetency && (
                      <span className="px-2 py-0.5 rounded-md border border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#7A1222] dark:text-[#F2D37B] text-[10px] font-bold tracking-[0.06em] normal-case">
                        Competency
                      </span>
                    )}
                    {savedByQuestion[q.id] && (
                      <button
                        type="button"
                        onClick={() =>
                          setOpenEvalIds((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                        }
                        className={`px-2 py-0.5 rounded-lg border font-mono text-[10px] font-bold cursor-pointer ${
                          getScoreColorClasses(
                            getScorePercentage(
                              savedByQuestion[q.id].result.marksAwarded,
                              savedByQuestion[q.id].result.maxMarks
                            )
                          ).badge
                        }`}
                      >
                        AI: {savedByQuestion[q.id].result.marksAwarded}/
                        {savedByQuestion[q.id].result.maxMarks} (
                        {getScorePercentage(
                          savedByQuestion[q.id].result.marksAwarded,
                          savedByQuestion[q.id].result.maxMarks
                        )}
                        %)
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      aria-pressed={isFlagged}
                      onClick={() => onToggleNeedsRevision(q.id)}
                      className={`min-h-[38px] px-3 py-1 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                        isFlagged
                          ? 'border-amber-600 bg-amber-500/15 text-amber-800 dark:text-amber-300'
                          : 'border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-[#5C3B40] dark:text-[#D5BFA8]'
                      }`}
                    >
                      <Flag className="w-3.5 h-3.5" />
                      <span>{isFlagged ? 'Flagged' : 'Needs Revision'}</span>
                    </button>

                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isPracticed}
                      onClick={() => onTogglePracticed(q.id)}
                      className={`min-h-[38px] px-3 py-1 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                        isPracticed
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-[#1F080C] dark:text-[#FBF5E9]'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{isPracticed ? 'Practiced' : 'Mark Practiced'}</span>
                    </button>
                  </div>
                </div>

                <p className="text-sm sm:text-base font-semibold text-[#1F080C] dark:text-[#FBF5E9] leading-relaxed">
                  {q.prompt}
                </p>

                <textarea
                  rows={3}
                  value={notes[q.id] ?? ''}
                  onChange={(e) => onUpdateNote(q.id, e.target.value)}
                  placeholder="Outline your key points, dates, scholars, or diagrams here before checking the CBSE Marking Scheme..."
                  className="w-full rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2]/60 dark:bg-[#160306] px-3.5 py-2.5 text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9] placeholder:text-[#5C3B40]/60 dark:placeholder:text-[#D5BFA8]/50 focus:outline-none focus:border-[#7A1222] dark:focus:border-[#E5C158]"
                />

                {cardPhotos[q.id] && (
                  <div className="flex items-center gap-3 p-2 rounded-xl border border-[#D4AF37]/35 bg-[#FAF7F2] dark:bg-[#160306]">
                    <img
                      src={cardPhotos[q.id].previewUrl}
                      alt="Handwritten answer preview"
                      className="w-14 h-14 rounded-lg object-cover border border-[#E5D8C5] dark:border-[#D4AF37]/25 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] truncate">
                        {cardPhotos[q.id].fileName}
                      </div>
                      <div className="text-[11px] text-[#5C3B40] dark:text-[#D5BFA8]">
                        Handwritten photo attached — click Evaluate with AI.
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label="Remove attached photo"
                      onClick={() =>
                        setCardPhotos((prev) => {
                          const next = { ...prev };
                          delete next[q.id];
                          return next;
                        })
                      }
                      className="min-w-[32px] min-h-[32px] rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 flex items-center justify-center text-[#5C3B40] dark:text-[#D5BFA8] hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={evaluatingId === q.id}
                      onClick={() => handleEvaluateCard(q)}
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] disabled:opacity-65 text-white dark:text-[#160306] text-xs font-bold cursor-pointer transition-colors"
                    >
                      {evaluatingId === q.id ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Evaluating...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Evaluate with AI</span>
                        </>
                      )}
                    </button>

                    <input
                      id={`subj-photo-${q.id}`}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={(e) => handleCardPhotoSelected(q, e)}
                      className="sr-only"
                      disabled={evaluatingId === q.id}
                    />
                    <label
                      htmlFor={`subj-photo-${q.id}`}
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] cursor-pointer transition-colors"
                    >
                      <Camera className="w-3.5 h-3.5 text-[#7A1222] dark:text-[#E5C158]" />
                      <span>{cardPhotos[q.id] ? 'Replace Photo' : 'Photo / Camera'}</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => handleToggleReveal(q.id)}
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#7A1222]/40 dark:border-[#D4AF37]/40 bg-[#FAF7F2] dark:bg-[#160306] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] text-[#7A1222] dark:text-[#E5C158] text-xs font-semibold cursor-pointer transition-colors"
                    >
                      {isRevealed ? (
                        <>
                          <EyeOff className="w-4 h-4" />
                          <span>Hide Scheme</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-4 h-4" />
                          <span>Marking Scheme</span>
                        </>
                      )}
                    </button>
                  </div>

                  {isFlagged && (
                    <span className="text-[11px] font-medium text-amber-800 dark:text-amber-300">
                      Synced to Mistake Book &amp; Where to Improve
                    </span>
                  )}
                </div>

                {cardErrors[q.id] && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-400/60 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 flex items-start gap-2 text-xs text-rose-800 dark:text-rose-200"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{cardErrors[q.id]}</span>
                  </div>
                )}

                {savedByQuestion[q.id] && openEvalIds[q.id] && (
                  <div className="rounded-2xl border border-[#D4AF37]/40 bg-white dark:bg-[#24060B] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#EFE5D7] dark:border-[#D4AF37]/15">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2.5 py-1 rounded-lg border font-mono text-sm font-bold ${
                            getScoreColorClasses(
                              getScorePercentage(
                                savedByQuestion[q.id].result.marksAwarded,
                                savedByQuestion[q.id].result.maxMarks
                              )
                            ).badge
                          }`}
                        >
                          {savedByQuestion[q.id].result.marksAwarded}/
                          {savedByQuestion[q.id].result.maxMarks} (
                          {getScorePercentage(
                            savedByQuestion[q.id].result.marksAwarded,
                            savedByQuestion[q.id].result.maxMarks
                          )}
                          %)
                        </span>
                        <span className="text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8]">
                          Auto-saved to Permanent Tracker
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {onAddManualMistake && (
                          <button
                            type="button"
                            disabled={Boolean(loggedMistakeIds[q.id])}
                            onClick={() => handleLogCardMistake(q, savedByQuestion[q.id])}
                            className="min-h-[32px] px-2.5 py-1 rounded-lg border border-[#7A1222]/40 dark:border-[#D4AF37]/40 text-[11px] font-bold text-[#7A1222] dark:text-[#E5C158] disabled:opacity-50 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <BookMarked className="w-3 h-3" />
                            <span>
                              {loggedMistakeIds[q.id] ? 'In Mistake Book' : 'Log Mistake'}
                            </span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setOpenEvalIds((prev) => ({ ...prev, [q.id]: false }))
                          }
                          className="min-h-[32px] px-2.5 py-1 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 text-[11px] font-semibold text-[#5C3B40] dark:text-[#D5BFA8] cursor-pointer"
                        >
                          Collapse
                        </button>
                      </div>
                    </div>

                    <EvaluationAccordionDetails result={savedByQuestion[q.id].result} />
                  </div>
                )}

                {isRevealed && (
                  <div className="rounded-xl border border-[#D4AF37]/40 bg-[#FAF7F2] dark:bg-[#160306] p-4 space-y-3">
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#7A1222] dark:text-[#E5C158]">
                        CBSE Marking Scheme (Key Value Points)
                      </div>
                      <ul className="space-y-1 text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9] list-disc pl-5">
                        {q.markingPoints.map((pt, idx) => (
                          <li key={idx} className="leading-relaxed">
                            {pt}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-1 pt-2 border-t border-[#E5D8C5] dark:border-[#D4AF37]/15">
                      <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-400">
                        Topper Answer Blueprint
                      </div>
                      <p className="text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9] leading-relaxed">
                        {q.modelAnswer}
                      </p>
                    </div>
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
            <span>Previous 20 Qs</span>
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
            <span>Next 20 Qs</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
