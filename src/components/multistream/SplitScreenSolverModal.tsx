import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Shield,
  ShieldAlert,
  Timer,
  Upload,
  X,
} from 'lucide-react';
import { BUNDLED_OFFICIAL_PDF_BY_SLOT_KEY } from '../../data/bundledPyqPdfs';
import { BOARD_PYQ_PAPERS_BY_STREAM } from '../../data/commerceSciencePapers';
import { DailyPyqQueueItem, PyqTargetMode } from '../../data/pyqSolverQueueData';
import { StreamDefinition } from '../../data/multiStreamData';
import { useFocusShield } from '../../hooks/useFocusShield';
import {
  generateBoardPyqPdfBlob,
  selectQuestionsForSet,
} from '../../utils/boardPyqPdfExporter';
import { PyqScoreLogEntry } from '../../utils/multiStreamStorage';
import {
  formatFileSizeKb,
  getPdfFromIndexedDb,
  savePdfToIndexedDb,
  StoredPyqPdfMeta,
} from '../../utils/pyqPdfIndexedDb';

interface SplitScreenSolverModalProps {
  item: DailyPyqQueueItem | null;
  activeSlotKey: string; // primary item.id or an extra set slotKey
  activeFileName: string;
  stream: StreamDefinition;
  existingScore?: PyqScoreLogEntry;
  onClose: () => void;
  onPdfAttached: (slotKey: string, meta: StoredPyqPdfMeta) => void;
  onSaveScore: (entry: PyqScoreLogEntry) => void;
}

type MobileTab = 'pdf' | 'timer' | 'evaluate';

function playFinishChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t0 = ctx.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.15, t0 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.48);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.5);
    });
  } catch {
    // ignore audio restrictions
  }
}

export function SplitScreenSolverModal({
  item,
  activeSlotKey,
  activeFileName,
  stream,
  existingScore,
  onClose,
  onPdfAttached,
  onSaveScore,
}: SplitScreenSolverModalProps) {
  const [mobileTab, setMobileTab] = useState<MobileTab>('pdf');
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfMeta, setPdfMeta] = useState<StoredPyqPdfMeta | null>(null);
  const [pdfSourceKind, setPdfSourceKind] = useState<'custom' | 'official' | 'bank'>('bank');
  const [pdfSourceLabel, setPdfSourceLabel] = useState<string>('');
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [includeBankSolutions, setIncludeBankSolutions] = useState(false);
  const [viewerMode, setViewerMode] = useState<'pdf' | 'sheet'>('pdf');

  const [mode, setMode] = useState<PyqTargetMode>('Full 3-Hr Paper');
  const [secondsLeft, setSecondsLeft] = useState(180 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [showEvalForm, setShowEvalForm] = useState(false);

  // Self-evaluation form state
  const [marksObtained, setMarksObtained] = useState('');
  const [maxMarks, setMaxMarks] = useState(80);
  const [selectedChapters, setSelectedChapters] = useState<string[]>([]);
  const [customWeakTags, setCustomWeakTags] = useState('');
  const [mistakesNote, setMistakesNote] = useState('');
  const [evalError, setEvalError] = useState<string | null>(null);
  const [evalSavedNotice, setEvalSavedNotice] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const focusShield = useFocusShield(isRunning);

  const subjectDef = useMemo(
    () =>
      stream.subjects.find((s) => s.id === item?.subjectId) ?? stream.subjects[0],
    [stream.subjects, item?.subjectId]
  );

  // Initialize timer, evaluation defaults & PDF blob from IndexedDB when opened
  useEffect(() => {
    if (!item) return;

    setMode(item.targetMode);
    const totalSecs = item.defaultDurationMinutes * 60;
    setSecondsLeft(totalSecs);
    setIsRunning(false);
    setShowEvalForm(false);
    setEvalSavedNotice(false);
    setEvalError(null);
    setMaxMarks(item.defaultMaxMarks);
    setMarksObtained(existingScore ? String(existingScore.marksObtained) : '');
    setSelectedChapters(existingScore?.weakChapters ?? []);
    setCustomWeakTags('');
    setMistakesNote(existingScore?.mistakesNote ?? '');
    setMobileTab('pdf');
    setIncludeBankSolutions(false);
    setViewerMode('pdf');
    focusShield.resetDistractions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item?.id, activeSlotKey]);

  const bankPaper = useMemo(() => {
    if (!item) return null;
    const list = BOARD_PYQ_PAPERS_BY_STREAM[stream.id] ?? [];
    return list.find((p) => p.subjectKey === item.subjectId) ?? list[0] ?? null;
  }, [stream.id, item]);

  const bankSetSeed = useMemo(() => {
    if (!item) return 1;
    const extraOffset = activeSlotKey.endsWith('-set2')
      ? 11
      : activeSlotKey.endsWith('-set3')
      ? 23
      : 0;
    return Math.max(1, item.dayNumber + extraOffset);
  }, [item, activeSlotKey]);

  const bankQuestions = useMemo(() => {
    if (!bankPaper) return [];
    return selectQuestionsForSet(bankPaper, bankSetSeed, 24);
  }, [bankPaper, bankSetSeed]);

  // 3-Tier Auto-Attachment Loader:
  // 1) Custom PDF in IndexedDB -> 2) Restored Official CBSE Archive PDF -> 3) Built-in CBSE Bank PDF (jsPDF Blob)
  useEffect(() => {
    if (!item) return;
    let revokedUrl: string | null = null;
    let active = true;
    setLoadingPdf(true);

    (async () => {
      try {
        const rec = await getPdfFromIndexedDb(activeSlotKey);
        if (!active) return;

        if (rec) {
          const url = URL.createObjectURL(rec.blob);
          revokedUrl = url;
          setPdfUrl(url);
          setPdfSourceKind('custom');
          setPdfSourceLabel(`${formatFileSizeKb(rec.sizeBytes)} · Custom IndexedDB PDF`);
          setPdfMeta({
            slotKey: rec.slotKey,
            fileName: rec.fileName,
            sizeBytes: rec.sizeBytes,
            mimeType: rec.mimeType,
            updatedAtISO: rec.updatedAtISO,
          });
          return;
        }

        const bundledOfficial = BUNDLED_OFFICIAL_PDF_BY_SLOT_KEY[activeSlotKey];
        if (bundledOfficial) {
          const res = await fetch(bundledOfficial.publicPath);
          if (res.ok) {
            const blob = await res.blob();
            if (!active) return;
            const url = URL.createObjectURL(blob);
            revokedUrl = url;
            setPdfUrl(url);
            setPdfSourceKind('official');
            setPdfSourceLabel(
              `${formatFileSizeKb(blob.size || bundledOfficial.sizeBytes)} · Official ${bundledOfficial.cbseYear} Auto-Attached`
            );
            setPdfMeta({
              slotKey: activeSlotKey,
              fileName: bundledOfficial.fileName,
              sizeBytes: blob.size || bundledOfficial.sizeBytes,
              mimeType: 'application/pdf',
              updatedAtISO: new Date().toISOString(),
            });
            return;
          }
        }

        if (bankPaper) {
          const blob = generateBoardPyqPdfBlob(bankPaper, {
            paperCodeOrTitle: activeFileName,
            setSeed: bankSetSeed,
            includeAnswers: includeBankSolutions,
            questionLimit: 24,
            dateLabel: `${item.dateShort} (${item.weekday})`,
          });
          if (!active) return;
          const url = URL.createObjectURL(blob);
          revokedUrl = url;
          setPdfUrl(url);
          setPdfSourceKind('bank');
          setPdfSourceLabel(
            `${formatFileSizeKb(blob.size)} · Built-in CBSE Bank PDF (${bankQuestions.length} PYQs)`
          );
          setPdfMeta({
            slotKey: activeSlotKey,
            fileName: activeFileName,
            sizeBytes: blob.size,
            mimeType: 'application/pdf',
            updatedAtISO: new Date().toISOString(),
          });
          return;
        }

        setPdfUrl(null);
        setPdfMeta(null);
      } catch {
        if (active) {
          setPdfUrl(null);
          setPdfMeta(null);
        }
      } finally {
        if (active) setLoadingPdf(false);
      }
    })();

    return () => {
      active = false;
      if (revokedUrl) URL.revokeObjectURL(revokedUrl);
    };
  }, [item, activeSlotKey, activeFileName, bankPaper, bankSetSeed, bankQuestions.length, includeBankSolutions]);

  // Countdown tick
  useEffect(() => {
    if (!isRunning || !item) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          playFinishChime();
          setShowEvalForm(true);
          setMobileTab('evaluate');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, item]);

  if (!item) return null;

  const totalSeconds = (mode === 'Full 3-Hr Paper' ? 180 : 90) * 60;
  const elapsedSeconds = Math.max(60, totalSeconds - secondsLeft);
  const elapsedMins = Math.max(1, Math.round(elapsedSeconds / 60));

  const hrs = Math.floor(secondsLeft / 3600);
  const mins = Math.floor((secondsLeft % 3600) / 60);
  const secs = secondsLeft % 60;
  const formattedClock = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(
    2,
    '0'
  )}:${String(secs).padStart(2, '0')}`;
  const elapsedPct = Math.min(
    100,
    Math.max(0, Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100))
  );

  const handleSwitchMode = (nextMode: PyqTargetMode) => {
    setMode(nextMode);
    setIsRunning(false);
    setSecondsLeft((nextMode === 'Full 3-Hr Paper' ? 180 : 90) * 60);
  };

  const handleToggleRun = async () => {
    if (!isRunning && !focusShield.shieldActive) {
      await focusShield.enableShield();
    }
    setIsRunning((r) => !r);
  };

  const handleAttachSinglePdf = async (file: File | undefined) => {
    if (!file) return;
    const meta = await savePdfToIndexedDb(activeSlotKey, file, file.name);
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    const nextUrl = URL.createObjectURL(file);
    setPdfUrl(nextUrl);
    setPdfMeta(meta);
    setPdfSourceKind('custom');
    setPdfSourceLabel(`${formatFileSizeKb(meta.sizeBytes)} · Custom IndexedDB PDF`);
    setViewerMode('pdf');
    onPdfAttached(activeSlotKey, meta);
  };

  const handleSaveEvaluation = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedMarks = Number(marksObtained);
    const parsedMax = Number(maxMarks) || item.defaultMaxMarks;
    if (
      marksObtained.trim() === '' ||
      !Number.isFinite(parsedMarks) ||
      parsedMarks < 0 ||
      parsedMarks > parsedMax
    ) {
      setEvalError(`Enter valid marks between 0 and ${parsedMax}.`);
      return;
    }

    const extraTags = customWeakTags
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const weakChapters = Array.from(new Set([...selectedChapters, ...extraTags]));
    const percent = Math.round((parsedMarks / parsedMax) * 1000) / 10;

    onSaveScore({
      id: `score-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      streamId: stream.id,
      queueItemId: item.id,
      dateISO: item.dateISO,
      subjectId: item.subjectId,
      subjectName: item.subjectName,
      subjectCode: item.subjectCode,
      paperCode: pdfMeta?.fileName ?? activeFileName,
      marksObtained: parsedMarks,
      maxMarks: parsedMax,
      percent,
      timeTakenMins: elapsedMins,
      weakChapters,
      mistakesNote: mistakesNote.trim(),
      loggedAtISO: new Date().toISOString(),
    });
    setEvalSavedNotice(true);
    setEvalError(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#FAF7F2] text-[#1F080C] dark:bg-[#160306] dark:text-[#FBF5E9]"
      role="dialog"
      aria-modal="true"
      aria-label={`Split-Screen PYQ Solver for ${activeFileName}`}
    >
      {/* Top Bar */}
      <header className="shrink-0 border-b border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex items-center gap-3">
          <FileText className="w-5 h-5 text-[#7A1222] dark:text-[#E5C158] shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7A1222] dark:text-[#E5C158] truncate">
              {item.dateShort} ({item.weekday}) · {item.subjectName} ({item.subjectCode})
            </div>
            <h2 className="text-sm sm:text-base font-bold truncate">{activeFileName}</h2>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void focusShield.toggleShield()}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              focusShield.shieldActive
                ? 'border-emerald-600 bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
                : 'border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-[#5C3B40] dark:text-[#D5BFA8]'
            }`}
          >
            {focusShield.shieldActive ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
            <span>{focusShield.shieldActive ? 'Focus Shield On' : 'Enable Focus Shield'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (focusShield.shieldActive) void focusShield.disableShield();
              onClose();
            }}
            className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Exit Solver</span>
          </button>
        </div>
      </header>

      {/* Mobile Tab Switcher */}
      <div className="lg:hidden shrink-0 grid grid-cols-3 border-b border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B]">
        {(
          [
            { id: 'pdf', label: 'Paper PDF' },
            { id: 'timer', label: `Timer (${formattedClock})` },
            { id: 'evaluate', label: 'Evaluate' },
          ] as { id: MobileTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMobileTab(tab.id)}
            className={`min-h-[44px] px-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              mobileTab === tab.id
                ? 'border-[#7A1222] dark:border-[#E5C158] text-[#7A1222] dark:text-[#E5C158]'
                : 'border-transparent text-[#5C3B40] dark:text-[#D5BFA8]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Split Body */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT PANE: Embedded PDF Viewer */}
        <section
          className={`lg:col-span-7 flex flex-col min-h-0 border-r border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#F3ECE0]/60 dark:bg-[#120205] ${
            mobileTab === 'pdf' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* PDF Toolbar */}
          <div className="shrink-0 px-4 py-2.5 border-b border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-white dark:bg-[#24060B] flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="min-w-0 truncate text-[#5C3B40] dark:text-[#D5BFA8]">
              {pdfMeta ? (
                <>
                  <strong className="text-[#1F080C] dark:text-[#FBF5E9]">{pdfMeta.fileName}</strong>{' '}
                  · {pdfSourceLabel}
                </>
              ) : (
                <>Preparing <strong>{activeFileName}</strong>...</>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {pdfSourceKind === 'bank' && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setViewerMode((m) => (m === 'pdf' ? 'sheet' : 'pdf'))
                    }
                    className="min-h-[34px] px-2.5 py-1 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#7A1222] dark:text-[#E5C158]" />
                    <span>{viewerMode === 'pdf' ? 'Text Sheet' : 'PDF View'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIncludeBankSolutions((v) => !v)}
                    className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer ${
                      includeBankSolutions
                        ? 'border-emerald-600 bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
                        : 'border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-[#5C3B40] dark:text-[#D5BFA8]'
                    }`}
                  >
                    {includeBankSolutions ? 'Solutions On' : 'Answer Key'}
                  </button>
                </>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={(e) => void handleAttachSinglePdf(e.target.files?.[0])}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[34px] px-2.5 py-1 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-[#7A1222] dark:text-[#E5C158]" />
                <span>Replace PDF</span>
              </button>

              {pdfUrl && (
                <>
                  <a
                    href={pdfUrl}
                    download={pdfMeta?.fileName ?? activeFileName}
                    className="min-h-[34px] px-2.5 py-1 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5 text-[#7A1222] dark:text-[#E5C158]" />
                    <span>Save PDF</span>
                  </a>
                  <a
                    href={pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[34px] px-2.5 py-1 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Full View</span>
                  </a>
                </>
              )}
            </div>
          </div>

          {/* Embedded Viewer Body */}
          <div className="flex-1 min-h-0 relative overflow-hidden">
            {loadingPdf ? (
              <div className="h-full flex items-center justify-center text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                Preparing PYQ PDF for offline viewer...
              </div>
            ) : pdfSourceKind === 'bank' && viewerMode === 'sheet' ? (
              <div className="h-full overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#FAF7F2] dark:bg-[#160306]">
                <div className="rounded-xl border border-[#D4AF37]/35 bg-white dark:bg-[#24060B] p-4 space-y-1">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7A1222] dark:text-[#E5C158]">
                    {item.subjectName} ({item.subjectCode}) · {activeFileName}
                  </div>
                  <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                    Showing {bankQuestions.length} Board PYQs · Max Marks /{item.defaultMaxMarks} · Toggle &ldquo;Answer Key&rdquo; above after completing the paper.
                  </p>
                </div>

                {bankQuestions.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-4 space-y-2 text-xs sm:text-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#7A1222] dark:text-[#E5C158] font-bold">
                      <span>
                        Q{q.number}. Section {q.section} · {q.marks}M · {q.pyqYear}
                      </span>
                      <span className="font-sans font-medium text-[#5C3B40] dark:text-[#D5BFA8]">
                        {q.chapter}
                      </span>
                    </div>
                    {q.passage && (
                      <blockquote className="rounded-lg border-l-2 border-[#7A1222] dark:border-[#E5C158] bg-[#FAF7F2] dark:bg-[#160306] px-3 py-2 text-xs italic text-[#5C3B40] dark:text-[#D5BFA8]">
                        {q.passage}
                      </blockquote>
                    )}
                    <p className="font-medium text-[#1F080C] dark:text-[#FBF5E9] leading-relaxed">
                      {q.prompt}
                    </p>
                    {q.type === 'mcq' && q.options && (
                      <ul className="space-y-1 pl-2 text-xs text-[#3D181E] dark:text-[#E8D7C3]">
                        {q.options.map((opt, idx) => (
                          <li key={idx}>
                            <strong>({String.fromCharCode(65 + idx)})</strong> {opt}
                          </li>
                        ))}
                      </ul>
                    )}
                    {includeBankSolutions && (
                      <div className="pt-2 mt-2 border-t border-[#EFE5D7] dark:border-[#D4AF37]/20 text-xs text-emerald-800 dark:text-emerald-300 space-y-1">
                        {q.type === 'mcq' && typeof q.correctOptionIndex === 'number' ? (
                          <p>
                            <strong>
                              Ans: ({String.fromCharCode(65 + q.correctOptionIndex)})
                            </strong>{' '}
                            {q.explanation}
                          </p>
                        ) : (
                          <>
                            <div className="font-bold">CBSE Marking Scheme:</div>
                            <ul className="list-disc pl-4 space-y-0.5">
                              {(q.markingScheme ?? []).map((pt, idx) => (
                                <li key={idx}>{pt}</li>
                              ))}
                            </ul>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : pdfUrl ? (
              <object
                data={pdfUrl}
                type="application/pdf"
                className="w-full h-full min-h-[400px]"
              >
                <iframe
                  src={pdfUrl}
                  title={activeFileName}
                  className="w-full h-full min-h-[400px] border-0"
                />
              </object>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center space-y-3">
                <FileText className="w-10 h-10 text-[#7A1222] dark:text-[#E5C158] opacity-80" />
                <div className="space-y-1 max-w-md">
                  <h3 className="text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                    Attach {activeFileName}
                  </h3>
                  <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                    Select your downloaded PDF file to store it offline in IndexedDB and view it side-by-side with the 3-hour exam timer.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>Choose PDF File</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* RIGHT PANE: Exam Timer + Focus Shield + Self-Evaluation Form */}
        <section
          className={`lg:col-span-5 flex flex-col min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4 bg-white dark:bg-[#24060B] ${
            mobileTab !== 'pdf' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Timer + Focus Shield Section */}
          <div
            className={`space-y-4 ${
              mobileTab === 'timer' ? 'block' : 'hidden lg:block'
            }`}
          >
            {/* Duration Mode Switcher */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306]">
              <button
                type="button"
                onClick={() => handleSwitchMode('Full 3-Hr Paper')}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  mode === 'Full 3-Hr Paper'
                    ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                    : 'text-[#5C3B40] dark:text-[#D5BFA8]'
                }`}
              >
                Full 3-Hr Paper (3:00:00)
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMode('2-PYQ Timed Drill')}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  mode === '2-PYQ Timed Drill'
                    ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                    : 'text-[#5C3B40] dark:text-[#D5BFA8]'
                }`}
              >
                2-PYQ Drill (1:30:00)
              </button>
            </div>

            {/* Digital Exam Clock */}
            <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] p-4 text-center space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C3B40] dark:text-[#D5BFA8]">
                <span className="inline-flex items-center gap-1">
                  <Timer className="w-3.5 h-3.5 text-[#7A1222] dark:text-[#E5C158]" />
                  Exam Clock
                </span>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                  {focusShield.distractions > 0 ? (
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  ) : (
                    <Shield className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  )}
                  Distractions: {focusShield.distractions}
                </span>
              </div>

              <div className="font-mono tabular-nums text-4xl sm:text-5xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                {formattedClock}
              </div>

              <div className="h-1.5 w-full rounded-full bg-[#E5D8C5] dark:bg-[#3A0A12] overflow-hidden">
                <div
                  className="h-full bg-[#7A1222] dark:bg-[#E5C158] transition-all duration-300"
                  style={{ width: `${elapsedPct}%` }}
                />
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void handleToggleRun()}
                  className="col-span-2 min-h-[42px] rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isRunning ? 'Pause Paper' : 'Start Timed Paper'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsRunning(false);
                    setSecondsLeft(totalSeconds);
                  }}
                  className="min-h-[42px] rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {focusShield.lastAlertMessage && (
              <div className="rounded-xl border border-amber-500/50 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200 flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{focusShield.lastAlertMessage}</span>
                </div>
                <button
                  type="button"
                  onClick={focusShield.dismissAlert}
                  className="text-[11px] font-bold underline shrink-0 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setShowEvalForm(true);
                setMobileTab('evaluate');
              }}
              className="w-full min-h-[42px] rounded-xl border border-[#7A1222] dark:border-[#E5C158] text-[#7A1222] dark:text-[#E5C158] hover:bg-[#7A1222]/10 dark:hover:bg-[#D4AF37]/10 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Finish Paper &amp; Open Self-Evaluation Form</span>
            </button>
          </div>

          {/* Self-Evaluation Form */}
          <div
            className={`pt-3 border-t border-[#EFE5D7] dark:border-[#D4AF37]/20 space-y-3 ${
              showEvalForm || mobileTab === 'evaluate' ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                Self-Evaluation &amp; Mistake Log
              </h3>
              <span className="font-mono text-[11px] text-[#5C3B40] dark:text-[#D5BFA8]">
                Elapsed: {elapsedMins}m
              </span>
            </div>

            {evalSavedNotice && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Score &amp; weak chapters saved to your Score Tracker!</span>
              </div>
            )}

            <form onSubmit={handleSaveEvaluation} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1 block">
                  <span className="text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8]">
                    Score Obtained
                  </span>
                  <input
                    type="number"
                    step="0.5"
                    min={0}
                    max={maxMarks}
                    required
                    value={marksObtained}
                    onChange={(e) => {
                      setMarksObtained(e.target.value);
                      setEvalSavedNotice(false);
                      setEvalError(null);
                    }}
                    placeholder={`e.g. ${Math.round(maxMarks * 0.88)}`}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] font-mono tabular-nums text-sm font-bold"
                  />
                </label>

                <label className="space-y-1 block">
                  <span className="text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8]">
                    Max Marks
                  </span>
                  <input
                    type="number"
                    min={10}
                    max={100}
                    value={maxMarks}
                    onChange={(e) => setMaxMarks(Number(e.target.value) || item.defaultMaxMarks)}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] font-mono tabular-nums text-sm"
                  />
                </label>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8] block">
                  Weak Chapters Tagged
                </span>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                  {subjectDef.chapters.map((ch) => {
                    const active = selectedChapters.includes(ch);
                    return (
                      <button
                        key={ch}
                        type="button"
                        onClick={() =>
                          setSelectedChapters((prev) =>
                            prev.includes(ch) ? prev.filter((c) => c !== ch) : [...prev, ch]
                          )
                        }
                        className={`px-2 py-1 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer ${
                          active
                            ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                            : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#5C3B40] dark:text-[#D5BFA8]'
                        }`}
                      >
                        {active && <Check className="w-3 h-3" />}
                        <span>{ch}</span>
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={customWeakTags}
                  onChange={(e) => setCustomWeakTags(e.target.value)}
                  placeholder="Extra tags (comma-separated)"
                  className="w-full min-h-[36px] px-3 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs"
                />
              </div>

              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8]">
                  Mistakes Note
                </span>
                <textarea
                  rows={2}
                  value={mistakesNote}
                  onChange={(e) => setMistakesNote(e.target.value)}
                  placeholder="Note missing NCERT value points, map errors, or time traps..."
                  className="w-full px-3 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs"
                />
              </label>

              {evalError && (
                <p className="text-xs font-semibold text-rose-700 dark:text-rose-400">
                  {evalError}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[42px] rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs font-bold cursor-pointer transition-colors"
              >
                Save Score &amp; Mistakes to Tracker
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
