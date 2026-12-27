import { useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  BookOpenCheck,
  CalendarDays,
  FileText,
  Gamepad2,
  Layers,
  LayoutDashboard,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';
import { STREAMS, StreamId } from './data/multiStreamData';
import { REVISION_CHAPTERS } from './data/chapterRevisionData';
import { BOARD_PYQ_PAPERS_BY_STREAM } from './data/commerceSciencePapers';
import { GRAMMAR_QUIZ_QUESTIONS } from './data/grammarLabData';
import { MCQ_1000_BANK } from './data/mcq1000';
import { SUBJECTIVE_1000_BANK } from './data/subjective1000';
import { computeUnifiedAutoDiagnostics } from './utils/autoDiagnostics';
import { loadTheme, saveTheme } from './utils/storage';
import {
  AllStreamsProgress,
  BoardPyqProgressStore,
  ChapterRevisionProgressStore,
  computeCurrentStreak,
  createEmptyStreamProgress,
  CustomSlotSubjectsMap,
  getSlotChecks,
  GrammarLabProgressState,
  loadAllStreamsProgress,
  loadBoardTargetPercent,
  loadChapterRevisionProgress,
  loadCustomSlotSubjects,
  loadGrammarLabProgress,
  loadMistakeBook,
  loadMultiStreamStreak,
  loadPyqProgress,
  loadPyqSolverScores,
  loadSlot1NightMode,
  ManualMistakeEntry,
  MistakeBookStore,
  MultiStreamStreakState,
  PyqScoreLogEntry,
  recordStudyActivityToday,
  saveAllStreamsProgress,
  saveBoardTargetPercent,
  saveChapterRevisionProgress,
  saveCustomSlotSubjects,
  saveGrammarLabProgress,
  saveMistakeBook,
  saveMultiStreamStreak,
  savePyqProgress,
  savePyqSolverScores,
  saveSlot1NightMode,
  slotKey,
} from './utils/multiStreamStorage';
import { SplashScreen } from './components/shared/SplashScreen';
import { PWAInstallButton } from './components/shared/PWAInstallButton';
import { OfflineIndicator } from './components/shared/OfflineIndicator';
import {
  AppSection,
  MultiStreamDashboardOverview,
} from './components/multistream/MultiStreamDashboardOverview';
import { StreamPlannerWorkspace } from './components/multistream/StreamPlannerWorkspace';
import {
  PyqNavigationRequest,
  StreamPyqPapersWorkspace,
} from './components/multistream/StreamPyqPapersWorkspace';
import { EnglishGrammarLabWorkspace } from './components/multistream/EnglishGrammarLabWorkspace';
import { StudyGamesWorkspace } from './components/games/StudyGamesWorkspace';
import { ChapterRevisionMistakeWorkspace } from './components/multistream/ChapterRevisionMistakeWorkspace';
import { SubjectiveAiHubWorkspace } from './components/multistream/SubjectiveAiHubWorkspace';
import { McqSectionWorkspace } from './components/multistream/McqSectionWorkspace';

const NAV_SECTIONS: {
  id: AppSection;
  desktopLabel: string;
  mobileLabel: string;
  icon: typeof LayoutDashboard;
}[] = [
  {
    id: 'dashboard',
    desktopLabel: 'Overview',
    mobileLabel: 'Home',
    icon: LayoutDashboard,
  },
  {
    id: 'subjective',
    desktopLabel: 'Subjective + AI',
    mobileLabel: 'Subj+AI',
    icon: Sparkles,
  },
  {
    id: 'mcq',
    desktopLabel: 'MCQs',
    mobileLabel: 'MCQs',
    icon: Layers,
  },
  {
    id: 'papers',
    desktopLabel: 'Board PYQs',
    mobileLabel: 'PYQs',
    icon: FileText,
  },
  {
    id: 'planner',
    desktopLabel: 'Planner',
    mobileLabel: 'Plan',
    icon: CalendarDays,
  },
  {
    id: 'revise',
    desktopLabel: 'Mistakes',
    mobileLabel: 'Revise',
    icon: BookMarked,
  },
  {
    id: 'games',
    desktopLabel: 'Games',
    mobileLabel: 'Games',
    icon: Gamepad2,
  },
  {
    id: 'grammar',
    desktopLabel: 'Grammar',
    mobileLabel: 'Gram',
    icon: BookOpenCheck,
  },
];

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [logoImgError, setLogoImgError] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [section, setSection] = useState<AppSection>('dashboard');
  const [pyqNavRequest, setPyqNavRequest] = useState<PyqNavigationRequest | null>(null);

  const lockedStreamId: StreamId = 'arts';
  const effectiveStreamId: StreamId = 'arts';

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

  const [customSlotSubjects, setCustomSlotSubjects] = useState<CustomSlotSubjectsMap>(() =>
    loadCustomSlotSubjects(effectiveStreamId)
  );
  const [pyqSolverScores, setPyqSolverScores] = useState<PyqScoreLogEntry[]>(() =>
    loadPyqSolverScores(effectiveStreamId)
  );
  const [pyqProgress, setPyqProgress] = useState<BoardPyqProgressStore>(() => loadPyqProgress());
  const [chapterRevisionProgress, setChapterRevisionProgress] =
    useState<ChapterRevisionProgressStore>(() => loadChapterRevisionProgress());
  const [mistakeBook, setMistakeBook] = useState<MistakeBookStore>(() => loadMistakeBook());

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

  useEffect(() => {
    savePyqProgress(pyqProgress);
  }, [pyqProgress]);

  useEffect(() => {
    saveChapterRevisionProgress(chapterRevisionProgress);
  }, [chapterRevisionProgress]);

  useEffect(() => {
    saveMistakeBook(mistakeBook);
  }, [mistakeBook]);

  const touchStreak = () => {
    setStreakState((prev) => recordStudyActivityToday(prev));
  };

  const handleNavigateSection = (
    nextSection: AppSection,
    pyqLink?: { mode?: 'routine' | 'mega' | 'subj' | 'bank' | 'ai'; subjectId?: string; chapter?: string }
  ) => {
    if (nextSection === 'papers' && pyqLink) {
      setPyqNavRequest({
        ...pyqLink,
        key: Date.now(),
      });
    }
    setSection(nextSection);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeStream = STREAMS[lockedStreamId];
  const activeProgress = allProgress[lockedStreamId];
  const currentStreakDays = computeCurrentStreak(streakState.activeDates);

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

  // Chapterwise Topics & Mistake Book Handlers
  const handleToggleRevisionTopic = (topicId: string) => {
    let becameChecked = false;
    setChapterRevisionProgress((prev) => {
      const exists = prev.checkedTopicIds.includes(topicId);
      if (!exists) becameChecked = true;
      return {
        ...prev,
        checkedTopicIds: exists
          ? prev.checkedTopicIds.filter((id) => id !== topicId)
          : [...prev.checkedTopicIds, topicId],
      };
    });
    if (becameChecked) touchStreak();
  };

  const handleSetChapterTopicsDone = (topicIds: string[], markDone: boolean) => {
    setChapterRevisionProgress((prev) => {
      const set = new Set(prev.checkedTopicIds);
      for (const id of topicIds) {
        if (markDone) set.add(id);
        else set.delete(id);
      }
      return { ...prev, checkedTopicIds: Array.from(set) };
    });
    if (markDone) touchStreak();
  };

  const handleToggleReRevisionChapter = (chapterId: string) => {
    setChapterRevisionProgress((prev) => {
      const exists = prev.reRevisionChapterIds.includes(chapterId);
      return {
        ...prev,
        reRevisionChapterIds: exists
          ? prev.reRevisionChapterIds.filter((id) => id !== chapterId)
          : [...prev.reRevisionChapterIds, chapterId],
      };
    });
  };

  const handleUpdateChapterNote = (chapterId: string, note: string) => {
    setChapterRevisionProgress((prev) => ({
      ...prev,
      chapterNotes: { ...prev.chapterNotes, [chapterId]: note },
    }));
  };

  const handleAddManualMistake = (entry: ManualMistakeEntry) => {
    setMistakeBook((prev) => ({
      ...prev,
      manualEntries: [entry, ...prev.manualEntries],
    }));
    touchStreak();
  };

  const handleToggleManualMistakeResolved = (entryId: string) => {
    setMistakeBook((prev) => ({
      ...prev,
      manualEntries: prev.manualEntries.map((m) =>
        m.id === entryId ? { ...m, resolved: !m.resolved } : m
      ),
    }));
    touchStreak();
  };

  const handleDeleteManualMistake = (entryId: string) => {
    setMistakeBook((prev) => ({
      ...prev,
      manualEntries: prev.manualEntries.filter((m) => m.id !== entryId),
    }));
  };

  const handleToggleAutoMistakeResolved = (autoId: string) => {
    setMistakeBook((prev) => {
      const exists = prev.resolvedAutoIds.includes(autoId);
      return {
        ...prev,
        resolvedAutoIds: exists
          ? prev.resolvedAutoIds.filter((id) => id !== autoId)
          : [...prev.resolvedAutoIds, autoId],
      };
    });
    touchStreak();
  };

  const handleClearPyqMcqToRetry = (questionId: string) => {
    setPyqProgress((prev) => {
      const nextMcqs = { ...prev.mcqAnswers };
      delete nextMcqs[questionId];
      return { ...prev, mcqAnswers: nextMcqs };
    });
  };

  const handleClearGrammarQuizToRetry = (questionId: string) => {
    handleClearWrongGrammarAnswers([questionId]);
  };

  const handleClearSubjectiveFlag = (questionId: string) => {
    setPyqProgress((prev) => ({
      ...prev,
      subjectiveNeedsRevisionIds: (prev.subjectiveNeedsRevisionIds ?? []).filter(
        (id) => id !== questionId
      ),
    }));
  };

  const unifiedDiagnostics = useMemo(
    () =>
      computeUnifiedAutoDiagnostics({
        stream: activeStream,
        streamProgress: activeProgress,
        grammarProgress,
        pyqProgress,
        streakState,
        scores: pyqSolverScores,
        targetPercent: boardTargetPercent,
        streakDays: currentStreakDays,
      }),
    [
      activeStream,
      activeProgress,
      grammarProgress,
      pyqProgress,
      streakState,
      pyqSolverScores,
      boardTargetPercent,
      currentStreakDays,
    ]
  );

  const { revisedTopicsPercent, openMistakesCount } = useMemo(() => {
    const totalTopics = REVISION_CHAPTERS.reduce((sum, ch) => sum + ch.topics.length, 0);
    const checkedCount = chapterRevisionProgress.checkedTopicIds.length;
    const pct = totalTopics > 0 ? Math.round((checkedCount / totalTopics) * 100) : 0;

    const resolvedAuto = new Set(mistakeBook.resolvedAutoIds);
    let openCount = mistakeBook.manualEntries.filter((m) => !m.resolved).length;
    const artsPapers = BOARD_PYQ_PAPERS_BY_STREAM.arts ?? [];
    for (const p of artsPapers) {
      for (const q of p.questions) {
        if (q.type === 'mcq') {
          const ans = pyqProgress.mcqAnswers[q.id];
          if (ans && !ans.isCorrect && !resolvedAuto.has(`pyq-mcq:${q.id}`)) {
            openCount += 1;
          }
        }
      }
    }
    for (const mq of MCQ_1000_BANK) {
      const ans = pyqProgress.mcqAnswers[mq.id];
      if (ans && !ans.isCorrect && !resolvedAuto.has(`pyq-mcq:${mq.id}`)) {
        openCount += 1;
      }
    }
    const subjFlags = new Set(pyqProgress.subjectiveNeedsRevisionIds ?? []);
    if (subjFlags.size > 0) {
      for (const sq of SUBJECTIVE_1000_BANK) {
        if (subjFlags.has(sq.id) && !resolvedAuto.has(`pyq-subj:${sq.id}`)) {
          openCount += 1;
        }
      }
    }
    for (const gq of GRAMMAR_QUIZ_QUESTIONS) {
      const ans = grammarProgress.quizAnswers[gq.id];
      if (ans && !ans.isCorrect && !resolvedAuto.has(`grammar:${gq.id}`)) {
        openCount += 1;
      }
    }
    for (const log of pyqSolverScores) {
      if (
        (log.weakChapters.length > 0 || log.mistakesNote.trim()) &&
        !resolvedAuto.has(`solver-log:${log.id}`)
      ) {
        openCount += 1;
      }
    }
    return { revisedTopicsPercent: pct, openMistakesCount: openCount };
  }, [
    chapterRevisionProgress.checkedTopicIds,
    mistakeBook,
    pyqProgress.mcqAnswers,
    pyqProgress.subjectiveNeedsRevisionIds,
    grammarProgress.quizAnswers,
    pyqSolverScores,
  ]);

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
              className="hidden md:flex items-center gap-2.5 lg:gap-4 text-xs lg:text-sm font-medium overflow-x-auto"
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
              revisedTopicsPercent={revisedTopicsPercent}
              openMistakesCount={openMistakesCount}
              targetPercent={boardTargetPercent}
              autoDiagnostics={unifiedDiagnostics}
              onToggleSlotCheck={handleToggleSlotCheck}
              onAdjustPyqCount={handleAdjustPyqCount}
              onCheckInToday={touchStreak}
              onNavigateSection={handleNavigateSection}
            />
          )}

          {section === 'subjective' && (
            <SubjectiveAiHubWorkspace
              practicedSubjectiveIds={pyqProgress.practicedSubjectiveIds}
              needsRevisionIds={pyqProgress.subjectiveNeedsRevisionIds ?? []}
              notes={pyqProgress.notes}
              onTogglePracticed={(questionId) => {
                setPyqProgress((prev) => {
                  const exists = prev.practicedSubjectiveIds.includes(questionId);
                  return {
                    ...prev,
                    practicedSubjectiveIds: exists
                      ? prev.practicedSubjectiveIds.filter((id) => id !== questionId)
                      : [...prev.practicedSubjectiveIds, questionId],
                  };
                });
                touchStreak();
              }}
              onToggleNeedsRevision={(questionId) => {
                setPyqProgress((prev) => {
                  const list = prev.subjectiveNeedsRevisionIds ?? [];
                  const exists = list.includes(questionId);
                  return {
                    ...prev,
                    subjectiveNeedsRevisionIds: exists
                      ? list.filter((id) => id !== questionId)
                      : [...list, questionId],
                  };
                });
                touchStreak();
              }}
              onUpdateNote={(questionId, text) => {
                setPyqProgress((prev) => ({
                  ...prev,
                  notes: { ...prev.notes, [questionId]: text },
                }));
              }}
              onClearScope={(questionIds) => {
                const drop = new Set(questionIds);
                setPyqProgress((prev) => ({
                  ...prev,
                  practicedSubjectiveIds: prev.practicedSubjectiveIds.filter(
                    (id) => !drop.has(id)
                  ),
                  subjectiveNeedsRevisionIds: (
                    prev.subjectiveNeedsRevisionIds ?? []
                  ).filter((id) => !drop.has(id)),
                }));
              }}
              onAddManualMistake={handleAddManualMistake}
              onActivity={touchStreak}
            />
          )}

          {section === 'mcq' && (
            <McqSectionWorkspace
              mcqAnswers={pyqProgress.mcqAnswers}
              targetPercent={boardTargetPercent}
              onSelectMcqOption={(questionId, selectedIndex, correctOptionIndex) => {
                setPyqProgress((prev) => ({
                  ...prev,
                  mcqAnswers: {
                    ...prev.mcqAnswers,
                    [questionId]: {
                      selectedIndex,
                      isCorrect: selectedIndex === correctOptionIndex,
                    },
                  },
                }));
                touchStreak();
              }}
              onClearMcqAnswers={(questionIds) => {
                setPyqProgress((prev) => {
                  const nextMcqs = { ...prev.mcqAnswers };
                  for (const id of questionIds) {
                    delete nextMcqs[id];
                  }
                  return { ...prev, mcqAnswers: nextMcqs };
                });
              }}
              onOpenMistakeBook={() => handleNavigateSection('revise')}
            />
          )}

          {section === 'papers' && (
            <StreamPyqPapersWorkspace
              stream={activeStream}
              streamProgress={activeProgress}
              grammarProgress={grammarProgress}
              pyqProgress={pyqProgress}
              streakState={streakState}
              slot1NightMode={slot1NightMode}
              scores={pyqSolverScores}
              targetPercent={boardTargetPercent}
              streakDays={currentStreakDays}
              diagnostics={unifiedDiagnostics}
              navigationRequest={pyqNavRequest}
              onUpdatePyqProgress={setPyqProgress}
              onUpdateTargetPercent={setBoardTargetPercent}
              onAddScore={handleAddSolverScore}
              onDeleteScore={handleDeleteSolverScore}
              onAddManualMistake={handleAddManualMistake}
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

          {section === 'revise' && (
            <ChapterRevisionMistakeWorkspace
              revisionProgress={chapterRevisionProgress}
              mistakeBook={mistakeBook}
              pyqProgress={pyqProgress}
              grammarProgress={grammarProgress}
              pyqScores={pyqSolverScores}
              onToggleTopic={handleToggleRevisionTopic}
              onSetChapterTopicsDone={handleSetChapterTopicsDone}
              onToggleReRevisionChapter={handleToggleReRevisionChapter}
              onUpdateChapterNote={handleUpdateChapterNote}
              onAddManualMistake={handleAddManualMistake}
              onToggleManualMistakeResolved={handleToggleManualMistakeResolved}
              onDeleteManualMistake={handleDeleteManualMistake}
              onToggleAutoMistakeResolved={handleToggleAutoMistakeResolved}
              onClearPyqMcqToRetry={handleClearPyqMcqToRetry}
              onClearGrammarQuizToRetry={handleClearGrammarQuizToRetry}
              onClearSubjectiveFlag={handleClearSubjectiveFlag}
            />
          )}

          {section === 'games' && (
            <StudyGamesWorkspace onActivity={touchStreak} />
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
              CBSE Class 12 {activeStream.shortName} · Board PYQs, Chapter Revision, Mistake Book, Study Games, Planner &amp; Grammar Lab
            </span>
          </div>
        </footer>

        {/* Fixed Bottom Mobile Navigation Bar (Scrollable Thumb Targets) */}
        <nav
          aria-label="Mobile navigation"
          className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white/95 dark:bg-[#2B060B]/95 backdrop-blur-md pb-safe"
        >
          <div className="flex items-stretch overflow-x-auto h-[60px]">
            {NAV_SECTIONS.map((item) => {
              const Icon = item.icon;
              const isActive = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigateSection(item.id)}
                  className={`relative flex-1 min-w-[54px] flex flex-col items-center justify-center gap-1 min-h-[54px] px-1 transition-colors cursor-pointer shrink-0 ${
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
