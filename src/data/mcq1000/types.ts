import { ArtsSubjectId } from '../chapterRevisionData';

export type ExamYear23to26 = 2023 | 2024 | 2025 | 2026;

export type McqFormat =
  | 'Assertion-Reason'
  | 'Statement I & II'
  | 'Match Pairs'
  | 'Chronology'
  | 'Case / Source'
  | 'Applied Competency'
  | 'Incorrect / Exception'
  | 'Concept PYQ';

export type McqTuple = [
  chapter: string,
  pyqYear: string,
  prompt: string,
  options: [string, string, string, string],
  correctOptionIndex: 0 | 1 | 2 | 3,
  explanation: string,
];

export interface MegaMcqItem {
  id: string;
  number: number;
  subjectId: ArtsSubjectId;
  subjectName: string;
  subjectCode: string;
  chapter: string;
  pyqYear: string;
  examYear: ExamYear23to26;
  format: McqFormat;
  isCompetency: boolean;
  prompt: string;
  options: [string, string, string, string];
  correctOptionIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export function extractExamYear(pyqYear: string): ExamYear23to26 {
  if (/2026/.test(pyqYear)) return 2026;
  if (/2025/.test(pyqYear)) return 2025;
  if (/2024/.test(pyqYear)) return 2024;
  return 2023;
}

export function classifyMcqFormat(prompt: string, chapter: string): McqFormat {
  if (/Assertion\s*\(A\)/i.test(prompt)) return 'Assertion-Reason';
  if (/Statement\s*(I|1)\b/i.test(prompt)) return 'Statement I & II';
  if (/^Match\b|match the following|correctly matched|incorrectly matched/i.test(prompt)) {
    return 'Match Pairs';
  }
  if (/chronological|arrange\b.*order|correct sequence/i.test(prompt)) return 'Chronology';
  if (/Case:|Source:|Read the extract|Excerpt:|Scenario:|Calculate\b|outline map|plot/i.test(prompt) || /Map Work/i.test(chapter)) {
    return 'Case / Source';
  }
  if (/\bINCORRECT\b|\bNOT\b\s+(one|true|cited|listed|part|a|correct|mentioned|included)|\bEXCEPT\b/i.test(prompt)) {
    return 'Incorrect / Exception';
  }
  if (/Why\b|How\b|distinguish|contrast|irony|symbolic|paradox|consequence|implication|impact|evaluate|analyse|determine|justify|difference between/i.test(prompt)) {
    return 'Applied Competency';
  }
  return 'Concept PYQ';
}

export function balanceMcqRows(rows: McqTuple[]): McqTuple[] {
  const skipRotation = (opts: [string, string, string, string]) =>
    opts.some((o) =>
      /Both A and R|A is true|Both Statements|Statement I is|All of the above|None of the above|Both I and II|Only I|^\d\s*,/i.test(o)
    );

  const counts = [0, 0, 0, 0];
  const rotatableFlags = rows.map((row) => {
    const canRotate = !skipRotation(row[3]);
    if (!canRotate) counts[row[4]]++;
    return canRotate;
  });

  return rows.map((row, idx) => {
    if (!rotatableFlags[idx]) return row;
    const [chapter, year, prompt, opts, correctIdx, explanation] = row;

    let targetIdx = idx % 4;
    let minCount = counts[targetIdx];
    for (let offset = 1; offset < 4; offset++) {
      const candidate = (idx + offset) % 4;
      if (counts[candidate] < minCount) {
        minCount = counts[candidate];
        targetIdx = candidate;
      }
    }
    counts[targetIdx]++;

    const shift = (targetIdx - correctIdx + 4) % 4;
    if (shift === 0) return row;
    const rotated: [string, string, string, string] = [
      opts[(0 - shift + 4) % 4],
      opts[(1 - shift + 4) % 4],
      opts[(2 - shift + 4) % 4],
      opts[(3 - shift + 4) % 4],
    ];
    return [chapter, year, prompt, rotated, targetIdx as 0 | 1 | 2 | 3, explanation];
  });
}

export function hydrateSubjectMcqs(
  prefix: string,
  subjectId: ArtsSubjectId,
  subjectName: string,
  subjectCode: string,
  rows: McqTuple[]
): MegaMcqItem[] {
  return balanceMcqRows(rows).map((row, idx) => {
    const format = classifyMcqFormat(row[2], row[0]);
    return {
      id: `${prefix}-v2-${String(idx + 1).padStart(3, '0')}`,
      number: idx + 1,
      subjectId,
      subjectName,
      subjectCode,
      chapter: row[0],
      pyqYear: row[1],
      examYear: extractExamYear(row[1]),
      format,
      isCompetency: format !== 'Concept PYQ',
      prompt: row[2],
      options: row[3],
      correctOptionIndex: row[4],
      explanation: row[5],
    };
  });
}
