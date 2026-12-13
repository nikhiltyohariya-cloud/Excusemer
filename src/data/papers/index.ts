import { CoreSubjectId, Question, SubjectId, SubjectPaper } from '../../types';
import { physicalEducationPaper } from './physicalEducation';
import { geographyPaper } from './geography';
import { englishElectivePaper } from './englishElective';
import { politicalSciencePaper } from './politicalScience';
import { historyPaper } from './history';

export const CORE_PAPERS: SubjectPaper[] = [
  physicalEducationPaper,
  geographyPaper,
  englishElectivePaper,
  politicalSciencePaper,
  historyPaper,
];

function buildMegaMockPaper(): SubjectPaper {
  const megaQuestions: Question[] = [];
  const sectionMap: { subject: SubjectPaper; secId: string; label: string }[] = [
    { subject: physicalEducationPaper, secId: 'A', label: 'Physical Education (048)' },
    { subject: geographyPaper, secId: 'B', label: 'Geography (029)' },
    { subject: englishElectivePaper, secId: 'C', label: 'English Elective (001)' },
    { subject: politicalSciencePaper, secId: 'D', label: 'Political Science (028)' },
    { subject: historyPaper, secId: 'E', label: 'History (027)' },
  ];

  let runningNum = 1;
  for (const item of sectionMap) {
    const mcqs = item.subject.questions.filter((q) => q.type === 'mcq').slice(0, 5);
    for (const q of mcqs) {
      megaQuestions.push({
        ...q,
        id: `mega-${runningNum}-${q.id}`,
        number: runningNum,
        section: item.secId,
        marks: 1,
      });
      runningNum++;
    }
  }

  return {
    id: 'mega',
    code: 'ALL-5',
    name: 'All-Subjects Mega Mock',
    shortName: 'Mega Mock',
    examDate: '45-Min Sprint',
    examDateISO: '2027-02-18T10:30:00+05:30',
    totalMarks: 25,
    totalQuestions: 25,
    sectionsLabel: '5 Subjects × 5 PYQs',
    defaultDurationMinutes: 45,
    generalInstructions: [
      'This high-intensity All-Subjects Mega Mock combines 25 curated high-yield CBSE Class 12 PYQs (5 from each of your 5 board subjects).',
      'Section A: Physical Education (048) — Q1 to Q5 (5 Marks).',
      'Section B: Geography (029) — Q6 to Q10 (5 Marks).',
      'Section C: English Elective (001) — Q11 to Q15 (5 Marks).',
      'Section D: Political Science (028) — Q16 to Q20 (5 Marks).',
      'Section E: History (027) — Q21 to Q25 (5 Marks). All questions are compulsory with no negative marking.',
    ],
    sections: [
      { id: 'A', title: 'Section A — Physical Education (048)', description: '5 High-Yield PYQs (1 mark each)', questionCount: 5, maxAttemptable: 5, marksPerQuestion: 1, maxSectionMarks: 5 },
      { id: 'B', title: 'Section B — Geography (029)', description: '5 High-Yield PYQs (1 mark each)', questionCount: 5, maxAttemptable: 5, marksPerQuestion: 1, maxSectionMarks: 5 },
      { id: 'C', title: 'Section C — English Elective (001)', description: '5 High-Yield PYQs (1 mark each)', questionCount: 5, maxAttemptable: 5, marksPerQuestion: 1, maxSectionMarks: 5 },
      { id: 'D', title: 'Section D — Political Science (028)', description: '5 High-Yield PYQs (1 mark each)', questionCount: 5, maxAttemptable: 5, marksPerQuestion: 1, maxSectionMarks: 5 },
      { id: 'E', title: 'Section E — History (027)', description: '5 High-Yield PYQs (1 mark each)', questionCount: 5, maxAttemptable: 5, marksPerQuestion: 1, maxSectionMarks: 5 },
    ],
    questions: megaQuestions,
  };
}

export const megaMockPaper: SubjectPaper = buildMegaMockPaper();

export const ALL_PAPERS: SubjectPaper[] = [...CORE_PAPERS, megaMockPaper];

export const PAPER_BY_ID: Record<SubjectId, SubjectPaper> = {
  pe: physicalEducationPaper,
  geo: geographyPaper,
  eng: englishElectivePaper,
  pol: politicalSciencePaper,
  his: historyPaper,
  mega: megaMockPaper,
};

export const CORE_SUBJECT_META: {
  id: CoreSubjectId;
  code: string;
  name: string;
  shortName: string;
  examDate: string;
  marks: number;
  questions: number;
  sectionsLabel: string;
}[] = CORE_PAPERS.map((p) => ({
  id: p.id as CoreSubjectId,
  code: p.code,
  name: p.name,
  shortName: p.shortName,
  examDate: p.examDate,
  marks: p.totalMarks,
  questions: p.totalQuestions,
  sectionsLabel: p.sectionsLabel,
}));
