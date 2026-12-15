export type SubjectId = 'pe' | 'geo' | 'eng' | 'pol' | 'his' | 'mega';
export type CoreSubjectId = Exclude<SubjectId, 'mega'>;

export type WorkspaceTab =
  | 'dashboard'
  | 'planner'
  | 'timer'
  | 'papers'
  | 'notes'
  | 'capsules'
  | 'grammar';
export type ExamMode = 'board' | 'practice';
export type ExamScope = 'full' | 'mcq' | 'subjective';

export interface SectionRule {
  id: string; // e.g., 'A', 'B', 'C', 'D', 'E'
  title: string;
  description: string;
  questionCount: number;
  maxAttemptable: number; // CBSE section cap (e.g., attempt any 5 out of 6)
  marksPerQuestion: number;
  maxSectionMarks: number;
}

export interface QuestionAlternative {
  prompt: string;
  markingScheme: string[];
  modelAnswer: string;
  wordLimit?: string;
}

export interface Question {
  id: string;
  number: number;
  subjectId: CoreSubjectId;
  section: string; // 'A' | 'B' | 'C' | 'D' | 'E'
  type: 'mcq' | 'subjective';
  marks: number;
  pyqYear: string; // e.g., 'CBSE 2025' | 'CBSE 2024' | 'CBSE SQP 2026'
  chapter: string;
  passage?: string; // Optional reading/source/case extract
  prompt: string;
  options?: string[]; // 4 options for MCQ
  correctOptionIndex?: number; // 0..3
  explanation: string;
  markingScheme?: string[]; // Value points for subjective evaluation
  modelAnswer?: string;
  wordLimit?: string;
  orAlternative?: QuestionAlternative;
}

export interface SubjectPaper {
  id: SubjectId;
  code: string;
  name: string;
  shortName: string;
  examDate: string; // Display date e.g., '18 Feb 2027'
  examDateISO: string; // ISO date e.g., '2027-02-18T10:30:00+05:30'
  totalMarks: number;
  totalQuestions: number;
  sectionsLabel: string; // e.g., 'Sec A–E'
  defaultDurationMinutes: number;
  generalInstructions: string[];
  sections: SectionRule[];
  questions: Question[];
}

export interface ChapterGroup {
  index: number;
  name: string;
  questions: Question[];
  mcqCount: number;
  subjCount: number;
  totalMarks: number;
  recommendedMinutes: number;
  yearSpan: string;
}

export interface TestConfig {
  subjectId: SubjectId;
  mode: ExamMode;
  scope: ExamScope;
  durationMinutes: number;
  includeReadingTime: boolean; // +15m CBSE Reading Time
  shufflePaper?: boolean; // Generate fresh shuffled set prioritizing unseen/missed PYQs
  chapters?: string[]; // Optional chapter-wise or multi-chapter filter
}

export interface QuestionStats {
  seen: Record<string, number>;
  missed: Record<string, boolean>;
}

export interface GeneratedPaperSet {
  subjectId: SubjectId;
  scope: ExamScope;
  setId: string;
  questions: Question[];
  chapters?: string[];
}

export interface QuestionResponse {
  questionId: string;
  selectedOption?: number; // for MCQ
  subjectiveText?: string; // for subjective
  selectedChoice?: 'main' | 'or'; // for internal OR choices
  markedForReview?: boolean;
  selfEvalMarks?: number; // interactive self-evaluation for subjective
}

export interface AttemptRecord {
  id: string;
  setId?: string;
  subjectId: SubjectId;
  subjectName: string;
  subjectCode: string;
  chapters?: string[];
  mode: ExamMode;
  scope: ExamScope;
  startedAt: string;
  completedAt: string;
  durationSeconds: number;
  plannedMinutes: number;
  includeReadingTime: boolean;
  questionIds: string[];
  questionsSnapshot?: Question[];
  responses: Record<string, QuestionResponse>;
  summary: AttemptSummary;
}

export interface SectionScoreBreakdown {
  sectionId: string;
  sectionTitle: string;
  scored: number;
  maxMarks: number;
  attemptedCount: number;
  totalCount: number;
  maxAttemptable: number;
  wasCapped: boolean;
}

export interface AttemptSummary {
  totalScored: number;
  maxPossibleMarks: number;
  percentage: number;
  mcqCorrect: number;
  mcqIncorrect: number;
  mcqUnattempted: number;
  mcqMarks: number;
  mcqMaxMarks: number;
  subjectiveAttempted: number;
  subjectiveTotal: number;
  subjectiveEvaluated: number;
  subjectiveMarks: number;
  subjectiveMaxMarks: number;
  sectionBreakdowns: SectionScoreBreakdown[];
}

export interface TopperSubSection {
  roman: string; // 'I', 'II', 'III', 'IV'
  heading: string;
  points: {
    lead: string;
    detail: string;
    keywords?: string[];
  }[];
}

export interface StudyChapter {
  id: string;
  subjectId: CoreSubjectId;
  chapterNumber: number;
  title: string;
  unit: string;
  weightage: string;
  introduction: string;
  flowchart: string; // Text-based Flowchart / Mind Map overview
  sections: TopperSubSection[];
  ncertKeywords: string[];
  conclusion: string;
}

export interface QuickCapsule {
  id: string;
  subjectId: CoreSubjectId;
  title: string;
  chapterRef: string;
  summary: [string, string]; // Crisp 2-line concept summary
  mnemonic: {
    acronym: string;
    expansion: string;
  };
  keyFacts: string[]; // Key dates / articles / formulas
  mapLocations: string[]; // Must-know Map locations or structural anchors
  flashcardPrompt: string; // Active recall question on front of flashcard
}

export type PlannerSubjectId = 'his' | 'pol' | 'geo' | 'eng' | 'pe';
export type Slot2TimeMode = 'night' | 'morning'; // '10:00 PM – 12:00 AM' | '10:00 AM – 12:00 PM'

export interface PlannerSlot {
  id: string;
  slotNumber: 1 | 2;
  subjectId: PlannerSubjectId;
  topic: string;
  bookTag: string;
  notes: string;
  completed: boolean;
  completedAt?: string;
}

export interface PlannerDay {
  dayNumber: number; // 1..60
  phase: 1 | 2; // Phase 1: Days 1-42, Phase 2: Days 43-60
  weekNumber: number; // 1..9
  slots: [PlannerSlot, PlannerSlot];
}

export interface CustomExamDate {
  id: string;
  label: string;
  dateISO: string; // YYYY-MM-DD
  subjectId?: PlannerSubjectId;
}

export interface PlannerState {
  startDateISO: string; // Default: '2026-12-14'
  slot2Mode: Slot2TimeMode; // Default: 'night'
  days: PlannerDay[];
  examDates: CustomExamDate[];
}

