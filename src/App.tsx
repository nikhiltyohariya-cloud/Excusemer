import { useEffect, useState } from 'react';
import { Moon, Sun, Zap } from 'lucide-react';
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
import { PWAInstallButton } from './components/shared/PWAInstallButton';
import { OfflineIndicator } from './components/shared/OfflineIndicator';
import { PomodoroTimerWidget } from './components/shared/PomodoroTimerWidget';
import { StudyTimerWorkspace } from './components/timer/StudyTimerWorkspace';
import { StudyTimerProvider } from './context/StudyTimerContext';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [workspace, setWorkspace] = useState<WorkspaceTab>('timer');

  // Persistent state (localStorage)
  const [plannerState, setPlannerState] = useState<PlannerState>(() =>
    loadPlannerState()
  );
  const [attempts, setAttempts] = useState<AttemptRecord[]>(() => loadAttempts());
  const [bookmarks, setBookmarks] = useState<string[]>(() => loadBookmarks());
  const [revisedCapsules, setRevisedCapsules] = useState<string[]>(() =>
    loadRevisedCapsules()
  );
  const [questionStats, setQuestionStats] = useState<QuestionStats>(() =>
    loadQuestionStats()
  );

  // Workspace 1 modal / active view states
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

  // Sync Tailwind v4 dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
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

  const activeResult = activeResultId
    ? attempts.find((a) => a.id === activeResultId) ?? null
    : null;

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
    // Build realistic seen/missed distribution across the expanded multi-year PYQ pool showcasing all 4 readiness stages:
    // PE (Board Ready), Geo & Eng (Revision Stage), Pol Sci (In Progress), History (Not Started)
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

    // Generate 2 real, reviewable sample attempts if no attempts exist yet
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
          startedAt: new Date(Date.now() - hoursAgo * 3600000 - durationSeconds * 1000).toISOString(),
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
  };

  const handleLoadFullDemoProgress = () => {
    // 1. Load realistic PYQ seen/missed stats across all 5 subjects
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

    // 2. Populate 4 chronological realistic scored attempts so Score Trajectory & Subject Scores shine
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

    // 3. Mark realistic Phase 1 chapters completed across Days 1–20 in Planner (creating a healthy streak)
    setPlannerState((prev) => ({
      ...prev,
      days: prev.days.map((day) => {
        if (day.dayNumber > 21) return day;
        const updatedSlots = day.slots.map((slot) => {
          const shouldComplete =
            day.dayNumber <= 14 ||
            (day.dayNumber <= 21 && (slot.subjectId === 'pe' || slot.subjectId === 'geo' || slot.subjectId === 'eng'));
          return {
            ...slot,
            completed: shouldComplete,
            completedAt: shouldComplete ? new Date().toISOString() : undefined,
          };
        }) as [typeof day.slots[0], typeof day.slots[1]];
        return { ...day, slots: updatedSlots };
      }),
    }));

    // 4. Bookmark sample Study Notes & mark sample Quick Capsules revised
    setBookmarks(STUDY_NOTES.slice(0, 6).map((n) => n.id));
    setRevisedCapsules(QUICK_CAPSULES.slice(0, 7).map((c) => c.id));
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

  const navigateWorkspace = (tab: WorkspaceTab) => {
    setWorkspace(tab);
    setActiveResultId(null);
    if (tab !== 'papers') {
      setActiveExam(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isPrintModalOpen = Boolean(bookletTarget || pdfExportPreset);

  return (
    <StudyTimerProvider>
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
      {/* Top Bar — Strict 3-Zone Contract */}
      <header className="no-print sticky top-0 z-40 h-16 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateWorkspace('dashboard')}
            className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            CBSE Class 12 · 2027
          </button>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav
            aria-label="Primary workspaces"
            className="hidden md:flex items-center gap-4 lg:gap-6 text-sm font-medium"
          >
            {(
              [
                { id: 'dashboard', label: 'Dashboard' },
                { id: 'planner', label: 'Study Planner' },
                { id: 'timer', label: 'Study Timer' },
                { id: 'papers', label: 'Board Papers' },
                { id: 'notes', label: 'Study Notes' },
                { id: 'capsules', label: 'Quick Capsules' },
              ] as const
            ).map((item) => {
              const isActive = workspace === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateWorkspace(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    isActive
                      ? 'border-blue-700 dark:border-blue-400 text-slate-900 dark:text-slate-50'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Install App + Theme Switch + Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />

            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setConfigTarget({ paper: megaMockPaper })}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              Mega Mock
            </button>
          </div>
        </div>
      </header>

      {/* Compact Mobile Workspace Bar (hidden on md+ and print) */}
      <nav
        aria-label="Mobile workspaces"
        className="no-print md:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 flex items-center justify-between gap-1 overflow-x-auto"
      >
        {(
          [
            { id: 'dashboard', label: 'Dashboard' },
            { id: 'planner', label: 'Study Planner' },
            { id: 'timer', label: 'Study Timer' },
            { id: 'papers', label: 'Board Papers' },
            { id: 'notes', label: 'Study Notes' },
            { id: 'capsules', label: 'Quick Capsules' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => navigateWorkspace(item.id)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              workspace === item.id
                ? 'bg-blue-700 text-white dark:bg-blue-600'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {/* Main Content Container */}
      <main
        className={`flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-7 sm:py-9 ${
          isPrintModalOpen ? 'no-print' : ''
        }`}
      >
        {workspace === 'dashboard' && (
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
        )}

        {workspace === 'planner' && (
          <StudyPlannerWorkspace
            state={plannerState}
            setState={setPlannerState}
          />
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
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="no-print border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            CBSE Class 12 Day-Wise Study Planner, PYQ Board Papers, Study Notes &amp; Quick Capsules (2027)
          </span>
          <span>
            Study schedule, progress, bookmarks &amp; attempt history saved locally in your browser
          </span>
        </div>
      </footer>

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
