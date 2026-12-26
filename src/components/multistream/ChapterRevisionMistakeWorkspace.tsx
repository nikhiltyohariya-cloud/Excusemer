import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookMarked,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flag,
  Layers,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ArtsSubjectId,
  MISTAKE_TAGS,
  REVISION_CHAPTERS,
  REVISION_SUBJECTS,
  RevisionChapter,
} from '../../data/chapterRevisionData';
import { BOARD_PYQ_PAPERS_BY_STREAM } from '../../data/commerceSciencePapers';
import { GRAMMAR_QUIZ_QUESTIONS } from '../../data/grammarLabData';
import { MCQ_1000_BANK } from '../../data/mcq1000';
import { SUBJECTIVE_1000_BANK } from '../../data/subjective1000';
import {
  BoardPyqProgressStore,
  ChapterRevisionProgressStore,
  getTodayLocalISO,
  GrammarLabProgressState,
  ManualMistakeEntry,
  MistakeBookStore,
  MistakeSeverity,
  PyqScoreLogEntry,
} from '../../utils/multiStreamStorage';

interface ChapterRevisionMistakeWorkspaceProps {
  revisionProgress: ChapterRevisionProgressStore;
  mistakeBook: MistakeBookStore;
  pyqProgress: BoardPyqProgressStore;
  grammarProgress: GrammarLabProgressState;
  pyqScores: PyqScoreLogEntry[];
  onToggleTopic: (topicId: string) => void;
  onSetChapterTopicsDone: (topicIds: string[], markDone: boolean) => void;
  onToggleReRevisionChapter: (chapterId: string) => void;
  onUpdateChapterNote: (chapterId: string, note: string) => void;
  onAddManualMistake: (entry: ManualMistakeEntry) => void;
  onToggleManualMistakeResolved: (entryId: string) => void;
  onDeleteManualMistake: (entryId: string) => void;
  onToggleAutoMistakeResolved: (autoId: string) => void;
  onClearPyqMcqToRetry: (questionId: string) => void;
  onClearGrammarQuizToRetry: (questionId: string) => void;
  onClearSubjectiveFlag?: (questionId: string) => void;
}

type WorkspaceTab = 'chapters' | 'mistakes';
type ChapterStatusFilter = 'all' | 'pending' | 're-revise' | 'done';
type MistakeSourceFilter = 'all' | 'manual' | 'pyq-mcq' | 'pyq-subj' | 'grammar' | 'solver-log';
type MistakeStatusFilter = 'active' | 'resolved' | 'all';

interface UnifiedAutoMistakeItem {
  autoId: string;
  source: 'pyq-mcq' | 'pyq-subj' | 'grammar' | 'solver-log';
  sourceLabel: string;
  subjectId: ArtsSubjectId;
  subjectName: string;
  chapterName: string;
  metaLine: string;
  promptOrTitle: string;
  whatWentWrong: string;
  correctFix: string;
  resolved: boolean;
  retryQuestionId?: string;
}

const SUBJECT_NAME_MAP: Record<ArtsSubjectId, string> = {
  his: 'History (027)',
  pol: 'Political Science (028)',
  geo: 'Geography (029)',
  eng: 'English Elective (001)',
  pe: 'Physical Education (048)',
};

function mapSubjectIdSafe(rawSubjectId: string): ArtsSubjectId {
  if (rawSubjectId === 'his' || rawSubjectId === 'pol' || rawSubjectId === 'geo' || rawSubjectId === 'eng' || rawSubjectId === 'pe') {
    return rawSubjectId;
  }
  return 'his';
}

export function ChapterRevisionMistakeWorkspace({
  revisionProgress,
  mistakeBook,
  pyqProgress,
  grammarProgress,
  pyqScores,
  onToggleTopic,
  onSetChapterTopicsDone,
  onToggleReRevisionChapter,
  onUpdateChapterNote,
  onAddManualMistake,
  onToggleManualMistakeResolved,
  onDeleteManualMistake,
  onToggleAutoMistakeResolved,
  onClearPyqMcqToRetry,
  onClearGrammarQuizToRetry,
  onClearSubjectiveFlag,
}: ChapterRevisionMistakeWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('chapters');
  const [selectedSubject, setSelectedSubject] = useState<'all' | ArtsSubjectId>('all');
  const [chapterStatusFilter, setChapterStatusFilter] = useState<ChapterStatusFilter>('all');
  const [chapterSearch, setChapterSearch] = useState('');
  const [expandedChapterIds, setExpandedChapterIds] = useState<Record<string, boolean>>({
    'his-t1': true,
    'pol-b1-1': true,
    'geo-b1-1': true,
    'eng-read': true,
    'pe-u1': true,
  });

  // Mistake Book State
  const [mistakeSourceFilter, setMistakeSourceFilter] = useState<MistakeSourceFilter>('all');
  const [mistakeStatusFilter, setMistakeStatusFilter] = useState<MistakeStatusFilter>('active');
  const [mistakeSearch, setMistakeSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Add Mistake Form Fields
  const [formSubjectId, setFormSubjectId] = useState<ArtsSubjectId>('his');
  const [formChapterName, setFormChapterName] = useState<string>(
    REVISION_CHAPTERS.find((c) => c.subjectId === 'his')?.title ?? ''
  );
  const [formTag, setFormTag] = useState<string>(MISTAKE_TAGS[0]);
  const [formSeverity, setFormSeverity] = useState<MistakeSeverity>('high');
  const [formMistakeText, setFormMistakeText] = useState('');
  const [formCorrectFix, setFormCorrectFix] = useState('');

  const checkedSet = useMemo(
    () => new Set(revisionProgress.checkedTopicIds),
    [revisionProgress.checkedTopicIds]
  );
  const reRevisionSet = useMemo(
    () => new Set(revisionProgress.reRevisionChapterIds),
    [revisionProgress.reRevisionChapterIds]
  );
  const resolvedAutoSet = useMemo(
    () => new Set(mistakeBook.resolvedAutoIds),
    [mistakeBook.resolvedAutoIds]
  );

  // Build Auto-Fetched Mistakes across PYQ Bank MCQs, Grammar Lab, and Solver Logs
  const autoMistakes = useMemo<UnifiedAutoMistakeItem[]>(() => {
    const items: UnifiedAutoMistakeItem[] = [];
    const artsPapers = BOARD_PYQ_PAPERS_BY_STREAM.arts ?? [];

    // 1. Missed Board PYQ MCQs
    for (const paper of artsPapers) {
      const subjId = mapSubjectIdSafe(paper.subjectKey);
      for (const q of paper.questions) {
        if (q.type !== 'mcq' || !q.options || typeof q.correctOptionIndex !== 'number') continue;
        const ans = pyqProgress.mcqAnswers[q.id];
        if (!ans || ans.isCorrect) continue;
        const autoId = `pyq-mcq:${q.id}`;
        const pickedLabel = `${String.fromCharCode(65 + ans.selectedIndex)}. ${q.options[ans.selectedIndex] ?? 'Selected option'}`;
        const rightLabel = `${String.fromCharCode(65 + q.correctOptionIndex)}. ${q.options[q.correctOptionIndex] ?? ''}`;
        items.push({
          autoId,
          source: 'pyq-mcq',
          sourceLabel: 'PYQ MCQ Miss',
          subjectId: subjId,
          subjectName: paper.name,
          chapterName: q.chapter,
          metaLine: `${paper.name} (${paper.code}) · ${q.pyqYear} · ${q.chapter}`,
          promptOrTitle: q.prompt,
          whatWentWrong: `You chose: ${pickedLabel}`,
          correctFix: `Correct: ${rightLabel} — ${q.explanation}`,
          resolved: resolvedAutoSet.has(autoId),
          retryQuestionId: q.id,
        });
      }
    }

    // 1b. Missed 1,000+ MCQ Mega Drill Questions
    for (const mq of MCQ_1000_BANK) {
      const ans = pyqProgress.mcqAnswers[mq.id];
      if (!ans || ans.isCorrect) continue;
      const autoId = `pyq-mcq:${mq.id}`;
      const pickedLabel = `${String.fromCharCode(65 + ans.selectedIndex)}. ${mq.options[ans.selectedIndex] ?? 'Selected option'}`;
      const rightLabel = `${String.fromCharCode(65 + mq.correctOptionIndex)}. ${mq.options[mq.correctOptionIndex] ?? ''}`;
      items.push({
        autoId,
        source: 'pyq-mcq',
        sourceLabel: '1,000 MCQ Miss',
        subjectId: mq.subjectId,
        subjectName: mq.subjectName,
        chapterName: mq.chapter,
        metaLine: `${mq.subjectName} (${mq.subjectCode}) · #${mq.number} · ${mq.pyqYear} · ${mq.chapter}`,
        promptOrTitle: mq.prompt,
        whatWentWrong: `You chose: ${pickedLabel}`,
        correctFix: `Correct: ${rightLabel} — ${mq.explanation}`,
        resolved: resolvedAutoSet.has(autoId),
        retryQuestionId: mq.id,
      });
    }

    // 1c. Flagged 1,000+ Subjective Bank Questions
    const subjFlagSet = new Set(pyqProgress.subjectiveNeedsRevisionIds ?? []);
    if (subjFlagSet.size > 0) {
      for (const sq of SUBJECTIVE_1000_BANK) {
        if (!subjFlagSet.has(sq.id)) continue;
        const autoId = `pyq-subj:${sq.id}`;
        const savedDraft = pyqProgress.notes[sq.id]?.trim();
        items.push({
          autoId,
          source: 'pyq-subj',
          sourceLabel: 'Subjective Flag',
          subjectId: sq.subjectId,
          subjectName: sq.subjectName,
          chapterName: sq.chapter,
          metaLine: `${sq.subjectName} (${sq.subjectCode}) · #${sq.number} · ${sq.marks}M · ${sq.pyqYear} · ${sq.chapter}`,
          promptOrTitle: sq.prompt,
          whatWentWrong: savedDraft
            ? `Your draft note: ${savedDraft}`
            : 'Flagged as “Needs Revision” in the 1,000+ Subjective Drill.',
          correctFix: `Marking Scheme: ${sq.markingPoints.join(' · ')} — ${sq.modelAnswer}`,
          resolved: resolvedAutoSet.has(autoId),
          retryQuestionId: sq.id,
        });
      }
    }

    // 2. Missed Grammar Lab Quiz Questions
    for (const gq of GRAMMAR_QUIZ_QUESTIONS) {
      const ans = grammarProgress.quizAnswers[gq.id];
      if (!ans || ans.isCorrect) continue;
      const autoId = `grammar:${gq.id}`;
      const picked = `${String.fromCharCode(65 + ans.selectedIndex)}. ${gq.options[ans.selectedIndex] ?? ''}`;
      const right = `${String.fromCharCode(65 + gq.correctIndex)}. ${gq.options[gq.correctIndex] ?? ''}`;
      items.push({
        autoId,
        source: 'grammar',
        sourceLabel: 'Grammar Lab Miss',
        subjectId: 'eng',
        subjectName: 'English Elective',
        chapterName: `Applied Grammar · ${gq.tag}`,
        metaLine: `English Elective (001) · ${gq.tag}`,
        promptOrTitle: gq.prompt,
        whatWentWrong: `You chose: ${picked}`,
        correctFix: `Correct: ${right} — ${gq.explanation}`,
        resolved: resolvedAutoSet.has(autoId),
        retryQuestionId: gq.id,
      });
    }

    // 3. Paper Solver Logs with Weak Chapters or Mistake Notes
    for (const log of pyqScores) {
      if (log.weakChapters.length === 0 && !log.mistakesNote.trim()) continue;
      const autoId = `solver-log:${log.id}`;
      const subjId = mapSubjectIdSafe(log.subjectId);
      items.push({
        autoId,
        source: 'solver-log',
        sourceLabel: 'PYQ Paper Weak Spot',
        subjectId: subjId,
        subjectName: log.subjectName,
        chapterName: log.weakChapters.join(', ') || 'General Paper Errors',
        metaLine: `${log.subjectName} (${log.subjectCode}) · ${log.paperCode} · ${log.dateISO} · Score ${log.marksObtained}/${log.maxMarks} (${log.percent}%)`,
        promptOrTitle:
          log.weakChapters.length > 0
            ? `Weak Areas: ${log.weakChapters.join(', ')}`
            : `${log.paperCode} Self-Evaluation Note`,
        whatWentWrong: log.mistakesNote.trim() || 'Tagged as weak area in timed PYQ log.',
        correctFix: 'Re-revise marked sub-topics and verify CBSE Marking Scheme keywords.',
        resolved: resolvedAutoSet.has(autoId),
      });
    }

    return items;
  }, [
    pyqProgress.mcqAnswers,
    pyqProgress.subjectiveNeedsRevisionIds,
    pyqProgress.notes,
    grammarProgress.quizAnswers,
    pyqScores,
    resolvedAutoSet,
  ]);

  // Overall Chapterwise Stats
  const syllabusStats = useMemo(() => {
    let totalTopics = 0;
    let checkedTopics = 0;
    let completedChapters = 0;
    let reReviseChapters = 0;

    const perSubject: Record<
      ArtsSubjectId,
      { totalTopics: number; checkedTopics: number; percent: number; totalChapters: number; completedChapters: number }
    > = {
      his: { totalTopics: 0, checkedTopics: 0, percent: 0, totalChapters: 0, completedChapters: 0 },
      pol: { totalTopics: 0, checkedTopics: 0, percent: 0, totalChapters: 0, completedChapters: 0 },
      geo: { totalTopics: 0, checkedTopics: 0, percent: 0, totalChapters: 0, completedChapters: 0 },
      eng: { totalTopics: 0, checkedTopics: 0, percent: 0, totalChapters: 0, completedChapters: 0 },
      pe: { totalTopics: 0, checkedTopics: 0, percent: 0, totalChapters: 0, completedChapters: 0 },
    };

    for (const ch of REVISION_CHAPTERS) {
      const chTotal = ch.topics.length;
      const chDone = ch.topics.filter((t) => checkedSet.has(t.id)).length;
      totalTopics += chTotal;
      checkedTopics += chDone;
      perSubject[ch.subjectId].totalTopics += chTotal;
      perSubject[ch.subjectId].checkedTopics += chDone;
      perSubject[ch.subjectId].totalChapters += 1;

      if (chDone === chTotal && chTotal > 0) {
        completedChapters += 1;
        perSubject[ch.subjectId].completedChapters += 1;
      }
      if (reRevisionSet.has(ch.id)) {
        reReviseChapters += 1;
      }
    }

    let subjectsReady = 0;
    for (const s of REVISION_SUBJECTS) {
      const bucket = perSubject[s.id];
      bucket.percent =
        bucket.totalTopics > 0 ? Math.round((bucket.checkedTopics / bucket.totalTopics) * 100) : 0;
      if (bucket.percent >= 80) subjectsReady += 1;
    }

    const overallPercent = totalTopics > 0 ? Math.round((checkedTopics / totalTopics) * 100) : 0;

    return {
      totalTopics,
      checkedTopics,
      overallPercent,
      totalChapters: REVISION_CHAPTERS.length,
      completedChapters,
      reReviseChapters,
      subjectsReady,
      perSubject,
    };
  }, [checkedSet, reRevisionSet]);

  // Combined Mistake Book Stats
  const mistakeStats = useMemo(() => {
    const activeManual = mistakeBook.manualEntries.filter((m) => !m.resolved).length;
    const resolvedManual = mistakeBook.manualEntries.length - activeManual;
    const activeAuto = autoMistakes.filter((a) => !a.resolved).length;
    const resolvedAuto = autoMistakes.length - activeAuto;
    return {
      totalActive: activeManual + activeAuto,
      totalResolved: resolvedManual + resolvedAuto,
      totalAll: mistakeBook.manualEntries.length + autoMistakes.length,
      activeManual,
      activeAuto,
    };
  }, [mistakeBook.manualEntries, autoMistakes]);

  // Filtered Chapters for Tab 1
  const filteredChapters = useMemo(() => {
    const query = chapterSearch.trim().toLowerCase();
    return REVISION_CHAPTERS.filter((ch) => {
      if (selectedSubject !== 'all' && ch.subjectId !== selectedSubject) return false;
      const doneCount = ch.topics.filter((t) => checkedSet.has(t.id)).length;
      const isDone = doneCount === ch.topics.length;
      const isReRevise = reRevisionSet.has(ch.id);

      if (chapterStatusFilter === 'done' && !isDone) return false;
      if (chapterStatusFilter === 'pending' && isDone) return false;
      if (chapterStatusFilter === 're-revise' && !isReRevise) return false;

      if (query) {
        const hay = `${ch.chapterLabel} ${ch.title} ${ch.bookName} ${ch.topics
          .map((t) => `${t.title} ${t.focusHint}`)
          .join(' ')}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [selectedSubject, chapterStatusFilter, chapterSearch, checkedSet, reRevisionSet]);

  // Group filtered chapters by Subject + Book
  const groupedChapters = useMemo(() => {
    type ChapterGroup = {
      key: string;
      subjectId: ArtsSubjectId;
      bookName: string;
      chapters: RevisionChapter[];
    };
    const groups: ChapterGroup[] = [];
    const map = new Map<string, ChapterGroup>();

    for (const ch of filteredChapters) {
      const key = `${ch.subjectId}::${ch.bookName}`;
      let g = map.get(key);
      if (!g) {
        g = { key, subjectId: ch.subjectId, bookName: ch.bookName, chapters: [] };
        map.set(key, g);
        groups.push(g);
      }
      g.chapters.push(ch);
    }
    return groups;
  }, [filteredChapters]);

  // Filtered Mistake Items for Tab 2
  const filteredManualMistakes = useMemo(() => {
    if (mistakeSourceFilter !== 'all' && mistakeSourceFilter !== 'manual') return [];
    const q = mistakeSearch.trim().toLowerCase();
    return mistakeBook.manualEntries.filter((m) => {
      if (selectedSubject !== 'all' && m.subjectId !== selectedSubject) return false;
      if (mistakeStatusFilter === 'active' && m.resolved) return false;
      if (mistakeStatusFilter === 'resolved' && !m.resolved) return false;
      if (q) {
        const hay = `${m.chapterName} ${m.mistakeText} ${m.correctFix} ${m.tag}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    mistakeBook.manualEntries,
    mistakeSourceFilter,
    selectedSubject,
    mistakeStatusFilter,
    mistakeSearch,
  ]);

  const filteredAutoMistakes = useMemo(() => {
    if (mistakeSourceFilter === 'manual') return [];
    const q = mistakeSearch.trim().toLowerCase();
    return autoMistakes.filter((a) => {
      if (mistakeSourceFilter !== 'all' && a.source !== mistakeSourceFilter) return false;
      if (selectedSubject !== 'all' && a.subjectId !== selectedSubject) return false;
      if (mistakeStatusFilter === 'active' && a.resolved) return false;
      if (mistakeStatusFilter === 'resolved' && !a.resolved) return false;
      if (q) {
        const hay = `${a.chapterName} ${a.promptOrTitle} ${a.whatWentWrong} ${a.correctFix} ${a.metaLine}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [autoMistakes, mistakeSourceFilter, selectedSubject, mistakeStatusFilter, mistakeSearch]);

  const chaptersForFormSubject = useMemo(
    () => REVISION_CHAPTERS.filter((c) => c.subjectId === formSubjectId),
    [formSubjectId]
  );

  const handleOpenAddMistakeForChapter = (subjectId: ArtsSubjectId, chapterTitle: string) => {
    setFormSubjectId(subjectId);
    setFormChapterName(chapterTitle);
    setShowAddForm(true);
    setActiveTab('mistakes');
  };

  const handleFormSubjectChange = (nextSubj: ArtsSubjectId) => {
    setFormSubjectId(nextSubj);
    const firstCh = REVISION_CHAPTERS.find((c) => c.subjectId === nextSubj);
    setFormChapterName(firstCh?.title ?? '');
  };

  const handleSubmitManualMistake = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formMistakeText.trim()) return;
    const entry: ManualMistakeEntry = {
      id: `mm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      subjectId: formSubjectId,
      chapterName: formChapterName.trim() || 'General Revision',
      mistakeText: formMistakeText.trim(),
      correctFix: formCorrectFix.trim() || 'Review NCERT explanation & marking scheme keywords.',
      severity: formSeverity,
      tag: formTag,
      resolved: false,
      createdAtISO: getTodayLocalISO(),
    };
    onAddManualMistake(entry);
    setFormMistakeText('');
    setFormCorrectFix('');
    setShowAddForm(false);
  };

  const toggleExpandChapter = (id: string) => {
    setExpandedChapterIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleExpandCollapseAll = () => {
    const anyCollapsed = filteredChapters.some((c) => !expandedChapterIds[c.id]);
    const next: Record<string, boolean> = { ...expandedChapterIds };
    for (const c of filteredChapters) {
      next[c.id] = anyCollapsed;
    }
    setExpandedChapterIds(next);
  };

  return (
    <div className="space-y-6">
      {/* 1. Hero & 4 KPI Cards */}
      <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] p-5 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A1222] dark:text-[#E5C158]">
              <BookMarked className="w-3.5 h-3.5" />
              <span>Arts Syllabus Tracker &amp; Error Audit</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              Chapterwise Topics &amp; Mistake Book
            </h1>
            <p className="text-xs sm:text-sm text-[#5C3B40] dark:text-[#D5BFA8]">
              Check off every CBSE Class 12 Arts chapter sub-topic as you revise, and fix auto-synced PYQ, Grammar &amp; self-logged mistakes in one notebook.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowAddForm(true);
              setActiveTab('mistakes');
            }}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Log New Mistake</span>
          </button>
        </div>

        {/* 4 KPI Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] p-3.5 space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8]">
              Topics Revised
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono tabular-nums text-2xl font-bold text-[#7A1222] dark:text-[#E5C158]">
                {syllabusStats.overallPercent}%
              </span>
              <span className="text-xs font-mono tabular-nums text-[#5C3B40] dark:text-[#C5AE98]">
                {syllabusStats.checkedTopics}/{syllabusStats.totalTopics}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#EFE5D7] dark:bg-[#3A0A12] overflow-hidden">
              <div
                className="h-full bg-[#7A1222] dark:bg-[#E5C158] transition-all duration-300"
                style={{ width: `${syllabusStats.overallPercent}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] p-3.5 space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8]">
              Chapters Complete
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono tabular-nums text-2xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                {syllabusStats.completedChapters}
              </span>
              <span className="text-xs font-mono tabular-nums text-[#5C3B40] dark:text-[#C5AE98]">
                / {syllabusStats.totalChapters} chs
              </span>
            </div>
            <div className="text-[11px] text-[#5C3B40] dark:text-[#D5BFA8]">
              {syllabusStats.reReviseChapters} flagged for re-revision
            </div>
          </div>

          <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] p-3.5 space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8]">
              Mistakes To Fix
            </div>
            <div className="flex items-baseline gap-2">
              <span
                className={`font-mono tabular-nums text-2xl font-bold ${
                  mistakeStats.totalActive > 0
                    ? 'text-rose-700 dark:text-rose-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {mistakeStats.totalActive}
              </span>
              <span className="text-xs font-mono tabular-nums text-[#5C3B40] dark:text-[#C5AE98]">
                open
              </span>
            </div>
            <div className="text-[11px] text-[#5C3B40] dark:text-[#D5BFA8]">
              {mistakeStats.activeAuto} auto-synced · {mistakeStats.activeManual} manual
            </div>
          </div>

          <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] p-3.5 space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8]">
              Mistakes Mastered
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono tabular-nums text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                {mistakeStats.totalResolved}
              </span>
              <span className="text-xs font-mono tabular-nums text-[#5C3B40] dark:text-[#C5AE98]">
                / {mistakeStats.totalAll} total
              </span>
            </div>
            <div className="text-[11px] text-[#5C3B40] dark:text-[#D5BFA8]">
              {syllabusStats.subjectsReady}/5 subjects &ge;80% revised
            </div>
          </div>
        </div>

        {/* Subject Filter Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedSubject('all')}
            className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              selectedSubject === 'all'
                ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#1F080C] dark:text-[#FBF5E9]'
            }`}
          >
            All 5 Subjects ({syllabusStats.overallPercent}%)
          </button>

          {REVISION_SUBJECTS.map((subj) => {
            const stat = syllabusStats.perSubject[subj.id];
            const isSelected = selectedSubject === subj.id;
            return (
              <button
                key={subj.id}
                type="button"
                onClick={() => setSelectedSubject(subj.id)}
                className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors flex items-center gap-2 ${
                  isSelected
                    ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                    : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#1F080C] dark:text-[#FBF5E9] hover:border-[#7A1222]/50 dark:hover:border-[#E5C158]/50'
                }`}
              >
                <span>{subj.shortName}</span>
                <span
                  className={`font-mono tabular-nums text-[11px] ${
                    isSelected ? 'opacity-90' : 'text-[#7A1222] dark:text-[#E5C158]'
                  }`}
                >
                  {stat.checkedTopics}/{stat.totalTopics}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Mode Switcher: 1. Chapterwise Topics vs 2. Mistake Book */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-1.5 rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B]">
        <button
          type="button"
          onClick={() => setActiveTab('chapters')}
          className={`min-h-[46px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'chapters'
              ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
              : 'text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
          }`}
        >
          <Layers className="w-4 h-4 shrink-0" />
          <span>
            1. Chapterwise &amp; Topicwise Revision ({syllabusStats.checkedTopics}/{syllabusStats.totalTopics})
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('mistakes')}
          className={`min-h-[46px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'mistakes'
              ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
              : 'text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
          }`}
        >
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            2. Mistake Book ({mistakeStats.totalActive} To Fix · {mistakeStats.totalResolved} Mastered)
          </span>
        </button>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: CHAPTERWISE & TOPICWISE REVISION TRACKER                       */}
      {/* ===================================================================== */}
      {activeTab === 'chapters' && (
        <div className="space-y-5">
          {/* Controls Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {(
                [
                  { id: 'all', label: `All Chapters (${syllabusStats.totalChapters})` },
                  { id: 'pending', label: 'To Revise' },
                  { id: 're-revise', label: `Re-Revision (${syllabusStats.reReviseChapters})` },
                  { id: 'done', label: `Done (${syllabusStats.completedChapters})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setChapterStatusFilter(f.id)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    chapterStatusFilter === f.id
                      ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                      : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] text-[#5C3B40] dark:text-[#D5BFA8]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-[#5C3B40] dark:text-[#D5BFA8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={chapterSearch}
                  onChange={(e) => setChapterSearch(e.target.value)}
                  placeholder="Search chapter or topic..."
                  className="w-full min-h-[40px] pl-9 pr-3 py-1.5 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9] placeholder:text-[#5C3B40]/60 dark:placeholder:text-[#D5BFA8]/50 focus:outline-none focus:border-[#7A1222] dark:focus:border-[#E5C158]"
                />
              </div>

              <button
                type="button"
                onClick={handleExpandCollapseAll}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] hover:bg-[#FAF7F2] dark:hover:bg-[#3A0A12] text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {filteredChapters.some((c) => !expandedChapterIds[c.id])
                  ? 'Expand All'
                  : 'Collapse All'}
              </button>
            </div>
          </div>

          {groupedChapters.length === 0 ? (
            <div className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
                No chapters match this filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedSubject('all');
                  setChapterStatusFilter('all');
                  setChapterSearch('');
                }}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306] text-xs font-semibold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {groupedChapters.map((group) => (
                <section key={group.key} className="space-y-3">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <h2 className="text-xs sm:text-sm font-bold uppercase tracking-[0.12em] text-[#7A1222] dark:text-[#E5C158]">
                      {SUBJECT_NAME_MAP[group.subjectId]} · {group.bookName}
                    </h2>
                    <span className="text-xs font-mono tabular-nums text-[#5C3B40] dark:text-[#D5BFA8]">
                      {group.chapters.length} chapter{group.chapters.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {group.chapters.map((ch) => {
                      const topicIds = ch.topics.map((t) => t.id);
                      const doneCount = ch.topics.filter((t) => checkedSet.has(t.id)).length;
                      const allDone = doneCount === ch.topics.length;
                      const pct = Math.round((doneCount / ch.topics.length) * 100);
                      const isExpanded = Boolean(expandedChapterIds[ch.id]);
                      const isReRevise = reRevisionSet.has(ch.id);
                      const chNote = revisionProgress.chapterNotes[ch.id] ?? '';

                      return (
                        <article
                          key={ch.id}
                          className={`rounded-2xl border transition-colors ${
                            isReRevise
                              ? 'border-amber-500/60 bg-white dark:bg-[#24060B]'
                              : allDone
                              ? 'border-emerald-600/40 bg-white dark:bg-[#24060B]'
                              : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B]'
                          }`}
                        >
                          {/* Chapter Header */}
                          <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => toggleExpandChapter(ch.id)}
                              className="text-left flex-1 min-w-0 cursor-pointer group"
                            >
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7A1222] dark:text-[#E5C158]">
                                <span>{ch.chapterLabel}</span>
                                <span>·</span>
                                <span className="font-mono tabular-nums">{ch.weightageHint}</span>
                                {isReRevise && (
                                  <>
                                    <span>·</span>
                                    <span className="text-amber-700 dark:text-amber-300 font-bold">
                                      Needs Re-Revision
                                    </span>
                                  </>
                                )}
                              </div>
                              <div className="mt-1 flex items-center gap-2">
                                <h3 className="text-sm sm:text-base font-bold text-[#1F080C] dark:text-[#FBF5E9] group-hover:text-[#7A1222] dark:group-hover:text-[#E5C158] transition-colors">
                                  {ch.title}
                                </h3>
                                {isExpanded ? (
                                  <ChevronUp className="w-4 h-4 text-[#5C3B40] dark:text-[#D5BFA8] shrink-0" />
                                ) : (
                                  <ChevronDown className="w-4 h-4 text-[#5C3B40] dark:text-[#D5BFA8] shrink-0" />
                                )}
                              </div>
                            </button>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <span className="text-xs font-mono tabular-nums font-bold text-[#1F080C] dark:text-[#FBF5E9] mr-1">
                                {doneCount}/{ch.topics.length} ({pct}%)
                              </span>

                              <button
                                type="button"
                                onClick={() => onSetChapterTopicsDone(topicIds, !allDone)}
                                className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                                  allDone
                                    ? 'border-emerald-600 bg-emerald-600 text-white'
                                    : 'border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-[#1F080C] dark:text-[#FBF5E9] hover:border-emerald-600/60'
                                }`}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{allDone ? 'Revised' : 'Mark Done'}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => onToggleReRevisionChapter(ch.id)}
                                aria-pressed={isReRevise}
                                title="Flag chapter for another revision pass"
                                className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                                  isReRevise
                                    ? 'border-amber-600 bg-amber-500/15 text-amber-800 dark:text-amber-300'
                                    : 'border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-[#5C3B40] dark:text-[#D5BFA8]'
                                }`}
                              >
                                <Flag className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Re-Revise</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleOpenAddMistakeForChapter(ch.subjectId, ch.title)}
                                className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#7A1222]/35 dark:border-[#D4AF37]/35 bg-[#FAF7F2] dark:bg-[#160306] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] text-[#7A1222] dark:text-[#E5C158] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Mistake</span>
                              </button>
                            </div>
                          </div>

                          {/* Expandable Sub-Topics & Chapter Note */}
                          {isExpanded && (
                            <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-2 border-t border-[#EFE5D7] dark:border-[#D4AF37]/15 space-y-3">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                {ch.topics.map((topic) => {
                                  const checked = checkedSet.has(topic.id);
                                  return (
                                    <button
                                      key={topic.id}
                                      type="button"
                                      role="checkbox"
                                      aria-checked={checked}
                                      onClick={() => onToggleTopic(topic.id)}
                                      className={`min-h-[54px] p-3 rounded-xl border text-left flex items-start gap-3 transition-colors cursor-pointer ${
                                        checked
                                          ? 'border-emerald-500/40 bg-emerald-500/10 text-[#1F080C] dark:text-[#FBF5E9]'
                                          : 'border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2]/60 dark:bg-[#160306]/70 hover:bg-[#FAF7F2] dark:hover:bg-[#3A0A12]/50 text-[#1F080C] dark:text-[#FBF5E9]'
                                      }`}
                                    >
                                      <span
                                        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                                          checked
                                            ? 'border-emerald-600 bg-emerald-600 text-white'
                                            : 'border-[#B9A38A] dark:border-[#D4AF37]/50 bg-white dark:bg-[#24060B]'
                                        }`}
                                      >
                                        {checked && <Check className="w-3.5 h-3.5" strokeWidth={2.75} />}
                                      </span>
                                      <div className="min-w-0 space-y-0.5">
                                        <div
                                          className={`text-xs sm:text-sm font-semibold leading-snug ${
                                            checked ? 'line-through opacity-75' : ''
                                          }`}
                                        >
                                          {topic.title}
                                        </div>
                                        <div className="text-[11px] text-[#5C3B40] dark:text-[#D5BFA8] leading-snug">
                                          {topic.focusHint}
                                        </div>
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>

                              <div className="space-y-1 pt-1">
                                <label
                                  htmlFor={`note-${ch.id}`}
                                  className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8]"
                                >
                                  Quick Revision Note / Page Reference
                                </label>
                                <input
                                  id={`note-${ch.id}`}
                                  type="text"
                                  value={chNote}
                                  onChange={(e) => onUpdateChapterNote(ch.id, e.target.value)}
                                  placeholder="Add NCERT page numbers, key dates, or things to revise before exam..."
                                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2]/60 dark:bg-[#160306] text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9] placeholder:text-[#5C3B40]/60 dark:placeholder:text-[#D5BFA8]/50 focus:outline-none focus:border-[#7A1222] dark:focus:border-[#E5C158]"
                                />
                              </div>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: MISTAKE BOOK (AUTO-SYNCED + MANUAL)                            */}
      {/* ===================================================================== */}
      {activeTab === 'mistakes' && (
        <div className="space-y-5">
          {/* Manual Mistake Composer (Collapsible) */}
          <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                  Personal Mistake Notebook &amp; Auto-Synced Errors
                </h2>
                <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                  Missed MCQs from Board PYQs, Grammar Lab misses, and timed paper weak-chapter notes sync here automatically. Add your own mock or copy mistakes anytime.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddForm((v) => !v)}
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>{showAddForm ? 'Close Form' : 'Add Mistake Entry'}</span>
              </button>
            </div>

            {showAddForm && (
              <form
                onSubmit={handleSubmitManualMistake}
                className="pt-4 border-t border-[#EFE5D7] dark:border-[#D4AF37]/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
              >
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8] mb-1">
                    Subject
                  </label>
                  <select
                    value={formSubjectId}
                    onChange={(e) => handleFormSubjectChange(e.target.value as ArtsSubjectId)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9]"
                  >
                    {REVISION_SUBJECTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8] mb-1">
                    Chapter / Unit
                  </label>
                  <select
                    value={formChapterName}
                    onChange={(e) => setFormChapterName(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9]"
                  >
                    {chaptersForFormSubject.map((c) => (
                      <option key={c.id} value={c.title}>
                        {c.chapterLabel}: {c.title}
                      </option>
                    ))}
                    <option value="Full Syllabus / Mixed">Full Syllabus / Mixed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8] mb-1">
                    Error Category
                  </label>
                  <select
                    value={formTag}
                    onChange={(e) => setFormTag(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9]"
                  >
                    {MISTAKE_TAGS.map((tag) => (
                      <option key={tag} value={tag}>
                        {tag}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8] mb-1">
                    Priority
                  </label>
                  <select
                    value={formSeverity}
                    onChange={(e) => setFormSeverity(e.target.value as MistakeSeverity)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9]"
                  >
                    <option value="high">High (Lost 3+ marks / Frequent)</option>
                    <option value="medium">Medium (Needs careful check)</option>
                    <option value="low">Low (Silly slip)</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8] mb-1">
                    What Went Wrong / Exam Trap
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={formMistakeText}
                    onChange={(e) => setFormMistakeText(e.target.value)}
                    placeholder="e.g., Confused Kolkhoz (Soviet collective farming) with Denmark cooperative farming, or missed Special Seeding bye rule..."
                    className="w-full px-3 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8] mb-1">
                    Correct Concept / Board Value-Point Fix
                  </label>
                  <textarea
                    rows={2}
                    value={formCorrectFix}
                    onChange={(e) => setFormCorrectFix(e.target.value)}
                    placeholder="e.g., Collective farming (Kolkhoz) pooled land under state targets; Cooperative kept private farmer ownership with shared inputs."
                    className="w-full px-3 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9]"
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="min-h-[40px] px-4 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="min-h-[40px] px-5 py-2 rounded-xl bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306] text-xs font-bold cursor-pointer"
                  >
                    Save to Mistake Book
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Filters Row */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All Sources' },
                  { id: 'manual', label: `Manual (${mistakeBook.manualEntries.length})` },
                  { id: 'pyq-mcq', label: 'PYQ MCQs' },
                  { id: 'pyq-subj', label: 'Subjective Flags' },
                  { id: 'grammar', label: 'Grammar Lab' },
                  { id: 'solver-log', label: 'Paper Logs' },
                ] as const
              ).map((src) => (
                <button
                  key={src.id}
                  type="button"
                  onClick={() => setMistakeSourceFilter(src.id)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                    mistakeSourceFilter === src.id
                      ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                      : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] text-[#5C3B40] dark:text-[#D5BFA8]'
                  }`}
                >
                  {src.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-1">
                {(
                  [
                    { id: 'active', label: `Needs Fix (${mistakeStats.totalActive})` },
                    { id: 'resolved', label: `Mastered (${mistakeStats.totalResolved})` },
                    { id: 'all', label: 'All' },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setMistakeStatusFilter(st.id)}
                    className={`min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      mistakeStatusFilter === st.id
                        ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                        : 'text-[#5C3B40] dark:text-[#D5BFA8]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <div className="relative flex-1 sm:w-56">
                <Search className="w-4 h-4 text-[#5C3B40] dark:text-[#D5BFA8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={mistakeSearch}
                  onChange={(e) => setMistakeSearch(e.target.value)}
                  placeholder="Search mistakes..."
                  className="w-full min-h-[40px] pl-9 pr-3 py-1.5 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9] focus:outline-none focus:border-[#7A1222] dark:focus:border-[#E5C158]"
                />
              </div>
            </div>
          </div>

          {/* Mistake Cards Feed */}
          {filteredManualMistakes.length === 0 && filteredAutoMistakes.length === 0 ? (
            <div className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-8 text-center space-y-2">
              <Sparkles className="w-6 h-6 mx-auto text-[#7A1222] dark:text-[#E5C158]" />
              <p className="text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                {mistakeStatusFilter === 'active'
                  ? 'Zero open mistakes matching these filters!'
                  : 'No mistake entries found here.'}
              </p>
              <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8] max-w-md mx-auto">
                Any wrong MCQ in Board PYQs, Grammar Lab error, or weak-chapter solver note will appear here automatically—or click “Add Mistake Entry” to record one manually.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {/* Manual Mistake Book Entries */}
              {filteredManualMistakes.map((entry) => {
                const subjLabel = SUBJECT_NAME_MAP[mapSubjectIdSafe(entry.subjectId)];
                const sevColor =
                  entry.severity === 'high'
                    ? 'text-rose-700 dark:text-rose-400'
                    : entry.severity === 'medium'
                    ? 'text-amber-700 dark:text-amber-300'
                    : 'text-[#5C3B40] dark:text-[#D5BFA8]';

                return (
                  <article
                    key={entry.id}
                    className={`rounded-2xl border p-4 sm:p-5 space-y-3 transition-colors ${
                      entry.resolved
                        ? 'border-emerald-600/35 bg-white/75 dark:bg-[#24060B]/70'
                        : 'border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.1em]">
                        <span className="text-[#7A1222] dark:text-[#E5C158]">
                          Manual Note · {subjLabel}
                        </span>
                        <span className="text-[#5C3B40] dark:text-[#C5AE98]">·</span>
                        <span className={sevColor}>{entry.severity} priority</span>
                        <span className="text-[#5C3B40] dark:text-[#C5AE98]">·</span>
                        <span className="text-[#5C3B40] dark:text-[#D5BFA8]">{entry.tag}</span>
                        <span className="text-[#5C3B40] dark:text-[#C5AE98]">·</span>
                        <span className="font-mono text-[#5C3B40] dark:text-[#C5AE98]">
                          {entry.createdAtISO}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleManualMistakeResolved(entry.id)}
                          className={`min-h-[36px] px-3 py-1 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                            entry.resolved
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-[#1F080C] dark:text-[#FBF5E9]'
                          }`}
                        >
                          {entry.resolved ? (
                            <>
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Mastered (Re-open)</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Mark Mastered</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          aria-label="Delete mistake entry"
                          onClick={() => onDeleteManualMistake(entry.id)}
                          className="min-h-[36px] min-w-[36px] px-2.5 py-1 rounded-xl border border-rose-300 dark:border-rose-500/35 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="text-xs font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                      Chapter: {entry.chapterName}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="rounded-xl border border-rose-500/30 bg-rose-500/8 p-3 space-y-1">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                          What Went Wrong
                        </div>
                        <p className="text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9] leading-relaxed">
                          {entry.mistakeText}
                        </p>
                      </div>

                      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-3 space-y-1">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                          Correct Concept / Value-Point Fix
                        </div>
                        <p className="text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9] leading-relaxed">
                          {entry.correctFix}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}

              {/* Auto-Synced Mistakes from PYQ Bank, Grammar Lab, and Solver Logs */}
              {filteredAutoMistakes.map((item) => (
                <article
                  key={item.autoId}
                  className={`rounded-2xl border p-4 sm:p-5 space-y-3 transition-colors ${
                    item.resolved
                      ? 'border-emerald-600/35 bg-white/75 dark:bg-[#24060B]/70'
                      : 'border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7A1222] dark:text-[#E5C158]">
                      Auto-Synced · {item.sourceLabel} · {item.metaLine}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {item.retryQuestionId && (item.source !== 'pyq-subj' || onClearSubjectiveFlag) && (
                        <button
                          type="button"
                          onClick={() => {
                            if (item.source === 'pyq-mcq' && item.retryQuestionId) {
                              onClearPyqMcqToRetry(item.retryQuestionId);
                            } else if (item.source === 'pyq-subj' && item.retryQuestionId) {
                              onClearSubjectiveFlag?.(item.retryQuestionId);
                            } else if (item.source === 'grammar' && item.retryQuestionId) {
                              onClearGrammarQuizToRetry(item.retryQuestionId);
                            }
                          }}
                          className="min-h-[36px] px-3 py-1 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>{item.source === 'pyq-subj' ? 'Remove Flag' : 'Reset to Retry'}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onToggleAutoMistakeResolved(item.autoId)}
                        className={`min-h-[36px] px-3 py-1 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                          item.resolved
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-[#1F080C] dark:text-[#FBF5E9]'
                        }`}
                      >
                        {item.resolved ? (
                          <>
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Mastered</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Mark Mastered</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <p className="text-sm sm:text-base font-semibold text-[#1F080C] dark:text-[#FBF5E9] leading-relaxed">
                    {item.promptOrTitle}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="rounded-xl border border-rose-500/30 bg-rose-500/8 p-3 space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                        Mistake / Wrong Pick
                      </div>
                      <p className="text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9] leading-relaxed">
                        {item.whatWentWrong}
                      </p>
                    </div>

                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-3 space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        Correct Rule / Board Explanation
                      </div>
                      <p className="text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9] leading-relaxed">
                        {item.correctFix}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
