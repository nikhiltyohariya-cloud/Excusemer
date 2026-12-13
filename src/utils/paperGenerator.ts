import {
  ChapterGroup,
  ExamScope,
  GeneratedPaperSet,
  Question,
  QuestionResponse,
  QuestionStats,
  SubjectPaper,
} from '../types';
import { CORE_PAPERS } from '../data/papers';

/**
 * Auto-calculates CBSE chapter test duration:
 * 2 min per MCQ + 5 min per Subjective, minimum 10 mins (capped at 180 mins).
 */
export function calculateChapterTimerMinutes(questions: Question[]): number {
  let mcq = 0;
  let subj = 0;
  for (const q of questions) {
    if (q.type === 'subjective') subj++;
    else mcq++;
  }
  return Math.max(10, Math.min(180, mcq * 2 + subj * 5));
}

/**
 * Extracts a clean PYQ year span label (e.g. "2020–2025" or "2024") from a list of questions.
 */
export function extractYearSpan(questions: Question[]): string {
  const years = new Set<number>();
  for (const q of questions) {
    const matches = (q.pyqYear ?? '').match(/20\d{2}/g);
    if (matches) {
      for (const m of matches) {
        years.add(Number(m));
      }
    }
  }
  if (years.size === 0) return 'CBSE PYQs';
  const sorted = Array.from(years).sort((a, b) => a - b);
  return sorted.length === 1 ? `${sorted[0]}` : `${sorted[0]}–${sorted[sorted.length - 1]}`;
}

/**
 * Groups all PYQs in a subject paper by chapter with marks, MCQ/Subjective breakdown,
 * PYQ year range, and auto-calculated recommended timer.
 */
export function getSubjectChapters(paper: SubjectPaper): ChapterGroup[] {
  const map = new Map<string, Question[]>();
  for (const q of paper.questions) {
    const list = map.get(q.chapter) ?? [];
    list.push(q);
    map.set(q.chapter, list);
  }

  const groups: ChapterGroup[] = [];
  let idx = 1;
  for (const [name, questions] of map.entries()) {
    let mcqCount = 0;
    let subjCount = 0;
    let totalMarks = 0;
    for (const q of questions) {
      if (q.type === 'subjective') subjCount++;
      else mcqCount++;
      totalMarks += q.marks;
    }
    groups.push({
      index: idx++,
      name,
      questions,
      mcqCount,
      subjCount,
      totalMarks,
      recommendedMinutes: calculateChapterTimerMinutes(questions),
      yearSpan: extractYearSpan(questions),
    });
  }
  return groups;
}

export function generatePaperSetId(): string {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const letter = letters[Math.floor(Math.random() * letters.length)];
  const num = Math.floor(10 + Math.random() * 90);
  return `SET-${letter}${num}`;
}

export function fisherYatesShuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function cloneAndShuffleQuestion(rawQ: Question, newNumber: number): Question {
  const q: Question = {
    ...rawQ,
    number: newNumber,
    options: rawQ.options ? [...rawQ.options] : undefined,
    markingScheme: rawQ.markingScheme ? [...rawQ.markingScheme] : undefined,
    orAlternative: rawQ.orAlternative
      ? {
          ...rawQ.orAlternative,
          markingScheme: [...rawQ.orAlternative.markingScheme],
        }
      : undefined,
  };

  // Shuffle 4 MCQ options safely while tracking the exact correct answer index
  if (
    q.type === 'mcq' &&
    Array.isArray(q.options) &&
    q.options.length === 4 &&
    typeof q.correctOptionIndex === 'number'
  ) {
    const indexed = q.options.map((text, idx) => ({
      text,
      isCorrect: idx === q.correctOptionIndex,
    }));
    const shuffled = fisherYatesShuffle(indexed);
    q.options = shuffled.map((item) => item.text);
    q.correctOptionIndex = shuffled.findIndex((item) => item.isCorrect);
  }

  return q;
}

function prioritizeAndSample(
  pool: Question[],
  targetCount: number,
  qStats: QuestionStats
): Question[] {
  const seen = qStats.seen ?? {};
  const missed = qStats.missed ?? {};

  // Tier 0: Never seen before; Tier 1: Previously missed/flagged; Tier 2: Mastered
  const unseen = fisherYatesShuffle(pool.filter((q) => !seen[q.id]));
  const flagged = fisherYatesShuffle(pool.filter((q) => seen[q.id] && missed[q.id]));
  const mastered = fisherYatesShuffle(pool.filter((q) => seen[q.id] && !missed[q.id]));

  const prioritized = [...unseen, ...flagged, ...mastered];
  const selected =
    targetCount > 0 && targetCount < prioritized.length
      ? prioritized.slice(0, targetCount)
      : prioritized;

  return fisherYatesShuffle(selected);
}

/**
 * Generates a fresh, dynamically shuffled CBSE paper set prioritizing unseen & missed PYQs
 * while preserving the exact official section counts and marks blueprint (or custom chapters).
 */
export function generateDynamicPaperSet(
  paper: SubjectPaper,
  scope: ExamScope,
  qStats: QuestionStats,
  chapters?: string[]
): GeneratedPaperSet {
  const setId = generatePaperSetId();
  const assembled: Question[] = [];
  const isChapterMode = Array.isArray(chapters) && chapters.length > 0;

  if (paper.id === 'mega') {
    // 5 curated PYQs from each of the 5 core subjects (25 mixed PYQs)
    const sectionIds = ['A', 'B', 'C', 'D', 'E'];
    CORE_PAPERS.forEach((subjPaper, idx) => {
      const secId = sectionIds[idx];
      const mcqPool = subjPaper.questions.filter((q) => q.type === 'mcq');
      const sampled = prioritizeAndSample(mcqPool, 5, qStats);
      sampled.forEach((q) => {
        assembled.push({
          ...q,
          section: secId,
          marks: 1,
        });
      });
    });
  } else if (isChapterMode) {
    let pool = paper.questions.filter((q) => chapters.includes(q.chapter));
    if (scope === 'mcq') {
      pool = pool.filter((q) => q.type === 'mcq');
    } else if (scope === 'subjective') {
      pool = pool.filter((q) => q.type === 'subjective');
    }
    const secOrder = ['A', 'B', 'C', 'D', 'E'];
    for (const secId of secOrder) {
      const secItems = pool.filter((q) => q.section === secId);
      if (secItems.length > 0) {
        assembled.push(...prioritizeAndSample(secItems, secItems.length, qStats));
      }
    }
    const leftovers = pool.filter((q) => !secOrder.includes(q.section));
    if (leftovers.length > 0) {
      assembled.push(...prioritizeAndSample(leftovers, leftovers.length, qStats));
    }
  } else {
    for (const secRule of paper.sections) {
      let secPool = paper.questions.filter((q) => q.section === secRule.id);
      if (scope === 'mcq') {
        secPool = secPool.filter((q) => q.type === 'mcq');
      } else if (scope === 'subjective') {
        secPool = secPool.filter((q) => q.type === 'subjective');
      }
      if (secPool.length === 0) continue;

      // Keep English Elective Section A reading sub-blocks strictly capped at 12 + 4 + 4 = 20 Qs
      if (paper.id === 'eng' && secRule.id === 'A' && scope === 'full') {
        const passageQs = prioritizeAndSample(
          secPool.filter((q) => q.chapter.includes('Unseen Literary Passage')),
          12,
          qStats
        );
        const poemQs = prioritizeAndSample(
          secPool.filter((q) => q.chapter.includes('Unseen Poem')),
          4,
          qStats
        );
        const caseQs = prioritizeAndSample(
          secPool.filter((q) => q.chapter.includes('Case-Based')),
          4,
          qStats
        );
        assembled.push(...passageQs, ...poemQs, ...caseQs);
      } else if (paper.id === 'eng' && secRule.id === 'B' && scope === 'full') {
        // Exact 28 marks: 8 Applied Grammar MCQs (1m) + 2 Short Writing (5m) + 1 Essay (10m)
        const grammarMcqs = prioritizeAndSample(
          secPool.filter((q) => q.type === 'mcq'),
          8,
          qStats
        );
        const shortWriting = prioritizeAndSample(
          secPool.filter((q) => q.type === 'subjective' && q.marks === 5),
          2,
          qStats
        );
        const longEssay = prioritizeAndSample(
          secPool.filter((q) => q.type === 'subjective' && q.marks === 10),
          1,
          qStats
        );
        assembled.push(...grammarMcqs, ...shortWriting, ...longEssay);
      } else if (paper.id === 'eng' && secRule.id === 'C' && scope === 'full') {
        // Exact 32 marks: 2 Extracts (4m) + 2 Short Answer (4m) + 2 Long Answer (8m)
        const extracts = prioritizeAndSample(
          secPool.filter((q) => q.type === 'subjective' && Boolean(q.passage) && q.marks === 4),
          2,
          qStats
        );
        const shortAns = prioritizeAndSample(
          secPool.filter((q) => q.type === 'subjective' && !q.passage && q.marks === 4),
          2,
          qStats
        );
        const longAns = prioritizeAndSample(
          secPool.filter((q) => q.type === 'subjective' && q.marks === 8),
          2,
          qStats
        );
        assembled.push(...extracts, ...shortAns, ...longAns);
      } else if (paper.id === 'geo' && secRule.id === 'E' && scope === 'full') {
        // Exact 10 marks: 1 World Map (5m) + 1 India Map (5m)
        const worldMap = prioritizeAndSample(
          secPool.filter((q) => q.chapter.toLowerCase().includes('world')),
          1,
          qStats
        );
        const indiaMap = prioritizeAndSample(
          secPool.filter((q) => q.chapter.toLowerCase().includes('india')),
          1,
          qStats
        );
        assembled.push(...worldMap, ...indiaMap);
      } else {
        const target =
          scope === 'full' ? Math.min(secRule.questionCount, secPool.length) : secPool.length;
        assembled.push(...prioritizeAndSample(secPool, target, qStats));
      }
    }
  }

  const numberedQuestions = assembled.map((q, idx) => cloneAndShuffleQuestion(q, idx + 1));

  return {
    subjectId: paper.id,
    scope,
    setId,
    questions: numberedQuestions,
    chapters: isChapterMode ? [...chapters] : undefined,
  };
}

/**
 * Updates seen & missed question statistics in localStorage after an exam submission.
 */
export function mergeAttemptIntoQuestionStats(
  prev: QuestionStats,
  questions: Question[],
  responses: Record<string, QuestionResponse>
): QuestionStats {
  const nextSeen = { ...prev.seen };
  const nextMissed = { ...prev.missed };

  for (const q of questions) {
    // Strip mega prefix if any so underlying question IDs always count toward the 178-question pool
    const canonicalId = q.id;
    nextSeen[canonicalId] = (nextSeen[canonicalId] || 0) + 1;

    const res = responses[q.id];
    if (q.type === 'mcq') {
      if (!res || typeof res.selectedOption !== 'number' || res.selectedOption !== q.correctOptionIndex) {
        nextMissed[canonicalId] = true;
      } else {
        delete nextMissed[canonicalId];
      }
    } else {
      const hasText = Boolean((res?.subjectiveText ?? '').trim().length > 0);
      const selfMarks = res?.selfEvalMarks;
      if (typeof selfMarks === 'number') {
        if (selfMarks < q.marks * 0.6) {
          nextMissed[canonicalId] = true;
        } else {
          delete nextMissed[canonicalId];
        }
      } else if (!hasText) {
        nextMissed[canonicalId] = true;
      } else {
        delete nextMissed[canonicalId];
      }
    }
  }

  return { seen: nextSeen, missed: nextMissed };
}
