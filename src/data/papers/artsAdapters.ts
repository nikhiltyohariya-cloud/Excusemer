import { SubjectPaper } from '../../types';
import { BoardPyqPaper } from '../commerceSciencePapers';
import { physicalEducationPaper as rawPe } from './physicalEducation';
import { geographyPaper as rawGeo } from './geography';
import { englishElectivePaper as rawEng } from './englishElective';
import { politicalSciencePaper as rawPol } from './politicalScience';
import { historyPaper as rawHis } from './history';

function adaptArtsPaper(paper: SubjectPaper, subjectKey: string): BoardPyqPaper {
  return {
    id: `board-arts-${subjectKey}`,
    subjectKey,
    streamId: 'arts',
    code: paper.code,
    name: paper.name,
    shortName: paper.shortName,
    examDate: paper.examDate,
    totalMarks: paper.totalMarks,
    durationMinutes: paper.defaultDurationMinutes,
    yearSpan: 'CBSE 2022–2026 & SQP',
    generalInstructions: paper.generalInstructions,
    questions: paper.questions.map((q) => ({
      id: q.id,
      number: q.number,
      section: q.section,
      type: q.type,
      marks: q.marks,
      pyqYear: q.pyqYear,
      chapter: q.chapter,
      passage: q.passage,
      prompt: q.prompt,
      options: q.options,
      correctOptionIndex: q.correctOptionIndex,
      explanation: q.explanation,
      markingScheme: q.markingScheme,
      modelAnswer: q.modelAnswer,
    })),
  };
}

export const physicalEducationPaper = adaptArtsPaper(rawPe, 'pe');
export const geographyPaper = adaptArtsPaper(rawGeo, 'geo');
export const englishElectivePaper = adaptArtsPaper(rawEng, 'eng');
export const politicalSciencePaper = adaptArtsPaper(rawPol, 'pol');
export const historyPaper = adaptArtsPaper(rawHis, 'his');
