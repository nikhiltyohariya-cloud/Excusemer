import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { StreamDefinition, StreamSubjectDef } from '../../data/multiStreamData';
import { getTodayLocalISO, PyqScoreLogEntry } from '../../utils/multiStreamStorage';

export interface QuickScoreInitialContext {
  queueItemId?: string;
  subjectId?: string;
  paperCode?: string;
  dateISO?: string;
  timeTakenMins?: number;
}

interface QuickScoreLogModalProps {
  isOpen: boolean;
  stream: StreamDefinition;
  initialContext?: QuickScoreInitialContext;
  onClose: () => void;
  onSaveScore: (entry: PyqScoreLogEntry) => void;
}

export function QuickScoreLogModal({
  isOpen,
  stream,
  initialContext,
  onClose,
  onSaveScore,
}: QuickScoreLogModalProps) {
  const defaultSubject: StreamSubjectDef =
    stream.subjects.find((s) => s.id === initialContext?.subjectId) ??
    stream.subjects[0];

  const [subjectId, setSubjectId] = useState<string>(defaultSubject.id);
  const [paperCode, setPaperCode] = useState<string>(
    initialContext?.paperCode ?? `${defaultSubject.shortName} Board PYQ`
  );
  const [dateISO, setDateISO] = useState<string>(
    initialContext?.dateISO ?? getTodayLocalISO()
  );
  const [maxMarks, setMaxMarks] = useState<number>(defaultSubject.defaultMaxMarks);
  const [marksObtained, setMarksObtained] = useState<string>('');
  const [timeTakenMins, setTimeTakenMins] = useState<string>(
    String(initialContext?.timeTakenMins ?? 165)
  );
  const [selectedChapters, setSelectedChapters] = useState<string[]>([]);
  const [customWeakTags, setCustomWeakTags] = useState<string>('');
  const [mistakesNote, setMistakesNote] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const subj =
      stream.subjects.find((s) => s.id === initialContext?.subjectId) ??
      stream.subjects[0];
    setSubjectId(subj.id);
    setMaxMarks(subj.defaultMaxMarks);
    setPaperCode(initialContext?.paperCode ?? `${subj.shortName} Board PYQ`);
    setDateISO(initialContext?.dateISO ?? getTodayLocalISO());
    setTimeTakenMins(String(initialContext?.timeTakenMins ?? 165));
    setMarksObtained('');
    setSelectedChapters([]);
    setCustomWeakTags('');
    setMistakesNote('');
    setErrorMsg(null);
  }, [isOpen, initialContext, stream.subjects]);

  if (!isOpen) return null;

  const activeSubject =
    stream.subjects.find((s) => s.id === subjectId) ?? stream.subjects[0];

  const handleSubjectChange = (nextId: string) => {
    const subj = stream.subjects.find((s) => s.id === nextId) ?? stream.subjects[0];
    setSubjectId(subj.id);
    setMaxMarks(subj.defaultMaxMarks);
    setSelectedChapters([]);
    if (!initialContext?.paperCode) {
      setPaperCode(`${subj.shortName} Board PYQ`);
    }
  };

  const toggleChapter = (ch: string) => {
    setSelectedChapters((prev) =>
      prev.includes(ch) ? prev.filter((item) => item !== ch) : [...prev, ch]
    );
  };

  const parsedMarks = Number(marksObtained);
  const parsedMax = Number(maxMarks);
  const livePercent =
    marksObtained.trim() !== '' &&
    Number.isFinite(parsedMarks) &&
    Number.isFinite(parsedMax) &&
    parsedMax > 0
      ? Math.min(100, Math.max(0, Math.round((parsedMarks / parsedMax) * 1000) / 10))
      : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      marksObtained.trim() === '' ||
      !Number.isFinite(parsedMarks) ||
      parsedMarks < 0 ||
      !Number.isFinite(parsedMax) ||
      parsedMax <= 0 ||
      parsedMarks > parsedMax
    ) {
      setErrorMsg(`Enter valid marks between 0 and ${parsedMax || 80}.`);
      return;
    }

    const parsedTime = Math.max(1, Math.round(Number(timeTakenMins) || 120));
    const extraTags = customWeakTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const weakChapters = Array.from(new Set([...selectedChapters, ...extraTags]));

    const percent = Math.round((parsedMarks / parsedMax) * 1000) / 10;

    onSaveScore({
      id: `score-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      streamId: stream.id,
      queueItemId: initialContext?.queueItemId,
      dateISO: dateISO || getTodayLocalISO(),
      subjectId: activeSubject.id,
      subjectName: activeSubject.name,
      subjectCode: activeSubject.code,
      paperCode: paperCode.trim() || `${activeSubject.shortName} PYQ`,
      marksObtained: parsedMarks,
      maxMarks: parsedMax,
      percent,
      timeTakenMins: parsedTime,
      weakChapters,
      mistakesNote: mistakesNote.trim(),
      loggedAtISO: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-score-title"
    >
      <div className="w-full max-w-xl rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/35 bg-white dark:bg-[#24060B] text-[#1F080C] dark:text-[#FBF5E9] shadow-2xl overflow-hidden my-auto">
        <div className="px-5 py-4 border-b border-[#EFE5D7] dark:border-[#D4AF37]/20 flex items-center justify-between gap-3 bg-[#FAF7F2] dark:bg-[#1B0408]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7A1222] dark:text-[#E5C158]">
              Smart PYQ Evaluation
            </p>
            <h2 id="quick-score-title" className="text-base sm:text-lg font-bold">
              Log Board PYQ Paper Score
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close score logging form"
            className="w-9 h-9 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 flex items-center justify-center text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[82vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="space-y-1 block">
              <span className="text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8]">
                Subject (Auto Max Marks)
              </span>
              <select
                value={subjectId}
                onChange={(e) => handleSubjectChange(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-sm font-medium"
              >
                {stream.subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code}) — /{s.defaultMaxMarks}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 block">
              <span className="text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8]">
                Paper Code / Filename
              </span>
              <input
                type="text"
                value={paperCode}
                onChange={(e) => setPaperCode(e.target.value)}
                placeholder="e.g. 2385-1_61-1-1_History.pdf"
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-sm"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label className="space-y-1 block">
              <span className="text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8]">
                Marks Obtained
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
                  setErrorMsg(null);
                }}
                placeholder={`0–${maxMarks}`}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] font-mono tabular-nums text-sm font-bold"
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
                onChange={(e) => setMaxMarks(Number(e.target.value) || 80)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] font-mono tabular-nums text-sm"
              />
            </label>

            <label className="space-y-1 block">
              <span className="text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8]">
                Time Taken (mins)
              </span>
              <input
                type="number"
                min={5}
                max={300}
                value={timeTakenMins}
                onChange={(e) => setTimeTakenMins(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] font-mono tabular-nums text-sm"
              />
            </label>

            <label className="space-y-1 block">
              <span className="text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8]">
                Date Solved
              </span>
              <input
                type="date"
                value={dateISO}
                onChange={(e) => setDateISO(e.target.value)}
                className="w-full min-h-[42px] px-2.5 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] font-mono text-xs"
              />
            </label>
          </div>

          {livePercent !== null && (
            <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] px-4 py-2.5 flex items-center justify-between text-xs">
              <span className="text-[#5C3B40] dark:text-[#D5BFA8]">Calculated Score %</span>
              <span
                className={`font-mono tabular-nums font-bold text-sm ${
                  livePercent >= 85
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : livePercent >= 70
                    ? 'text-amber-700 dark:text-[#E5C158]'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {livePercent}% ({livePercent >= 85 ? 'On Track' : livePercent >= 70 ? 'Steady' : 'Needs Focus'})
              </span>
            </div>
          )}

          {/* Weak Chapter(s) Multi-Select */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8] block">
              Weak Chapter(s) Tag (click to tag or type comma-separated below)
            </span>
            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
              {activeSubject.chapters.map((ch) => {
                const picked = selectedChapters.includes(ch);
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => toggleChapter(ch)}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1 transition-colors cursor-pointer ${
                      picked
                        ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                        : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#5C3B40] dark:text-[#D5BFA8]'
                    }`}
                  >
                    {picked && <Check className="w-3 h-3" />}
                    <span>{ch}</span>
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              value={customWeakTags}
              onChange={(e) => setCustomWeakTags(e.target.value)}
              placeholder="Extra weak topics (comma-separated, e.g. Map Sites, Source Q28)"
              className="w-full min-h-[38px] px-3 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs"
            />
          </div>

          <label className="space-y-1 block">
            <span className="text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8]">
              Mistakes Note & Value Points to Fix
            </span>
            <textarea
              rows={2}
              value={mistakesNote}
              onChange={(e) => setMistakesNote(e.target.value)}
              placeholder="e.g. Lost 2 marks on Vijayanagara temple map site and chronology order..."
              className="w-full px-3 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs"
            />
          </label>

          {errorMsg && (
            <p className="text-xs font-semibold text-rose-700 dark:text-rose-400">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-5 py-2 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs font-bold cursor-pointer"
            >
              Save PYQ Score
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
