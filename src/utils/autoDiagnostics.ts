import { BOARD_PYQ_PAPERS_BY_STREAM } from '../data/commerceSciencePapers';
import { GRAMMAR_RULES } from '../data/englishGrammarData';
import { MCQ_1000_BANK } from '../data/mcq1000';
import { StreamDefinition } from '../data/multiStreamData';
import { SUBJECTIVE_1000_BANK } from '../data/subjective1000';
import {
  BoardPyqProgressStore,
  computeCurrentStreak,
  computeStreamStats,
  GrammarLabProgressState,
  loadStreamTimerSessions,
  MultiStreamStreakState,
  PyqScoreLogEntry,
  StreamProgressData,
} from './multiStreamStorage';

export interface SubjectDiagnosticStat {
  subjectId: string;
  subjectName: string;
  shortName: string;
  code: string;
  mcqAttempted: number;
  mcqCorrect: number;
  mcqAccuracy: number | null;
  megaAttempted: number;
  megaCorrect: number;
  megaTotal: number;
  subjPracticed: number;
  subjTotal: number;
  subjMegaPracticed: number;
  subjMegaTotal: number;
  subjMegaFlagged: number;
  plannerPyqCount: number;
  plannerTargetPyqs: number;
}

export interface WeakChapterStat {
  chapter: string;
  subjectId: string;
  subjectName: string;
  missCount: number;
  hasMegaMatch: boolean;
  hasMegaSubjMatch?: boolean;
}

export interface InteractivePyqDiagnosticSummary {
  totalPracticed: number;
  mcqAttempted: number;
  mcqCorrect: number;
  mcqAccuracy: number | null;
  megaMcqAttempted: number;
  megaMcqCorrect: number;
  megaMcqTotal: number;
  megaMcqAccuracy: number | null;
  megaSubjPracticed: number;
  megaSubjTotal: number;
  megaSubjFlagged: number;
  weakChapters: WeakChapterStat[];
  subjectDiagnostics: SubjectDiagnosticStat[];
  plannerPercent: number;
  plannerCompletedChecks: number;
  plannerTotalChecks: number;
  plannerPyqsTotal: number;
  plannerTargetPyqsTotal: number;
  timerSessionsCount: number;
  timerTotalMinutes: number;
  grammarRulesLearned: number;
  grammarRulesTotal: number;
  grammarQuizAttempted: number;
  grammarQuizCorrect: number;
  grammarAccuracy: number | null;
  currentStreakDays: number;
  bestStreakDays: number;
}

export interface AchievementItem {
  id: string;
  title: string;
  desc: string;
  unlocked: boolean;
  progress: string;
}

export interface ImprovementInsights {
  topWeakChapters: {
    label: string;
    chapter: string;
    hits: number;
    subjectId?: string;
    hasMegaMatch: boolean;
  }[];
  weakSubjects: {
    subjectId: string;
    shortName: string;
    effectiveAvg: number | null;
  }[];
  unattemptedSubjects: {
    subjectId: string;
    shortName: string;
  }[];
  actionNudges: string[];
  recentNotes: PyqScoreLogEntry[];
}

export interface UnifiedAutoDiagnostics {
  interactiveSummary: InteractivePyqDiagnosticSummary;
  scorePercent: number | null;
  scoreSourceLabel: string;
  loggedPaperAvg: number | null;
  totalCombinedPyqsDone: number;
  achievements: AchievementItem[];
  unlockedAchievementsCount: number;
  improvementInsights: ImprovementInsights;
}

export function computeUnifiedAutoDiagnostics(params: {
  stream: StreamDefinition;
  streamProgress: StreamProgressData;
  grammarProgress: GrammarLabProgressState;
  pyqProgress: BoardPyqProgressStore;
  streakState: MultiStreamStreakState;
  scores: PyqScoreLogEntry[];
  targetPercent: number;
  streakDays: number;
}): UnifiedAutoDiagnostics {
  const {
    stream,
    streamProgress,
    grammarProgress,
    pyqProgress,
    streakState,
    scores,
    targetPercent,
    streakDays,
  } = params;

  const papers = BOARD_PYQ_PAPERS_BY_STREAM[stream.id] ?? [];

  let mcqAttempted = 0;
  let mcqCorrect = 0;
  let megaMcqAttempted = 0;
  let megaMcqCorrect = 0;
  let subjPracticed = 0;
  let megaSubjPracticed = 0;
  let megaSubjFlagged = 0;

  const practicedSubjSet = new Set(pyqProgress.practicedSubjectiveIds);
  const flaggedSubjSet = new Set(pyqProgress.subjectiveNeedsRevisionIds ?? []);

  const missMap = new Map<string, WeakChapterStat>();
  const subjectDiagnostics: SubjectDiagnosticStat[] = [];

  // Index mega MCQs and Subjective Qs by subject for O(1) chapter availability checks
  const megaChaptersBySubj = new Map<string, Set<string>>();
  for (const mq of MCQ_1000_BANK) {
    let chSet = megaChaptersBySubj.get(mq.subjectId);
    if (!chSet) {
      chSet = new Set<string>();
      megaChaptersBySubj.set(mq.subjectId, chSet);
    }
    chSet.add(mq.chapter);
  }
  const megaSubjChaptersBySubj = new Map<string, Set<string>>();
  for (const sq of SUBJECTIVE_1000_BANK) {
    let chSet = megaSubjChaptersBySubj.get(sq.subjectId);
    if (!chSet) {
      chSet = new Set<string>();
      megaSubjChaptersBySubj.set(sq.subjectId, chSet);
    }
    chSet.add(sq.chapter);
  }

  for (const subj of stream.subjects) {
    const p = papers.find((paper) => paper.subjectKey === subj.id);
    let subjMcqAttempted = 0;
    let subjMcqCorrect = 0;
    let subjMegaAttempted = 0;
    let subjMegaCorrect = 0;
    let subjMegaTotal = 0;
    let subjPracticedCount = 0;
    let subjTotalCount = 0;
    let subjMegaPracticedCount = 0;
    let subjMegaTotalCount = 0;
    let subjMegaFlaggedCount = 0;

    // 1. Curated Question Bank MCQs & Subjective Qs
    if (p) {
      for (const q of p.questions) {
        if (q.type === 'mcq') {
          const ans = pyqProgress.mcqAnswers[q.id];
          if (ans) {
            mcqAttempted += 1;
            subjMcqAttempted += 1;
            if (ans.isCorrect) {
              mcqCorrect += 1;
              subjMcqCorrect += 1;
            } else {
              const key = `${subj.id}::${q.chapter}`;
              const prev = missMap.get(key);
              missMap.set(key, {
                chapter: q.chapter,
                subjectId: subj.id,
                subjectName: subj.name,
                missCount: (prev?.missCount ?? 0) + 1,
                hasMegaMatch: Boolean(megaChaptersBySubj.get(subj.id)?.has(q.chapter)),
                hasMegaSubjMatch:
                  prev?.hasMegaSubjMatch ||
                  Boolean(megaSubjChaptersBySubj.get(subj.id)?.has(q.chapter)),
              });
            }
          }
        } else {
          subjTotalCount += 1;
          if (practicedSubjSet.has(q.id)) {
            subjPracticed += 1;
            subjPracticedCount += 1;
          }
        }
      }
    }

    // 2. 1,000+ MCQ Mega Bank Questions for this subject
    for (const mq of MCQ_1000_BANK) {
      if (mq.subjectId !== subj.id) continue;
      subjMegaTotal += 1;
      const ans = pyqProgress.mcqAnswers[mq.id];
      if (ans) {
        mcqAttempted += 1;
        subjMcqAttempted += 1;
        megaMcqAttempted += 1;
        subjMegaAttempted += 1;
        if (ans.isCorrect) {
          mcqCorrect += 1;
          subjMcqCorrect += 1;
          megaMcqCorrect += 1;
          subjMegaCorrect += 1;
        } else {
          const key = `${subj.id}::${mq.chapter}`;
          const prev = missMap.get(key);
          missMap.set(key, {
            chapter: mq.chapter,
            subjectId: subj.id,
            subjectName: subj.name,
            missCount: (prev?.missCount ?? 0) + 1,
            hasMegaMatch: true,
            hasMegaSubjMatch:
              prev?.hasMegaSubjMatch ||
              Boolean(megaSubjChaptersBySubj.get(subj.id)?.has(mq.chapter)),
          });
        }
      }
    }

    // 3. 1,000+ Subjective Bank Questions for this subject
    for (const sq of SUBJECTIVE_1000_BANK) {
      if (sq.subjectId !== subj.id) continue;
      subjMegaTotalCount += 1;
      if (practicedSubjSet.has(sq.id)) {
        subjPracticed += 1;
        subjPracticedCount += 1;
        megaSubjPracticed += 1;
        subjMegaPracticedCount += 1;
      }
      if (flaggedSubjSet.has(sq.id)) {
        megaSubjFlagged += 1;
        subjMegaFlaggedCount += 1;
        const key = `${subj.id}::${sq.chapter}`;
        const prev = missMap.get(key);
        missMap.set(key, {
          chapter: sq.chapter,
          subjectId: subj.id,
          subjectName: subj.name,
          missCount: (prev?.missCount ?? 0) + 1,
          hasMegaMatch:
            prev?.hasMegaMatch ||
            Boolean(megaChaptersBySubj.get(subj.id)?.has(sq.chapter)),
          hasMegaSubjMatch: true,
        });
      }
    }

    subjectDiagnostics.push({
      subjectId: subj.id,
      subjectName: subj.name,
      shortName: subj.shortName,
      code: subj.code,
      mcqAttempted: subjMcqAttempted,
      mcqCorrect: subjMcqCorrect,
      mcqAccuracy:
        subjMcqAttempted > 0
          ? Math.round((subjMcqCorrect / subjMcqAttempted) * 1000) / 10
          : null,
      megaAttempted: subjMegaAttempted,
      megaCorrect: subjMegaCorrect,
      megaTotal: subjMegaTotal,
      subjPracticed: subjPracticedCount,
      subjTotal: subjTotalCount,
      subjMegaPracticed: subjMegaPracticedCount,
      subjMegaTotal: subjMegaTotalCount,
      subjMegaFlagged: subjMegaFlaggedCount,
      plannerPyqCount: streamProgress.pyqCounts[subj.id] ?? 0,
      plannerTargetPyqs: subj.defaultTargetPyqs,
    });
  }

  const plannerStats = computeStreamStats(stream.id, streamProgress);
  const timerSessions = loadStreamTimerSessions(stream.id);
  const timerTotalMinutes = timerSessions.reduce((acc, s) => acc + s.minutes, 0);

  const grammarAnswers = Object.values(grammarProgress.quizAnswers);
  const grammarQuizAttempted = grammarAnswers.length;
  const grammarQuizCorrect = grammarAnswers.filter((a) => a.isCorrect).length;
  const grammarAccuracy =
    grammarQuizAttempted > 0
      ? Math.round((grammarQuizCorrect / grammarQuizAttempted) * 1000) / 10
      : null;

  const currentStreakDays = Math.max(streakDays, computeCurrentStreak(streakState.activeDates));
  const bestStreakDays = Math.max(streakState.bestStreak, currentStreakDays);

  const interactiveSummary: InteractivePyqDiagnosticSummary = {
    totalPracticed: mcqAttempted + subjPracticed,
    mcqAttempted,
    mcqCorrect,
    mcqAccuracy:
      mcqAttempted > 0 ? Math.round((mcqCorrect / mcqAttempted) * 1000) / 10 : null,
    megaMcqAttempted,
    megaMcqCorrect,
    megaMcqTotal: MCQ_1000_BANK.length,
    megaMcqAccuracy:
      megaMcqAttempted > 0
        ? Math.round((megaMcqCorrect / megaMcqAttempted) * 1000) / 10
        : null,
    megaSubjPracticed,
    megaSubjTotal: SUBJECTIVE_1000_BANK.length,
    megaSubjFlagged,
    weakChapters: Array.from(missMap.values()),
    subjectDiagnostics,
    plannerPercent: plannerStats.percent,
    plannerCompletedChecks: plannerStats.completedChecks,
    plannerTotalChecks: plannerStats.totalChecks,
    plannerPyqsTotal: plannerStats.totalPyqs,
    plannerTargetPyqsTotal: plannerStats.totalTargetPyqs,
    timerSessionsCount: timerSessions.length,
    timerTotalMinutes,
    grammarRulesLearned: grammarProgress.learnedRuleIds.length,
    grammarRulesTotal: GRAMMAR_RULES.length,
    grammarQuizAttempted,
    grammarQuizCorrect,
    grammarAccuracy,
    currentStreakDays,
    bestStreakDays,
  };

  // Score calculation
  const loggedPaperAvg =
    scores.length > 0
      ? Math.round((scores.reduce((acc, s) => acc + s.percent, 0) / scores.length) * 10) / 10
      : null;

  let scorePercent: number | null = null;
  let scoreSourceLabel = 'Solve any MCQ or PYQ paper to auto-score';

  if (loggedPaperAvg !== null) {
    const bankNote =
      interactiveSummary.mcqAttempted > 0
        ? ` · ${interactiveSummary.mcqAttempted} MCQs (${interactiveSummary.mcqAccuracy}%)`
        : '';
    scorePercent = loggedPaperAvg;
    scoreSourceLabel = `${scores.length} paper${scores.length === 1 ? '' : 's'} avg${bankNote}`;
  } else if (interactiveSummary.mcqAttempted > 0 && interactiveSummary.mcqAccuracy !== null) {
    scorePercent = interactiveSummary.mcqAccuracy;
    scoreSourceLabel = `Auto-fetched from ${interactiveSummary.mcqCorrect}/${interactiveSummary.mcqAttempted} MCQs`;
  } else if (interactiveSummary.grammarQuizAttempted > 0 && interactiveSummary.grammarAccuracy !== null) {
    scorePercent = interactiveSummary.grammarAccuracy;
    scoreSourceLabel = `Auto-fetched from Grammar Lab (${interactiveSummary.grammarQuizCorrect}/${interactiveSummary.grammarQuizAttempted})`;
  }

  const totalCombinedPyqsDone = Math.max(scores.length, interactiveSummary.plannerPyqsTotal);

  // Per-subject rollups
  const subjectRollups = stream.subjects.map((subj) => {
    const subScores = scores.filter((s) => s.subjectId === subj.id);
    const loggedAvg =
      subScores.length > 0
        ? Math.round((subScores.reduce((a, b) => a + b.percent, 0) / subScores.length) * 10) / 10
        : null;
    const diag = subjectDiagnostics.find((d) => d.subjectId === subj.id);
    const effectiveAvg = loggedAvg ?? diag?.mcqAccuracy ?? null;
    const combinedSolvedCount = Math.max(subScores.length, diag?.plannerPyqCount ?? 0);
    const interactiveQsCount = (diag?.mcqAttempted ?? 0) + (diag?.subjPracticed ?? 0);
    return {
      subj,
      loggedCount: subScores.length,
      loggedAvg,
      effectiveAvg,
      combinedSolvedCount,
      interactiveQsCount,
      diag,
    };
  });

  const activeSubjectCount = subjectRollups.filter(
    (st) =>
      st.loggedCount > 0 ||
      st.interactiveQsCount >= 3 ||
      (st.diag?.plannerPyqCount ?? 0) >= 1
  ).length;

  const hasDistinction =
    scores.some((s) => s.percent >= 85) ||
    (interactiveSummary.mcqAttempted >= 10 && (interactiveSummary.mcqAccuracy ?? 0) >= 85);

  const isGrammarAce =
    interactiveSummary.grammarRulesLearned >=
      Math.max(1, Math.ceil(interactiveSummary.grammarRulesTotal * 0.5)) ||
    (interactiveSummary.grammarQuizAttempted >= 5 &&
      (interactiveSummary.grammarAccuracy ?? 0) >= 80);

  const isOnTargetPace = scorePercent !== null && scorePercent >= targetPercent;

  // 10 Auto-Fetched Achievements including 1,000 MCQ Bank milestones
  const achievements: AchievementItem[] = [
    {
      id: 'dec25-igniter',
      title: 'Dec 25 Igniter',
      desc: 'Start any PYQ, MCQ, or Planner slot',
      unlocked:
        scores.length >= 1 ||
        interactiveSummary.totalPracticed >= 1 ||
        interactiveSummary.plannerCompletedChecks >= 1,
      progress:
        scores.length > 0
          ? `${scores.length} paper`
          : interactiveSummary.totalPracticed > 0
          ? `${interactiveSummary.totalPracticed} Qs`
          : `${interactiveSummary.plannerCompletedChecks} checks`,
    },
    {
      id: 'streak-warrior',
      title: 'Streak Warrior',
      desc: 'Build a 3-day study streak',
      unlocked: bestStreakDays >= 3,
      progress: `${Math.min(3, bestStreakDays)}/3 days`,
    },
    {
      id: 'five-subject-balance',
      title: '5-Subject Balance',
      desc: 'Practice across all Arts subjects (3+ active)',
      unlocked: activeSubjectCount >= 3,
      progress: `${activeSubjectCount}/5 subjects`,
    },
    {
      id: 'mcq-century',
      title: 'MCQ Century',
      desc: 'Solve 100+ MCQs across the bank',
      unlocked: mcqAttempted >= 100,
      progress: `${Math.min(100, mcqAttempted)}/100 Qs`,
    },
    {
      id: 'quarter-master',
      title: 'Quarter-Master',
      desc: 'Solve 250+ MCQs in Mega Drill',
      unlocked: mcqAttempted >= 250,
      progress: `${Math.min(250, mcqAttempted)}/250 Qs`,
    },
    {
      id: 'half-k-scholar',
      title: 'Half-K Scholar',
      desc: 'Cross 500 solved CBSE Arts MCQs',
      unlocked: mcqAttempted >= 500,
      progress: `${Math.min(500, mcqAttempted)}/500 Qs`,
    },
    {
      id: 'thousand-mcq-legend',
      title: '1,000 MCQ Legend',
      desc: 'Attempt 1,000+ MCQs across all 5 subjects',
      unlocked: mcqAttempted >= 1000,
      progress: `${Math.min(1000, mcqAttempted)}/1,000 Qs`,
    },
    {
      id: 'consistent-solver',
      title: 'Consistent Solver',
      desc: 'Log 5 papers or 10 Planner PYQs',
      unlocked: scores.length >= 5 || interactiveSummary.plannerPyqsTotal >= 10,
      progress: `${totalCombinedPyqsDone} PYQs`,
    },
    {
      id: 'grammar-ace',
      title: 'Grammar Lab Ace',
      desc: 'Learn 50%+ rules or 80%+ quiz',
      unlocked: isGrammarAce,
      progress:
        interactiveSummary.grammarQuizAttempted > 0
          ? `${interactiveSummary.grammarAccuracy}% quiz`
          : `${interactiveSummary.grammarRulesLearned}/${interactiveSummary.grammarRulesTotal} rules`,
    },
    {
      id: 'distinction-club',
      title: isOnTargetPace ? `${targetPercent}% Target Pace` : 'Distinction (85%+)',
      desc: isOnTargetPace
        ? `Maintaining ≥${targetPercent}% accuracy`
        : 'Hit 85%+ in a paper or 10+ MCQs',
      unlocked: hasDistinction || isOnTargetPace,
      progress: scorePercent !== null ? `${scorePercent}% avg` : 'Not scored',
    },
    {
      id: 'subj-century',
      title: 'Subj Century',
      desc: 'Practice 100+ subjective questions',
      unlocked: megaSubjPracticed >= 100,
      progress: `${Math.min(100, megaSubjPracticed)}/100 Qs`,
    },
    {
      id: 'writing-pro',
      title: 'Writing Pro',
      desc: 'Practice 250+ subjective answers',
      unlocked: megaSubjPracticed >= 250,
      progress: `${Math.min(250, megaSubjPracticed)}/250 Qs`,
    },
    {
      id: 'board-essayist',
      title: 'Board Essayist',
      desc: 'Cross 500 subjective Qs with schemes',
      unlocked: megaSubjPracticed >= 500,
      progress: `${Math.min(500, megaSubjPracticed)}/500 Qs`,
    },
    {
      id: 'thousand-subj-legend',
      title: '1,000 Subj Legend',
      desc: 'Complete 1,000+ Arts subjective answers',
      unlocked: megaSubjPracticed >= 1000,
      progress: `${Math.min(1000, megaSubjPracticed)}/1,000 Qs`,
    },
  ];

  // Auto-fetched Where to Improve
  const weakChapterMap = new Map<
    string,
    { label: string; chapter: string; hits: number; subjectId?: string; hasMegaMatch: boolean }
  >();

  for (const entry of scores) {
    for (const ch of entry.weakChapters) {
      const key = `${entry.subjectName}: ${ch}`;
      const prev = weakChapterMap.get(key);
      weakChapterMap.set(key, {
        label: key,
        chapter: ch,
        hits: (prev?.hits ?? 0) + 1,
        subjectId: entry.subjectId,
        hasMegaMatch: Boolean(megaChaptersBySubj.get(entry.subjectId)?.has(ch)),
      });
    }
  }

  for (const mc of interactiveSummary.weakChapters) {
    const key = `${mc.subjectName}: ${mc.chapter}`;
    const prev = weakChapterMap.get(key);
    weakChapterMap.set(key, {
      label: key,
      chapter: mc.chapter,
      hits: (prev?.hits ?? 0) + mc.missCount,
      subjectId: prev?.subjectId ?? mc.subjectId,
      hasMegaMatch: prev?.hasMegaMatch || mc.hasMegaMatch,
    });
  }

  const topWeakChapters = Array.from(weakChapterMap.values())
    .sort((a, b) => b.hits - a.hits)
    .slice(0, 6);

  const weakSubjects = subjectRollups
    .filter((st) => {
      if (st.loggedAvg !== null) return st.loggedAvg < targetPercent;
      const attempted = st.diag?.mcqAttempted ?? 0;
      const acc = st.diag?.mcqAccuracy ?? null;
      return attempted >= 3 && acc !== null && acc < targetPercent;
    })
    .sort((a, b) => (a.effectiveAvg ?? 0) - (b.effectiveAvg ?? 0))
    .slice(0, 3)
    .map((st) => ({
      subjectId: st.subj.id,
      shortName: st.subj.shortName,
      effectiveAvg: st.effectiveAvg,
    }));

  const unattemptedSubjects = subjectRollups
    .filter((st) => st.combinedSolvedCount === 0 && st.interactiveQsCount === 0)
    .map((st) => ({
      subjectId: st.subj.id,
      shortName: st.subj.shortName,
    }));

  const actionNudges: string[] = [];
  if (megaMcqAttempted < 50) {
    actionNudges.push(
      `Solve 20 MCQs per subject in the ${interactiveSummary.megaMcqTotal}-MCQ Mega Drill to calibrate chapter diagnostics`
    );
  }
  if (megaSubjPracticed < 25) {
    actionNudges.push(
      `Draft 5 marking-scheme answers per subject in the ${interactiveSummary.megaSubjTotal}-Question Subjective Bank`
    );
  }
  if (megaSubjFlagged > 0) {
    actionNudges.push(
      `Re-revise ${megaSubjFlagged} flagged subjective question${megaSubjFlagged === 1 ? '' : 's'} synced in your Mistake Book`
    );
  }
  if (
    interactiveSummary.grammarQuizAttempted >= 3 &&
    interactiveSummary.grammarAccuracy !== null &&
    interactiveSummary.grammarAccuracy < targetPercent
  ) {
    actionNudges.push(
      `English Grammar Lab quiz is at ${interactiveSummary.grammarAccuracy}% — review missed drills`
    );
  }
  if (interactiveSummary.plannerCompletedChecks === 0) {
    actionNudges.push('Check off today’s Dec 25 Board Planner revision & daily PYQ set');
  }

  const recentNotes = scores.filter((s) => s.mistakesNote.trim().length > 0).slice(0, 2);

  return {
    interactiveSummary,
    scorePercent,
    scoreSourceLabel,
    loggedPaperAvg,
    totalCombinedPyqsDone,
    achievements,
    unlockedAchievementsCount: achievements.filter((a) => a.unlocked).length,
    improvementInsights: {
      topWeakChapters,
      weakSubjects,
      unattemptedSubjects,
      actionNudges,
      recentNotes,
    },
  };
}
