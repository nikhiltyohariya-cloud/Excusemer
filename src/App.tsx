import { useEffect, useState } from 'react';
import {
  BookOpen,
  BookOpenCheck,
  CalendarDays,
  FileText,
  Layers,
  LayoutDashboard,
  Menu,
  Moon,
  Sun,
  Timer,
  X,
  Zap,
} from 'lucide-react';
import { CORE_PAPERS, PAPER_BY_ID, megaMockPaper } from './data/papers';
import {
  AttemptRecord,
  GeneratedPaperSet,
  PlannerState,
  QuestionResponse,
  QuestionStats,
  SubjectPaper,
  TestConfig,
  WorkspaceTab,
} from './types';
import { STUDY_NOTES } from './data/studyNotes';
import { QUICK_CAPSULES } from './data/quickCapsules';
import {
  createDefaultPlannerState,
  loadPlannerState,
  savePlannerState,
} from './utils/plannerStorage';
import {
  loadAttempts,
  loadBookmarks,
  loadQuestionStats,
  loadRevisedCapsules,
  loadTheme,
  saveAttempts,
  saveBookmarks,
  saveQuestionStats,
  saveRevisedCapsules,
  saveTheme,
} from './utils/storage';
import {
  generateDynamicPaperSet,
  mergeAttemptIntoQuestionStats,
} from './utils/paperGenerator';
import { computeAttemptSummary, getQuestionsForScope } from './utils/scoring';
import {
  createDefaultPreBoard2Days,
  PreBoardDay,
  VvvSubjectId,
} from './data/preboard2Data';
import {
  GrammarProgressState,
  loadExamConfig,
  loadGrammarProgress,
  loadPreBoardDays,
  loadPyqTally,
  loadStudyStreak,
  PreBoardExamConfig,
  recordStudyActivityToday,
  saveExamConfig,
  saveGrammarProgress,
  savePreBoardDays,
  savePyqTally,
  saveStudyStreak,
  StudyStreakState,
  SubjectPyqTally,
} from './utils/vvvStorage';
import { BoardPapersDashboard } from './components/papers/BoardPapersDashboard';
import { TestConfigModal } from './components/papers/TestConfigModal';
import { ExamArena } from './components/papers/ExamArena';
import { ResultsAnalyticsView } from './components/papers/ResultsAnalyticsView';
import { OfficialBookletModal } from './components/papers/OfficialBookletModal';
import { AttemptHistoryModal } from './components/papers/AttemptHistoryModal';
import { StudyNotesWorkspace } from './components/notes/StudyNotesWorkspace';
import { QuickCapsulesWorkspace } from './components/capsules/QuickCapsulesWorkspace';
import { StudyPlannerWorkspace } from './components/planner/StudyPlannerWorkspace';
import { StudyDashboardWorkspace } from './components/dashboard/StudyDashboardWorkspace';
import {
  StudyPdfExportModal,
  StudyPdfExportPreset,
} from './components/shared/StudyPdfExportModal';
import { SplashScreen } from './components/shared/SplashScreen';
import { PWAInstallButton } from './components/shared/PWAInstallButton';
import { OfflineIndicator } from './components/shared/OfflineIndicator';
import { PomodoroTimerWidget } from './components/shared/PomodoroTimerWidget';
import { StudyTimerWorkspace } from './components/timer/StudyTimerWorkspace';
import { StudyTimerProvider } from './context/StudyTimerContext';
import { VvvDashboardOverview } from './components/vvv/VvvDashboardOverview';
import { PreBoard2PlannerWorkspace } from './components/vvv/PreBoard2PlannerWorkspace';
import { EnglishGrammarWorkspace } from './components/vvv/EnglishGrammarWorkspace';

const DESKTOP_NAV_ITEMS: { id: WorkspaceTab; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'planner', label: 'Study Planner' },
  { id: 'timer', label: 'Study Timer' },
  { id: 'papers', label: 'Board Papers' },
  { id: 'notes', label: 'Study Notes' },
  { id: 'capsules', label: 'Quick Capsules' },
  { id: 'grammar', label: 'Grammar' },
];

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [logoImgError, setLogoImgError] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [workspace, setWorkspace] = useState<WorkspaceTab>('dashboard');
  const [dashboardMode, setDashboardMode] = useState<'analytics' | 'preboard2'>('analytics');
  const [plannerMode, setPlannerMode] = useState<'boards60' | 'preboard2'>('boards60');
  const [showMobileMoreSheet, setShowMobileMoreSheet] = useState(false);

  // Older App Persistent State (localStorage)
  const [plannerState, setPlannerState] = useState<PlannerState>(() => loadPlannerState());
  const [attempts, setAttempts] = useState<AttemptRecord[]>(() => loadAttempts());
  const [bookmarks, setBookmarks] = useState<string[]>(() => loadBookmarks());
  const [revisedCapsules, setRevisedCapsules] = useState<string[]>(() =>
    loadRevisedCapsules()
  );
  const [questionStats, setQuestionStats] = useState<QuestionStats>(() =>
    loadQuestionStats()
  );

  // VENI•VIDI•VECI Pre-Board 2 & Grammar Persistent State (localStorage)
  const [preBoardDays, setPreBoardDays] = useState<PreBoardDay[]>(() => loadPreBoardDays());
  const [examConfig, setExamConfig] = useState<PreBoardExamConfig>(() => loadExamConfig());
  const [streakState, setStreakState] = useState<StudyStreakState>(() => loadStudyStreak());
  const [pyqTally, setPyqTally] = useState<SubjectPyqTally>(() => loadPyqTally());
  const [grammarProgress, setGrammarProgress] = useState<GrammarProgressState>(() =>
    loadGrammarProgress()
  );

  // Board Papers & Export Modal States
  const [configTarget, setConfigTarget] = useState<{
    paper: SubjectPaper;
    chapters?: string[];
    recommendedMinutes?: number;
  } | null>(null);
  const [bookletTarget, setBookletTarget] = useState<{
    paper: SubjectPaper;
    chapters?: string[];
  } | null>(null);
  const [pdfExportPreset, setPdfExportPreset] =
    useState<StudyPdfExportPreset | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [activeExam, setActiveExam] = useState<{
    paper: SubjectPaper;
    config: TestConfig;
    paperSet?: GeneratedPaperSet;
  } | null>(null);
  const [activeResultId, setActiveResultId] = useState<string | null>(null);

  // Sync Tailwind v4 dark class & browser theme-color
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'dark' ? '#2B060B' : '#FAF7F2');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveAttempts(attempts);
  }, [attempts]);

  useEffect(() => {
    saveBookmarks(bookmarks);
  }, [bookmarks]);

  useEffect(() => {
    saveRevisedCapsules(revisedCapsules);
  }, [revisedCapsules]);

  useEffect(() => {
    savePlannerState(plannerState);
  }, [plannerState]);

  useEffect(() => {
    saveQuestionStats(questionStats);
  }, [questionStats]);

  useEffect(() => {
    savePreBoardDays(preBoardDays);
  }, [preBoardDays]);

  useEffect(() => {
    saveExamConfig(examConfig);
  }, [examConfig]);

  useEffect(() => {
    saveStudyStreak(streakState);
  }, [streakState]);

  useEffect(() => {
    savePyqTally(pyqTally);
  }, [pyqTally]);

  useEffect(() => {
    saveGrammarProgress(grammarProgress);
  }, [grammarProgress]);

  const touchStreak = () => {
    setStreakState((prev) => recordStudyActivityToday(prev));
  };

  const activeResult = activeResultId
    ? attempts.find((a) => a.id === activeResultId) ?? null
    : null;

  // Exam & PYQ Handlers
  const handleStartExam = (config: TestConfig) => {
    const paper = PAPER_BY_ID[config.subjectId];
    const paperSet =
      config.shufflePaper !== false
        ? generateDynamicPaperSet(paper, config.scope, questionStats, config.chapters)
        : undefined;
    setConfigTarget(null);
    setActiveResultId(null);
    setWorkspace('papers');
    setActiveExam({ paper, config, paperSet });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitAttempt = (attempt: AttemptRecord) => {
    const paper = PAPER_BY_ID[attempt.subjectId];
    const usedQuestions =
      attempt.questionsSnapshot ??
      paper.questions.filter((q) => attempt.questionIds.includes(q.id));
    setQuestionStats((prev) =>
      mergeAttemptIntoQuestionStats(prev, usedQuestions, attempt.responses)
    );
    setAttempts((prev) => [attempt, ...prev]);
    setActiveExam(null);
    setActiveResultId(attempt.id);
    touchStreak();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateAttempt = (updated: AttemptRecord) => {
    const paper = PAPER_BY_ID[updated.subjectId];
    const usedQuestions =
      updated.questionsSnapshot ??
      paper.questions.filter((q) => updated.questionIds.includes(q.id));
    setQuestionStats((prev) =>
      mergeAttemptIntoQuestionStats(prev, usedQuestions, updated.responses)
    );
    setAttempts((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
  };

  const handleDeleteAttempt = (id: string) => {
    setAttempts((prev) => prev.filter((a) => a.id !== id));
    if (activeResultId === id) setActiveResultId(null);
  };

  const handleLoadDemoProgress = () => {
    const seen: Record<string, number> = {};
    const missed: Record<string, boolean> = {};
    const samplePlan: Record<string, { seenRatio: number; missedCount: number }> = {
      pe: { seenRatio: 0.86, missedCount: 2 },
      geo: { seenRatio: 0.64, missedCount: 5 },
      eng: { seenRatio: 0.56, missedCount: 4 },
      pol: { seenRatio: 0.3, missedCount: 4 },
      his: { seenRatio: 0, missedCount: 0 },
    };

    for (const paper of CORE_PAPERS) {
      const plan = samplePlan[paper.id];
      if (!plan) continue;
      const count = Math.round(paper.questions.length * plan.seenRatio);
      const sliced = paper.questions.slice(0, count);
      sliced.forEach((q, idx) => {
        seen[q.id] = idx % 3 === 0 ? 2 : 1;
        if (idx < plan.missedCount) {
          missed[q.id] = true;
        }
      });
    }

    setQuestionStats({ seen, missed });

    setAttempts((prev) => {
      if (prev.length > 0) return prev;
      const makeDemoAttempt = (
        subjectId: 'pe' | 'geo',
        setId: string,
        durationSeconds: number,
        hoursAgo: number,
        accuracyRatio: number
      ): AttemptRecord => {
        const paper = PAPER_BY_ID[subjectId];
        const questions = getQuestionsForScope(paper, 'full');
        const responses: Record<string, QuestionResponse> = {};

        questions.forEach((q, idx) => {
          if (q.type === 'mcq') {
            const correct = idx < Math.round(questions.length * accuracyRatio);
            const chosen = correct
              ? (q.correctOptionIndex ?? 0)
              : ((q.correctOptionIndex ?? 0) + 1) % 4;
            responses[q.id] = { questionId: q.id, selectedOption: chosen };
          } else {
            const earned =
              idx % 4 === 0
                ? Math.max(0.5, Math.round(q.marks * 0.75 * 2) / 2)
                : q.marks;
            responses[q.id] = {
              questionId: q.id,
              subjectiveText:
                'Structured CBSE topper response covering NCERT keywords, definition, and point-wise value arguments.',
              selfEvalMarks: Math.min(q.marks, earned),
            };
          }
        });

        const summary = computeAttemptSummary(paper, questions, responses, 'full');
        return {
          id: `demo-${subjectId}-${Date.now() - hoursAgo * 3600000}`,
          subjectId,
          subjectName: paper.name,
          subjectCode: paper.code,
          setId,
          mode: 'board',
          scope: 'full',
          startedAt: new Date(
            Date.now() - hoursAgo * 3600000 - durationSeconds * 1000
          ).toISOString(),
          completedAt: new Date(Date.now() - hoursAgo * 3600000).toISOString(),
          durationSeconds,
          plannedMinutes: paper.defaultDurationMinutes,
          includeReadingTime: true,
          questionIds: questions.map((q) => q.id),
          questionsSnapshot: questions,
          responses,
          summary,
        };
      };

      return [
        makeDemoAttempt('pe', 'SET-A24', 7620, 6, 0.92),
        makeDemoAttempt('geo', 'SET-K19', 5700, 30, 0.76),
      ];
    });
  };

  const handleTogglePlannerSlot = (dayNumber: number, slotNumber: 1 | 2) => {
    setPlannerState((prev) => ({
      ...prev,
      days: prev.days.map((day) => {
        if (day.dayNumber !== dayNumber) return day;
        const updatedSlots = day.slots.map((slot) =>
          slot.slotNumber === slotNumber
            ? {
                ...slot,
                completed: !slot.completed,
                completedAt: !slot.completed ? new Date().toISOString() : undefined,
              }
            : slot
        ) as [typeof day.slots[0], typeof day.slots[1]];
        return { ...day, slots: updatedSlots };
      }),
    }));
    touchStreak();
  };

  const handleLoadFullDemoProgress = () => {
    const seen: Record<string, number> = {};
    const missed: Record<string, boolean> = {};
    const samplePlan: Record<string, { seenRatio: number; missedCount: number }> = {
      pe: { seenRatio: 0.86, missedCount: 2 },
      geo: { seenRatio: 0.68, missedCount: 4 },
      eng: { seenRatio: 0.6, missedCount: 3 },
      pol: { seenRatio: 0.44, missedCount: 5 },
      his: { seenRatio: 0.25, missedCount: 4 },
    };

    for (const paper of CORE_PAPERS) {
      const plan = samplePlan[paper.id];
      if (!plan) continue;
      const count = Math.round(paper.questions.length * plan.seenRatio);
      paper.questions.slice(0, count).forEach((q, idx) => {
        seen[q.id] = idx % 3 === 0 ? 2 : 1;
        if (idx < plan.missedCount) {
          missed[q.id] = true;
        }
      });
    }
    setQuestionStats({ seen, missed });

    const makeDemoAttempt = (
      subjectId: 'pe' | 'geo' | 'eng' | 'pol',
      setId: string,
      durationSeconds: number,
      hoursAgo: number,
      accuracyRatio: number
    ): AttemptRecord => {
      const paper = PAPER_BY_ID[subjectId];
      const questions = getQuestionsForScope(paper, 'full');
      const responses: Record<string, QuestionResponse> = {};

      questions.forEach((q, idx) => {
        if (q.type === 'mcq') {
          const correct = idx < Math.round(questions.length * accuracyRatio);
          const chosen = correct
            ? (q.correctOptionIndex ?? 0)
            : ((q.correctOptionIndex ?? 0) + 1) % 4;
          responses[q.id] = { questionId: q.id, selectedOption: chosen };
        } else {
          const factor = Math.min(1, Math.max(0.5, accuracyRatio));
          const earned = Math.round(q.marks * factor * 2) / 2;
          responses[q.id] = {
            questionId: q.id,
            subjectiveText:
              'Structured CBSE topper response covering NCERT keywords, definitions, and point-wise value arguments.',
            selfEvalMarks: Math.min(q.marks, earned),
          };
        }
      });

      const summary = computeAttemptSummary(paper, questions, responses, 'full');
      return {
        id: `demo-${subjectId}-${Date.now() - hoursAgo * 3600000}`,
        subjectId,
        subjectName: paper.name,
        subjectCode: paper.code,
        setId,
        mode: 'board',
        scope: 'full',
        startedAt: new Date(
          Date.now() - hoursAgo * 3600000 - durationSeconds * 1000
        ).toISOString(),
        completedAt: new Date(Date.now() - hoursAgo * 3600000).toISOString(),
        durationSeconds,
        plannedMinutes: paper.defaultDurationMinutes,
        includeReadingTime: true,
        questionIds: questions.map((q) => q.id),
        questionsSnapshot: questions,
        responses,
        summary,
      };
    };

    setAttempts([
      makeDemoAttempt('pe', 'SET-A24', 7620, 4, 0.91),
      makeDemoAttempt('eng', 'SET-E12', 8100, 28, 0.84),
      makeDemoAttempt('geo', 'SET-K19', 6900, 54, 0.77),
      makeDemoAttempt('pol', 'SET-P08', 7450, 82, 0.69),
    ]);

    setPlannerState((prev) => ({
      ...prev,
      days: prev.days.map((day) => {
        if (day.dayNumber > 21) return day;
        const updatedSlots = day.slots.map((slot) => {
          const shouldComplete =
            day.dayNumber <= 14 ||
            (day.dayNumber <= 21 &&
              (slot.subjectId === 'pe' ||
                slot.subjectId === 'geo' ||
                slot.subjectId === 'eng'));
          return {
            ...slot,
            completed: shouldComplete,
            completedAt: shouldComplete ? new Date().toISOString() : undefined,
          };
        }) as [typeof day.slots[0], typeof day.slots[1]];
        return { ...day, slots: updatedSlots };
      }),
    }));

    setBookmarks(STUDY_NOTES.slice(0, 6).map((n) => n.id));
    setRevisedCapsules(QUICK_CAPSULES.slice(0, 7).map((c) => c.id));
    touchStreak();
  };

  const handleResetProgress = () => {
    setQuestionStats({ seen: {}, missed: {} });
    setAttempts([]);
    setActiveResultId(null);
  };

  const handleResetAllProgress = () => {
    setQuestionStats({ seen: {}, missed: {} });
    setAttempts([]);
    setActiveResultId(null);
    setBookmarks([]);
    setRevisedCapsules([]);
    setPlannerState((prev) => createDefaultPlannerState(prev.startDateISO));
  };

  const handleToggleBookmark = (chapterId: string) => {
    setBookmarks((prev) =>
      prev.includes(chapterId)
        ? prev.filter((id) => id !== chapterId)
        : [...prev, chapterId]
    );
  };

  const handleToggleRevised = (capsuleId: string) => {
    setRevisedCapsules((prev) =>
      prev.includes(capsuleId)
        ? prev.filter((id) => id !== capsuleId)
        : [...prev, capsuleId]
    );
  };

  // Pre-Board 2 Planner & Grammar Handlers
  const handleTogglePreBoardTask = (dayNumber: number, taskId: string) => {
    let becameDone = false;
    setPreBoardDays((prev) =>
      prev.map((day) => {
        if (day.dayNumber !== dayNumber) return day;
        return {
          ...day,
          tasks: day.tasks.map((task) => {
            if (task.id !== taskId) return task;
            if (!task.completed) becameDone = true;
            return { ...task, completed: !task.completed };
          }),
        };
      })
    );
    if (becameDone) touchStreak();
  };

  const handleAddCustomTask = (
    dayNumber: number,
    subjectId: VvvSubjectId,
    title: string,
    targetMinutes: number
  ) => {
    setPreBoardDays((prev) =>
      prev.map((day) => {
        if (day.dayNumber !== dayNumber) return day;
        return {
          ...day,
          tasks: [
            ...day.tasks,
            {
              id: `pb2-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              slotLabel: 'Custom Goal',
              subjectId,
              title,
              targetMinutes,
              completed: false,
            },
          ],
        };
      })
    );
  };

  const handleDeletePreBoardTask = (dayNumber: number, taskId: string) => {
    setPreBoardDays((prev) =>
      prev.map((day) =>
        day.dayNumber === dayNumber
          ? { ...day, tasks: day.tasks.filter((t) => t.id !== taskId) }
          : day
      )
    );
  };

  const handleUpdatePreBoardNote = (dayNumber: number, note: string) => {
    setPreBoardDays((prev) =>
      prev.map((day) => (day.dayNumber === dayNumber ? { ...day, note } : day))
    );
  };

  const handleAdjustPyqTally = (subjectId: VvvSubjectId, delta: number) => {
    setPyqTally((prev) => ({
      ...prev,
      [subjectId]: {
        ...prev[subjectId],
        solved: Math.max(0, prev[subjectId].solved + delta),
      },
    }));
    if (delta > 0) touchStreak();
  };

  const handleUpdatePyqTarget = (subjectId: VvvSubjectId, target: number) => {
    setPyqTally((prev) => ({
      ...prev,
      [subjectId]: {
        ...prev[subjectId],
        target: Math.max(10, Math.min(500, target)),
      },
    }));
  };

  const handleAnswerDrill = (
    questionId: string,
    selectedIndex: number,
    isCorrect: boolean
  ) => {
    setGrammarProgress((prev) => ({
      ...prev,
      answeredDrills: {
        ...prev.answeredDrills,
        [questionId]: { selectedIndex, isCorrect },
      },
    }));
    touchStreak();
  };

  const handleToggleRuleMastered = (ruleId: string) => {
    setGrammarProgress((prev) => {
      const exists = prev.masteredRuleIds.includes(ruleId);
      return {
        ...prev,
        masteredRuleIds: exists
          ? prev.masteredRuleIds.filter((id) => id !== ruleId)
          : [...prev.masteredRuleIds, ruleId],
      };
    });
    touchStreak();
  };

  const handleToggleWritingFormat = (formatId: string) => {
    setGrammarProgress((prev) => {
      const exists = prev.checkedFormats.includes(formatId);
      return {
        ...prev,
        checkedFormats: exists
          ? prev.checkedFormats.filter((id) => id !== formatId)
          : [...prev.checkedFormats, formatId],
      };
    });
    touchStreak();
  };

  const navigateWorkspace = (tab: WorkspaceTab) => {
    setWorkspace(tab);
    setShowMobileMoreSheet(false);
    setActiveResultId(null);
    if (tab !== 'papers') {
      setActiveExam(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isPrintModalOpen = Boolean(bookletTarget || pdfExportPreset);
  const isMoreSectionActive =
    workspace === 'notes' || workspace === 'capsules' || workspace === 'grammar';

  return (
    <StudyTimerProvider>
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}

      <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1F080C] dark:bg-[#160306] dark:text-[#FBF5E9] transition-colors">
        {/* Top Bar — VENI•VIDI•VECI Royal Crimson & Burnished Gold Branding */}
        <header className="no-print sticky top-0 z-40 h-14 md:h-16 border-b border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white/95 dark:bg-[#2B060B]/95 backdrop-blur-md">
          <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3 sm:gap-5">
            {/* Zone 1: Inbuilt Logo Thumbnail + VENI•VIDI•VECI Brand Title */}
            <button
              type="button"
              onClick={() => navigateWorkspace('dashboard')}
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="w-8 h-8 md:w-9 md:h-9 rounded-lg overflow-hidden border border-[#D4AF37]/50 bg-[#160306] shrink-0 flex items-center justify-center">
                {!logoImgError ? (
                  <img
                    src="/logo-square.png"
                    alt="VENI•VIDI•VECI logo"
                    referrerPolicy="no-referrer"
                    onError={() => setLogoImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-display text-[10px] font-bold text-[#E5C158]">
                    VVV
                  </span>
                )}
              </span>
              <span className="font-display text-sm sm:text-base font-bold tracking-[0.14em] text-[#7A1222] dark:text-[#E5C158]">
                VENI•VIDI•VECI
              </span>
            </button>

            {/* Zone 2: Desktop Full Workspace Navigation */}
            <nav
              aria-label="Primary workspaces"
              className="hidden lg:flex items-center gap-4 xl:gap-5 text-xs xl:text-sm font-medium"
            >
              {DESKTOP_NAV_ITEMS.map((item) => {
                const isActive = workspace === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateWorkspace(item.id)}
                    className={`py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                      isActive
                        ? 'border-[#7A1222] dark:border-[#E5C158] text-[#1F080C] dark:text-[#FBF5E9] font-semibold'
                        : 'border-transparent text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Install App + Light Study Mode Toggle + Mega Mock */}
            <div className="flex items-center gap-2 shrink-0">
              <PWAInstallButton />

              <button
                type="button"
                onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                aria-label={
                  theme === 'dark'
                    ? 'Switch to Light Study Mode'
                    : 'Switch to Royal Crimson Dark Mode'
                }
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] min-w-[40px] px-2.5 py-2 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] text-[#1F080C] dark:text-[#E5C158] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4 shrink-0" />
                    <span className="hidden xl:inline">Light Study</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 shrink-0" />
                    <span className="hidden xl:inline">Royal Dark</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setConfigTarget({ paper: megaMockPaper })}
                className="hidden sm:inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Mega Mock</span>
              </button>
            </div>
          </div>
        </header>

        {/* Tablet Secondary Nav Strip (md to lg only) */}
        <nav
          aria-label="Tablet workspaces"
          className="no-print hidden md:flex lg:hidden border-b border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-white dark:bg-[#24060B] px-4 py-2 items-center gap-2 overflow-x-auto"
        >
          {DESKTOP_NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateWorkspace(item.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                workspace === item.id
                  ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306] font-semibold'
                  : 'text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Main Content Container */}
        <main
          className={`flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 pb-24 md:py-8 ${
            isPrintModalOpen ? 'no-print' : ''
          }`}
        >
          {workspace === 'dashboard' && (
            <div className="space-y-6">
              {/* Switcher between Full Study Rating Dashboard (Older App) & Pre-Board 2 Overview */}
              <div className="no-print flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1 p-1 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B]">
                  <button
                    type="button"
                    onClick={() => setDashboardMode('analytics')}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      dashboardMode === 'analytics'
                        ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                        : 'text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
                    }`}
                  >
                    Study Rating &amp; Analytics
                  </button>
                  <button
                    type="button"
                    onClick={() => setDashboardMode('preboard2')}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      dashboardMode === 'preboard2'
                        ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                        : 'text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
                    }`}
                  >
                    Pre-Board 2 Countdown &amp; PYQ Tally
                  </button>
                </div>

                <span className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                  CBSE Class 12 Arts · Full Local Persistence
                </span>
              </div>

              {dashboardMode === 'analytics' ? (
                <StudyDashboardWorkspace
                  plannerState={plannerState}
                  attempts={attempts}
                  questionStats={questionStats}
                  bookmarks={bookmarks}
                  revisedCapsules={revisedCapsules}
                  theme={theme}
                  onTogglePlannerSlot={handleTogglePlannerSlot}
                  onConfigureSubjectTest={(paper) => setConfigTarget({ paper })}
                  onOpenAttemptResult={(att) => {
                    setWorkspace('papers');
                    setActiveExam(null);
                    setActiveResultId(att.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onOpenHistory={() => setShowHistoryModal(true)}
                  onNavigateWorkspace={navigateWorkspace}
                  onOpenPdfExport={(preset) => setPdfExportPreset(preset)}
                  onLoadFullDemoProgress={handleLoadFullDemoProgress}
                  onResetAllProgress={handleResetAllProgress}
                />
              ) : (
                <VvvDashboardOverview
                  preBoardDays={preBoardDays}
                  examConfig={examConfig}
                  streakState={streakState}
                  pyqTally={pyqTally}
                  grammarProgress={grammarProgress}
                  questionStats={questionStats}
                  onUpdateExamConfig={setExamConfig}
                  onTogglePreBoardTask={handleTogglePreBoardTask}
                  onAdjustPyqTally={handleAdjustPyqTally}
                  onUpdatePyqTarget={handleUpdatePyqTarget}
                  onCheckInToday={touchStreak}
                  onNavigateTab={(tab) => {
                    if (tab === 'planner') {
                      setPlannerMode('preboard2');
                      navigateWorkspace('planner');
                    } else if (tab === 'grammar') {
                      navigateWorkspace('grammar');
                    } else {
                      navigateWorkspace('dashboard');
                    }
                  }}
                  onOpenToolkit={(tool) => navigateWorkspace(tool)}
                />
              )}
            </div>
          )}

          {workspace === 'planner' && (
            <div className="space-y-6">
              {/* Switcher between Older 60-Day Board Planner & Pre-Board 2 Sprint (Dec 15 – Jan 13) */}
              <div className="no-print flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1 p-1 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B]">
                  <button
                    type="button"
                    onClick={() => setPlannerMode('boards60')}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      plannerMode === 'boards60'
                        ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                        : 'text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
                    }`}
                  >
                    60-Day Board Planner (Dec 14 – Feb 11)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlannerMode('preboard2')}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      plannerMode === 'preboard2'
                        ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                        : 'text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
                    }`}
                  >
                    Pre-Board 2 Sprint (Dec 15 – Jan 13)
                  </button>
                </div>
              </div>

              {plannerMode === 'boards60' ? (
                <StudyPlannerWorkspace
                  state={plannerState}
                  setState={setPlannerState}
                />
              ) : (
                <PreBoard2PlannerWorkspace
                  days={preBoardDays}
                  onToggleTask={handleTogglePreBoardTask}
                  onAddCustomTask={handleAddCustomTask}
                  onDeleteTask={handleDeletePreBoardTask}
                  onUpdateDayNote={handleUpdatePreBoardNote}
                  onResetPlanner={() => setPreBoardDays(createDefaultPreBoard2Days())}
                />
              )}
            </div>
          )}

          {workspace === 'timer' && <StudyTimerWorkspace />}

          {workspace === 'papers' && (
            <>
              {activeExam ? (
                <ExamArena
                  paper={activeExam.paper}
                  config={activeExam.config}
                  paperSet={activeExam.paperSet}
                  onExit={() => setActiveExam(null)}
                  onSubmitAttempt={handleSubmitAttempt}
                />
              ) : activeResult ? (
                <ResultsAnalyticsView
                  attempt={activeResult}
                  theme={theme}
                  onUpdateAttempt={handleUpdateAttempt}
                  onBackToDashboard={() => setActiveResultId(null)}
                  onRetake={() => {
                    const p = PAPER_BY_ID[activeResult.subjectId];
                    const prevChapters = activeResult.chapters;
                    setActiveResultId(null);
                    setConfigTarget({
                      paper: p,
                      chapters: prevChapters,
                      recommendedMinutes: prevChapters?.length
                        ? activeResult.plannedMinutes
                        : undefined,
                    });
                  }}
                />
              ) : (
                <BoardPapersDashboard
                  attempts={attempts}
                  questionStats={questionStats}
                  onConfigureTest={(paper) => setConfigTarget({ paper })}
                  onStartChapterTest={(paper, chapters, recommendedMinutes) =>
                    setConfigTarget({ paper, chapters, recommendedMinutes })
                  }
                  onOpenBooklet={(paper) => setBookletTarget({ paper })}
                  onOpenChapterBooklet={(paper, chapters) =>
                    setBookletTarget({ paper, chapters })
                  }
                  onOpenHistory={() => setShowHistoryModal(true)}
                  onOpenAttemptResult={(att) => {
                    setActiveResultId(att.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onLoadDemoProgress={handleLoadDemoProgress}
                  onResetProgress={handleResetProgress}
                />
              )}
            </>
          )}

          {workspace === 'notes' && (
            <StudyNotesWorkspace
              bookmarks={bookmarks}
              onToggleBookmark={handleToggleBookmark}
              onOpenPdfExport={(preset) => setPdfExportPreset(preset)}
            />
          )}

          {workspace === 'capsules' && (
            <QuickCapsulesWorkspace
              revisedIds={revisedCapsules}
              onToggleRevised={handleToggleRevised}
              onOpenPdfExport={(preset) => setPdfExportPreset(preset)}
            />
          )}

          {workspace === 'grammar' && (
            <EnglishGrammarWorkspace
              progress={grammarProgress}
              onAnswerDrill={handleAnswerDrill}
              onResetDrills={() =>
                setGrammarProgress((prev) => ({ ...prev, answeredDrills: {} }))
              }
              onToggleRuleMastered={handleToggleRuleMastered}
              onToggleWritingFormat={handleToggleWritingFormat}
            />
          )}
        </main>

        {/* Quiet Editorial Desktop Footer */}
        <footer className="no-print hidden md:block border-t border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-white dark:bg-[#24060B] py-4 px-6">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
            <span className="font-display tracking-[0.12em] font-semibold text-[#7A1222] dark:text-[#E5C158]">
              VENI•VIDI•VECI
            </span>
            <span>
              CBSE Class 12 Arts · Study Dashboard, Planner, Timer, Board Papers, Notes, Capsules &amp; Grammar
            </span>
          </div>
        </footer>

        {/* Mobile Bottom Navigation Bar (5 Thumb Targets, APK-Ready) */}
        <nav
          aria-label="Mobile navigation"
          className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white/95 dark:bg-[#2B060B]/95 backdrop-blur-md pb-safe"
        >
          <div className="grid grid-cols-5 h-[60px]">
            {(
              [
                { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
                { id: 'planner', label: 'Planner', icon: CalendarDays },
                { id: 'timer', label: 'Timer', icon: Timer },
                { id: 'papers', label: 'Papers', icon: FileText },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const isActive = workspace === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateWorkspace(item.id)}
                  className={`relative flex flex-col items-center justify-center gap-1 min-h-[56px] transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#7A1222] dark:text-[#E5C158]'
                      : 'text-[#5C3B40] dark:text-[#C5AE98]'
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-b-full bg-[#7A1222] dark:bg-[#E5C158]"
                    />
                  )}
                  <Icon className="w-5 h-5" strokeWidth={isActive ? 2.25 : 1.75} />
                  <span className="text-[10px] font-medium leading-none whitespace-nowrap">
                    {item.label}
                  </span>
                </button>
              );
            })}

            {/* 5th Slot: More Study Hub (Notes, Capsules, Grammar, Mega Mock) */}
            <button
              type="button"
              onClick={() => setShowMobileMoreSheet((v) => !v)}
              aria-expanded={showMobileMoreSheet}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[56px] transition-colors cursor-pointer ${
                isMoreSectionActive || showMobileMoreSheet
                  ? 'text-[#7A1222] dark:text-[#E5C158]'
                  : 'text-[#5C3B40] dark:text-[#C5AE98]'
              }`}
            >
              {(isMoreSectionActive || showMobileMoreSheet) && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-b-full bg-[#7A1222] dark:bg-[#E5C158]"
                />
              )}
              <Menu className="w-5 h-5" strokeWidth={isMoreSectionActive ? 2.25 : 1.75} />
              <span className="text-[10px] font-medium leading-none whitespace-nowrap">
                Study Hub
              </span>
            </button>
          </div>
        </nav>

        {/* Mobile Slide-Up Study Hub Sheet (Notes, Capsules, Grammar, Mega Mock) */}
        {showMobileMoreSheet && (
          <div
            className="no-print md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end"
            onClick={() => setShowMobileMoreSheet(false)}
          >
            <div
              className="w-full rounded-t-3xl border-t border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] p-5 pb-8 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-10 h-1.5 rounded-full bg-[#D2C0A6] dark:bg-[#5A2229] mx-auto" />
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold tracking-wider text-[#7A1222] dark:text-[#E5C158]">
                  Study Hub
                </h2>
                <button
                  type="button"
                  onClick={() => setShowMobileMoreSheet(false)}
                  aria-label="Close Study Hub"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#5C3B40] dark:text-[#D5BFA8] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {(
                  [
                    {
                      id: 'notes',
                      label: 'Study Notes',
                      sub: 'Topper NCERT + PDF',
                      icon: BookOpen,
                    },
                    {
                      id: 'capsules',
                      label: 'Quick Capsules',
                      sub: '3D Recall Cards',
                      icon: Layers,
                    },
                    {
                      id: 'grammar',
                      label: 'English Grammar',
                      sub: 'Drills & Rules',
                      icon: BookOpenCheck,
                    },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = workspace === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateWorkspace(item.id)}
                      className={`min-h-[68px] p-3.5 rounded-xl border text-left flex items-center gap-3 cursor-pointer transition-colors ${
                        active
                          ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222]/10 dark:bg-[#D4AF37]/15'
                          : 'border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2] dark:bg-[#160306]'
                      }`}
                    >
                      <Icon className="w-5 h-5 text-[#7A1222] dark:text-[#E5C158] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] truncate">
                          {item.label}
                        </div>
                        <div className="text-[11px] text-[#5C3B40] dark:text-[#D5BFA8] truncate">
                          {item.sub}
                        </div>
                      </div>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => {
                    setShowMobileMoreSheet(false);
                    setConfigTarget({ paper: megaMockPaper });
                  }}
                  className="min-h-[68px] p-3.5 rounded-xl bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306] text-left flex items-center gap-3 cursor-pointer"
                >
                  <Zap className="w-5 h-5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">Mega Mock</div>
                    <div className="text-[11px] opacity-85 truncate">All 5 Subjects</div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modals */}
        {configTarget && (
          <TestConfigModal
            paper={configTarget.paper}
            chapters={configTarget.chapters}
            recommendedMinutes={configTarget.recommendedMinutes}
            onClose={() => setConfigTarget(null)}
            onStart={handleStartExam}
          />
        )}

        {bookletTarget && (
          <OfficialBookletModal
            paper={bookletTarget.paper}
            chapters={bookletTarget.chapters}
            questionStats={questionStats}
            onClose={() => setBookletTarget(null)}
          />
        )}

        {pdfExportPreset && (
          <StudyPdfExportModal
            preset={pdfExportPreset}
            bookmarks={bookmarks}
            revisedCapsules={revisedCapsules}
            onClose={() => setPdfExportPreset(null)}
          />
        )}

        {showHistoryModal && (
          <AttemptHistoryModal
            attempts={attempts}
            onClose={() => setShowHistoryModal(false)}
            onSelectAttempt={(att) => {
              setShowHistoryModal(false);
              setWorkspace('papers');
              setActiveExam(null);
              setActiveResultId(att.id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onDeleteAttempt={handleDeleteAttempt}
            onClearAll={() => {
              setAttempts([]);
              setActiveResultId(null);
            }}
          />
        )}

        <PomodoroTimerWidget
          hidden={workspace === 'timer' || Boolean(activeExam)}
          onOpenFullTimer={() => navigateWorkspace('timer')}
        />
        <OfflineIndicator />
      </div>
    </StudyTimerProvider>
  );
}
