import { ChangeEvent, DragEvent, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookMarked,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  FileJson,
  FileSpreadsheet,
  Loader2,
  Search,
  Settings2,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  computeTrackerStats,
  evaluateHandwrittenAnswer,
  EVALUATOR_MODELS,
  EVALUATOR_SUBJECTS,
  EvaluatorModelId,
  EvaluatorResult,
  EvaluatorSubject,
  exportTrackerToCsv,
  exportTrackerToJson,
  getScoreColorClasses,
  getScorePercentage,
  loadEvaluatedAnswers,
  loadEvaluatorModel,
  parseImportedTrackerJson,
  PreparedPhotoPayload,
  prepareUploadImage,
  saveEvaluatedAnswers,
  saveEvaluatorModel,
  SavedEvaluatedAnswer,
} from '../../utils/answerEvaluatorStorage';
import { ManualMistakeEntry } from '../../utils/multiStreamStorage';

interface CbseAnswerEvaluatorWorkspaceProps {
  onAddManualMistake?: (entry: ManualMistakeEntry) => void;
  onActivity?: () => void;
  trackerVersion?: number;
  onTrackerUpdated?: () => void;
}

const PRESET_MARKS = [2, 3, 5, 6, 8];

const SUBJECT_TO_ARTS_ID: Record<EvaluatorSubject, string> = {
  History: 'his',
  'Political Science': 'pol',
  Geography: 'geo',
  'English Elective': 'eng',
  'Physical Education': 'pe',
};

type SortOption = 'date-desc' | 'date-asc' | 'score-desc' | 'score-asc';

type AccordionKey =
  | 'transcription'
  | 'breakdown'
  | 'strengths'
  | 'gaps'
  | 'outline';

interface ToastState {
  type: 'success' | 'error' | 'info';
  text: string;
}

export function EvaluationAccordionDetails({
  result,
  defaultOpenAll = false,
}: {
  result: EvaluatorResult;
  defaultOpenAll?: boolean;
}) {
  const [open, setOpen] = useState<Record<AccordionKey, boolean>>({
    transcription: defaultOpenAll,
    breakdown: true,
    strengths: true,
    gaps: true,
    outline: true,
  });

  const toggle = (k: AccordionKey) =>
    setOpen((prev) => ({ ...prev, [k]: !prev[k] }));

  const sections: {
    key: AccordionKey;
    title: string;
    accent: string;
    content: React.ReactNode;
  }[] = [
    {
      key: 'transcription',
      title: 'Transcription (Handwriting Read)',
      accent: 'text-[#5C3B40] dark:text-[#D5BFA8]',
      content: (
        <p className="text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9] leading-relaxed whitespace-pre-line">
          {result.transcription}
        </p>
      ),
    },
    {
      key: 'breakdown',
      title: 'Marking Breakdown (Content · 6-Step Format · Completeness)',
      accent: 'text-[#7A1222] dark:text-[#E5C158]',
      content: (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-white dark:bg-[#24060B] p-3">
            <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#7A1222] dark:text-[#E5C158] mb-1">
              Content Accuracy
            </div>
            <p className="text-[#1F080C] dark:text-[#FBF5E9] leading-relaxed">
              {result.breakdown.contentAccuracy}
            </p>
          </div>
          <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-white dark:bg-[#24060B] p-3">
            <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#7A1222] dark:text-[#E5C158] mb-1">
              Structure &amp; Presentation (Intro → Flowchart → [ I. HEADING ] → ↳ Points → Keywords → Conclusion)
            </div>
            <p className="text-[#1F080C] dark:text-[#FBF5E9] leading-relaxed">
              {result.breakdown.structurePresentation}
            </p>
          </div>
          <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-white dark:bg-[#24060B] p-3">
            <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#7A1222] dark:text-[#E5C158] mb-1">
              Completeness
            </div>
            <p className="text-[#1F080C] dark:text-[#FBF5E9] leading-relaxed">
              {result.breakdown.completeness}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'strengths',
      title: `What You Did Well (${result.strengths.length})`,
      accent: 'text-emerald-700 dark:text-emerald-400',
      content:
        result.strengths.length > 0 ? (
          <ul className="space-y-1.5 text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9] list-disc pl-5">
            {result.strengths.map((item, i) => (
              <li key={i} className="leading-relaxed">
                {item}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
            No distinct scoring strengths identified yet.
          </p>
        ),
    },
    {
      key: 'gaps',
      title: `Where You Lacked (${result.gaps.length})`,
      accent: 'text-rose-700 dark:text-rose-400',
      content:
        result.gaps.length > 0 ? (
          <ul className="space-y-1.5 text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9] list-disc pl-5">
            {result.gaps.map((item, i) => (
              <li key={i} className="leading-relaxed">
                {item}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
            No major gaps spotted.
          </p>
        ),
    },
    {
      key: 'outline',
      title: 'Full-Marks Mini-Outline',
      accent: 'text-amber-700 dark:text-[#E5C158]',
      content: (
        <p className="text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9] leading-relaxed whitespace-pre-line">
          {result.howToGetFullMarks}
        </p>
      ),
    },
  ];

  return (
    <div className="space-y-2.5">
      {sections.map((sec) => {
        const isOpen = open[sec.key];
        return (
          <div
            key={sec.key}
            className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2]/80 dark:bg-[#160306]/80 overflow-hidden"
          >
            <button
              type="button"
              onClick={() => toggle(sec.key)}
              aria-expanded={isOpen}
              className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-[#F3ECE0]/60 dark:hover:bg-[#2B060B]/70 transition-colors"
            >
              <span className={`text-xs font-bold uppercase tracking-[0.08em] ${sec.accent}`}>
                {sec.title}
              </span>
              {isOpen ? (
                <ChevronUp className="w-4 h-4 text-[#5C3B40] dark:text-[#D5BFA8] shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#5C3B40] dark:text-[#D5BFA8] shrink-0" />
              )}
            </button>
            {isOpen && (
              <div className="px-4 pb-4 pt-1 border-t border-[#EFE5D7] dark:border-[#D4AF37]/15">
                {sec.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function CbseAnswerEvaluatorWorkspace({
  onAddManualMistake,
  onActivity,
  trackerVersion = 0,
  onTrackerUpdated,
}: CbseAnswerEvaluatorWorkspaceProps) {
  const [model, setModel] = useState<EvaluatorModelId>(() => loadEvaluatorModel());
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [subject, setSubject] = useState<EvaluatorSubject>('History');
  const [maxMarks, setMaxMarks] = useState<number>(6);
  const [question, setQuestion] = useState('');
  const [photo, setPhoto] = useState<PreparedPhotoPayload | null>(null);
  const [dragging, setDragging] = useState(false);

  const [loading, setLoading] = useState(false);
  const [latestSaved, setLatestSaved] = useState<SavedEvaluatedAnswer | null>(null);
  const [savedToMistakeIds, setSavedToMistakeIds] = useState<Record<string, boolean>>({});

  const [records, setRecords] = useState<SavedEvaluatedAnswer[]>(() =>
    loadEvaluatedAnswers()
  );

  // Sync tracker table when an evaluation is saved inline from the 1,001 Subjective Bank
  const lastVersionRef = useRef(trackerVersion);
  if (lastVersionRef.current !== trackerVersion) {
    lastVersionRef.current = trackerVersion;
    const fresh = loadEvaluatedAnswers();
    if (fresh.length !== records.length) {
      setRecords(fresh);
    }
  }
  const [filterSubject, setFilterSubject] = useState<'all' | EvaluatorSubject>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');

  const [viewRecord, setViewRecord] = useState<SavedEvaluatedAnswer | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [clearStep, setClearStep] = useState<0 | 1 | 2>(0);
  const [toast, setToast] = useState<ToastState | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (type: ToastState['type'], text: string) => {
    setToast({ type, text });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 4500);
  };

  const stats = useMemo(() => computeTrackerStats(records), [records]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = records.filter((item) => {
      if (filterSubject !== 'all' && item.subject !== filterSubject) return false;
      if (q) {
        const hay =
          `${item.subject} ${item.question} ${item.result.shortQuestionSummary} ${item.result.keyMistakeShort} ${item.result.areaToImproveShort}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      const pctA = getScorePercentage(a.result.marksAwarded, a.result.maxMarks);
      const pctB = getScorePercentage(b.result.marksAwarded, b.result.maxMarks);
      if (sortBy === 'date-asc') return a.timestampISO.localeCompare(b.timestampISO);
      if (sortBy === 'score-desc') return pctB - pctA;
      if (sortBy === 'score-asc') return pctA - pctB;
      return b.timestampISO.localeCompare(a.timestampISO);
    });
    return sorted;
  }, [records, filterSubject, searchQuery, sortBy]);

  const handleModelChange = (nextModel: EvaluatorModelId) => {
    setModel(nextModel);
    saveEvaluatorModel(nextModel);
    const label = EVALUATOR_MODELS.find((m) => m.id === nextModel)?.label ?? nextModel;
    showToast('info', `Evaluator model switched to ${label}.`);
  };

  const handleProcessFile = async (file: File) => {
    try {
      const prepared = await prepareUploadImage(file);
      setPhoto(prepared);
      showToast('success', 'Handwritten photo ready for strict CBSE evaluation.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Could not load photo.');
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) await handleProcessFile(file);
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await handleProcessFile(file);
  };

  const handleEvaluate = async () => {
    if (!photo) {
      showToast('error', 'Upload or capture a photo of your handwritten answer first.');
      return;
    }
    if (question.trim().length < 5) {
      showToast('error', 'Type or paste the exact Board question before evaluating.');
      return;
    }
    const safeMarks = Math.min(20, Math.max(1, Math.round(Number(maxMarks) || 6)));
    setMaxMarks(safeMarks);

    setLoading(true);
    try {
      const result = await evaluateHandwrittenAnswer({
        subject,
        maxMarks: safeMarks,
        question: question.trim(),
        model,
        imageBase64: photo.apiBase64,
        imageMimeType: photo.apiMimeType,
      });

      const now = new Date();
      const dateISO = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
        2,
        '0'
      )}-${String(now.getDate()).padStart(2, '0')}`;

      const entry: SavedEvaluatedAnswer = {
        id: `eval-${Date.now()}`,
        dateISO,
        timestampISO: now.toISOString(),
        subject,
        question: question.trim(),
        thumbDataUrl: photo.thumbDataUrl || undefined,
        result,
      };

      const nextRecords = [entry, ...records];
      setRecords(nextRecords);
      setLatestSaved(entry);
      const { savedWithoutThumbs } = saveEvaluatedAnswers(nextRecords);
      onTrackerUpdated?.();
      onActivity?.();

      showToast(
        savedWithoutThumbs ? 'info' : 'success',
        savedWithoutThumbs
          ? `Evaluated (${result.marksAwarded}/${result.maxMarks}). Saved text record (storage full for new thumbnails).`
          : `Evaluated: ${result.marksAwarded}/${result.maxMarks} — permanently saved to tracker.`
      );
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Network error during evaluation.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToMistakeBook = (record: SavedEvaluatedAnswer) => {
    if (!onAddManualMistake || savedToMistakeIds[record.id]) return;
    const pct = getScorePercentage(record.result.marksAwarded, record.result.maxMarks);
    onAddManualMistake({
      id: `eval-mb-${record.id}`,
      subjectId: SUBJECT_TO_ARTS_ID[record.subject] ?? 'his',
      chapterName: 'Evaluator Tracker',
      mistakeText: `${record.result.marksAwarded}/${record.result.maxMarks} (${pct}%) — ${record.result.keyMistakeShort}`,
      correctFix: record.result.areaToImproveShort,
      severity: pct < 50 ? 'high' : pct < 80 ? 'medium' : 'low',
      tag: 'Evaluator',
      resolved: false,
      createdAtISO: new Date().toISOString(),
    });
    setSavedToMistakeIds((prev) => ({ ...prev, [record.id]: true }));
    showToast('success', 'Saved weak spot to Mistake Book.');
  };

  const handleDeleteRecord = (id: string) => {
    const next = records.filter((r) => r.id !== id);
    setRecords(next);
    saveEvaluatedAnswers(next);
    onTrackerUpdated?.();
    setConfirmDeleteId(null);
    if (viewRecord?.id === id) setViewRecord(null);
    if (latestSaved?.id === id) setLatestSaved(null);
    showToast('info', 'Evaluation deleted from tracker.');
  };

  const handleImportJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const imported = parseImportedTrackerJson(text);
      const existingIds = new Set(records.map((r) => r.id));
      const merged = [
        ...imported.filter((item) => !existingIds.has(item.id)),
        ...records,
      ].sort((a, b) => b.timestampISO.localeCompare(a.timestampISO));
      setRecords(merged);
      saveEvaluatedAnswers(merged);
      onTrackerUpdated?.();
      showToast('success', `Imported ${imported.length} record(s) into tracker.`);
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Invalid JSON backup file.'
      );
    }
  };

  const handleClearAll = () => {
    if (clearStep === 0) {
      setClearStep(1);
      return;
    }
    if (clearStep === 1) {
      setClearStep(2);
      return;
    }
    setRecords([]);
    setLatestSaved(null);
    setViewRecord(null);
    saveEvaluatedAnswers([]);
    onTrackerUpdated?.();
    setClearStep(0);
    showToast('info', 'All tracker records permanently cleared.');
  };

  const latestPct = latestSaved
    ? getScorePercentage(latestSaved.result.marksAwarded, latestSaved.result.maxMarks)
    : 0;
  const latestColors = getScoreColorClasses(latestPct);

  return (
    <div className="space-y-5">
      {/* Inline Toast Banner */}
      {toast && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm font-medium ${
            toast.type === 'error'
              ? 'border-rose-500/60 bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200'
              : toast.type === 'success'
              ? 'border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200'
              : 'border-[#D4AF37]/50 bg-[#FAF7F2] dark:bg-[#2B060B] text-[#1F080C] dark:text-[#FBF5E9]'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
            className="p-1 opacity-75 hover:opacity-100 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 1. Sleek Top Bar: App Title + Subject Badge + Settings */}
      <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A1222] dark:text-[#E5C158]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Strict Handwritten Evaluator</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-lg border border-[#D4AF37]/45 bg-[#FAF7F2] dark:bg-[#160306] text-[11px] font-bold text-[#7A1222] dark:text-[#E5C158]">
                {subject}
              </span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              CBSE Answer Evaluator &amp; Tracker
            </h2>
            <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
              Upload or capture handwritten Board answers for strict NCERT &amp; 6-step topper-format grading, permanently saved in your tracker.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSettingsOpen((v) => !v)}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/35 bg-[#FAF7F2] dark:bg-[#160306] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] text-xs font-bold text-[#1F080C] dark:text-[#FBF5E9] inline-flex items-center gap-2 cursor-pointer shrink-0 self-start sm:self-center"
          >
            <Settings2 className="w-4 h-4 text-[#7A1222] dark:text-[#E5C158]" />
            <span>Model Settings</span>
          </button>
        </div>

        {settingsOpen && (
          <div className="pt-4 border-t border-[#EFE5D7] dark:border-[#D4AF37]/15 space-y-3">
            <div className="text-xs font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              Select Gemini Vision Evaluator Model
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {EVALUATOR_MODELS.map((opt) => {
                const active = model === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleModelChange(opt.id)}
                    className={`rounded-xl border p-3 text-left transition-colors cursor-pointer space-y-1 ${
                      active
                        ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222]/5 dark:bg-[#D4AF37]/15'
                        : 'border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2] dark:bg-[#160306]'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                      {opt.label}
                    </div>
                    <div className="text-[11px] text-[#5C3B40] dark:text-[#D5BFA8]">
                      {opt.note}
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[#5C3B40] dark:text-[#D5BFA8]">
              Evaluation runs securely through your app’s attached server-side Gemini setup — no API key needs to be entered or stored in your browser.
            </p>
          </div>
        )}
      </section>

      {/* 2. Answer Submission Panel + Result Card Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Submission Panel */}
        <section className="lg:col-span-5 rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-5 space-y-4">
          <h3 className="text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9]">
            Submit Handwritten Answer
          </h3>

          {/* Photo Uploader (Drag-Drop + Picker + Camera Capture) */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`rounded-2xl border-2 border-dashed p-4 transition-colors text-center ${
              dragging
                ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222]/5 dark:bg-[#D4AF37]/10'
                : 'border-[#D9C7AE] dark:border-[#D4AF37]/30 bg-[#FAF7F2]/70 dark:bg-[#160306]/70'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
              id="eval-file-picker"
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="sr-only"
              id="eval-camera-capture"
            />

            {!photo ? (
              <div className="space-y-3 py-2">
                <Upload className="w-7 h-7 mx-auto text-[#7A1222] dark:text-[#E5C158]" />
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
                    Drop handwritten answer photo here
                  </p>
                  <p className="text-[11px] text-[#5C3B40] dark:text-[#D5BFA8]">
                    JPG, PNG, or WebP · Well-lit page gives sharpest grading
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <label
                    htmlFor="eval-file-picker"
                    className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#7A1222]/40 dark:border-[#D4AF37]/40 bg-white dark:bg-[#24060B] text-[#7A1222] dark:text-[#E5C158] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Choose Photo</span>
                  </label>
                  <label
                    htmlFor="eval-camera-capture"
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Take Photo</span>
                  </label>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl overflow-hidden border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-black/5">
                  <img
                    src={photo.previewUrl}
                    alt="Uploaded handwritten answer preview"
                    className="max-h-56 w-full object-contain mx-auto"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="truncate font-medium text-[#5C3B40] dark:text-[#D5BFA8] max-w-[180px]">
                    {photo.fileName}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <label
                      htmlFor="eval-file-picker"
                      className="min-h-[34px] px-2.5 py-1 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] text-xs font-semibold cursor-pointer inline-flex items-center"
                    >
                      Replace
                    </label>
                    <button
                      type="button"
                      onClick={() => setPhoto(null)}
                      className="min-h-[34px] px-2.5 py-1 rounded-lg border border-rose-400/50 text-rose-700 dark:text-rose-300 text-xs font-semibold cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Subject Dropdown */}
          <div className="space-y-1">
            <label
              htmlFor="eval-subject"
              className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#5C3B40] dark:text-[#D5BFA8]"
            >
              Subject
            </label>
            <select
              id="eval-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value as EvaluatorSubject)}
              className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs sm:text-sm font-semibold text-[#1F080C] dark:text-[#FBF5E9] cursor-pointer"
            >
              {EVALUATOR_SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* Max Marks Pills + Custom Input */}
          <div className="space-y-1.5">
            <label
              htmlFor="eval-marks-input"
              className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#5C3B40] dark:text-[#D5BFA8]"
            >
              Max Marks
            </label>
            <div className="flex flex-wrap items-center gap-1.5">
              {PRESET_MARKS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMaxMarks(m)}
                  className={`min-h-[38px] min-w-[42px] px-2.5 rounded-xl border text-xs font-mono font-bold cursor-pointer transition-colors ${
                    maxMarks === m
                      ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                      : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#1F080C] dark:text-[#FBF5E9]'
                  }`}
                >
                  {m}M
                </button>
              ))}
              <input
                id="eval-marks-input"
                type="number"
                min={1}
                max={20}
                value={maxMarks}
                onChange={(e) => setMaxMarks(Number(e.target.value))}
                aria-label="Custom max marks"
                className="w-16 min-h-[38px] px-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] font-mono text-xs font-bold text-center text-[#1F080C] dark:text-[#FBF5E9]"
              />
            </div>
          </div>

          {/* Exact Question Text */}
          <div className="space-y-1">
            <label
              htmlFor="eval-question"
              className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#5C3B40] dark:text-[#D5BFA8]"
            >
              Exact Question Text
            </label>
            <textarea
              id="eval-question"
              rows={3}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Paste or type the exact CBSE Board question..."
              className="w-full rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2]/60 dark:bg-[#160306] px-3.5 py-2.5 text-xs sm:text-sm text-[#1F080C] dark:text-[#FBF5E9] placeholder:text-[#5C3B40]/60 dark:placeholder:text-[#D5BFA8]/50 focus:outline-none focus:border-[#7A1222] dark:focus:border-[#E5C158]"
            />
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleEvaluate}
            className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] disabled:opacity-65 text-white dark:text-[#160306] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Reading &amp; Evaluating strictly...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Evaluate Answer ({maxMarks} Marks)</span>
              </>
            )}
          </button>
        </section>

        {/* Evaluation Result Display */}
        <section className="lg:col-span-7 rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-5 space-y-4">
          {!latestSaved ? (
            <div className="py-12 px-4 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-2xl border border-[#D4AF37]/40 bg-[#FAF7F2] dark:bg-[#160306] flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-[#7A1222] dark:text-[#E5C158]" />
              </div>
              <h3 className="text-base font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                Strict Board Rubric Ready
              </h3>
              <p className="text-xs sm:text-sm text-[#5C3B40] dark:text-[#D5BFA8] max-w-md mx-auto leading-relaxed">
                Upload a handwritten photo, pick your subject &amp; marks, and enter the question. Every evaluation checks NCERT accuracy plus your 6-step topper structure (Introduction → Flowchart → Boxed ALL-CAPS Headings → ↳ Sub-points → Underlined Keywords → Conclusion).
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Big Score Badge Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EFE5D7] dark:border-[#D4AF37]/15">
                <div className="flex items-center gap-4">
                  <div
                    className={`min-w-[100px] rounded-2xl border px-3.5 py-3 text-center shrink-0 ${latestColors.badge}`}
                  >
                    <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold leading-none">
                      {latestSaved.result.marksAwarded}
                      <span className="text-sm font-normal opacity-80">
                        /{latestSaved.result.maxMarks}
                      </span>
                    </div>
                    <div className="mt-1 font-mono tabular-nums text-xs font-bold">
                      {latestPct}%
                    </div>
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                      <span className={latestColors.text}>{latestColors.label}</span>
                      <span className="text-[#5C3B40] dark:text-[#D5BFA8]">
                        · {latestSaved.subject} · {latestSaved.dateISO}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-[#1F080C] dark:text-[#FBF5E9] leading-snug">
                      {latestSaved.result.shortQuestionSummary}
                    </h3>
                    <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                      Main fix: {latestSaved.result.areaToImproveShort}
                    </p>
                  </div>
                </div>

                {onAddManualMistake && (
                  <button
                    type="button"
                    disabled={Boolean(savedToMistakeIds[latestSaved.id])}
                    onClick={() => handleSaveToMistakeBook(latestSaved)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 ${
                      savedToMistakeIds[latestSaved.id]
                        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'border-[#7A1222]/40 dark:border-[#D4AF37]/40 text-[#7A1222] dark:text-[#E5C158]'
                    }`}
                  >
                    {savedToMistakeIds[latestSaved.id] ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>In Mistake Book</span>
                      </>
                    ) : (
                      <>
                        <BookMarked className="w-3.5 h-3.5" />
                        <span>Log Mistake</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Score bar */}
              <div className="h-2 w-full rounded-full bg-[#EFE5D7] dark:bg-[#3A0A12] overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${latestColors.bar}`}
                  style={{ width: `${Math.min(100, Math.max(4, latestPct))}%` }}
                />
              </div>

              <EvaluationAccordionDetails result={latestSaved.result} />
            </div>
          )}
        </section>
      </div>

      {/* 3. Permanent Answer Tracker & Stats Dashboard */}
      <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] p-5 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              Permanent Answer Tracker &amp; Analytics
            </h3>
            <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
              Every evaluated answer is stored permanently in your browser with compressed thumbnails and full backup support.
            </p>
          </div>

          {/* Backup & Export Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={records.length === 0}
              onClick={() => exportTrackerToCsv(records)}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              disabled={records.length === 0}
              onClick={() => exportTrackerToJson(records)}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#7A1222] dark:text-[#E5C158]" />
              <span>Export JSON</span>
            </button>

            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportJson}
              className="sr-only"
              id="eval-import-json"
            />
            <label
              htmlFor="eval-import-json"
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FileJson className="w-3.5 h-3.5 text-[#7A1222] dark:text-[#E5C158]" />
              <span>Import JSON</span>
            </label>

            {clearStep === 0 ? (
              <button
                type="button"
                disabled={records.length === 0}
                onClick={handleClearAll}
                className="min-h-[38px] px-3 py-1.5 rounded-xl border border-rose-300 dark:border-rose-500/40 text-xs font-semibold text-rose-700 dark:text-rose-300 disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-rose-500 bg-rose-50 dark:bg-rose-950/60 text-xs">
                <span className="font-semibold text-rose-800 dark:text-rose-200 whitespace-nowrap">
                  {clearStep === 1 ? 'Clear all history?' : 'Final confirm?'}
                </span>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="min-h-[28px] px-2 rounded-lg bg-rose-700 text-white font-bold cursor-pointer"
                >
                  {clearStep === 1 ? 'Yes' : 'Delete All'}
                </button>
                <button
                  type="button"
                  onClick={() => setClearStep(0)}
                  className="min-h-[28px] px-1.5 text-rose-800 dark:text-rose-200 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 4 Cumulative KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2] dark:bg-[#160306] p-3.5 space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5C3B40] dark:text-[#D5BFA8]">
              Total Answers Checked
            </div>
            <div className="font-mono tabular-nums text-2xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              {stats.totalAnswers}
            </div>
          </div>

          <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2] dark:bg-[#160306] p-3.5 space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5C3B40] dark:text-[#D5BFA8]">
              Average Score (%)
            </div>
            <div
              className={`font-mono tabular-nums text-2xl font-bold ${
                stats.totalAnswers > 0
                  ? getScoreColorClasses(stats.avgScorePercent).text
                  : 'text-[#1F080C] dark:text-[#FBF5E9]'
              }`}
            >
              {stats.totalAnswers > 0 ? `${stats.avgScorePercent}%` : '—'}
            </div>
          </div>

          <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2] dark:bg-[#160306] p-3.5 space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5C3B40] dark:text-[#D5BFA8]">
              Highest Score Subject
            </div>
            <div className="text-sm sm:text-base font-bold text-[#7A1222] dark:text-[#E5C158] truncate">
              {stats.highestSubject}
            </div>
            {stats.totalAnswers > 0 && (
              <div className="font-mono tabular-nums text-[11px] text-[#5C3B40] dark:text-[#D5BFA8]">
                {stats.highestSubjectAvg}% avg
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2] dark:bg-[#160306] p-3.5 space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5C3B40] dark:text-[#D5BFA8]">
              Most Common Weak Spot
            </div>
            <div
              className="text-xs sm:text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9] line-clamp-2"
              title={stats.mostCommonWeakSpot}
            >
              {stats.mostCommonWeakSpot}
            </div>
            {stats.mostCommonWeakSpotCount > 1 && (
              <div className="font-mono tabular-nums text-[11px] text-rose-700 dark:text-rose-400">
                Seen {stats.mostCommonWeakSpotCount}x
              </div>
            )}
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#5C3B40] dark:text-[#D5BFA8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search question, mistake, or area to improve..."
              className="w-full min-h-[40px] pl-9 pr-3 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs text-[#1F080C] dark:text-[#FBF5E9]"
            />
          </div>

          <select
            aria-label="Filter tracker by subject"
            value={filterSubject}
            onChange={(e) => setFilterSubject(e.target.value as 'all' | EvaluatorSubject)}
            className="min-h-[40px] px-3 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] cursor-pointer"
          >
            <option value="all">All Subjects</option>
            {EVALUATOR_SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort tracker records"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="min-h-[40px] px-3 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] cursor-pointer"
          >
            <option value="date-desc">Newest First</option>
            <option value="date-asc">Oldest First</option>
            <option value="score-desc">Highest Score %</option>
            <option value="score-asc">Lowest Score %</option>
          </select>
        </div>

        {/* Horizontally Scrollable Persistent Tracker Table */}
        <div className="overflow-x-auto rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20">
          <table className="w-full min-w-[820px] text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAF7F2] dark:bg-[#160306] border-b border-[#E5D8C5] dark:border-[#D4AF37]/20 text-[11px] uppercase tracking-[0.08em] text-[#5C3B40] dark:text-[#D5BFA8]">
                <th className="py-3 px-3 font-bold">#</th>
                <th className="py-3 px-3 font-bold">Date</th>
                <th className="py-3 px-3 font-bold">Subject</th>
                <th className="py-3 px-3 font-bold">Question Summary</th>
                <th className="py-3 px-3 font-bold">Marks</th>
                <th className="py-3 px-3 font-bold">Key Mistake / Gap</th>
                <th className="py-3 px-3 font-bold">Area to Improve</th>
                <th className="py-3 px-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE5D7] dark:divide-[#D4AF37]/15">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-8 px-4 text-center text-xs text-[#5C3B40] dark:text-[#D5BFA8]"
                  >
                    {records.length === 0
                      ? 'No evaluated answers saved yet. Upload a handwritten photo above to start your tracker!'
                      : 'No tracker rows match your current filter or search.'}
                  </td>
                </tr>
              ) : (
                filteredRecords.map((item, idx) => {
                  const pct = getScorePercentage(
                    item.result.marksAwarded,
                    item.result.maxMarks
                  );
                  const colors = getScoreColorClasses(pct);
                  const isConfirming = confirmDeleteId === item.id;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#FAF7F2]/60 dark:hover:bg-[#1B0408]/60 transition-colors"
                    >
                      <td className="py-3 px-3 font-mono tabular-nums text-[#5C3B40] dark:text-[#D5BFA8]">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums whitespace-nowrap text-[#1F080C] dark:text-[#FBF5E9]">
                        {item.dateISO}
                      </td>
                      <td className="py-3 px-3 font-semibold whitespace-nowrap text-[#7A1222] dark:text-[#E5C158]">
                        {item.subject}
                      </td>
                      <td className="py-3 px-3 max-w-[200px] text-[#1F080C] dark:text-[#FBF5E9]">
                        {item.result.shortQuestionSummary}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-lg border font-mono tabular-nums text-[11px] font-bold ${colors.badge}`}
                        >
                          {item.result.marksAwarded}/{item.result.maxMarks} ({pct}%)
                        </span>
                      </td>
                      <td className="py-3 px-3 max-w-[180px] text-[#5C3B40] dark:text-[#D5BFA8]">
                        {item.result.keyMistakeShort}
                      </td>
                      <td className="py-3 px-3 max-w-[180px] text-[#1F080C] dark:text-[#FBF5E9]">
                        {item.result.areaToImproveShort}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        {!isConfirming ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewRecord(item)}
                              className="min-h-[32px] px-2.5 py-1 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="min-h-[32px] px-2 py-1 rounded-lg border border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-300 inline-flex items-center cursor-pointer"
                              aria-label="Delete row"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDeleteRecord(item.id)}
                              className="min-h-[30px] px-2 rounded-lg bg-rose-700 text-white text-[11px] font-bold cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="min-h-[30px] px-1.5 text-[11px] text-[#5C3B40] dark:text-[#D5BFA8] cursor-pointer"
                            >
                              No
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Full Saved Evaluation Modal */}
      {viewRecord && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Saved evaluation details"
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setViewRecord(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#D4AF37]/40 bg-white dark:bg-[#24060B] p-5 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#EFE5D7] dark:border-[#D4AF37]/15">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-[#7A1222] dark:text-[#E5C158]">
                    {viewRecord.subject}
                  </span>
                  <span className="font-mono text-[#5C3B40] dark:text-[#D5BFA8]">
                    {viewRecord.dateISO}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-lg border font-mono font-bold text-[11px] ${
                      getScoreColorClasses(
                        getScorePercentage(
                          viewRecord.result.marksAwarded,
                          viewRecord.result.maxMarks
                        )
                      ).badge
                    }`}
                  >
                    {viewRecord.result.marksAwarded}/{viewRecord.result.maxMarks} (
                    {getScorePercentage(
                      viewRecord.result.marksAwarded,
                      viewRecord.result.maxMarks
                    )}
                    %)
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                  {viewRecord.question}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setViewRecord(null)}
                className="min-w-[38px] min-h-[38px] rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 flex items-center justify-center text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {viewRecord.thumbDataUrl && (
              <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2] dark:bg-[#160306] p-2.5 flex items-center gap-3">
                <img
                  src={viewRecord.thumbDataUrl}
                  alt="Saved answer thumbnail"
                  className="w-20 h-20 rounded-lg object-cover border border-[#E5D8C5] dark:border-[#D4AF37]/25 shrink-0"
                />
                <div className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                  Compressed thumbnail saved from your evaluated handwritten sheet.
                </div>
              </div>
            )}

            <EvaluationAccordionDetails result={viewRecord.result} defaultOpenAll />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EFE5D7] dark:border-[#D4AF37]/15">
              {onAddManualMistake ? (
                <button
                  type="button"
                  disabled={Boolean(savedToMistakeIds[viewRecord.id])}
                  onClick={() => handleSaveToMistakeBook(viewRecord)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-[#7A1222]/40 dark:border-[#D4AF37]/40 text-xs font-semibold text-[#7A1222] dark:text-[#E5C158] disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <BookMarked className="w-3.5 h-3.5" />
                  <span>
                    {savedToMistakeIds[viewRecord.id]
                      ? 'Saved in Mistake Book'
                      : 'Save to Mistake Book'}
                  </span>
                </button>
              ) : (
                <span />
              )}

              <button
                type="button"
                onClick={() => setViewRecord(null)}
                className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306] text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
