import { useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Download,
  FileText,
  Search,
  X,
} from 'lucide-react';
import { CORE_SUBJECT_META } from '../../data/papers';
import { STUDY_NOTES } from '../../data/studyNotes';
import { CoreSubjectId, StudyChapter } from '../../types';
import { StudyPdfExportPreset } from '../shared/StudyPdfExportModal';

interface StudyNotesWorkspaceProps {
  bookmarks: string[];
  onToggleBookmark: (chapterId: string) => void;
  onOpenPdfExport: (preset: StudyPdfExportPreset) => void;
}

function highlightKeywords(text: string, keywords?: string[]) {
  if (!keywords || keywords.length === 0) return text;
  const escaped = keywords
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
    .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (escaped.length === 0) return text;

  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, idx) => {
    const isMatch = keywords.some((k) => k.toLowerCase() === part.toLowerCase());
    if (isMatch) {
      return (
        <mark
          key={idx}
          className="bg-amber-100 dark:bg-amber-900/50 text-slate-950 dark:text-amber-100 px-1 rounded-xs font-medium print:bg-transparent print:underline print:font-bold"
        >
          {part}
        </mark>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function StudyNotesWorkspace({
  bookmarks,
  onToggleBookmark,
  onOpenPdfExport,
}: StudyNotesWorkspaceProps) {
  const [selectedSubject, setSelectedSubject] = useState<CoreSubjectId>('pe');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarksOnly, setBookmarksOnly] = useState(false);
  const [activeChapterId, setActiveChapterId] = useState<string>(STUDY_NOTES[0].id);

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return STUDY_NOTES.filter((ch) => {
      if (!bookmarksOnly && !q && ch.subjectId !== selectedSubject) return false;
      if (bookmarksOnly && !bookmarks.includes(ch.id)) return false;
      if (!q && bookmarksOnly && ch.subjectId !== selectedSubject) {
        // When viewing bookmarks with no search, allow across all subjects so saved chapters are easy to access
        return true;
      }
      if (q) {
        const haystack = [
          ch.title,
          ch.unit,
          ch.introduction,
          ch.conclusion,
          ...ch.ncertKeywords,
          ...ch.sections.flatMap((s) => [
            s.heading,
            ...s.points.map((p) => `${p.lead} ${p.detail}`),
          ]),
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });
  }, [bookmarks, bookmarksOnly, searchQuery, selectedSubject]);

  const activeChapter: StudyChapter | undefined = useMemo(() => {
    const found = filteredChapters.find((c) => c.id === activeChapterId);
    if (found) return found;
    return filteredChapters[0];
  }, [activeChapterId, filteredChapters]);

  const activeSubjectMeta = useMemo(
    () =>
      CORE_SUBJECT_META.find(
        (s) => s.id === (activeChapter?.subjectId ?? selectedSubject)
      ) ?? CORE_SUBJECT_META[0],
    [activeChapter, selectedSubject]
  );

  const handleSelectSubject = (subjId: CoreSubjectId) => {
    setSelectedSubject(subjId);
    setBookmarksOnly(false);
    const first = STUDY_NOTES.find((c) => c.subjectId === subjId);
    if (first) setActiveChapterId(first.id);
  };

  return (
    <div className="space-y-6">
      {/* Workspace Header & Controls (Hidden during Print) */}
      <div className="no-print space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
              CBSE Topper Answer Architecture · NCERT 2026–27 Syllabus
            </p>
            <h1 className="font-display text-3xl font-semibold text-slate-900 dark:text-slate-50">
              Study Notes (CBSE Topper Format)
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Structured with crisp introductions, visual flowcharts, Roman-numeral sub-headings, arrow points, highlighted NCERT keywords, and exam-ready conclusions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                onOpenPdfExport({
                  contentMode: 'combined',
                  subjectScope: activeChapter?.subjectId ?? selectedSubject,
                  singleChapterId: null,
                })
              }
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              Notes + Capsules PDF
            </button>

            <button
              type="button"
              onClick={() =>
                onOpenPdfExport({
                  contentMode: 'notes',
                  subjectScope: activeChapter?.subjectId ?? selectedSubject,
                  singleChapterId: activeChapter?.id ?? null,
                })
              }
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Export Notes PDF
            </button>
          </div>
        </div>

        {/* Subject Tabs + Search & Bookmark Filter */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {CORE_SUBJECT_META.map((subj) => {
              const active = !bookmarksOnly && !searchQuery.trim() && selectedSubject === subj.id;
              return (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() => handleSelectSubject(subj.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    active
                      ? 'border-blue-600 bg-blue-700 text-white dark:bg-blue-600'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {subj.shortName} ({subj.code})
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chapters or NCERT terms..."
                className="w-full pl-9 pr-8 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setBookmarksOnly((b) => !b)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                bookmarksOnly
                  ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              Saved ({bookmarks.length})
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Chapter Sidebar + Topper Chapter Document */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Chapter List Sidebar (Hidden during Print) */}
        <aside className="no-print lg:col-span-4 xl:col-span-3 space-y-2">
          <div className="flex items-center justify-between px-1 text-xs text-slate-500 dark:text-slate-400">
            <span>
              {searchQuery.trim()
                ? `Search Results (${filteredChapters.length})`
                : bookmarksOnly
                  ? `Bookmarked Chapters (${filteredChapters.length})`
                  : `${activeSubjectMeta.name} Chapters`}
            </span>
          </div>

          {filteredChapters.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
              <p>No matching study chapters found.</p>
              {bookmarksOnly && (
                <button
                  type="button"
                  onClick={() => setBookmarksOnly(false)}
                  className="text-blue-700 dark:text-blue-400 underline cursor-pointer"
                >
                  Browse all chapters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredChapters.map((ch) => {
                const isSelected = activeChapter?.id === ch.id;
                const isBookmarked = bookmarks.includes(ch.id);
                const subj = CORE_SUBJECT_META.find((s) => s.id === ch.subjectId);
                return (
                  <div
                    key={ch.id}
                    className={`rounded-xl border transition-colors ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/35'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 p-3.5">
                      <button
                        type="button"
                        onClick={() => setActiveChapterId(ch.id)}
                        className="text-left flex-1 min-w-0 cursor-pointer space-y-1"
                      >
                        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                          {subj?.shortName} · Ch. {ch.chapterNumber} · {ch.weightage}
                        </div>
                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                          {ch.title}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(ch.id)}
                        aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark chapter'}
                        className={`p-1.5 rounded-md transition-colors shrink-0 cursor-pointer ${
                          isBookmarked
                            ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50'
                            : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                        }`}
                      >
                        <Bookmark
                          className="w-4 h-4"
                          fill={isBookmarked ? 'currentColor' : 'none'}
                        />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </aside>

        {/* Active Topper Chapter Reader (Printable!) */}
        <article className="lg:col-span-8 xl:col-span-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-9 space-y-7 print-container">
          {!activeChapter ? (
            <div className="py-16 text-center space-y-2 text-slate-500 dark:text-slate-400">
              <BookOpen className="w-8 h-8 mx-auto opacity-50" />
              <p className="text-sm">Select a chapter from the sidebar to read CBSE Topper Notes.</p>
            </div>
          ) : (
            <>
              {/* Chapter Title & Unboxed Editorial Metadata */}
              <header className="border-b border-slate-200 dark:border-slate-800 pb-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                  <span>
                    {activeSubjectMeta.name} ({activeSubjectMeta.code}) · {activeChapter.unit} ·{' '}
                    {activeChapter.weightage}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(activeChapter.id)}
                    className="no-print inline-flex items-center gap-1.5 text-xs font-sans font-medium text-slate-700 dark:text-slate-300 hover:text-amber-700 dark:hover:text-amber-400 cursor-pointer"
                  >
                    <Bookmark
                      className="w-3.5 h-3.5"
                      fill={bookmarks.includes(activeChapter.id) ? 'currentColor' : 'none'}
                    />
                    {bookmarks.includes(activeChapter.id) ? 'Bookmarked' : 'Bookmark Chapter'}
                  </button>
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50">
                  Chapter {activeChapter.chapterNumber}: {activeChapter.title}
                </h2>
              </header>

              {/* 1. Crisp Introduction */}
              <section className="space-y-2">
                <h3 className="text-xs font-mono font-semibold tracking-wider text-blue-700 dark:text-blue-400">
                  Introduction
                </h3>
                <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                  {highlightKeywords(activeChapter.introduction, activeChapter.ncertKeywords)}
                </p>
              </section>

              {/* 2. Text-Based Flowchart / Mind Map Overview */}
              <section className="space-y-2.5 print-avoid-break">
                <h3 className="text-xs font-mono font-semibold tracking-wider text-blue-700 dark:text-blue-400">
                  Chapter Flowchart &amp; Mind Map Overview
                </h3>
                <pre className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs sm:text-[13px] leading-relaxed text-slate-800 dark:text-slate-200 print:border-slate-900 print:bg-white print:text-black">
                  {activeChapter.flowchart}
                </pre>
              </section>

              {/* 3. Roman-Numeral Bold Sub-Headings with Indented Arrow (→) Sub-Points */}
              <section className="space-y-6">
                {activeChapter.sections.map((sec) => (
                  <div key={sec.roman} className="space-y-3 print-avoid-break">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50">
                      {sec.roman}. {sec.heading}
                    </h3>
                    <div className="space-y-2.5 pl-4 sm:pl-6">
                      {sec.points.map((pt, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2.5 text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-300"
                        >
                          <span
                            aria-hidden="true"
                            className="font-mono font-bold text-blue-700 dark:text-blue-400 shrink-0 mt-0.5 print:text-black"
                          >
                            →
                          </span>
                          <p>
                            <strong className="text-slate-900 dark:text-slate-100">
                              {pt.lead}:{' '}
                            </strong>
                            {highlightKeywords(
                              pt.detail,
                              pt.keywords ?? activeChapter.ncertKeywords
                            )}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </section>

              {/* 4. Highlighted NCERT Keywords Strip (Clean editorial, zero-pill) */}
              <section className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2 print-avoid-break">
                <h3 className="text-xs font-mono font-semibold tracking-wider text-slate-600 dark:text-slate-400">
                  High-Scoring NCERT Keywords to Underline in Exam
                </h3>
                <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  {activeChapter.ncertKeywords.map((kw, i) => (
                    <span key={kw}>
                      <mark className="bg-amber-100 dark:bg-amber-900/50 text-slate-950 dark:text-amber-100 px-1.5 py-0.5 rounded-xs font-medium print:bg-transparent print:underline print:font-bold">
                        {kw}
                      </mark>
                      {i < activeChapter.ncertKeywords.length - 1 && (
                        <span className="mx-2 text-slate-400" aria-hidden="true">
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </p>
              </section>

              {/* 5. Exam-Ready Conclusion */}
              <section className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 sm:p-5 space-y-1.5 print-avoid-break print:border-slate-900 print:bg-white">
                <h3 className="text-xs font-mono font-semibold tracking-wider text-emerald-700 dark:text-emerald-400 print:text-black">
                  Exam-Ready Conclusion &amp; Presentation Tip
                </h3>
                <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  {activeChapter.conclusion}
                </p>
              </section>
            </>
          )}
        </article>
      </div>
    </div>
  );
}
