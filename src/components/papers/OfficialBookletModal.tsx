import { useState } from 'react';
import { Printer, Shuffle, X } from 'lucide-react';
import { GeneratedPaperSet, QuestionStats, SubjectPaper } from '../../types';
import {
  calculateChapterTimerMinutes,
  extractYearSpan,
  generateDynamicPaperSet,
} from '../../utils/paperGenerator';
import { getQuestionsForScope } from '../../utils/scoring';

interface OfficialBookletModalProps {
  paper: SubjectPaper;
  chapters?: string[];
  questionStats: QuestionStats;
  onClose: () => void;
}

const OPTION_LETTERS = ['(a)', '(b)', '(c)', '(d)'];

export function OfficialBookletModal({
  paper,
  chapters,
  questionStats,
  onClose,
}: OfficialBookletModalProps) {
  const isChapterMode = Array.isArray(chapters) && chapters.length > 0;

  // Always start chapter-wise booklets with a unique SET-XXX ID; full papers can also shuffle on demand
  const [generatedSet, setGeneratedSet] = useState<GeneratedPaperSet | null>(() =>
    isChapterMode ? generateDynamicPaperSet(paper, 'full', questionStats, chapters) : null
  );

  const activeQuestions = generatedSet
    ? generatedSet.questions
    : getQuestionsForScope(paper, 'full', isChapterMode ? chapters : undefined);
  const activeSetCode = generatedSet ? generatedSet.setId : 'SET-1';

  const bookletMarks = isChapterMode
    ? activeQuestions.reduce((acc, q) => acc + q.marks, 0)
    : paper.totalMarks;

  const bookletMinutes = isChapterMode
    ? calculateChapterTimerMinutes(activeQuestions)
    : paper.defaultDurationMinutes;

  const chapterLabel = isChapterMode
    ? chapters.length === 1
      ? chapters[0]
      : `${chapters.length} Combined Chapters`
    : null;

  const yearSpanLabel = extractYearSpan(activeQuestions);

  const sectionsToRender = isChapterMode
    ? paper.sections.filter((sec) => activeQuestions.some((q) => q.section === sec.id))
    : paper.sections;

  const handlePrint = () => {
    window.print();
  };

  const handleGenerateNewSet = () => {
    setGeneratedSet(
      generateDynamicPaperSet(
        paper,
        'full',
        questionStats,
        isChapterMode ? chapters : undefined
      )
    );
  };

  const formatAllowedTime = (mins: number) => {
    const hrs = Math.floor(mins / 60);
    const rem = mins % 60;
    if (hrs === 0) return `${rem} Minutes`;
    if (rem === 0) return `${hrs} ${hrs === 1 ? 'Hour' : 'Hours'}`;
    return `${hrs} ${hrs === 1 ? 'Hour' : 'Hours'} ${rem} Minutes`;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-2 sm:p-6 print:static print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booklet-title"
    >
      <div className="w-full max-w-4xl max-h-[92vh] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden print-container print:max-h-none print:rounded-none">
        {/* Modal Toolbar (hidden in print) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
          <div className="min-w-0">
            <h2 id="booklet-title" className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              {isChapterMode
                ? `CBSE Chapter-Wise Question Paper Booklet — ${paper.name} (${paper.code}) · ${activeSetCode}`
                : `Official CBSE Question Paper Booklet — ${paper.name} (${paper.code}) · ${activeSetCode}`}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {isChapterMode
                ? `${chapterLabel} · All ${activeQuestions.length} PYQs (${yearSpanLabel}) · ${bookletMarks} Marks · A4 PDF`
                : `CBSE ${yearSpanLabel} PYQs · Formatted for A4 printing & PDF export`}
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleGenerateNewSet}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-200/60 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Shuffle New Set
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close booklet preview"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Official CBSE Paper Sheet */}
        <div className="overflow-y-auto p-6 sm:p-10 bg-white text-slate-950 print-monochrome print:overflow-visible print:p-0">
          {/* CBSE Top Series & Roll Number Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-slate-900 pb-4 mb-6">
            <div className="font-mono text-xs space-y-1">
              <div>Series: CBSE/2027/{activeSetCode}</div>
              <div>Q.P. Code: {paper.code}/{isChapterMode ? 'CH' : '1'}/1</div>
            </div>
            <div className="text-center flex-1 min-w-[220px]">
              <div className="text-xs font-semibold tracking-wider">
                CENTRAL BOARD OF SECONDARY EDUCATION
              </div>
              <div className="font-display text-xl sm:text-2xl font-bold mt-0.5">
                {paper.name} (Subject Code: {paper.code})
              </div>
              <div className="text-xs text-slate-700 mt-0.5 font-medium">
                {isChapterMode
                  ? `Chapter-Wise PYQ Assessment — ${chapterLabel}`
                  : `Senior School Certificate Examination — ${paper.examDate}`}
              </div>
              {isChapterMode && chapters.length > 1 && (
                <div className="text-[11px] text-slate-600 mt-1">
                  Topics: {chapters.join(' · ')}
                </div>
              )}
            </div>
            <div className="font-mono text-xs text-right space-y-1">
              <div>Roll No.</div>
              <div className="flex gap-0.5 justify-end">
                {Array.from({ length: 8 }).map((_, i) => (
                  <span
                    key={i}
                    className="inline-block w-4 h-5 border border-slate-900"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs font-semibold border-b border-slate-400 pb-2 mb-5 tabular-nums">
            <span>Time Allowed: {formatAllowedTime(bookletMinutes)}</span>
            <span>Maximum Marks: {bookletMarks}</span>
          </div>

          {/* General Instructions */}
          <div className="mb-7 space-y-1.5 text-xs leading-relaxed">
            <p className="font-bold underline">General Instructions:</p>
            {isChapterMode ? (
              <ol className="list-decimal pl-5 space-y-1">
                <li>
                  This Chapter-Wise PYQ Test Paper ({activeSetCode}) contains{' '}
                  {activeQuestions.length} questions carrying a total of {bookletMarks} marks.
                </li>
                <li>All questions are compulsory. Internal OR choices are provided wherever applicable.</li>
                <li>
                  Write crisp, point-wise answers with NCERT keywords and adhere to prescribed CBSE word limits.
                </li>
              </ol>
            ) : (
              <ol className="list-decimal pl-5 space-y-1">
                {paper.generalInstructions.map((inst, idx) => (
                  <li key={idx}>{inst}</li>
                ))}
              </ol>
            )}
          </div>

          {/* Sections & Questions */}
          <div className="space-y-8">
            {sectionsToRender.map((sec) => {
              const secQuestions = activeQuestions.filter((q) => q.section === sec.id);
              const secMarks = secQuestions.reduce((acc, q) => acc + q.marks, 0);
              return (
                <section key={sec.id} className="space-y-4">
                  <div className="text-center border-y border-slate-800 py-2">
                    <h3 className="text-sm font-bold">{sec.title}</h3>
                    <p className="text-xs text-slate-700">
                      {isChapterMode
                        ? `${secQuestions.length} ${secQuestions.length === 1 ? 'Question' : 'Questions'} · ${secMarks} Marks`
                        : sec.description}
                    </p>
                  </div>

                  <div className="space-y-5">
                    {secQuestions.map((q) => (
                      <div key={q.id} className="print-avoid-break text-sm leading-relaxed">
                        {q.passage && (
                          <div className="mb-2 p-3 border border-slate-400 text-xs italic whitespace-pre-line">
                            {q.passage}
                          </div>
                        )}
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 space-y-2">
                            <p className="whitespace-pre-line">
                              <strong className="font-mono mr-1.5">Q{q.number}.</strong>
                              {q.prompt}
                            </p>

                            {q.type === 'mcq' && q.options && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-6 text-xs">
                                {q.options.map((opt, oIdx) => (
                                  <div key={oIdx}>
                                    <span className="font-mono font-semibold mr-1">
                                      {OPTION_LETTERS[oIdx]}
                                    </span>
                                    {opt}
                                  </div>
                                ))}
                              </div>
                            )}

                            {q.orAlternative && (
                              <div className="pt-2 space-y-1.5">
                                <div className="text-center text-xs font-bold tracking-widest">
                                  — OR —
                                </div>
                                <p className="pl-6 whitespace-pre-line">{q.orAlternative.prompt}</p>
                              </div>
                            )}
                          </div>
                          <div className="flex flex-col sm:flex-row sm:items-center items-end gap-1 sm:gap-1.5 font-mono text-[11px] shrink-0 tabular-nums">
                            <span className="px-1.5 py-0.5 rounded border border-slate-400 text-slate-700 font-semibold whitespace-nowrap">
                              [{q.pyqYear}]
                            </span>
                            <span className="text-xs font-bold text-slate-950 whitespace-nowrap">
                              [{q.marks}]
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>

          <div className="mt-10 pt-4 border-t border-slate-400 text-center text-xs font-mono">
            *** End of {isChapterMode ? 'Chapter-Wise ' : 'Official '}Question Paper Booklet ({paper.code} · {activeSetCode}) ***
          </div>
        </div>
      </div>
    </div>
  );
}
