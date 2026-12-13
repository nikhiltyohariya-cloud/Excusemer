import { CORE_PAPERS } from '../data/papers';
import {
  PLANNER_SUBJECTS,
  addDays,
  parseLocalDate,
  toLocalDateISO,
} from '../data/plannerSyllabus';
import { QUICK_CAPSULES } from '../data/quickCapsules';
import { STUDY_NOTES } from '../data/studyNotes';
import {
  AttemptRecord,
  CoreSubjectId,
  PlannerSlot,
  PlannerState,
  QuestionStats,
} from '../types';

export interface SubjectDashboardMetric {
  id: CoreSubjectId;
  code: string;
  name: string;
  shortName: string;
  examDate: string;
  examDateISO: string;
  daysUntilExam: number;
  // Planner chapters / slots
  chaptersTotal: number;
  chaptersCompleted: number;
  phase1Total: number;
  phase1Completed: number;
  chaptersPercent: number;
  // PYQ bank
  pyqTotal: number;
  pyqAttempted: number;
  pyqMastered: number;
  pyqFlagged: number;
  pyqPercent: number;
  // Scores & attempts
  attemptCount: number;
  avgScorePercent: number | null;
  bestScorePercent: number | null;
  latestScorePercent: number | null;
  mcqAccuracyPercent: number | null;
  timedSeconds: number;
  // Subject study rating
  subjectRating: number; // 0..100
  subjectGrade: string;
  readinessLabel: 'Not Started' | 'In Progress' | 'Revision Stage' | 'Board Ready';
  // Styling metadata
  barClass: string;
}

export interface StudyRatingPillar {
  id: 'chapters' | 'pyqs' | 'scores' | 'consistency';
  label: string;
  points: number; // 0..25
  maxPoints: 25;
  percent: number; // 0..100
  detail: string;
}

export interface StudyRecommendation {
  id: string;
  priority: 'high' | 'medium' | 'positive';
  title: string;
  detail: string;
  actionLabel: string;
  actionType: 'open-planner' | 'practice-subject' | 'open-capsules' | 'open-notes' | 'open-papers';
  subjectId?: CoreSubjectId;
}

export interface FlattenedChapterItem {
  dayNumber: number;
  weekNumber: number;
  phase: 1 | 2;
  dateISO: string;
  slot: PlannerSlot;
}

export interface StudyDashboardAnalytics {
  // Chapters (from 60-day planner)
  totalChapters: number;
  completedChapters: number;
  chaptersPercent: number;
  phase1Total: number;
  phase1Completed: number;
  phase2Total: number;
  phase2Completed: number;
  flattenedChapters: FlattenedChapterItem[];

  // PYQs (from questionStats across all 5 core subjects)
  totalPyqs: number;
  attemptedPyqs: number;
  masteredPyqs: number;
  flaggedPyqs: number;
  pyqCoveragePercent: number;

  // Scores & Tests
  totalAttempts: number;
  averageScorePercent: number | null;
  bestScorePercent: number | null;
  overallMcqAccuracy: number | null;
  totalTimedSeconds: number;
  scoreTrend: {
    id: string;
    label: string;
    subjectShort: string;
    dateLabel: string;
    percent: number;
    marksLabel: string;
  }[];

  // Study Resources & Streak
  studyStreakDays: number;
  daysToFirstExam: number;
  notesBookmarked: number;
  notesTotal: number;
  capsulesRevised: number;
  capsulesTotal: number;
  subjectsTouchedCount: number;

  // Per-subject breakdown (chronological board exam order)
  subjects: SubjectDashboardMetric[];

  // "Rate My Study" Overall Engine
  overallRating: number; // 0..100
  starRating: number; // 0.0..5.0
  grade: string; // 'A1', 'A2', 'B1', 'B2', 'C1', 'New'
  verdictTitle: string;
  verdictSummary: string;
  pillars: StudyRatingPillar[];
  strongestSubject: SubjectDashboardMetric | null;
  focusSubject: SubjectDashboardMetric | null;
  recommendations: StudyRecommendation[];
}

function getGradeFromScore(score: number, hasAnyActivity: boolean): {
  grade: string;
  verdictTitle: string;
  verdictSummary: string;
} {
  if (!hasAnyActivity || score === 0) {
    return {
      grade: '—',
      verdictTitle: 'Ready to Begin',
      verdictSummary:
        'Complete your first chapter slot or attempt a chapter-wise PYQ test to unlock your live CBSE 2027 study rating.',
    };
  }
  if (score >= 88) {
    return {
      grade: 'A1',
      verdictTitle: 'Board Distinction Pace',
      verdictSummary:
        'Outstanding syllabus completion, deep PYQ mastery, and strong timed exam accuracy across your Arts subjects.',
    };
  }
  if (score >= 74) {
    return {
      grade: 'A2',
      verdictTitle: 'Strong Board Readiness',
      verdictSummary:
        'You are comfortably ahead of pace. Tighten up flagged PYQs and keep your timed mock routine steady.',
    };
  }
  if (score >= 58) {
    return {
      grade: 'B1',
      verdictTitle: 'Solid Momentum',
      verdictSummary:
        'Consistent chapter progress is paying off. Push PYQ paper practice on lower-scoring subjects to break into A-grade territory.',
    };
  }
  if (score >= 38) {
    return {
      grade: 'B2',
      verdictTitle: 'Building Consistency',
      verdictSummary:
        'A healthy foundation is underway. Pair every finished chapter with its chapter-wise PYQ test to lift retention and score.',
    };
  }
  return {
    grade: 'C1',
    verdictTitle: 'Early Warm-Up',
    verdictSummary:
      'You have started tracking your prep. Aim for 2 daily study slots and at least one timed PYQ quiz this week to accelerate.',
  };
}

function getSubjectGrade(score: number, hasActivity: boolean): string {
  if (!hasActivity) return '—';
  if (score >= 88) return 'A1';
  if (score >= 74) return 'A2';
  if (score >= 58) return 'B1';
  if (score >= 38) return 'B2';
  return 'C1';
}

function computePlannerStreak(plannerState: PlannerState): number {
  const completedDaySet = new Set<string>();
  for (const day of plannerState.days) {
    const anyDone = day.slots[0].completed || day.slots[1].completed;
    if (anyDone) {
      const dt = addDays(plannerState.startDateISO, day.dayNumber - 1);
      completedDaySet.add(toLocalDateISO(dt));
    }
  }
  if (completedDaySet.size === 0) return 0;

  // Compute longest consecutive chain ending at latest completed date (or today if active)
  const sortedDates = Array.from(completedDaySet).sort();
  let streak = 1;
  for (let i = sortedDates.length - 1; i > 0; i--) {
    const curr = parseLocalDate(sortedDates[i]);
    const prev = parseLocalDate(sortedDates[i - 1]);
    const diff = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
    if (diff === 1) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

export function computeStudyDashboardAnalytics(
  plannerState: PlannerState,
  attempts: AttemptRecord[],
  questionStats: QuestionStats,
  bookmarks: string[],
  revisedCapsules: string[]
): StudyDashboardAnalytics {
  const now = new Date();
  const todayLocal = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // 1. Flatten all planner chapter slots
  const flattenedChapters: FlattenedChapterItem[] = [];
  let completedChapters = 0;
  let phase1Total = 0;
  let phase1Completed = 0;
  let phase2Total = 0;
  let phase2Completed = 0;

  const subjectSlotStats: Record<
    CoreSubjectId,
    { total: number; done: number; p1Total: number; p1Done: number }
  > = {
    pe: { total: 0, done: 0, p1Total: 0, p1Done: 0 },
    geo: { total: 0, done: 0, p1Total: 0, p1Done: 0 },
    eng: { total: 0, done: 0, p1Total: 0, p1Done: 0 },
    pol: { total: 0, done: 0, p1Total: 0, p1Done: 0 },
    his: { total: 0, done: 0, p1Total: 0, p1Done: 0 },
  };

  for (const day of plannerState.days) {
    const dt = addDays(plannerState.startDateISO, day.dayNumber - 1);
    const dateISO = toLocalDateISO(dt);
    for (const slot of day.slots) {
      flattenedChapters.push({
        dayNumber: day.dayNumber,
        weekNumber: day.weekNumber,
        phase: day.phase,
        dateISO,
        slot,
      });
      const subj = subjectSlotStats[slot.subjectId];
      subj.total += 1;
      if (day.phase === 1) {
        phase1Total += 1;
        subj.p1Total += 1;
      } else {
        phase2Total += 1;
      }

      if (slot.completed) {
        completedChapters += 1;
        subj.done += 1;
        if (day.phase === 1) {
          phase1Completed += 1;
          subj.p1Done += 1;
        } else {
          phase2Completed += 1;
        }
      }
    }
  }

  const totalChapters = flattenedChapters.length;
  const chaptersPercent =
    totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0;

  // 2. Per-subject metrics across PYQs, Attempts, and Planner Chapters
  let totalPyqs = 0;
  let attemptedPyqs = 0;
  let flaggedPyqs = 0;
  let totalMcqCorrect = 0;
  let totalMcqAnswered = 0;
  let totalTimedSeconds = 0;

  for (const att of attempts) {
    totalMcqCorrect += att.summary.mcqCorrect;
    totalMcqAnswered += att.summary.mcqCorrect + att.summary.mcqIncorrect;
    totalTimedSeconds += att.durationSeconds;
  }

  const subjects: SubjectDashboardMetric[] = CORE_PAPERS.map((paper) => {
    const id = paper.id as CoreSubjectId;
    const examDt = new Date(paper.examDateISO);
    const examLocal = new Date(examDt.getFullYear(), examDt.getMonth(), examDt.getDate());
    const daysUntilExam = Math.max(
      0,
      Math.ceil((examLocal.getTime() - todayLocal.getTime()) / (1000 * 60 * 60 * 24))
    );

    // PYQs
    const pyqTotal = paper.questions.length;
    let pyqAttempted = 0;
    let pyqFlagged = 0;
    for (const q of paper.questions) {
      if ((questionStats.seen[q.id] ?? 0) > 0) pyqAttempted += 1;
      if (questionStats.missed[q.id]) pyqFlagged += 1;
    }
    const pyqMastered = Math.max(0, pyqAttempted - pyqFlagged);
    const pyqPercent = pyqTotal > 0 ? Math.round((pyqAttempted / pyqTotal) * 100) : 0;

    totalPyqs += pyqTotal;
    attemptedPyqs += pyqAttempted;
    flaggedPyqs += pyqFlagged;

    // Attempts for this subject
    const subAttempts = attempts.filter((a) => a.subjectId === id);
    const attemptCount = subAttempts.length;
    const scorePercents = subAttempts.map((a) => a.summary.percentage);
    const avgScorePercent =
      attemptCount > 0
        ? Math.round(
            (scorePercents.reduce((sum, p) => sum + p, 0) / attemptCount) * 10
          ) / 10
        : null;
    const bestScorePercent =
      attemptCount > 0 ? Math.round(Math.max(...scorePercents) * 10) / 10 : null;
    const latestScorePercent =
      attemptCount > 0 ? Math.round(subAttempts[0].summary.percentage * 10) / 10 : null;

    let subMcqCorrect = 0;
    let subMcqAnswered = 0;
    let subTimed = 0;
    for (const a of subAttempts) {
      subMcqCorrect += a.summary.mcqCorrect;
      subMcqAnswered += a.summary.mcqCorrect + a.summary.mcqIncorrect;
      subTimed += a.durationSeconds;
    }
    const mcqAccuracyPercent =
      subMcqAnswered > 0 ? Math.round((subMcqCorrect / subMcqAnswered) * 100) : null;

    // Chapters
    const cStats = subjectSlotStats[id];
    const chaptersPercentSubj =
      cStats.total > 0 ? Math.round((cStats.done / cStats.total) * 100) : 0;

    // Subject rating (0..100):
    // 40% Chapters completed + 35% PYQ mastery coverage + 25% Avg exam score
    const pyqMasteryRatio = pyqTotal > 0 ? (pyqMastered / pyqTotal) * 100 : 0;
    const effectiveScore =
      avgScorePercent !== null
        ? avgScorePercent
        : pyqAttempted > 0
          ? Math.round((pyqMastered / pyqAttempted) * 75)
          : 0;
    const hasActivity = cStats.done > 0 || pyqAttempted > 0 || attemptCount > 0;
    const subjectRating = hasActivity
      ? Math.min(
          100,
          Math.round(
            chaptersPercentSubj * 0.4 + pyqMasteryRatio * 0.35 + effectiveScore * 0.25
          )
        )
      : 0;

    let readinessLabel: SubjectDashboardMetric['readinessLabel'] = 'Not Started';
    if (!hasActivity) {
      readinessLabel = 'Not Started';
    } else if (
      (pyqPercent >= 75 || chaptersPercentSubj >= 75) &&
      subjectRating >= 72
    ) {
      readinessLabel = 'Board Ready';
    } else if (pyqPercent >= 45 || chaptersPercentSubj >= 45 || subjectRating >= 45) {
      readinessLabel = 'Revision Stage';
    } else {
      readinessLabel = 'In Progress';
    }

    return {
      id,
      code: paper.code,
      name: paper.name,
      shortName: paper.shortName,
      examDate: paper.examDate,
      examDateISO: paper.examDateISO,
      daysUntilExam,
      chaptersTotal: cStats.total,
      chaptersCompleted: cStats.done,
      phase1Total: cStats.p1Total,
      phase1Completed: cStats.p1Done,
      chaptersPercent: chaptersPercentSubj,
      pyqTotal,
      pyqAttempted,
      pyqMastered,
      pyqFlagged,
      pyqPercent,
      attemptCount,
      avgScorePercent,
      bestScorePercent,
      latestScorePercent,
      mcqAccuracyPercent,
      timedSeconds: subTimed,
      subjectRating,
      subjectGrade: getSubjectGrade(subjectRating, hasActivity),
      readinessLabel,
      barClass: PLANNER_SUBJECTS[id].barClass,
    };
  });

  const masteredPyqs = Math.max(0, attemptedPyqs - flaggedPyqs);
  const pyqCoveragePercent =
    totalPyqs > 0 ? Math.round((attemptedPyqs / totalPyqs) * 100) : 0;

  const totalAttempts = attempts.length;
  const averageScorePercent =
    totalAttempts > 0
      ? Math.round(
          (attempts.reduce((s, a) => s + a.summary.percentage, 0) / totalAttempts) * 10
        ) / 10
      : null;
  const bestScorePercent =
    totalAttempts > 0
      ? Math.round(Math.max(...attempts.map((a) => a.summary.percentage)) * 10) / 10
      : null;
  const overallMcqAccuracy =
    totalMcqAnswered > 0 ? Math.round((totalMcqCorrect / totalMcqAnswered) * 100) : null;

  // Chronological trend (oldest -> newest, up to 12 most recent)
  const scoreTrend = [...attempts]
    .reverse()
    .slice(-12)
    .map((att, idx) => {
      const dt = new Date(att.completedAt);
      const dateLabel = dt.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
      });
      const short =
        att.subjectId === 'mega'
          ? 'Mega'
          : CORE_PAPERS.find((p) => p.id === att.subjectId)?.shortName ?? att.subjectName;
      return {
        id: att.id,
        label: `#${idx + 1} ${short}`,
        subjectShort: short,
        dateLabel,
        percent: Math.round(att.summary.percentage * 10) / 10,
        marksLabel: `${att.summary.totalScored}/${att.summary.maxPossibleMarks}`,
      };
    });

  const studyStreakDays = computePlannerStreak(plannerState);
  const daysToFirstExam =
    subjects.length > 0 ? Math.min(...subjects.map((s) => s.daysUntilExam)) : 0;

  const notesTotal = STUDY_NOTES.length;
  const notesBookmarked = bookmarks.length;
  const capsulesTotal = QUICK_CAPSULES.length;
  const capsulesRevised = revisedCapsules.length;

  const subjectsTouchedCount = subjects.filter(
    (s) => s.chaptersCompleted > 0 || s.pyqAttempted > 0 || s.attemptCount > 0
  ).length;

  // 3. "Rate My Study" 4-Pillar Scoring Engine (Transparent 100-Point Model)
  const p1Ratio = phase1Total > 0 ? phase1Completed / phase1Total : 0;
  const p2Ratio = phase2Total > 0 ? phase2Completed / phase2Total : 0;
  const resourceRatio =
    notesTotal + capsulesTotal > 0
      ? (notesBookmarked + capsulesRevised) / (notesTotal + capsulesTotal)
      : 0;
  const chaptersPillarPct = Math.min(
    100,
    Math.round((p1Ratio * 0.72 + p2Ratio * 0.16 + resourceRatio * 0.12) * 100)
  );
  const chaptersPillarPts = Math.round((chaptersPillarPct / 100) * 25 * 10) / 10;

  const pyqMasteryOfSeen = attemptedPyqs > 0 ? masteredPyqs / attemptedPyqs : 0;
  const pyqBankRatio = totalPyqs > 0 ? attemptedPyqs / totalPyqs : 0;
  const pyqPillarPct = Math.min(
    100,
    Math.round((pyqBankRatio * 0.7 + pyqMasteryOfSeen * 0.3) * 100)
  );
  const pyqPillarPts = Math.round((pyqPillarPct / 100) * 25 * 10) / 10;

  const scorePillarPct =
    averageScorePercent !== null
      ? Math.min(100, Math.round(averageScorePercent))
      : 0;
  const scorePillarPts = Math.round((scorePillarPct / 100) * 25 * 10) / 10;

  const streakScore = Math.min(1, studyStreakDays / 10); // 10-day streak = full streak marks
  const hoursLogged = totalTimedSeconds / 3600;
  const practiceScore = Math.min(1, hoursLogged / 6); // 6+ timed exam hrs = full practice marks
  const balanceScore = subjectsTouchedCount / 5;
  const consistencyPillarPct = Math.min(
    100,
    Math.round((streakScore * 0.35 + practiceScore * 0.35 + balanceScore * 0.3) * 100)
  );
  const consistencyPillarPts = Math.round((consistencyPillarPct / 100) * 25 * 10) / 10;

  const hasAnyActivity =
    completedChapters > 0 ||
    attemptedPyqs > 0 ||
    totalAttempts > 0 ||
    notesBookmarked > 0 ||
    capsulesRevised > 0;

  const overallRating = hasAnyActivity
    ? Math.min(
        100,
        Math.round(
          chaptersPillarPts + pyqPillarPts + scorePillarPts + consistencyPillarPts
        )
      )
    : 0;

  const starRating = Math.round((overallRating / 20) * 10) / 10; // 0.0 to 5.0
  const { grade, verdictTitle, verdictSummary } = getGradeFromScore(
    overallRating,
    hasAnyActivity
  );

  const pillars: StudyRatingPillar[] = [
    {
      id: 'chapters',
      label: 'Chapters & Notes',
      points: chaptersPillarPts,
      maxPoints: 25,
      percent: chaptersPillarPct,
      detail: `${completedChapters}/${totalChapters} study slots · ${capsulesRevised}/${capsulesTotal} capsules`,
    },
    {
      id: 'pyqs',
      label: 'PYQ Coverage',
      points: pyqPillarPts,
      maxPoints: 25,
      percent: pyqPillarPct,
      detail: `${attemptedPyqs}/${totalPyqs} PYQs attempted · ${masteredPyqs} mastered`,
    },
    {
      id: 'scores',
      label: 'Exam Scores',
      points: scorePillarPts,
      maxPoints: 25,
      percent: scorePillarPct,
      detail:
        averageScorePercent !== null
          ? `${averageScorePercent}% avg across ${totalAttempts} test${totalAttempts === 1 ? '' : 's'}`
          : 'No timed tests scored yet',
    },
    {
      id: 'consistency',
      label: 'Consistency & Balance',
      points: consistencyPillarPts,
      maxPoints: 25,
      percent: consistencyPillarPct,
      detail: `${studyStreakDays}d streak · ${subjectsTouchedCount}/5 subjects active`,
    },
  ];

  // Strongest & Focus subjects
  const activeSubjects = subjects.filter(
    (s) => s.chaptersCompleted > 0 || s.pyqAttempted > 0 || s.attemptCount > 0
  );
  const strongestSubject =
    activeSubjects.length > 0
      ? [...activeSubjects].sort((a, b) => b.subjectRating - a.subjectRating)[0]
      : null;

  // Focus subject: lowest rating, breaking ties by earliest upcoming board exam
  const focusSubject = [...subjects].sort((a, b) => {
    if (a.subjectRating !== b.subjectRating) return a.subjectRating - b.subjectRating;
    return a.daysUntilExam - b.daysUntilExam;
  })[0];

  // Actionable, data-driven recommendations
  const recommendations: StudyRecommendation[] = [];

  if (focusSubject) {
    recommendations.push({
      id: 'rec-focus-subject',
      priority: 'high',
      title: `Prioritise ${focusSubject.name} (${focusSubject.code})`,
      detail:
        focusSubject.subjectRating === 0
          ? `0% started with ${focusSubject.daysUntilExam} days left until ${focusSubject.examDate}. Attempt a short chapter PYQ quiz to break the ice.`
          : `Currently your lowest-rated subject (${focusSubject.subjectRating}/100 · ${focusSubject.chaptersPercent}% chapters, ${focusSubject.pyqPercent}% PYQs).`,
      actionLabel: `Practice ${focusSubject.shortName}`,
      actionType: 'practice-subject',
      subjectId: focusSubject.id,
    });
  }

  if (flaggedPyqs > 0) {
    const mostFlagged = [...subjects].sort((a, b) => b.pyqFlagged - a.pyqFlagged)[0];
    recommendations.push({
      id: 'rec-flagged-pyqs',
      priority: 'high',
      title: `Re-attempt ${flaggedPyqs} Flagged PYQ${flaggedPyqs === 1 ? '' : 's'}`,
      detail: `${mostFlagged.name} has ${mostFlagged.pyqFlagged} missed question${mostFlagged.pyqFlagged === 1 ? '' : 's'}. Dynamic paper shuffling automatically prioritises your missed questions first.`,
      actionLabel: `Revise ${mostFlagged.shortName} PYQs`,
      actionType: 'practice-subject',
      subjectId: mostFlagged.id,
    });
  } else if (totalAttempts === 0) {
    recommendations.push({
      id: 'rec-first-test',
      priority: 'medium',
      title: 'Take Your First Timed PYQ Paper',
      detail:
        'Exam Scores contribute 25 points to your Study Rating. Start with Physical Education (your 1st board exam on 18 Feb 2027).',
      actionLabel: 'Start PE Test',
      actionType: 'practice-subject',
      subjectId: 'pe',
    });
  }

  const nextPendingChapter = flattenedChapters.find((item) => !item.slot.completed);
  if (nextPendingChapter) {
    recommendations.push({
      id: 'rec-next-chapter',
      priority: 'medium',
      title: `Next Up: Day ${nextPendingChapter.dayNumber} · ${PLANNER_SUBJECTS[nextPendingChapter.slot.subjectId].shortName}`,
      detail: `${nextPendingChapter.slot.topic} (${nextPendingChapter.slot.bookTag}). Completing daily slots builds your study streak.`,
      actionLabel: 'Open Study Planner',
      actionType: 'open-planner',
    });
  }

  if (capsulesRevised < Math.min(5, capsulesTotal)) {
    recommendations.push({
      id: 'rec-capsules',
      priority: 'positive',
      title: 'Lock In High-Yield Facts with Quick Capsules',
      detail: `You have revised ${capsulesRevised} of ${capsulesTotal} capsules. Flipping 2 flashcards after each chapter boosts long-term recall.`,
      actionLabel: 'Open Quick Capsules',
      actionType: 'open-capsules',
    });
  } else if (strongestSubject && strongestSubject.subjectRating >= 70) {
    recommendations.push({
      id: 'rec-strength',
      priority: 'positive',
      title: `${strongestSubject.name} Is Leading Your Prep (${strongestSubject.subjectRating}/100)`,
      detail: `Great work maintaining ${strongestSubject.chaptersPercent}% chapter completion and ${strongestSubject.pyqPercent}% PYQ coverage. Maintain with weekly timed mocks.`,
      actionLabel: 'Open Board Papers',
      actionType: 'open-papers',
    });
  }

  return {
    totalChapters,
    completedChapters,
    chaptersPercent,
    phase1Total,
    phase1Completed,
    phase2Total,
    phase2Completed,
    flattenedChapters,
    totalPyqs,
    attemptedPyqs,
    masteredPyqs,
    flaggedPyqs,
    pyqCoveragePercent,
    totalAttempts,
    averageScorePercent,
    bestScorePercent,
    overallMcqAccuracy,
    totalTimedSeconds,
    scoreTrend,
    studyStreakDays,
    daysToFirstExam,
    notesBookmarked,
    notesTotal,
    capsulesRevised,
    capsulesTotal,
    subjectsTouchedCount,
    subjects,
    overallRating,
    starRating,
    grade,
    verdictTitle,
    verdictSummary,
    pillars,
    strongestSubject,
    focusSubject,
    recommendations: recommendations.slice(0, 3),
  };
}
