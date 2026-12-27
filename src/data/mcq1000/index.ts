import { ArtsSubjectId } from '../chapterRevisionData';
import { ENGLISH_MCQS_200 } from './englishMcqs';
import { GEOGRAPHY_MCQS_200 } from './geographyMcqs';
import { HISTORY_MCQS_200 } from './historyMcqs';
import { PE_MCQS_200 } from './peMcqs';
import { POLSCI_MCQS_200 } from './polSciMcqs';
import { MegaMcqItem } from './types';

export type { ExamYear23to26, McqFormat, McqTuple, MegaMcqItem } from './types';

export const MCQ_1000_BY_SUBJECT: Record<ArtsSubjectId, MegaMcqItem[]> = {
  his: HISTORY_MCQS_200,
  pol: POLSCI_MCQS_200,
  geo: GEOGRAPHY_MCQS_200,
  eng: ENGLISH_MCQS_200,
  pe: PE_MCQS_200,
};

export const MCQ_1000_BANK: MegaMcqItem[] = [
  ...HISTORY_MCQS_200,
  ...POLSCI_MCQS_200,
  ...GEOGRAPHY_MCQS_200,
  ...ENGLISH_MCQS_200,
  ...PE_MCQS_200,
];

export const MCQ_1000_SUBJECT_TABS: {
  id: ArtsSubjectId;
  name: string;
  shortName: string;
  code: string;
  total: number;
}[] = [
  {
    id: 'his',
    name: 'History',
    shortName: 'History',
    code: '027',
    total: HISTORY_MCQS_200.length,
  },
  {
    id: 'pol',
    name: 'Political Science',
    shortName: 'Pol. Sci',
    code: '028',
    total: POLSCI_MCQS_200.length,
  },
  {
    id: 'geo',
    name: 'Geography',
    shortName: 'Geography',
    code: '029',
    total: GEOGRAPHY_MCQS_200.length,
  },
  {
    id: 'eng',
    name: 'English Elective',
    shortName: 'English Elec.',
    code: '001',
    total: ENGLISH_MCQS_200.length,
  },
  {
    id: 'pe',
    name: 'Physical Education',
    shortName: 'Phy. Edu',
    code: '048',
    total: PE_MCQS_200.length,
  },
];
