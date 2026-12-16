import { useEffect, useState } from 'react';
import {
  BookOpenCheck,
  CalendarDays,
  FileCheck2,
  FileText,
  LayoutDashboard,
  Moon,
  Sun,
  Timer,
} from 'lucide-react';
import { STREAMS, StreamId } from './data/multiStreamData';
import { loadTheme, saveTheme } from './utils/storage';
import {
  AllStreamsProgress,
  clearLockedStream,
  createEmptyStreamProgress,
  CustomSlotSubjectsMap,
  getSlotChecks,
  GrammarLabProgressState,
  loadAllStreamsProgress,
  loadBoardTargetPercent,
  loadCustomSlotSubjects,
  loadGrammarLabProgress,
  loadLockedStream,
  loadMultiStreamStreak,
  loadPyqSolverScores,
  loadSlot1NightMode,
  MultiStreamStreakState,
  PyqScoreLogEntry,
  recordStudyActivityToday,
  saveAllStreamsProgress,
  saveBoardTargetPercent,
  saveCustomSlotSubjects,
  saveGrammarLabProgress,
  saveLockedStream,
  saveMultiStreamStreak,
  savePyqSolverScores,
  saveSlot1NightMode,
  slotKey,
} from './utils/multiStreamStorage';
import { SplashScreen } from './components/shared/SplashScreen';
import { PWAInstallButton } from './components/shared/PWAInstallButton';
import { OfflineIndicator } from './components/shared/OfflineIndicator';
import { StreamOnboardingScreen } from './components/multistream/StreamOnboardingScreen';
import {
  AppSection,
  MultiStreamDashboardOverview,
} from './components/multistream/MultiStreamDashboardOverview';
import { StreamPlannerWorkspace } from './components/multistream/StreamPlannerWorkspace';
import { StreamPyqPapersWorkspace } from './components/multistream/StreamPyqPapersWorkspace';
import { DailyPyqSolverWorkspace } from './components/multistream/DailyPyqSolverWorkspace';
import { StreamFocusTimerWorkspace } from './components/multistream/StreamFocusTimerWorkspace';
import { EnglishGrammarLabWorkspace } from './components/multistream/EnglishGrammarLabWorkspace';

const NAV_SECTIONS: {
  id: AppSection;
  desktopLabel: string;
  mobileLabel: string;
  icon: typeof LayoutDashboard;
}[] = [
  {
    id: 'dashboard',
    desktopLabel: 'Overview',
    mobileLabel: 'Overview',
    icon: LayoutDashboard,
  },
  {
    id: 'solver',
    desktopLabel: 'Daily PYQ Solver',
    mobileLabel: 'Solver',
    icon: FileCheck2,
  },
  {
    id: 'papers',
    desktopLabel: 'Board PYQ Papers',
    mobileLabel: 'PYQs',
    icon: FileText,
  },
  {
    id: 'planner',
    desktopLabel: 'Board Planner',
    mobileLabel: 'Planner',
    icon: CalendarDays,
  },
  {
    id: 'timer',
    desktopLabel: 'Focus Timer',
    mobileLabel: 'Timer',
    icon: Timer,
  },
  {
    id: 'grammar',
    desktopLabel: 'Grammar Lab',
    mobileLabel: 'Grammar',
    icon: BookOpenCheck,
  },
];

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [logoImgError, setLogoImgError] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [section, setSection] = useState<AppSection>('dashboard');

  const [lockedStreamId, setLockedStreamId] = useState<StreamId | null>(() =>
    loadLockedStream()
  );

  const [allProgress, setAllProgress] = useState<AllStreamsProgress>(() =>
    loadAllStreamsProgress()
  );
  const [streakState, setStreakState] = useState<MultiStreamStreakState>(() =>
    loadMultiStreamStreak()
  );
  const [grammarProgress, setGrammarProgress] = useState<GrammarLabProgressState>(() =>
    loadGrammarLabProgress()
  );
  const [slot1NightMode, setSlot1NightMode] = useState<boolean>(() =>
    loadSlot1NightMode()
  );
  const [boardTargetPercent, setBoardTargetPercent] = useState<number>(() =>
    loadBoardTargetPercent()
  );

  const effectiveStreamId: StreamId = lockedStreamId ?? 'arts';
  const [customSlotSubjects, setCustomSlotSubjects] = useState<CustomSlotSubjectsMap>(() =>
    loadCustomSlotSubjects(effectiveStreamId)
  );
  const [pyqSolverScores, setPyqSolverScores] = useState<PyqScoreLogEntry[]>(() =>
    loadPyqSolverScores(effectiveStreamId)
  );

  // Sync stream-specific overrides & solver scores when lockedStreamId switches
  useEffect(() => {
    setCustomSlotSubjects(loadCustomSlotSubjects(effectiveStreamId));
    setPyqSolverScores(loadPyqSolverScores(effectiveStreamId));
  }, [effectiveStreamId]);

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
    saveAllStreamsProgress(allProgress);
  }, [allProgress]);

  useEffect(() => {
    saveMultiStreamStreak(streakState);
  }, [streakState]);

  useEffect(() => {
    saveGrammarLabProgress(grammarProgress);
  }, [grammarProgress]);

  useEffect(() => {
    saveSlot1NightMode(slot1NightMode);
  }, [slot1NightMode]);

  useEffect(() => {
    saveBoardTargetPercent(boardTargetPercent);
  }, [boardTargetPercent]);

  useEffect(() => {
    saveCustomSlotSubjects(effectiveStreamId, customSlotSubjects);
  }, [effectiveStreamId, customSlotSubjects]);

  useEffect(() => {
    savePyqSolverScores(effectiveStreamId, pyqSolverScores);
  }, [effectiveStreamId, pyqSolverScores]);

  const touchStreak = () => {
    setStreakState((prev) => recordStudyActivityToday(prev));
  };

  const handleLockStream = (streamId: StreamId) => {
    saveLockedStream(streamId);
    setLockedStreamId(streamId);
    setSection('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChangeStream = () => {
    clearLockedStream();
    setLockedStreamId(null);
    setSection('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateSection = (nextSection: AppSection) => {
    setSection(nextSection);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!lockedStreamId) {
    return (
      <>
        {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
        <StreamOnboardingScreen onConfirmStream={handleLockStream} />
      </>
    );
  }

  const activeStream = STREAMS[lockedStreamId];
  const activeProgress = allProgress[lockedStreamId];

  const handleToggleSlotCheck = (
    dayNumber: number,
    slotIndex: 1 | 2,
    checkIndex: 0 | 1 | 2
  ) => {
    let becameChecked = false;
    setAllProgress((prev) => {
      const streamData = prev[lockedStreamId];
      const current = getSlotChecks(streamData, dayNumber, slotIndex);
      const nextTriple: [boolean, boolean, boolean] = [current[0], current[1], current[2]];
      nextTriple[checkIndex] = !nextTriple[checkIndex];
      if (nextTriple[checkIndex]) becameChecked = true;
      return {
        ...prev,
        [lockedStreamId]: {
          ...streamData,
          slots: {
            ...streamData.slots,
            [slotKey(dayNumber, slotIndex)]: nextTriple,
          },
        },
      };
    });
    if (becameChecked) touchStreak();
  };

  const handleToggleWholeSlot = (dayNumber: number, slotIndex: 1 | 2) => {
    let becameChecked = false;
    setAllProgress((prev) => {
      const streamData = prev[lockedStreamId];
      const current = getSlotChecks(streamData, dayNumber, slotIndex);
      const allDone = current.every(Boolean);
      const nextTriple: [boolean, boolean, boolean] = allDone
        ? [false, false, false]
        : [true, true, true];
      if (!allDone) becameChecked = true;
      return {
        ...prev,
        [lockedStreamId]: {
          ...streamData,
          slots: {
            ...streamData.slots,
            [slotKey(dayNumber, slotIndex)]: nextTriple,
          },
        },
      };
    });
    if (becameChecked) touchStreak();
  };

  const handleAdjustPyqCount = (subjectId: string, delta: number) => {
    setAllProgress((prev) => {
      const streamData = prev[lockedStreamId];
      const currentVal = streamData.pyqCounts[subjectId] ?? 0;
      const nextVal = Math.max(0, currentVal + delta);
      return {
        ...prev,
        [lockedStreamId]: {
          ...streamData,
          pyqCounts: {
            ...streamData.pyqCounts,
            [subjectId]: nextVal,
          },
        },
      };
    });
    if (delta > 0) touchStreak();
  };

  const handleResetStream = () => {
    setAllProgress((prev) => ({
      ...prev,
      [lockedStreamId]: createEmptyStreamProgress(lockedStreamId),
    }));
    setCustomSlotSubjects({});
  };

  const handleChangeCustomSlotSubject = (
    dayNumber: number,
    slotIndex: 1 | 2,
    subjectName: string
  ) => {
    const key = String(dayNumber);
    setCustomSlotSubjects((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [slotIndex === 1 ? 'slot1' : 'slot2']: subjectName,
      },
    }));
  };

  const handleAddSolverScore = (entry: PyqScoreLogEntry) => {
    setPyqSolverScores((prev) => [entry, ...prev]);
    // Also increment the subject's PYQ count automatically if not already updated for this queue item
    handleAdjustPyqCount(entry.subjectId, 1);
  };

  const handleDeleteSolverScore = (scoreId: string) => {
    setPyqSolverScores((prev) => prev.filter((s) => s.id !== scoreId));
  };

  const handleToggleLearnedRule = (ruleId: string) => {
    setGrammarProgress((prev) => {
      const exists = prev.learnedRuleIds.includes(ruleId);
      return {
        ...prev,
        learnedRuleIds: exists
          ? prev.learnedRuleIds.filter((id) => id !== ruleId)
          : [...prev.learnedRuleIds, ruleId],
      };
    });
    touchStreak();
  };

  const handleAnswerGrammarQuestion = (
    questionId: string,
    selectedIndex: number,
    isCorrect: boolean
  ) => {
    setGrammarProgress((prev) => ({
      ...prev,
      quizAnswers: {
        ...prev.quizAnswers,
        [questionId]: { selectedIndex, isCorrect },
      },
    }));
    touchStreak();
  };

  const handleClearWrongGrammarAnswers = (questionIds: string[]) => {
    setGrammarProgress((prev) => {
      const nextAnswers = { ...prev.quizAnswers };
      for (const id of questionIds) {
        delete nextAnswers[id];
      }
      return { ...prev, quizAnswers: nextAnswers };
    });
  };

  const handleResetAllGrammarQuiz = () => {
    setGrammarProgress((prev) => ({ ...prev, quizAnswers: {} }));
  };

  return (
    <>
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}

      <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1F080C] dark:bg-[#160306] dark:text-[#FBF5E9] transition-colors">
        {/* Top Desktop & Mobile Header — VENI•VIDI•VICI */}
        <header className="no-print sticky top-0 z-40 h-14 md:h-16 border-b border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white/95 dark:bg-[#2B060B]/95 backdrop-blur-md">
          <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3 sm:gap-5">
            <button
              type="button"
              onClick={() => handleNavigateSection('dashboard')}
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="w-8 h-8 md:w-9 md:h-9 rounded-lg overflow-hidden border border-[#D4AF37]/50 bg-[#160306] shrink-0 flex items-center justify-center">
                {!logoImgError ? (
                  <img
                    src="/logo-square.png"
                    alt="VENI•VIDI•VICI logo"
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
              <div className="text-left leading-tight">
                <div className="font-display text-sm sm:text-base font-bold tracking-[0.14em] text-[#7A1222] dark:text-[#E5C158]">
                  VENI•VIDI•VICI
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C3B40] dark:text-[#D5BFA8]">
                  Class 12 {activeStream.shortName} · Board 2027
                </div>
              </div>
            </button>

            <nav
              aria-label="Primary sections"
              className="hidden md:flex items-center gap-3.5 lg:gap-5 text-xs lg:text-sm font-medium"
            >
              {NAV_SECTIONS.map((item) => {
                const isActive = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigateSection(item.id)}
                    className={`py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                      isActive
                        ? 'border-[#7A1222] dark:border-[#E5C158] text-[#1F080C] dark:text-[#FBF5E9] font-semibold'
                        : 'border-transparent text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
                    }`}
                  >
                    <span className="hidden lg:inline">{item.desktopLabel}</span>
                    <span className="lg:hidden">{item.mobileLabel}</span>
                  </button>
                );
              })}
            </nav>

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
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] min-w-[40px] px-3 py-2 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] text-[#1F080C] dark:text-[#E5C158] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4 shrink-0" />
                    <span className="hidden sm:inline">Light Study</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 shrink-0" />
                    <span className="hidden sm:inline">Royal Dark</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 pb-24 md:py-8">
          {section === 'dashboard' && (
            <MultiStreamDashboardOverview
              stream={activeStream}
              streamProgress={activeProgress}
              streakState={streakState}
              grammarProgress={grammarProgress}
              slot1NightMode={slot1NightMode}
              solvedPapersCount={pyqSolverScores.length}
              onToggleSlotCheck={handleToggleSlotCheck}
              onAdjustPyqCount={handleAdjustPyqCount}
              onCheckInToday={touchStreak}
              onNavigateSection={handleNavigateSection}
              onChangeStream={handleChangeStream}
            />
          )}

          {section === 'solver' && (
            <DailyPyqSolverWorkspace
              stream={activeStream}
              scores={pyqSolverScores}
              targetPercent={boardTargetPercent}
              onUpdateTargetPercent={setBoardTargetPercent}
              onAddScore={handleAddSolverScore}
              onDeleteScore={handleDeleteSolverScore}
              onActivity={touchStreak}
            />
          )}

          {section === 'papers' && (
            <StreamPyqPapersWorkspace
              streamId={activeStream.id}
              streamShortName={activeStream.shortName}
              onActivity={touchStreak}
            />
          )}

          {section === 'planner' && (
            <StreamPlannerWorkspace
              stream={activeStream}
              progress={activeProgress}
              slot1NightMode={slot1NightMode}
              customSlotSubjects={customSlotSubjects}
              onToggleSlot1NightMode={() => setSlot1NightMode((v) => !v)}
              onChangeCustomSlotSubject={handleChangeCustomSlotSubject}
              onToggleSlotCheck={handleToggleSlotCheck}
              onToggleWholeSlot={handleToggleWholeSlot}
              onAdjustPyqCount={handleAdjustPyqCount}
              onResetStream={handleResetStream}
            />
          )}

          {section === 'timer' && (
            <StreamFocusTimerWorkspace
              stream={activeStream}
              onActivity={touchStreak}
            />
          )}

          {section === 'grammar' && (
            <EnglishGrammarLabWorkspace
              streamShortName={activeStream.shortName}
              progress={grammarProgress}
              onToggleLearnedRule={handleToggleLearnedRule}
              onAnswerQuestion={handleAnswerGrammarQuestion}
              onClearWrongAnswers={handleClearWrongGrammarAnswers}
              onResetAllQuizAnswers={handleResetAllGrammarQuiz}
            />
          )}
        </main>

        <footer className="no-print hidden md:block border-t border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-white dark:bg-[#24060B] py-4 px-6">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
            <span className="font-display tracking-[0.12em] font-semibold text-[#7A1222] dark:text-[#E5C158]">
              VENI•VIDI•VICI
            </span>
            <span>
              CBSE Class 12 {activeStream.shortName} · Daily PYQ Solver, Score Tracker, Planner, Focus Shield &amp; Grammar Lab
            </span>
          </div>
        </footer>

        {/* Fixed Bottom Mobile Navigation Bar (6 Thumb Targets) */}
        <nav
          aria-label="Mobile navigation"
          className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white/95 dark:bg-[#2B060B]/95 backdrop-blur-md pb-safe"
        >
          <div className="grid grid-cols-6 h-[60px]">
            {NAV_SECTIONS.map((item) => {
              const Icon = item.icon;
              const isActive = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigateSection(item.id)}
                  className={`relative flex flex-col items-center justify-center gap-1 min-h-[54px] transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#7A1222] dark:text-[#E5C158]'
                      : 'text-[#5C3B40] dark:text-[#C5AE98]'
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute top-0 left-1/2 -translate-x-1/2 w-7 h-0.5 rounded-b-full bg-[#7A1222] dark:bg-[#E5C158]"
                    />
                  )}
                  <Icon className="w-4 h-4" strokeWidth={isActive ? 2.25 : 1.75} />
                  <span className="text-[10px] font-medium leading-none whitespace-nowrap">
                    {item.mobileLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        <OfflineIndicator />
      </div>
    </>
  );
}
