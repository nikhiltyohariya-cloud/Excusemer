import { ArtsSubjectId } from '../chapterRevisionData';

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
  marks: SubjectiveMarks;
  kind: SubjectiveKind;
  prompt: string;
  markingPoints: string[];
  modelAnswer: string;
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
    marks: row[2],
    kind: row[3],
    prompt: row[4],
    markingPoints: row[5],
    modelAnswer: row[6],
  }));
}
