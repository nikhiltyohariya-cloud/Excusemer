import { ArtsSubjectId } from '../chapterRevisionData';
import { ENGLISH_SUBJ_200 } from './englishSubj';
import { GEOGRAPHY_SUBJ_200 } from './geographySubj';
import { HISTORY_SUBJ_200 } from './historySubj';
import { PE_SUBJ_200 } from './peSubj';
import { POLSCI_SUBJ_200 } from './polSciSubj';
import { MegaSubjectiveItem } from './types';

export type {
  ExamYear23to26,
  MegaSubjectiveItem,
  SubjectiveKind,
  SubjectiveMarks,
  SubjectiveTuple,
} from './types';

export const SUBJECTIVE_1000_BY_SUBJECT: Record<ArtsSubjectId, MegaSubjectiveItem[]> = {
  his: HISTORY_SUBJ_200,
  pol: POLSCI_SUBJ_200,
  geo: GEOGRAPHY_SUBJ_200,
  eng: ENGLISH_SUBJ_200,
  pe: PE_SUBJ_200,
};

export const SUBJECTIVE_1000_BANK: MegaSubjectiveItem[] = [
  ...HISTORY_SUBJ_200,
  ...POLSCI_SUBJ_200,
  ...GEOGRAPHY_SUBJ_200,
  ...ENGLISH_SUBJ_200,
  ...PE_SUBJ_200,
];

export const SUBJECTIVE_1000_SUBJECT_TABS: {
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
    total: HISTORY_SUBJ_200.length,
  },
  {
    id: 'pol',
    name: 'Political Science',
    shortName: 'Pol. Sci',
    code: '028',
    total: POLSCI_SUBJ_200.length,
  },
  {
    id: 'geo',
    name: 'Geography',
    shortName: 'Geography',
    code: '029',
    total: GEOGRAPHY_SUBJ_200.length,
  },
  {
    id: 'eng',
    name: 'English Elective',
    shortName: 'English Elec.',
    code: '001',
    total: ENGLISH_SUBJ_200.length,
  },
  {
    id: 'pe',
    name: 'Physical Education',
    shortName: 'Phy. Edu',
    code: '048',
    total: PE_SUBJ_200.length,
  },
];
