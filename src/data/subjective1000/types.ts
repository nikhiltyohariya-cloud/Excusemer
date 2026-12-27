import { ArtsSubjectId } from '../chapterRevisionData';

export type ExamYear23to26 = 2023 | 2024 | 2025 | 2026;
export type SubjectiveMarks = 2 | 3 | 4 | 5 | 6 | 8;
export type SubjectiveKind = 'SA' | 'LA' | 'Case' | 'Applied';

export type SubjectiveTuple = [
  chapter: string,
  pyqYear: string,
  marks: SubjectiveMarks,
  kind: SubjectiveKind,
  prompt: string,
  markingPoints: string[],
  modelAnswer: string,
];

export interface MegaSubjectiveItem {
  id: string;
  number: number;
  subjectId: ArtsSubjectId;
  subjectName: string;
  subjectCode: string;
  chapter: string;
  pyqYear: string;
  examYear: ExamYear23to26;
  marks: SubjectiveMarks;
  kind: SubjectiveKind;
  isCompetency: boolean;
  prompt: string;
  markingPoints: string[];
  modelAnswer: string;
}

export function extractSubjectiveExamYear(pyqYear: string): ExamYear23to26 {
  if (/2026/.test(pyqYear)) return 2026;
  if (/2025/.test(pyqYear)) return 2025;
  if (/2024/.test(pyqYear)) return 2024;
  return 2023;
}

export function hydrateSubjectSubjectives(
  prefix: string,
  subjectId: ArtsSubjectId,
  subjectName: string,
  subjectCode: string,
  rows: SubjectiveTuple[]
): MegaSubjectiveItem[] {
  return rows.map((row, idx) => ({
    id: `${prefix}-subj-${String(idx + 1).padStart(3, '0')}`,
    number: idx + 1,
    subjectId,
    subjectName,
    subjectCode,
    chapter: row[0],
    pyqYear: row[1],
    examYear: extractSubjectiveExamYear(row[1]),
    marks: row[2],
    kind: row[3],
    isCompetency:
      row[3] === 'Case' ||
      row[3] === 'Applied' ||
      /evaluate|analyse|assess|justify|critically|compare|contrast|scenario|source|case|implication|why|how does/i.test(
        row[4]
      ),
    prompt: row[4],
    markingPoints: row[5],
    modelAnswer: row[6],
  }));
}
