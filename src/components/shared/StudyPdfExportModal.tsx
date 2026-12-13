import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Download,
  FileText,
  Layers,
  MapPin,
  Printer,
  X,
} from 'lucide-react';
import { CORE_SUBJECT_META } from '../../data/papers';
import { QUICK_CAPSULES } from '../../data/quickCapsules';
import { STUDY_NOTES } from '../../data/studyNotes';
import { CoreSubjectId } from '../../types';
import {
  PdfContentMode,
  PdfPrintStyle,
  StudyPdfExportOptions,
  downloadStudyPdf,
  estimatePdfPageCount,
} from '../../utils/studyPdfExporter';

export interface StudyPdfExportPreset {
  contentMode: PdfContentMode;
  subjectScope: 'all' | CoreSubjectId;
  singleChapterId?: string | null;
}

interface StudyPdfExportModalProps {
  preset: StudyPdfExportPreset;
  bookmarks: string[];
  revisedCapsules: string[];
  onClose: () => void;
}

export function StudyPdfExportModal({
  preset,
  bookmarks,
  revisedCapsules,
  onClose,
}: StudyPdfExportModalProps) {
  const [contentMode, setContentMode] = useState<PdfContentMode>(preset.contentMode);
  const [subjectScope, setSubjectScope] = useState<'all' | CoreSubjectId>(
    preset.subjectScope
  );
  const [onlySingleChapter, setOnlySingleChapter] = useState<boolean>(
    Boolean(preset.singleChapterId)
  );
  const [savedOnly, setSavedOnly] = useState<boolean>(false);
  const [printStyle, setPrintStyle] = useState<PdfPrintStyle>('monochrome');
  const [includeToc, setIncludeToc] = useState<boolean>(true);
  const [includeFlowcharts, setIncludeFlowcharts] = useState<boolean>(true);
  const [includeKeywords, setIncludeKeywords] = useState<boolean>(true);
  const [includeRecallPrompts, setIncludeRecallPrompts] = useState<boolean>(true);
  const [pageBreakPerChapter, setPageBreakPerChapter] = useState<boolean>(true);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const selectedChapters = useMemo(() => {
    if (contentMode === 'capsules') return [];
    if (onlySingleChapter && preset.singleChapterId) {
      return STUDY_NOTES.filter((ch) => ch.id === preset.singleChapterId);
    }
    return STUDY_NOTES.filter((ch) => {
      if (subjectScope !== 'all' && ch.subjectId !== subjectScope) return false;
      if (savedOnly && !bookmarks.includes(ch.id)) return false;
      return true;
    });
  }, [bookmarks, contentMode, onlySingleChapter, preset.singleChapterId, savedOnly, subjectScope]);

  const selectedCapsules = useMemo(() => {
    if (contentMode === 'notes') return [];
    return QUICK_CAPSULES.filter((cap) => {
      if (subjectScope !== 'all' && cap.subjectId !== subjectScope) return false;
      if (savedOnly && !revisedCapsules.includes(cap.id)) return false;
      return true;
    });
  }, [contentMode, revisedCapsules, savedOnly, subjectScope]);

  const options: StudyPdfExportOptions = useMemo(
    () => ({
      contentMode,
      subjectScope,
      singleChapterId: onlySingleChapter ? preset.singleChapterId : null,
      printStyle,
      includeToc,
      includeFlowcharts,
      includeKeywords,
      includeRecallPrompts,
      pageBreakPerChapter,
    }),
    [
      contentMode,
      includeFlowcharts,
      includeKeywords,
      includeRecallPrompts,
      includeToc,
      onlySingleChapter,
      pageBreakPerChapter,
      preset.singleChapterId,
      printStyle,
      subjectScope,
    ]
  );

  const totalItems = selectedChapters.length + selectedCapsules.length;
  const estimatedPages = useMemo(
    () =>
      totalItems > 0
        ? estimatePdfPageCount({
            chapters: selectedChapters,
            capsules: selectedCapsules,
            options,
          })
        : 0,
    [options, selectedCapsules, selectedChapters, totalItems]
  );

  const singleChapterObj = preset.singleChapterId
    ? STUDY_NOTES.find((c) => c.id === preset.singleChapterId)
    : null;

  const isMonochrome = printStyle === 'monochrome';

  const handleDownloadPdf = () => {
    if (totalItems === 0) return;
    const savedFilename = downloadStudyPdf({
      chapters: selectedChapters,
      capsules: selectedCapsules,
      options,
    });
    setExportStatus(`Saved ${savedFilename}`);
    window.setTimeout(() => setExportStatus(null), 4000);
  };

  const handlePrint = () => {
    if (totalItems === 0) return;
    window.print();
  };

  const scopeHeaderLabel =
    onlySingleChapter && singleChapterObj
      ? `${CORE_SUBJECT_META.find((s) => s.id === singleChapterObj.subjectId)?.name} · Chapter ${singleChapterObj.chapterNumber}`
      : subjectScope === 'all'
        ? 'All 5 Core Subjects (PE · Geo · Eng Elec · Pol Sci · History)'
        : `${CORE_SUBJECT_META.find((s) => s.id === subjectScope)?.name} (${CORE_SUBJECT_META.find((s) => s.id === subjectScope)?.code})`;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-2 sm:p-5 print:static print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-export-modal-title"
    >
      <div className="w-full max-w-6xl max-h-[94vh] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden print-container print:max-h-none print:rounded-none">
        {/* Top Modal Header (Hidden on Print) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
          <div className="min-w-0">
            <h2
              id="pdf-export-modal-title"
              className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-50 truncate"
            >
              Export Study Notes &amp; Quick Capsules as PDF
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
              {selectedChapters.length} study chapter{selectedChapters.length === 1 ? '' : 's'} ·{' '}
              {selectedCapsules.length} quick capsule{selectedCapsules.length === 1 ? '' : 's'} · ~
              {estimatedPages} A4 page{estimatedPages === 1 ? '' : 's'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {exportStatus && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 mr-1">
                <Check className="w-3.5 h-3.5" />
                {exportStatus}
              </span>
            )}

            <button
              type="button"
              disabled={totalItems === 0}
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap disabled:opacity-40 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Directly
            </button>

            <button
              type="button"
              disabled={totalItems === 0}
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors whitespace-nowrap disabled:opacity-40 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download A4 PDF
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close PDF export studio"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body Split: Configuration Sidebar (no-print) + Clean A4 Print Preview */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden print:block print:overflow-visible">
          {/* Left Configuration Panel (Hidden during Print) */}
          <aside className="no-print w-full lg:w-80 xl:w-88 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-5 overflow-y-auto space-y-5">
            {/* 1. Content Selection */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                1. Document Content
              </label>
              <div className="grid grid-cols-1 gap-1.5">
                {(
                  [
                    {
                      id: 'combined',
                      label: 'Combined Booklet (Notes + Capsules)',
                      icon: FileText,
                    },
                    {
                      id: 'notes',
                      label: 'Topper-Format Study Notes Only',
                      icon: BookOpen,
                    },
                    {
                      id: 'capsules',
                      label: 'Quick Revision Capsules Only',
                      icon: Layers,
                    },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = contentMode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setContentMode(item.id);
                        if (item.id === 'capsules') setOnlySingleChapter(false);
                      }}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-left text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Subject / Chapter Scope */}
            <div className="space-y-2">
              <label
                htmlFor="pdf-subject-scope"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
              >
                2. Subject Scope
              </label>

              {singleChapterObj && contentMode !== 'capsules' && (
                <label className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer pb-1">
                  <input
                    type="checkbox"
                    checked={onlySingleChapter}
                    onChange={(e) => setOnlySingleChapter(e.target.checked)}
                    className="mt-0.5 w-3.5 h-3.5 rounded border-slate-300 text-blue-700 focus:ring-blue-600 cursor-pointer"
                  />
                  <span>
                    Current chapter only: <strong>Ch. {singleChapterObj.chapterNumber}</strong> ({singleChapterObj.title})
                  </span>
                </label>
              )}

              <select
                id="pdf-subject-scope"
                value={subjectScope}
                disabled={onlySingleChapter && contentMode === 'notes'}
                onChange={(e) => {
                  setSubjectScope(e.target.value as 'all' | CoreSubjectId);
                  setOnlySingleChapter(false);
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:opacity-50"
              >
                <option value="all">All 5 Core Subjects (Master Booklet)</option>
                {CORE_SUBJECT_META.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>

              <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={savedOnly}
                  onChange={(e) => setSavedOnly(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-slate-300 text-blue-700 focus:ring-blue-600 cursor-pointer"
                />
                <span>Only bookmarked notes / revised capsules</span>
              </label>
            </div>

            {/* 3. Print Style */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                3. Print Formatting Style
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setPrintStyle('monochrome')}
                  className={`px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    printStyle === 'monochrome'
                      ? 'border-slate-900 dark:border-slate-100 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  Ink-Saving B&amp;W
                </button>
                <button
                  type="button"
                  onClick={() => setPrintStyle('editorial')}
                  className={`px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    printStyle === 'editorial'
                      ? 'border-blue-700 bg-blue-700 text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  Editorial Color
                </button>
              </div>
            </div>

            {/* 4. Sections & Layout Options */}
            <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                4. Layout Options
              </span>

              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeToc}
                  onChange={(e) => setIncludeToc(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-slate-300 text-blue-700 cursor-pointer"
                />
                <span>Include Table of Contents</span>
              </label>

              {contentMode !== 'capsules' && (
                <>
                  <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeFlowcharts}
                      onChange={(e) => setIncludeFlowcharts(e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-slate-300 text-blue-700 cursor-pointer"
                    />
                    <span>Include Flowcharts &amp; Mind Maps</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeKeywords}
                      onChange={(e) => setIncludeKeywords(e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-slate-300 text-blue-700 cursor-pointer"
                    />
                    <span>Include NCERT Keyword Bank</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pageBreakPerChapter}
                      onChange={(e) => setPageBreakPerChapter(e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-slate-300 text-blue-700 cursor-pointer"
                    />
                    <span>Start each chapter on a new page</span>
                  </label>
                </>
              )}

              {contentMode !== 'notes' && (
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeRecallPrompts}
                    onChange={(e) => setIncludeRecallPrompts(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-slate-300 text-blue-700 cursor-pointer"
                  />
                  <span>Include Active-Recall Self-Check Prompts</span>
                </label>
              )}
            </div>
          </aside>

          {/* Right Live A4 Print Preview Pane */}
          <div className="flex-1 overflow-y-auto bg-slate-200/70 dark:bg-slate-950 p-4 sm:p-7 print:overflow-visible print:bg-white print:p-0">
            {totalItems === 0 ? (
              <div className="max-w-xl mx-auto my-12 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center space-y-2">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  No matching notes or capsules selected
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {savedOnly
                    ? 'You have no bookmarked chapters or revised capsules in this subject yet. Uncheck "Only bookmarked / revised" to export the full syllabus.'
                    : 'Choose a subject or content option on the left to preview and export your PDF.'}
                </p>
                {savedOnly && (
                  <button
                    type="button"
                    onClick={() => setSavedOnly(false)}
                    className="mt-2 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Include all chapters &amp; capsules
                  </button>
                )}
              </div>
            ) : (
              <div
                className={`max-w-[794px] mx-auto bg-white text-slate-950 shadow-lg border border-slate-300 p-7 sm:p-11 space-y-8 print:shadow-none print:border-none print:p-0 print:max-w-none ${
                  isMonochrome ? 'print-monochrome' : ''
                }`}
              >
                {/* Document Cover Header */}
                <header
                  className={`pb-5 border-b-2 ${
                    isMonochrome ? 'border-black' : 'border-blue-800'
                  }`}
                >
                  <p
                    className={`font-mono text-[11px] font-semibold tracking-wider ${
                      isMonochrome ? 'text-black' : 'text-blue-800'
                    }`}
                  >
                    CBSE BOARD EXAM 2027 · NCERT 2026–27 SYLLABUS · OFFLINE PRINT EDITION
                  </p>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 mt-1.5">
                    {contentMode === 'notes'
                      ? 'CBSE Class 12 Topper-Format Study Notes'
                      : contentMode === 'capsules'
                        ? 'CBSE Class 12 Quick Capsule Revision Sheets'
                        : 'CBSE Class 12 Topper Notes & Quick Capsules Booklet'}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-700 mt-1">
                    {scopeHeaderLabel}
                  </p>
                  <p className="font-mono text-[11px] text-slate-500 mt-2">
                    {selectedChapters.length > 0 && `${selectedChapters.length} Study Chapters`}
                    {selectedChapters.length > 0 && selectedCapsules.length > 0 && ' · '}
                    {selectedCapsules.length > 0 && `${selectedCapsules.length} Quick Capsules`}
                    {' · '}
                    {isMonochrome ? 'Ink-Saving B&W' : 'Editorial Color'}
                  </p>
                </header>

                {/* Table of Contents Preview */}
                {includeToc && totalItems > 1 && (
                  <section className="space-y-3 pb-5 border-b border-slate-300">
                    <h2 className="text-sm font-bold text-slate-950">Contents Overview</h2>
                    {selectedChapters.length > 0 && (
                      <div className="space-y-1">
                        <p
                          className={`text-[11px] font-mono font-bold ${
                            isMonochrome ? 'text-black' : 'text-blue-800'
                          }`}
                        >
                          PART I — TOPPER-FORMAT STUDY NOTES ({selectedChapters.length})
                        </p>
                        <ol className="text-xs space-y-1 text-slate-800">
                          {selectedChapters.map((ch, idx) => {
                            const s = CORE_SUBJECT_META.find((m) => m.id === ch.subjectId);
                            return (
                              <li key={ch.id} className="flex items-baseline justify-between gap-3">
                                <span className="truncate">
                                  {idx + 1}. [{s?.shortName} {s?.code}] Ch. {ch.chapterNumber}: {ch.title}
                                </span>
                                <span className="font-mono text-[11px] text-slate-500 shrink-0">
                                  {ch.weightage}
                                </span>
                              </li>
                            );
                          })}
                        </ol>
                      </div>
                    )}

                    {selectedCapsules.length > 0 && (
                      <div className="space-y-1 pt-1">
                        <p
                          className={`text-[11px] font-mono font-bold ${
                            isMonochrome ? 'text-black' : 'text-blue-800'
                          }`}
                        >
                          PART II — QUICK REVISION CAPSULES ({selectedCapsules.length})
                        </p>
                        <ol className="text-xs space-y-1 text-slate-800">
                          {selectedCapsules.map((cap, idx) => {
                            const s = CORE_SUBJECT_META.find((m) => m.id === cap.subjectId);
                            return (
                              <li key={cap.id} className="flex items-baseline justify-between gap-3">
                                <span className="truncate">
                                  {idx + 1}. [{s?.shortName} {s?.code}] {cap.title}
                                </span>
                                <span className="font-mono text-[11px] font-semibold text-slate-600 shrink-0">
                                  {cap.mnemonic.acronym}
                                </span>
                              </li>
                            );
                          })}
                        </ol>
                      </div>
                    )}
                  </section>
                )}

                {/* Part I: Topper Study Notes Preview */}
                {selectedChapters.length > 0 && (
                  <div className="space-y-10">
                    {selectedChapters.map((ch, idx) => {
                      const s = CORE_SUBJECT_META.find((m) => m.id === ch.subjectId);
                      return (
                        <article
                          key={ch.id}
                          className={`space-y-5 ${
                            idx > 0 && pageBreakPerChapter
                              ? 'pt-6 border-t-2 border-dashed border-slate-300 print:border-none print:pt-0 print:break-before-page'
                              : idx > 0
                                ? 'pt-6 border-t border-slate-300'
                                : ''
                          }`}
                        >
                          <div className="border-b border-slate-900 pb-3">
                            <p
                              className={`font-mono text-[11px] font-semibold ${
                                isMonochrome ? 'text-black' : 'text-blue-800'
                              }`}
                            >
                              {s?.name.toUpperCase()} ({s?.code}) · {ch.unit} · {ch.weightage}
                            </p>
                            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950 mt-1">
                              Chapter {ch.chapterNumber}: {ch.title}
                            </h2>
                          </div>

                          <div className="space-y-1.5">
                            <h3
                              className={`font-mono text-[11px] font-bold tracking-wider ${
                                isMonochrome ? 'text-black' : 'text-blue-800'
                              }`}
                            >
                              INTRODUCTION
                            </h3>
                            <p className="text-xs sm:text-[13px] leading-relaxed text-slate-800">
                              {ch.introduction}
                            </p>
                          </div>

                          {includeFlowcharts && (
                            <div className="space-y-1.5 print-avoid-break">
                              <h3
                                className={`font-mono text-[11px] font-bold tracking-wider ${
                                  isMonochrome ? 'text-black' : 'text-blue-800'
                                }`}
                              >
                                CHAPTER FLOWCHART &amp; MIND MAP OVERVIEW
                              </h3>
                              <pre
                                className={`overflow-x-auto rounded border p-3.5 font-mono text-[11px] leading-relaxed text-slate-900 ${
                                  isMonochrome
                                    ? 'border-black bg-white'
                                    : 'border-slate-300 bg-slate-50'
                                }`}
                              >
                                {ch.flowchart}
                              </pre>
                            </div>
                          )}

                          <div className="space-y-4">
                            {ch.sections.map((sec) => (
                              <div key={sec.roman} className="space-y-2 print-avoid-break">
                                <h3 className="text-sm font-bold text-slate-950">
                                  {sec.roman}. {sec.heading}
                                </h3>
                                <div className="space-y-1.5 pl-4">
                                  {sec.points.map((pt, pIdx) => (
                                    <div
                                      key={pIdx}
                                      className="flex items-start gap-2 text-xs sm:text-[13px] leading-relaxed text-slate-800"
                                    >
                                      <span
                                        className={`font-mono font-bold shrink-0 ${
                                          isMonochrome ? 'text-black' : 'text-blue-800'
                                        }`}
                                      >
                                        →
                                      </span>
                                      <p>
                                        <strong className="text-slate-950">{pt.lead}: </strong>
                                        {pt.detail}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>

                          {includeKeywords && (
                            <div
                              className={`rounded border p-3 space-y-1 print-avoid-break ${
                                isMonochrome
                                  ? 'border-black bg-white'
                                  : 'border-slate-300 bg-slate-50'
                              }`}
                            >
                              <div className="font-mono text-[10px] font-bold text-slate-600">
                                HIGH-SCORING NCERT KEYWORDS TO UNDERLINE IN EXAM
                              </div>
                              <p className="text-xs font-semibold text-slate-950 leading-relaxed">
                                {ch.ncertKeywords.join(' · ')}
                              </p>
                            </div>
                          )}

                          <div
                            className={`rounded border p-3.5 space-y-1 print-avoid-break ${
                              isMonochrome
                                ? 'border-black bg-white'
                                : 'border-emerald-700/40 bg-emerald-50/70'
                            }`}
                          >
                            <div
                              className={`font-mono text-[10px] font-bold ${
                                isMonochrome ? 'text-black' : 'text-emerald-800'
                              }`}
                            >
                              EXAM-READY CONCLUSION &amp; PRESENTATION TIP
                            </div>
                            <p className="text-xs leading-relaxed text-slate-900">
                              {ch.conclusion}
                            </p>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}

                {/* Part II: Quick Capsules Preview */}
                {selectedCapsules.length > 0 && (
                  <section
                    className={`space-y-5 ${
                      selectedChapters.length > 0
                        ? 'pt-6 border-t-2 border-slate-900 print:break-before-page print:border-none print:pt-0'
                        : ''
                    }`}
                  >
                    <div className="border-b-2 border-slate-900 pb-2">
                      <p
                        className={`font-mono text-[10px] font-bold ${
                          isMonochrome ? 'text-black' : 'text-blue-800'
                        }`}
                      >
                        HIGH-DENSITY RAPID REVISION
                      </p>
                      <h2 className="font-display text-xl font-bold text-slate-950">
                        Quick Capsule Sheets ({selectedCapsules.length} High-Yield Cards)
                      </h2>
                    </div>

                    <div className="space-y-4">
                      {selectedCapsules.map((cap, idx) => {
                        const s = CORE_SUBJECT_META.find((m) => m.id === cap.subjectId);
                        return (
                          <div
                            key={cap.id}
                            className={`rounded border p-4 space-y-2.5 print-avoid-break ${
                              isMonochrome
                                ? 'border-black bg-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-300 pb-1.5">
                              <h3 className="font-display text-base font-bold text-slate-950">
                                {idx + 1}. {cap.title}
                              </h3>
                              <span
                                className={`font-mono text-[10px] font-semibold ${
                                  isMonochrome ? 'text-black' : 'text-blue-800'
                                }`}
                              >
                                {s?.shortName} ({s?.code}) · {cap.chapterRef}
                              </span>
                            </div>

                            <p className="text-xs leading-relaxed text-slate-800">
                              {cap.summary[0]} {cap.summary[1]}
                            </p>

                            <div
                              className={`rounded border px-3 py-2 text-xs ${
                                isMonochrome
                                  ? 'border-black bg-slate-50 text-black'
                                  : 'border-amber-300 bg-amber-50 text-amber-950'
                              }`}
                            >
                              <strong className="font-mono">
                                MNEMONIC ({cap.mnemonic.acronym}):{' '}
                              </strong>
                              {cap.mnemonic.expansion}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-[11px]">
                              <div className="space-y-1">
                                <div className="font-bold text-slate-950">
                                  Key Dates, Articles &amp; Formulas
                                </div>
                                <ul className="space-y-0.5 text-slate-800">
                                  {cap.keyFacts.map((fact, fIdx) => (
                                    <li key={fIdx}>• {fact}</li>
                                  ))}
                                </ul>
                              </div>

                              <div className="space-y-1">
                                <div className="font-bold text-slate-950 inline-flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  Must-Know Map &amp; Structural Locations
                                </div>
                                <ul className="space-y-0.5 text-slate-800">
                                  {cap.mapLocations.map((loc, lIdx) => (
                                    <li key={lIdx}>– {loc}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>

                            {includeRecallPrompts && (
                              <div className="pt-2 border-t border-slate-200 text-[11px] italic text-slate-600">
                                Active Recall Check: {cap.flashcardPrompt}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
