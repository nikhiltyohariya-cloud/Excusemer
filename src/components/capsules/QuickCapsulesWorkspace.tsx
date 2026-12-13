import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  Download,
  FileSpreadsheet,
  Layers,
  MapPin,
  Printer,
  RotateCw,
  Shuffle,
  Square,
  X,
} from 'lucide-react';
import { CORE_SUBJECT_META } from '../../data/papers';
import { QUICK_CAPSULES } from '../../data/quickCapsules';
import { CoreSubjectId } from '../../types';
import { StudyPdfExportPreset } from '../shared/StudyPdfExportModal';

interface QuickCapsulesWorkspaceProps {
  revisedIds: string[];
  onToggleRevised: (capsuleId: string) => void;
  onOpenPdfExport: (preset: StudyPdfExportPreset) => void;
}

export function QuickCapsulesWorkspace({
  revisedIds,
  onToggleRevised,
  onOpenPdfExport,
}: QuickCapsulesWorkspaceProps) {
  const [subjectFilter, setSubjectFilter] = useState<'all' | CoreSubjectId>('all');
  const [flashcardMode, setFlashcardMode] = useState(false);
  const [showCheatSheet, setShowCheatSheet] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);

  const filteredCapsules = useMemo(() => {
    const base =
      subjectFilter === 'all'
        ? QUICK_CAPSULES
        : QUICK_CAPSULES.filter((c) => c.subjectId === subjectFilter);
    if (!shuffledOrder) return base;
    const orderMap = new Map(shuffledOrder.map((id, idx) => [id, idx]));
    return [...base].sort((a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999));
  }, [shuffledOrder, subjectFilter]);

  const safeIndex = Math.min(cardIndex, Math.max(0, filteredCapsules.length - 1));
  const activeCard = filteredCapsules[safeIndex];

  // Keyboard shortcuts in Flashcard Flip Mode (Space to flip, Left/Right arrows to step)
  useEffect(() => {
    if (!flashcardMode || showCheatSheet) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setIsFlipped(false);
        setCardIndex((i) => Math.min(filteredCapsules.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIsFlipped(false);
        setCardIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [filteredCapsules.length, flashcardMode, showCheatSheet]);

  const totalRevisedCount = QUICK_CAPSULES.filter((c) => revisedIds.includes(c.id)).length;
  const filteredRevisedCount = filteredCapsules.filter((c) => revisedIds.includes(c.id)).length;
  const revisionPct = Math.round((totalRevisedCount / QUICK_CAPSULES.length) * 100);

  const handleShuffle = () => {
    const ids = [...QUICK_CAPSULES.map((c) => c.id)];
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setShuffledOrder(ids);
    setCardIndex(0);
    setIsFlipped(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="no-print space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
              High-Density Rapid Revision · Active Recall &amp; Monochrome Cheat-Sheet
            </p>
            <h1 className="font-display text-3xl font-semibold text-slate-900 dark:text-slate-50">
              Quick Capsule Notes
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              2-line summaries, memory mnemonics, exact dates/formulas, and must-know CBSE map locations—built for final-week revision.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setFlashcardMode((m) => !m);
                setIsFlipped(false);
                setCardIndex(0);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                flashcardMode
                  ? 'border-blue-600 bg-blue-700 text-white dark:bg-blue-600'
                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Layers className="w-4 h-4" />
              {flashcardMode ? 'Exit Flashcard Mode' : 'Flashcard Flip Mode'}
            </button>

            <button
              type="button"
              onClick={() => setShowCheatSheet(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Compact Cheat-Sheet
            </button>

            <button
              type="button"
              onClick={() =>
                onOpenPdfExport({
                  contentMode: 'capsules',
                  subjectScope: subjectFilter,
                  singleChapterId: null,
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Export Capsules PDF
            </button>
          </div>
        </div>

        {/* Subject Filter Tabs & Revision Progress Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => {
                setSubjectFilter('all');
                setCardIndex(0);
                setIsFlipped(false);
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                subjectFilter === 'all'
                  ? 'border-blue-600 bg-blue-700 text-white dark:bg-blue-600'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              All 5 Subjects ({QUICK_CAPSULES.length})
            </button>

            {CORE_SUBJECT_META.map((subj) => {
              const active = subjectFilter === subj.id;
              return (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() => {
                    setSubjectFilter(subj.id);
                    setCardIndex(0);
                    setIsFlipped(false);
                  }}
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

          <div className="flex items-center gap-3 shrink-0">
            <div className="w-36 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-emerald-600 transition-transform duration-300 origin-left"
                style={{ transform: `scaleX(${revisionPct / 100})` }}
              />
            </div>
            <span className="font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
              {filteredRevisedCount}/{filteredCapsules.length} Revised ({revisionPct}% total)
            </span>
          </div>
        </div>
      </div>

      {/* MODE A: Interactive Flashcard Flip Mode */}
      {flashcardMode && activeCard ? (
        <section className="no-print max-w-3xl mx-auto space-y-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">
              Card {safeIndex + 1} of {filteredCapsules.length} · Press Space to flip · ← / → to navigate
            </span>
            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 font-medium cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Shuffle Deck
            </button>
          </div>

          {/* 3D Flip Card */}
          <div className="perspective-1000">
            <div
              onClick={() => setIsFlipped((f) => !f)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setIsFlipped((f) => !f);
              }}
              aria-label="Flip flashcard"
              className={`relative w-full min-h-[380px] transition-transform duration-500 transform-style-3d cursor-pointer ${
                isFlipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Front Face (Active Recall Prompt) */}
              <div className="absolute inset-0 backface-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 sm:p-10 flex flex-col justify-between shadow-sm">
                <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
                  <span>
                    {CORE_SUBJECT_META.find((s) => s.id === activeCard.subjectId)?.name} ·{' '}
                    {activeCard.chapterRef}
                  </span>
                  <span>Active Recall Prompt</span>
                </div>

                <div className="my-auto py-6 text-center space-y-4">
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50">
                    {activeCard.title}
                  </h2>
                  <p className="text-base sm:text-lg text-slate-700 dark:text-slate-300 max-w-xl mx-auto leading-relaxed">
                    {activeCard.flashcardPrompt}
                  </p>
                </div>

                <div className="flex items-center justify-center gap-2 text-xs font-medium text-blue-700 dark:text-blue-400">
                  <RotateCw className="w-4 h-4" />
                  Click card or press Space to reveal Capsule Answer
                </div>
              </div>

              {/* Back Face (Full High-Density Capsule) */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-xl border border-blue-300 dark:border-blue-800 bg-slate-50 dark:bg-slate-900 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto shadow-sm">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
                    <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
                      {activeCard.title}
                    </h3>
                    <span className="text-xs font-mono text-blue-700 dark:text-blue-400">
                      {activeCard.mnemonic.acronym}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    <p>{activeCard.summary[0]}</p>
                    <p>{activeCard.summary[1]}</p>
                  </div>

                  <div className="rounded-lg bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 p-3 text-xs">
                    <strong className="text-amber-900 dark:text-amber-200">
                      Mnemonic ({activeCard.mnemonic.acronym}):{' '}
                    </strong>
                    <span className="text-slate-800 dark:text-slate-200">
                      {activeCard.mnemonic.expansion}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        Key Dates / Articles / Formulas
                      </div>
                      <ul className="list-disc pl-4 space-y-0.5 text-slate-700 dark:text-slate-300">
                        {activeCard.keyFacts.map((f, i) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-1">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        Must-Know Map / Anchor Locations
                      </div>
                      <ul className="list-disc pl-4 space-y-0.5 text-slate-700 dark:text-slate-300">
                        {activeCard.mapLocations.map((loc, i) => (
                          <li key={i}>{loc}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="pt-3 text-center text-xs text-slate-500 dark:text-slate-400">
                  Click anywhere on card to flip back
                </div>
              </div>
            </div>
          </div>

          {/* Flashcard Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              disabled={safeIndex === 0}
              onClick={() => {
                setIsFlipped(false);
                setCardIndex((i) => Math.max(0, i - 1));
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-medium disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous
            </button>

            <button
              type="button"
              onClick={() => onToggleRevised(activeCard.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                revisedIds.includes(activeCard.id)
                  ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {revisedIds.includes(activeCard.id) ? (
                <CheckSquare className="w-4 h-4 text-emerald-600" />
              ) : (
                <Square className="w-4 h-4" />
              )}
              {revisedIds.includes(activeCard.id) ? 'Marked Revised' : 'Mark as Revised'}
            </button>

            <button
              type="button"
              disabled={safeIndex === filteredCapsules.length - 1}
              onClick={() => {
                setIsFlipped(false);
                setCardIndex((i) => Math.min(filteredCapsules.length - 1, i + 1));
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium disabled:opacity-40 cursor-pointer"
            >
              Next Card
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      ) : (
        /* MODE B: High-Density Revision Capsules Grid */
        <section className="no-print grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredCapsules.map((cap) => {
            const isRevised = revisedIds.includes(cap.id);
            const subj = CORE_SUBJECT_META.find((s) => s.id === cap.subjectId);
            return (
              <article
                key={cap.id}
                className={`rounded-xl border p-5 sm:p-6 space-y-4 transition-colors ${
                  isRevised
                    ? 'border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/20 dark:bg-emerald-950/15'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                }`}
              >
                {/* Top Metadata & Revised Checkbox */}
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div className="space-y-1">
                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      {subj?.name} ({subj?.code}) · {cap.chapterRef}
                    </div>
                    <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
                      {cap.title}
                    </h2>
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer shrink-0 select-none pt-0.5">
                    <input
                      type="checkbox"
                      checked={isRevised}
                      onChange={() => onToggleRevised(cap.id)}
                      className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600 cursor-pointer"
                    />
                    <span className={isRevised ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : ''}>
                      Revised
                    </span>
                  </label>
                </div>

                {/* 2-Line Concept Summary */}
                <div className="space-y-1 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  <p>{cap.summary[0]}</p>
                  <p>{cap.summary[1]}</p>
                </div>

                {/* Memory Acronym & Mnemonic */}
                <div className="rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-3.5 space-y-1">
                  <div className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">
                    Mnemonic · {cap.mnemonic.acronym}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    {cap.mnemonic.expansion}
                  </p>
                </div>

                {/* Key Dates / Articles / Formulas */}
                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Key Dates, Articles &amp; Formulas
                  </h3>
                  <ul className="space-y-1 text-xs sm:text-[13px] text-slate-700 dark:text-slate-300">
                    {cap.keyFacts.map((fact, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="font-mono text-slate-400 shrink-0">•</span>
                        <span>{fact}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Must-Know Map Locations */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                  <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                    <MapPin className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                    Must-Know Map &amp; Structural Locations
                  </h3>
                  <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                    {cap.mapLocations.map((loc, idx) => (
                      <li key={idx}>{loc}</li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Compact Printable Monochrome Cheat-Sheet Modal */}
      {showCheatSheet && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-2 sm:p-6 print:static print:bg-white print:p-0"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cheatsheet-title"
        >
          <div className="w-full max-w-5xl max-h-[92vh] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden print-container print:max-h-none print:rounded-none">
            {/* Toolbar (Hidden on Print) */}
            <div className="no-print flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
              <div>
                <h2
                  id="cheatsheet-title"
                  className="text-sm font-semibold text-slate-900 dark:text-slate-100"
                >
                  Compact Printable Monochrome Cheat-Sheet (
                  {subjectFilter === 'all'
                    ? 'All 5 Subjects'
                    : CORE_SUBJECT_META.find((s) => s.id === subjectFilter)?.name}
                  )
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  High-contrast monochrome ink-saving layout for last-minute revision
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={() => setShowCheatSheet(false)}
                  aria-label="Close cheat sheet"
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* High-Contrast Monochrome Print Content */}
            <div className="overflow-y-auto p-6 sm:p-8 bg-white text-black print-monochrome print:overflow-visible print:p-0">
              <div className="border-b-2 border-black pb-3 mb-5 flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h1 className="font-display text-xl font-bold text-black">
                    CBSE Class 12 Boards 2027 — Rapid Revision Cheat-Sheet
                  </h1>
                  <p className="text-xs font-mono text-black">
                    Scope:{' '}
                    {subjectFilter === 'all'
                      ? 'PE (048) · Geo (029) · Eng Elec (001) · Pol Sci (028) · History (027)'
                      : `${CORE_SUBJECT_META.find((s) => s.id === subjectFilter)?.name} (${CORE_SUBJECT_META.find((s) => s.id === subjectFilter)?.code})`}
                  </p>
                </div>
                <span className="font-mono text-xs text-black">
                  {filteredCapsules.length} High-Yield Capsules
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredCapsules.map((cap) => {
                  const subj = CORE_SUBJECT_META.find((s) => s.id === cap.subjectId);
                  return (
                    <div
                      key={cap.id}
                      className="border border-black p-3.5 space-y-2 print-avoid-break text-black"
                    >
                      <div className="flex items-baseline justify-between gap-2 border-b border-black pb-1">
                        <h3 className="text-sm font-bold leading-tight">{cap.title}</h3>
                        <span className="font-mono text-[10px] shrink-0">
                          {subj?.shortName} ({subj?.code})
                        </span>
                      </div>

                      <p className="text-[11px] leading-snug">
                        {cap.summary[0]} {cap.summary[1]}
                      </p>

                      <div className="border border-black px-2 py-1 text-[11px]">
                        <strong className="font-mono">{cap.mnemonic.acronym}:</strong>{' '}
                        {cap.mnemonic.expansion}
                      </div>

                      <div className="text-[11px] space-y-0.5">
                        <div className="font-bold underline">Key Dates / Formulas / Articles:</div>
                        {cap.keyFacts.map((fact, idx) => (
                          <div key={idx}>• {fact}</div>
                        ))}
                      </div>

                      <div className="text-[11px] space-y-0.5 pt-1 border-t border-black/40">
                        <div className="font-bold">Map / Anchor Locations:</div>
                        {cap.mapLocations.map((loc, idx) => (
                          <div key={idx}>– {loc}</div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
