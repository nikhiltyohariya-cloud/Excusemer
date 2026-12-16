import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileCheck2,
  FileText,
  FolderUp,
  Layers,
  Play,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { PHASE_META, PreBoardPhase, StreamDefinition } from '../../data/multiStreamData';
import { BUNDLED_OFFICIAL_PDF_BY_SLOT_KEY } from '../../data/bundledPyqPdfs';
import { buildDailyPyqQueue, DailyPyqQueueItem } from '../../data/pyqSolverQueueData';
import { PyqScoreLogEntry } from '../../utils/multiStreamStorage';
import {
  bulkImportPdfsToIndexedDb,
  BulkMatchTarget,
  deletePdfFromIndexedDb,
  formatFileSizeKb,
  listAllAttachedPdfMeta,
  savePdfToIndexedDb,
  StoredPyqPdfMeta,
} from '../../utils/pyqPdfIndexedDb';
import { PyqScoreTrackerPanel } from './PyqScoreTrackerPanel';
import { QuickScoreInitialContext, QuickScoreLogModal } from './QuickScoreLogModal';
import { SplitScreenSolverModal } from './SplitScreenSolverModal';

interface DailyPyqSolverWorkspaceProps {
  stream: StreamDefinition;
  scores: PyqScoreLogEntry[];
  targetPercent: number;
  hideTopTracker?: boolean;
  controlledSubjectId?: string;
  onControlledSelectSubject?: (subjectId: string) => void;
  onUpdateTargetPercent: (nextTarget: number) => void;
  onAddScore: (entry: PyqScoreLogEntry) => void;
  onDeleteScore: (scoreId: string) => void;
  onActivity: () => void;
}

type StatusFilter = 'all' | 'attached' | 'official' | 'solved' | 'pending';

export function DailyPyqSolverWorkspace({
  stream,
  scores,
  targetPercent,
  hideTopTracker = false,
  controlledSubjectId,
  onControlledSelectSubject,
  onUpdateTargetPercent,
  onAddScore,
  onDeleteScore,
  onActivity,
}: DailyPyqSolverWorkspaceProps) {
  const queue = useMemo(() => buildDailyPyqQueue(stream.id), [stream.id]);

  const [internalSubjectId, setInternalSubjectId] = useState<string>('all');
  const selectedSubjectId = controlledSubjectId ?? internalSubjectId;
  const setSelectedSubjectId = (nextId: string) => {
    setInternalSubjectId(nextId);
    onControlledSelectSubject?.(nextId);
  };
  const [phaseFilter, setPhaseFilter] = useState<'all' | PreBoardPhase>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [attachedMeta, setAttachedMeta] = useState<Record<string, StoredPyqPdfMeta>>({});
  const [expandedExtraDrawers, setExpandedExtraDrawers] = useState<Record<string, boolean>>({});
  const [bulkStatusMsg, setBulkStatusMsg] = useState<string | null>(null);

  // Modals
  const [quickLogContext, setQuickLogContext] = useState<QuickScoreInitialContext | undefined>(
    undefined
  );
  const [quickLogOpen, setQuickLogOpen] = useState(false);

  const [activeSolver, setActiveSolver] = useState<{
    item: DailyPyqQueueItem;
    slotKey: string;
    fileName: string;
  } | null>(null);

  const singleFileInputRef = useRef<HTMLInputElement | null>(null);
  const pendingAttachTargetRef = useRef<{ slotKey: string; expectedName: string } | null>(null);
  const bulkFilesInputRef = useRef<HTMLInputElement | null>(null);
  const bulkFolderInputRef = useRef<HTMLInputElement | null>(null);

  // Load IndexedDB PDF metadata on mount / stream change
  useEffect(() => {
    setSelectedSubjectId('all');
    setPhaseFilter('all');
    setStatusFilter('all');
    setSearchQuery('');
    setBulkStatusMsg(null);
    listAllAttachedPdfMeta().then(setAttachedMeta);
  }, [stream.id]);

  // Enable webkitdirectory attribute on folder input cleanly in React
  useEffect(() => {
    if (bulkFolderInputRef.current) {
      bulkFolderInputRef.current.setAttribute('webkitdirectory', '');
      bulkFolderInputRef.current.setAttribute('directory', '');
    }
  }, []);

  const scoreByQueueId = useMemo(() => {
    const map = new Map<string, PyqScoreLogEntry>();
    for (const s of scores) {
      if (s.queueItemId) {
        const prev = map.get(s.queueItemId);
        if (!prev || s.loggedAtISO > prev.loggedAtISO) {
          map.set(s.queueItemId, s);
        }
      }
    }
    return map;
  }, [scores]);

  // Every card has either a User IndexedDB PDF, a Restored Official CBSE Archive PDF,
  // or a Built-in CBSE Question Bank PDF auto-ready offline.
  const officialOrCustomCount = useMemo(() => {
    let count = 0;
    for (const item of queue) {
      if (attachedMeta[item.id] || BUNDLED_OFFICIAL_PDF_BY_SLOT_KEY[item.id]) {
        count += 1;
      }
    }
    return count;
  }, [queue, attachedMeta]);

  const attachedCount = queue.length;

  const filteredQueue = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return queue.filter((item) => {
      if (selectedSubjectId !== 'all' && item.subjectId !== selectedSubjectId) return false;
      if (phaseFilter !== 'all' && item.phase !== phaseFilter) return false;

      const isOfficialOrCustom = Boolean(
        attachedMeta[item.id] || BUNDLED_OFFICIAL_PDF_BY_SLOT_KEY[item.id]
      );
      const isSolved = scoreByQueueId.has(item.id);
      if (statusFilter === 'attached' && !attachedCount) return false;
      if (statusFilter === 'official' && !isOfficialOrCustom) return false;
      if (statusFilter === 'solved' && !isSolved) return false;
      if (statusFilter === 'pending' && isSolved) return false;

      if (q) {
        const hay = `${item.subjectName} ${item.subjectCode} ${item.paperCodeOrFilename} ${item.dateShort}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [queue, selectedSubjectId, phaseFilter, statusFilter, searchQuery, attachedMeta, attachedCount, scoreByQueueId]);

  const triggerAttachForSlot = (slotKey: string, expectedName: string) => {
    pendingAttachTargetRef.current = { slotKey, expectedName };
    singleFileInputRef.current?.click();
  };

  const handleSingleFilePicked = async (files: FileList | null) => {
    const file = files?.[0];
    const target = pendingAttachTargetRef.current;
    pendingAttachTargetRef.current = null;
    if (!file || !target) return;

    const meta = await savePdfToIndexedDb(target.slotKey, file, file.name);
    setAttachedMeta((prev) => ({ ...prev, [target.slotKey]: meta }));
    setBulkStatusMsg(`Attached "${file.name}" to ${target.expectedName} (saved offline in IndexedDB).`);
    onActivity();
  };

  const handleRemovePdf = async (slotKey: string) => {
    await deletePdfFromIndexedDb(slotKey);
    setAttachedMeta((prev) => {
      const next = { ...prev };
      delete next[slotKey];
      return next;
    });
  };

  const handleBulkFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const targets: BulkMatchTarget[] = queue.map((item) => ({
      slotKey: item.id,
      expectedFileName: item.paperCodeOrFilename,
      extraSetKeys: item.extraSets?.map((ex) => ({
        slotKey: ex.slotKey,
        expectedFileName: ex.suggestedFileName,
      })),
    }));

    const result = await bulkImportPdfsToIndexedDb(files, targets);
    setAttachedMeta(result.updatedMeta);
    setBulkStatusMsg(
      `Bulk PDF Auto-Match: Linked ${result.matchedCount} PDF${
        result.matchedCount === 1 ? '' : 's'
      } directly to matching timetable slots${
        result.unmatchedFiles.length > 0
          ? ` (${result.unmatchedFiles.length} unmatched file${
              result.unmatchedFiles.length === 1 ? '' : 's'
            } skipped).`
          : '.'
      }`
    );
    if (result.matchedCount > 0) onActivity();
  };

  const handleSaveScoreAndTouch = (entry: PyqScoreLogEntry) => {
    onAddScore(entry);
    onActivity();
  };

  return (
    <div className="space-y-6">
      {/* Hidden File Inputs for Single Attach, Multi-PDF Upload & Folder Bulk Upload */}
      <input
        ref={singleFileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={(e) => {
          void handleSingleFilePicked(e.target.files);
          e.target.value = '';
        }}
      />
      <input
        ref={bulkFilesInputRef}
        type="file"
        multiple
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={(e) => {
          void handleBulkFilesSelected(e.target.files);
          e.target.value = '';
        }}
      />
      <input
        ref={bulkFolderInputRef}
        type="file"
        multiple
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={(e) => {
          void handleBulkFilesSelected(e.target.files);
          e.target.value = '';
        }}
      />

      {/* 1. Pinned Top Score Tracker Dashboard (hidden when hosted by StreamPyqPapersWorkspace) */}
      {!hideTopTracker && (
        <PyqScoreTrackerPanel
          stream={stream}
          scores={scores}
          totalQueueCount={queue.length}
          attachedPdfCount={attachedCount}
          selectedSubjectId={selectedSubjectId}
          targetPercent={targetPercent}
          onSelectSubject={setSelectedSubjectId}
          onUpdateTargetPercent={onUpdateTargetPercent}
          onOpenQuickLog={() => {
            setQuickLogContext(
              selectedSubjectId !== 'all' ? { subjectId: selectedSubjectId } : undefined
            );
            setQuickLogOpen(true);
          }}
        />
      )}

      {/* 2. Dec 18 Daily PYQ Routine Controls + Custom Bulk Upload + Filters */}
      <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              Daily PYQ Routine Starting Dec 18, 2026 ({queue.length} Auto-Attached Papers)
            </h2>
            <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
              Follow the daily Dec 18 – Mar 27 sequence below. Every card opens immediately in Split-Screen PDF + Timer mode, and you can also upload custom PDFs to replace any slot.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => bulkFolderInputRef.current?.click()}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <FolderUp className="w-4 h-4" />
              <span>Bulk Upload PDF Folder</span>
            </button>

            <button
              type="button"
              onClick={() => bulkFilesInputRef.current?.click()}
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Upload className="w-4 h-4 text-[#7A1222] dark:text-[#E5C158]" />
              <span>Select Multiple PDFs</span>
            </button>
          </div>
        </div>

        {bulkStatusMsg && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-900 dark:text-emerald-200 flex items-center justify-between gap-2">
            <span>{bulkStatusMsg}</span>
            <button
              type="button"
              onClick={() => setBulkStatusMsg(null)}
              className="font-bold underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Phase Filter + Status Filter + Search */}
        <div className="pt-3 border-t border-[#EFE5D7] dark:border-[#D4AF37]/15 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {PHASE_META.map((p) => {
              const active = phaseFilter === p.id;
              return (
                <button
                  key={String(p.id)}
                  type="button"
                  onClick={() => setPhaseFilter(p.id)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                      : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#5C3B40] dark:text-[#D5BFA8]'
                  }`}
                >
                  {p.shortLabel} ({p.dateRange})
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter queue by paper status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="min-h-[38px] px-3 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold"
            >
              <option value="all">All Papers ({queue.length})</option>
              <option value="attached">Auto-Attached Ready ({attachedCount})</option>
              {officialOrCustomCount > 0 && (
                <option value="official">
                  Official Scans / Custom ({officialOrCustomCount})
                </option>
              )}
              <option value="solved">Solved &amp; Logged</option>
              <option value="pending">Pending Only</option>
            </select>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#5C3B40] dark:text-[#D5BFA8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search paper code or date..."
                className="min-h-[38px] pl-8 pr-3 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs w-48 sm:w-56"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Daily PYQ Schedule Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
          <span>
            Showing <strong className="text-[#1F080C] dark:text-[#FBF5E9]">{filteredQueue.length}</strong> daily PYQ schedule slots
          </span>
        </div>

        {filteredQueue.length === 0 ? (
          <div className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-8 text-center space-y-2">
            <FileText className="w-8 h-8 mx-auto text-[#7A1222] dark:text-[#E5C158] opacity-75" />
            <p className="text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              No PYQ schedule cards match this filter
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedSubjectId('all');
                setPhaseFilter('all');
                setStatusFilter('all');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-xl bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306] text-xs font-bold cursor-pointer"
            >
              Reset Queue Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredQueue.map((item) => {
              const userAttached = attachedMeta[item.id];
              const bundledOfficial = BUNDLED_OFFICIAL_PDF_BY_SLOT_KEY[item.id];
              const resolvedFileName =
                userAttached?.fileName ??
                bundledOfficial?.fileName ??
                item.paperCodeOrFilename;
              const logged = scoreByQueueId.get(item.id);
              const extraDrawerOpen = Boolean(expandedExtraDrawers[item.id]);

              return (
                <article
                  key={item.id}
                  className={`rounded-2xl border bg-white dark:bg-[#24060B] p-4 sm:p-5 flex flex-col justify-between gap-4 transition-colors ${
                    logged
                      ? 'border-emerald-500/45'
                      : userAttached || bundledOfficial
                      ? 'border-[#7A1222]/60 dark:border-[#E5C158]/60'
                      : 'border-[#E5D8C5] dark:border-[#D4AF37]/25'
                  }`}
                >
                  <div className="space-y-2.5">
                    {/* Unboxed Metadata Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono tabular-nums">
                        <strong className="text-[#7A1222] dark:text-[#E5C158]">
                          {item.dateShort} ({item.weekday})
                        </strong>
                        <span aria-hidden="true">·</span>
                        <span>Phase {item.phase}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.targetMode}</span>
                      </div>

                      {logged && (
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {logged.marksObtained}/{logged.maxMarks} ({logged.percent}%)
                        </span>
                      )}
                    </div>

                    {/* Subject & Paper Code Title */}
                    <div>
                      <div className="text-xs font-semibold text-[#7A1222] dark:text-[#E5C158]">
                        {item.subjectName} ({item.subjectCode}) · Max /{item.defaultMaxMarks}
                      </div>
                      <h3 className="mt-0.5 font-mono text-sm sm:text-base font-bold text-[#1F080C] dark:text-[#FBF5E9] break-all">
                        {resolvedFileName}
                      </h3>
                    </div>

                    {/* Auto-Attached / Custom Attached PDF Status */}
                    {userAttached ? (
                      <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0 flex items-center gap-2 text-emerald-900 dark:text-emerald-200">
                          <FileCheck2 className="w-4 h-4 shrink-0" />
                          <span className="truncate font-mono">{userAttached.fileName}</span>
                          <span className="shrink-0 opacity-80">
                            · Custom ({formatFileSizeKb(userAttached.sizeBytes)})
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleRemovePdf(item.id)}
                          aria-label={`Remove custom PDF for ${resolvedFileName}`}
                          className="p-1 text-rose-700 dark:text-rose-300 hover:opacity-80 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : bundledOfficial ? (
                      <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 flex items-center justify-between gap-2 text-xs text-emerald-900 dark:text-emerald-200">
                        <div className="min-w-0 flex items-center gap-2">
                          <FileCheck2 className="w-4 h-4 shrink-0" />
                          <span className="truncate font-semibold">
                            Auto-Attached · Official {bundledOfficial.cbseYear} Scan
                          </span>
                        </div>
                        <span className="shrink-0 font-mono opacity-85">
                          {formatFileSizeKb(bundledOfficial.sizeBytes)}
                        </span>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] px-3 py-2 flex items-center justify-between gap-2 text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                        <div className="min-w-0 flex items-center gap-2">
                          <FileCheck2 className="w-4 h-4 shrink-0 text-[#7A1222] dark:text-[#E5C158]" />
                          <span className="truncate font-medium">
                            Auto-Attached · Built-in CBSE PYQ PDF
                          </span>
                        </div>
                        <span className="shrink-0 inline-flex items-center gap-1 font-mono">
                          <Clock className="w-3 h-3" />
                          {item.defaultDurationMinutes === 180 ? '3:00' : '1:30'}
                        </span>
                      </div>
                    )}

                    {/* Logged Mistakes / Weak Chapters Preview */}
                    {logged && (logged.weakChapters.length > 0 || logged.mistakesNote) && (
                      <div className="rounded-xl border border-[#EFE5D7] dark:border-[#D4AF37]/20 bg-[#FAF7F2] dark:bg-[#160306] px-3 py-2 text-[11px] space-y-1">
                        {logged.weakChapters.length > 0 && (
                          <div className="text-[#7A1222] dark:text-[#E5C158] font-semibold">
                            Weak Chapters: {logged.weakChapters.join(' · ')}
                          </div>
                        )}
                        {logged.mistakesNote && (
                          <p className="text-[#5C3B40] dark:text-[#D5BFA8]">{logged.mistakesNote}</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Primary Action Row */}
                  <div className="space-y-2.5 pt-2 border-t border-[#EFE5D7] dark:border-[#D4AF37]/15">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveSolver({
                            item,
                            slotKey: item.id,
                            fileName: resolvedFileName,
                          })
                        }
                        className="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Solve Now</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => triggerAttachForSlot(item.id, resolvedFileName)}
                        className="min-h-[42px] px-3 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Upload className="w-3.5 h-3.5 text-[#7A1222] dark:text-[#E5C158]" />
                        <span>Replace PDF</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setQuickLogContext({
                            queueItemId: item.id,
                            subjectId: item.subjectId,
                            paperCode: resolvedFileName,
                            dateISO: item.dateISO,
                            timeTakenMins: item.defaultDurationMinutes,
                          });
                          setQuickLogOpen(true);
                        }}
                        className="min-h-[42px] px-3 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9] cursor-pointer"
                      >
                        {logged ? 'Re-Log' : 'Log Score'}
                      </button>
                    </div>

                    {/* Expandable Extra Sets (Sets 2 & 3) Drawer for History */}
                    {item.extraSets && item.extraSets.length > 0 && (
                      <div>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedExtraDrawers((prev) => ({
                              ...prev,
                              [item.id]: !prev[item.id],
                            }))
                          }
                          className="w-full py-1.5 text-[11px] font-semibold text-[#7A1222] dark:text-[#E5C158] hover:underline flex items-center justify-between cursor-pointer"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5" />
                            Extra Sets (Sets 2 &amp; 3 Drawer)
                          </span>
                          {extraDrawerOpen ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>

                        {extraDrawerOpen && (
                          <div className="mt-2 space-y-2 pt-2 border-t border-dashed border-[#E5D8C5] dark:border-[#D4AF37]/25">
                            {item.extraSets.map((ex) => {
                              const exUserAttached = attachedMeta[ex.slotKey];
                              const exBundled = BUNDLED_OFFICIAL_PDF_BY_SLOT_KEY[ex.slotKey];
                              const exFileName =
                                exUserAttached?.fileName ??
                                exBundled?.fileName ??
                                ex.suggestedFileName;
                              return (
                                <div
                                  key={ex.slotKey}
                                  className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2] dark:bg-[#160306] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
                                >
                                  <div className="min-w-0">
                                    <div className="font-mono font-semibold text-[#1F080C] dark:text-[#FBF5E9] truncate">
                                      {exFileName}
                                    </div>
                                    <div className="text-[11px] text-[#5C3B40] dark:text-[#D5BFA8]">
                                      {exUserAttached
                                        ? `Custom PDF (${formatFileSizeKb(exUserAttached.sizeBytes)})`
                                        : exBundled
                                        ? `Auto-Attached · ${exBundled.cbseYear} Official (${formatFileSizeKb(exBundled.sizeBytes)})`
                                        : `Auto-Attached · Set ${ex.setNumber} Board Bank PDF`}
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        triggerAttachForSlot(ex.slotKey, exFileName)
                                      }
                                      className="px-2.5 py-1 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] text-[11px] font-semibold cursor-pointer"
                                    >
                                      Replace
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setActiveSolver({
                                          item,
                                          slotKey: ex.slotKey,
                                          fileName: exFileName,
                                        })
                                      }
                                      className="px-2.5 py-1 rounded-lg bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306] text-[11px] font-bold cursor-pointer"
                                    >
                                      Solve
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. Logged Score History Ledger */}
      {scores.length > 0 && (
        <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              Logged Score History ({scores.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#EFE5D7] dark:border-[#D4AF37]/20 text-[#5C3B40] dark:text-[#D5BFA8]">
                  <th className="py-2 pr-3 font-semibold">Date</th>
                  <th className="py-2 pr-3 font-semibold">Subject</th>
                  <th className="py-2 pr-3 font-semibold">Paper</th>
                  <th className="py-2 pr-3 font-semibold text-right">Score</th>
                  <th className="py-2 pr-3 font-semibold text-right">Time</th>
                  <th className="py-2 pr-3 font-semibold">Weak Chapters</th>
                  <th className="py-2 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE5D7] dark:divide-[#D4AF37]/15">
                {scores.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5 pr-3 font-mono tabular-nums whitespace-nowrap">{s.dateISO}</td>
                    <td className="py-2.5 pr-3 font-semibold whitespace-nowrap">
                      {s.subjectName} ({s.subjectCode})
                    </td>
                    <td className="py-2.5 pr-3 font-mono max-w-[180px] truncate">{s.paperCode}</td>
                    <td className="py-2.5 pr-3 font-mono tabular-nums text-right font-bold whitespace-nowrap">
                      <span
                        className={
                          s.percent >= 85
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : s.percent >= 70
                            ? 'text-amber-700 dark:text-[#E5C158]'
                            : 'text-rose-700 dark:text-rose-400'
                        }
                      >
                        {s.marksObtained}/{s.maxMarks} ({s.percent}%)
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 font-mono tabular-nums text-right whitespace-nowrap">
                      {s.timeTakenMins}m
                    </td>
                    <td className="py-2.5 pr-3 max-w-[220px] truncate text-[#5C3B40] dark:text-[#D5BFA8]">
                      {s.weakChapters.length > 0 ? s.weakChapters.join(', ') : s.mistakesNote || '—'}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteScore(s.id)}
                        aria-label={`Delete score log ${s.paperCode}`}
                        className="p-1 text-rose-700 dark:text-rose-300 hover:opacity-75 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Quick Log Score Modal */}
      <QuickScoreLogModal
        isOpen={quickLogOpen}
        stream={stream}
        initialContext={quickLogContext}
        onClose={() => setQuickLogOpen(false)}
        onSaveScore={handleSaveScoreAndTouch}
      />

      {/* Split-Screen Solver Modal */}
      <SplitScreenSolverModal
        item={activeSolver?.item ?? null}
        activeSlotKey={activeSolver?.slotKey ?? ''}
        activeFileName={activeSolver?.fileName ?? ''}
        stream={stream}
        existingScore={activeSolver ? scoreByQueueId.get(activeSolver.item.id) : undefined}
        onClose={() => setActiveSolver(null)}
        onPdfAttached={(slotKey, meta) =>
          setAttachedMeta((prev) => ({ ...prev, [slotKey]: meta }))
        }
        onSaveScore={handleSaveScoreAndTouch}
      />
    </div>
  );
}
