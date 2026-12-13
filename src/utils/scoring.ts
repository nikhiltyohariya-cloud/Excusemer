import {
  AttemptSummary,
  ExamScope,
  Question,
  QuestionResponse,
  SectionScoreBreakdown,
  SubjectPaper,
} from '../types';

const SECTION_ORDER = ['A', 'B', 'C', 'D', 'E'];

export function getQuestionsForScope(
  paper: SubjectPaper,
  scope: ExamScope,
  chapters?: string[]
): Question[] {
  const isChapterMode = Array.isArray(chapters) && chapters.length > 0;

  if (isChapterMode) {
    let pool = paper.questions.filter((q) => chapters.includes(q.chapter));
    if (scope === 'mcq') {
      pool = pool.filter((q) => q.type === 'mcq');
    } else if (scope === 'subjective') {
      pool = pool.filter((q) => q.type === 'subjective');
    }
    const ordered: Question[] = [];
    for (const secId of SECTION_ORDER) {
      ordered.push(...pool.filter((q) => q.section === secId));
    }
    const leftovers = pool.filter((q) => !SECTION_ORDER.includes(q.section));
    ordered.push(...leftovers);
    return ordered.map((q, idx) => ({ ...q, number: idx + 1 }));
  }

  if (scope === 'mcq') {
    return paper.questions.filter((q) => q.type === 'mcq');
  }
  if (scope === 'subjective') {
    return paper.questions.filter((q) => q.type === 'subjective');
  }
  if (paper.id === 'mega') {
    return paper.questions;
  }

  // Full board paper: slice strictly to official CBSE blueprint counts per section
  // so expanded multi-year PYQ pools never inflate 3-hour board paper marks or counts.
  const selected: Question[] = [];
  for (const secRule of paper.sections) {
    const secPool = paper.questions.filter((q) => q.section === secRule.id);
    if (paper.id === 'eng' && secRule.id === 'A') {
      const passageQs = secPool
        .filter((q) => q.chapter.includes('Unseen Literary Passage'))
        .slice(0, 12);
      const poemQs = secPool.filter((q) => q.chapter.includes('Unseen Poem')).slice(0, 4);
      const caseQs = secPool.filter((q) => q.chapter.includes('Case-Based')).slice(0, 4);
      selected.push(...passageQs, ...poemQs, ...caseQs);
    } else if (paper.id === 'eng' && secRule.id === 'B') {
      const grammarMcqs = secPool.filter((q) => q.type === 'mcq').slice(0, 8);
      const shortWriting = secPool
        .filter((q) => q.type === 'subjective' && q.marks === 5)
        .slice(0, 2);
      const longEssay = secPool
        .filter((q) => q.type === 'subjective' && q.marks === 10)
        .slice(0, 1);
      selected.push(...grammarMcqs, ...shortWriting, ...longEssay);
    } else if (paper.id === 'eng' && secRule.id === 'C') {
      const extracts = secPool
        .filter((q) => q.type === 'subjective' && Boolean(q.passage) && q.marks === 4)
        .slice(0, 2);
      const shortAns = secPool
        .filter((q) => q.type === 'subjective' && !q.passage && q.marks === 4)
        .slice(0, 2);
      const longAns = secPool
        .filter((q) => q.type === 'subjective' && q.marks === 8)
        .slice(0, 2);
      selected.push(...extracts, ...shortAns, ...longAns);
    } else if (paper.id === 'geo' && secRule.id === 'E') {
      const worldMap = secPool
        .filter((q) => q.chapter.toLowerCase().includes('world'))
        .slice(0, 1);
      const indiaMap = secPool
        .filter((q) => q.chapter.toLowerCase().includes('india'))
        .slice(0, 1);
      selected.push(...worldMap, ...indiaMap);
    } else {
      selected.push(...secPool.slice(0, secRule.questionCount));
    }
  }
  return selected.map((q, idx) => ({ ...q, number: idx + 1 }));
}

export function isQuestionAttempted(q: Question, res?: QuestionResponse): boolean {
  if (!res) return false;
  if (q.type === 'mcq') {
    return typeof res.selectedOption === 'number';
  }
  return Boolean((res.subjectiveText ?? '').trim().length > 0 || typeof res.selfEvalMarks === 'number');
}

/**
 * Computes official CBSE section-capped scoring.
 * For example, in Physical Education (048):
 *   - Section B has 6 questions (2m each), CBSE counts best 5 (max 10 marks).
 *   - Section C has 6 questions (3m each), CBSE counts best 5 (max 15 marks).
 *   - Section E has 4 questions (5m each), CBSE counts best 3 (max 15 marks).
 * If a student attempts more than maxAttemptable in a capped section, the highest-scoring
 * `maxAttemptable` responses are counted and capped at `maxSectionMarks`.
 */
export function computeAttemptSummary(
  paper: SubjectPaper,
  questions: Question[],
  responses: Record<string, QuestionResponse>,
  scope: ExamScope,
  isChapterMode = false
): AttemptSummary {
  let mcqCorrect = 0;
  let mcqIncorrect = 0;
  let mcqUnattempted = 0;
  let mcqMarks = 0;
  let mcqMaxMarks = 0;

  let subjectiveAttempted = 0;
  let subjectiveTotal = 0;
  let subjectiveEvaluated = 0;
  let subjectiveMarks = 0;
  let subjectiveMaxMarks = 0;

  // Group active questions by section
  const questionsBySection = new Map<string, Question[]>();
  for (const q of questions) {
    const arr = questionsBySection.get(q.section) ?? [];
    arr.push(q);
    questionsBySection.set(q.section, arr);
  }

  const sectionBreakdowns: SectionScoreBreakdown[] = [];
  let totalScored = 0;
  let maxPossibleMarks = 0;

  for (const secRule of paper.sections) {
    const secQuestions = questionsBySection.get(secRule.id) ?? [];
    if (secQuestions.length === 0) continue;

    // Determine effective cap for this section given the chosen scope (chapter tests count all included Qs)
    const isFullSectionPresent =
      !isChapterMode && scope === 'full' && secQuestions.length === secRule.questionCount;
    const effectiveMaxAttemptable = isFullSectionPresent
      ? secRule.maxAttemptable
      : secQuestions.length;

    const effectiveMaxMarks = isFullSectionPresent
      ? secRule.maxSectionMarks
      : secQuestions.reduce((acc, q) => acc + q.marks, 0);

    const perQuestionScores: { q: Question; score: number; attempted: boolean }[] = [];

    for (const q of secQuestions) {
      const res = responses[q.id];
      const attempted = isQuestionAttempted(q, res);
      let score = 0;

      if (q.type === 'mcq') {
        if (!attempted) {
          mcqUnattempted++;
        } else if (res?.selectedOption === q.correctOptionIndex) {
          mcqCorrect++;
          score = q.marks;
        } else {
          mcqIncorrect++;
        }
      } else {
        subjectiveTotal++;
        if (attempted) {
          subjectiveAttempted++;
        }
        if (typeof res?.selfEvalMarks === 'number') {
          subjectiveEvaluated++;
          score = Math.min(q.marks, Math.max(0, res.selfEvalMarks));
        }
      }

      perQuestionScores.push({ q, score, attempted });
    }

    // Apply CBSE best-N section cap
    const sortedScores = [...perQuestionScores].sort((a, b) => b.score - a.score);
    const countedSlice = sortedScores.slice(0, effectiveMaxAttemptable);
    const rawSectionScored = countedSlice.reduce((sum, item) => sum + item.score, 0);
    const cappedSectionScored = Math.min(effectiveMaxMarks, Math.round(rawSectionScored * 10) / 10);

    const attemptedInSection = perQuestionScores.filter((item) => item.attempted).length;
    const wasCapped =
      effectiveMaxAttemptable < secQuestions.length &&
      attemptedInSection > effectiveMaxAttemptable;

    // Accumulate MCQ & Subjective capped contributions
    const hasOnlyMcq = secQuestions.every((q) => q.type === 'mcq');
    const hasOnlySubj = secQuestions.every((q) => q.type === 'subjective');

    if (hasOnlyMcq) {
      mcqMarks += cappedSectionScored;
      mcqMaxMarks += effectiveMaxMarks;
    } else if (hasOnlySubj) {
      subjectiveMarks += cappedSectionScored;
      subjectiveMaxMarks += effectiveMaxMarks;
    } else {
      // Mixed section (e.g., English Elective Section B: 8 MCQs + 3 Subjective)
      for (const item of countedSlice) {
        if (item.q.type === 'mcq') {
          mcqMarks += item.score;
        } else {
          subjectiveMarks += item.score;
        }
      }
      for (const q of secQuestions) {
        if (q.type === 'mcq') mcqMaxMarks += q.marks;
        else subjectiveMaxMarks += q.marks;
      }
    }

    totalScored += cappedSectionScored;
    maxPossibleMarks += effectiveMaxMarks;

    sectionBreakdowns.push({
      sectionId: secRule.id,
      sectionTitle: secRule.title,
      scored: cappedSectionScored,
      maxMarks: effectiveMaxMarks,
      attemptedCount: attemptedInSection,
      totalCount: secQuestions.length,
      maxAttemptable: effectiveMaxAttemptable,
      wasCapped,
    });
  }

  // Round cleanly to 1 decimal place
  totalScored = Math.round(totalScored * 10) / 10;
  mcqMarks = Math.round(mcqMarks * 10) / 10;
  subjectiveMarks = Math.round(subjectiveMarks * 10) / 10;

  const percentage =
    maxPossibleMarks > 0 ? Math.round((totalScored / maxPossibleMarks) * 1000) / 10 : 0;

  // Guard scope-specific clarity
  void scope;

  return {
    totalScored,
    maxPossibleMarks,
    percentage,
    mcqCorrect,
    mcqIncorrect,
    mcqUnattempted,
    mcqMarks,
    mcqMaxMarks,
    subjectiveAttempted,
    subjectiveTotal,
    subjectiveEvaluated,
    subjectiveMarks,
    subjectiveMaxMarks,
    sectionBreakdowns,
  };
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) return `${hrs}:${pad(mins)}:${pad(secs)}`;
  return `${pad(mins)}:${pad(secs)}`;
}
