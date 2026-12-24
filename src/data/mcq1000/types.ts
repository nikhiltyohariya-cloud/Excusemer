import { ArtsSubjectId } from '../chapterRevisionData';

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
  prompt: string;
  options: [string, string, string, string];
  correctOptionIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export function hydrateSubjectMcqs(
  prefix: string,
  subjectId: ArtsSubjectId,
  subjectName: string,
  subjectCode: string,
  rows: McqTuple[]
): MegaMcqItem[] {
  return rows.map((row, idx) => ({
    id: `${prefix}-${String(idx + 1).padStart(3, '0')}`,
    number: idx + 1,
    subjectId,
    subjectName,
    subjectCode,
    chapter: row[0],
    pyqYear: row[1],
    prompt: row[2],
    options: row[3],
    correctOptionIndex: row[4],
    explanation: row[5],
  }));
}
