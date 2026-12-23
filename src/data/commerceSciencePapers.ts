import { StreamId } from './multiStreamData';
import {
  englishElectivePaper,
  geographyPaper,
  historyPaper,
  physicalEducationPaper,
  politicalSciencePaper,
} from './papers/artsAdapters';

export interface BoardPyqQuestion {
  id: string;
  number: number;
  section: string;
  type: 'mcq' | 'subjective';
  marks: number;
  pyqYear: string;
  chapter: string;
  passage?: string;
  prompt: string;
  options?: string[];
  correctOptionIndex?: number;
  explanation: string;
  markingScheme?: string[];
  modelAnswer?: string;
}

export interface BoardPyqPaper {
  id: string;
  subjectKey: string; // matches StreamSubjectDef.id
  streamId: StreamId;
  code: string;
  name: string;
  shortName: string;
  examDate: string;
  totalMarks: number;
  durationMinutes: number;
  yearSpan: string;
  generalInstructions: string[];
  questions: BoardPyqQuestion[];
}

export const BOARD_PYQ_PAPERS_BY_STREAM: Record<StreamId, BoardPyqPaper[]> = {
  arts: [
    physicalEducationPaper,
    geographyPaper,
    englishElectivePaper,
    politicalSciencePaper,
    historyPaper,
  ],
};
