import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  Check,
  CheckCheck,
  Clock,
  Download,
  Maximize2,
  Minimize2,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  Printer,
  RotateCcw,
  Shield,
  Sun,
  Timer,
  Trash2,
} from 'lucide-react';
import {
  isHistoryPolSciConflict,
  PHASE_META,
  PreBoardPhase,
  SLOT_1_DAY_TIME,
  SLOT_1_NIGHT_TIME,
  SLOT_2_TIME,
  SLOT_CHECKLIST_LABELS,
  StreamDefinition,
} from '../../data/multiStreamData';
import { useFocusShield } from '../../hooks/useFocusShield';
import {
  computeStreamStats,
  CustomSlotSubjectsMap,
  getSlotChecks,
  getTodayLocalISO,
  StreamProgressData,
} from '../../utils/multiStreamStorage';
import { exportStreamPlanToPdf } from '../../utils/streamPlanPdfExporter';

interface StreamPlannerWorkspaceProps {
  stream: StreamDefinition;
  progress: StreamProgressData;
  slot1NightMode: boolean;
  customSlotSubjects: CustomSlotSubjectsMap;
  onToggleSlot1NightMode: () => void;
  onChangeCustomSlotSubject: (dayNumber: number, slotIndex: 1 | 2, subjectName: string) => void;
  onToggleSlotCheck: (dayNumber: number, slotIndex: 1 | 2, checkIndex: 0 | 1 | 2) => void;
  onToggleWholeSlot: (dayNumber: number, slotIndex: 1 | 2) => void;
  onAdjustPyqCount: (subjectId: string, delta: number) => void;
  onResetStream: () => void;
}

type TimerPreset = 'pyq60' | 'pomodoro25';

function computeExamCountdown(exams: StreamDefinition['exams'], nowMs: number) {
  const upcoming = exams
    .map((exam) => {
      const targetMs = new Date(`${exam.dateISO}T10:30:00+05:30`).getTime();
      return { exam, targetMs, diffMs: targetMs - nowMs };
    })
    .find((item) => item.diffMs > 0);

  const chosen =
    upcoming ??
    (() => {
      const last = exams[exams.length - 1];
      const targetMs = new Date(`${last.dateISO}T10:30:00+05:30`).getTime();
      return { exam: last, targetMs, diffMs: Math.max(0, targetMs - nowMs) };
    })();

  const totalSec = Math.max(0, Math.floor(chosen.diffMs / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  return {
    nextExam: chosen.exam,
    finished: !upcoming,
    days,
    hours,
    mins,
    secs,
  };
}

function playGentleChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  } catch {
    // ignore audio restrictions
  }
}

export function StreamPlannerWorkspace({
  stream,
  progress,
  slot1NightMode,
  customSlotSubjects,
  onToggleSlot1NightMode,
  onChangeCustomSlotSubject,
  onToggleSlotCheck,
  onToggleWholeSlot,
  onAdjustPyqCount,
  onResetStream,
}: StreamPlannerWorkspaceProps) {
  const [phaseFilter, setPhaseFilter] = useState<'all' | PreBoardPhase>(1);
  const [confirmReset, setConfirmReset] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Built-in Focus Timer (60-min PYQ & 25-min Pomodoro) + Focus Shield
  const [timerPreset, setTimerPreset] = useState<TimerPreset>('pyq60');
  const [secondsLeft, setSecondsLeft] = useState(60 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [timerNotice, setTimerNotice] = useState<string | null>(null);
  const timerNoticeRef = useRef<number | null>(null);
  const focusShield = useFocusShield(isRunning);

  useEffect(() => {
    setConfirmReset(false);
  }, [stream.id]);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setCompletedSessions((c) => c + 1);
          playGentleChime();
          setTimerNotice(
            timerPreset === 'pyq60'
              ? '60-min PYQ session complete! Log your paper in the PYQ Counter below.'
              : '25-min Pomodoro sprint complete! Take a 5-min breather.'
          );
          if (timerNoticeRef.current) window.clearTimeout(timerNoticeRef.current);
          timerNoticeRef.current = window.setTimeout(() => setTimerNotice(null), 8000);
          return timerPreset === 'pyq60' ? 60 * 60 : 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, timerPreset]);

  useEffect(() => {
    return () => {
      if (timerNoticeRef.current) window.clearTimeout(timerNoticeRef.current);
    };
  }, []);

  const handleSelectTimerPreset = (preset: TimerPreset) => {
    setTimerPreset(preset);
    setIsRunning(false);
    setTimerNotice(null);
    setSecondsLeft(preset === 'pyq60' ? 60 * 60 : 25 * 60);
  };

  const stats = useMemo(
    () => computeStreamStats(stream.id, progress),
    [stream.id, progress]
  );

  const countdown = useMemo(
    () => computeExamCountdown(stream.exams, nowMs),
    [stream.exams, nowMs]
  );

  const todayISO = getTodayLocalISO();

  const filteredDays = useMemo(() => {
    if (phaseFilter === 'all') return stream.days;
    return stream.days.filter((d) => d.phase === phaseFilter);
  }, [stream.days, phaseFilter]);

  const activeSlot1Time = slot1NightMode ? SLOT_1_NIGHT_TIME : SLOT_1_DAY_TIME;

  const timerTotal = timerPreset === 'pyq60' ? 60 * 60 : 25 * 60;
  const timerElapsedPct = Math.min(
    100,
    Math.max(0, Math.round(((timerTotal - secondsLeft) / timerTotal) * 100))
  );
  const timerMins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const timerSecs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-6">
      {/* 1. Official CBSE Board 2027 Exam Countdown Banner (10:30 AM IST) */}
      <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-5 border-b border-[#EFE5D7] dark:border-[#D4AF37]/15">
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A1222] dark:text-[#E5C158]">
              CBSE Class 12 · {stream.name} · Jan 1, 2027 – Mar 27, 2027
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-[#1F080C] dark:text-[#FBF5E9]">
              {countdown.finished
                ? `${stream.shortName} Board 2027 Complete`
                : `Next Board Exam: ${countdown.nextExam.subject} (${countdown.nextExam.code})`}
            </h1>
            <p className="text-xs sm:text-sm text-[#5C3B40] dark:text-[#D5BFA8]">
              {countdown.nextExam.dateLabel}, 2027 · {countdown.nextExam.timeLabel} · Study Plan Progress:{' '}
              <span className="font-mono tabular-nums font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
                {stats.completedChecks}/{stats.totalChecks} ({stats.percent}%)
              </span>
            </p>
          </div>

          {/* Live Countdown Readout */}
          <div className="grid grid-cols-4 gap-2 sm:gap-3 shrink-0">
            {[
              { label: 'Days', value: String(countdown.days).padStart(2, '0') },
              { label: 'Hours', value: String(countdown.hours).padStart(2, '0') },
              { label: 'Mins', value: String(countdown.mins).padStart(2, '0') },
              { label: 'Secs', value: String(countdown.secs).padStart(2, '0') },
            ].map((unit) => (
              <div
                key={unit.label}
                className="min-w-[64px] sm:min-w-[74px] rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] px-2.5 py-2.5 text-center"
              >
                <div className="font-mono tabular-nums text-xl sm:text-2xl font-semibold text-[#7A1222] dark:text-[#E5C158] leading-none">
                  {uOr(unit.value)}
                </div>
                <div className="mt-1 text-[10px] uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8]">
                  {unit.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5-Exam Official CBSE Board 2027 Schedule Strip (10:30 AM IST) */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {stream.exams.map((exam) => {
            const targetMs = new Date(`${exam.dateISO}T10:30:00+05:30`).getTime();
            const daysRemaining = Math.ceil((targetMs - nowMs) / 86400000);
            const isNext = !countdown.finished && countdown.nextExam.id === exam.id;
            const isDone = daysRemaining < 0;

            return (
              <div
                key={exam.id}
                className={`rounded-xl border px-3 py-2.5 transition-colors ${
                  isNext
                    ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222]/5 dark:bg-[#D4AF37]/10'
                    : 'border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2]/80 dark:bg-[#160306]/80'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[11px] font-mono tabular-nums">
                  <span className="font-semibold text-[#7A1222] dark:text-[#E5C158]">
                    {exam.dateLabel}
                  </span>
                  <span className="text-[#5C3B40] dark:text-[#C5AE98]">
                    {isDone ? 'Done' : daysRemaining === 0 ? 'Today' : `${daysRemaining}d`}
                  </span>
                </div>
                <div className="mt-1 text-xs sm:text-sm font-semibold text-[#1F080C] dark:text-[#FBF5E9] truncate">
                  {exam.subject} ({exam.code})
                </div>
                <div className="text-[10px] text-[#5C3B40] dark:text-[#D5BFA8]">
                  {exam.timeLabel}
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-3.5 text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
          {stream.balanceRule}
        </p>
      </section>

      {/* 2. Built-in Quick Focus Timer (+ Focus Shield) & Subject-wise PYQ Counter */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-5 rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Timer className="w-4 h-4 text-[#7A1222] dark:text-[#E5C158]" />
              <h2 className="text-sm font-bold tracking-wide text-[#1F080C] dark:text-[#FBF5E9]">
                Focus Timer &amp; Shield
              </h2>
            </div>
            <button
              type="button"
              onClick={() => void focusShield.toggleShield()}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                focusShield.shieldActive
                  ? 'border-emerald-600 bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
                  : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 text-[#5C3B40] dark:text-[#D5BFA8]'
              }`}
            >
              {focusShield.shieldActive ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
              <span>{focusShield.shieldActive ? 'Shield On' : 'Shield'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2] dark:bg-[#160306]">
            <button
              type="button"
              onClick={() => handleSelectTimerPreset('pyq60')}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                timerPreset === 'pyq60'
                  ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                  : 'text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
              }`}
            >
              60m PYQ Timer
            </button>
            <button
              type="button"
              onClick={() => handleSelectTimerPreset('pomodoro25')}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                timerPreset === 'pomodoro25'
                  ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                  : 'text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
              }`}
            >
              25m Pomodoro
            </button>
          </div>

          <div className="text-center py-2">
            <div className="font-mono tabular-nums text-4xl sm:text-5xl font-semibold tracking-tight text-[#1F080C] dark:text-[#FBF5E9]">
              {timerMins}:{timerSecs}
            </div>
            <div className="mt-1 flex items-center justify-center gap-3 text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
              <span>{completedSessions} done</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                <Shield className="w-3.5 h-3.5 text-[#7A1222] dark:text-[#E5C158]" />
                Switches: {focusShield.distractions}
              </span>
            </div>
            <div className="mt-3 h-1.5 w-full rounded-full bg-[#EFE5D7] dark:bg-[#3A0A12] overflow-hidden">
              <div
                className="h-full bg-[#7A1222] dark:bg-[#E5C158] transition-all duration-500"
                style={{ width: `${timerElapsedPct}%` }}
              />
            </div>
          </div>

          {focusShield.lastAlertMessage && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-2">
              <span>{focusShield.lastAlertMessage}</span>
              <button
                type="button"
                onClick={focusShield.dismissAlert}
                className="font-bold underline shrink-0 cursor-pointer"
              >
                OK
              </button>
            </div>
          )}

          {timerNotice && (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-800 dark:text-emerald-200">
              {timerNotice}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-sm font-semibold transition-colors cursor-pointer"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isRunning ? 'Pause' : 'Start Focus'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setTimerNotice(null);
                setSecondsLeft(timerTotal);
              }}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] text-[#1F080C] dark:text-[#FBF5E9] text-sm font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          </div>
        </section>

        {/* Subject-wise PYQ Counter */}
        <section className="lg:col-span-7 rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold tracking-wide text-[#1F080C] dark:text-[#FBF5E9]">
                Subject-Wise PYQ Counter ({stream.shortName})
              </h2>
              <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                Track full papers and chapter PYQ sets solved independently for {stream.shortName}
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="font-mono tabular-nums text-lg font-bold text-[#7A1222] dark:text-[#E5C158]">
                {stats.totalPyqs}{' '}
                <span className="text-xs font-normal text-[#5C3B40] dark:text-[#D5BFA8]">
                  / {stats.totalTargetPyqs}
                </span>
              </div>
              <div className="text-[11px] text-[#5C3B40] dark:text-[#D5BFA8]">Total PYQs</div>
            </div>
          </div>

          <div className="space-y-3">
            {stream.subjects.map((subj) => {
              const count = progress.pyqCounts[subj.id] ?? 0;
              const pct = Math.min(100, Math.round((count / subj.defaultTargetPyqs) * 100));
              return (
                <div key={subj.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-xs sm:text-sm font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
                        {subj.name} ({subj.code})
                      </span>
                      <span className="ml-2 text-xs font-mono tabular-nums text-[#5C3B40] dark:text-[#D5BFA8]">
                        {count}/{subj.defaultTargetPyqs} ({pct}%)
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label={`Decrease ${subj.name} PYQ count`}
                        onClick={() => onAdjustPyqCount(subj.id, -1)}
                        disabled={count <= 0}
                        className="min-w-[38px] min-h-[38px] rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#1F080C] dark:text-[#FBF5E9] disabled:opacity-40 flex items-center justify-center hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] transition-colors cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Add 1 PYQ for ${subj.name}`}
                        onClick={() => onAdjustPyqCount(subj.id, 1)}
                        className="min-w-[44px] min-h-[38px] px-2.5 rounded-lg bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs font-mono font-bold flex items-center justify-center gap-0.5 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />1
                      </button>
                      <button
                        type="button"
                        aria-label={`Add 2 PYQs for ${subj.name}`}
                        onClick={() => onAdjustPyqCount(subj.id, 2)}
                        className="min-w-[44px] min-h-[38px] px-2 rounded-lg border border-[#7A1222]/40 dark:border-[#D4AF37]/40 bg-[#FAF7F2] dark:bg-[#160306] text-[#7A1222] dark:text-[#E5C158] text-xs font-mono font-bold hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] transition-colors cursor-pointer"
                      >
                        +2
                      </button>
                    </div>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#EFE5D7] dark:bg-[#3A0A12] overflow-hidden">
                    <div
                      className="h-full bg-[#7A1222] dark:bg-[#E5C158] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 3. Daily Fixed Study Blocks Toggle + Phase Filter + Export/Reset Bar */}
      <section className="no-print rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[#EFE5D7] dark:border-[#D4AF37]/15">
          <div className="space-y-0.5">
            <div className="text-xs font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              Daily 2-PYQ Study Windows
            </div>
            <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
              Morning PYQ (Slot 1): <strong className="text-[#1F080C] dark:text-[#FBF5E9]">{activeSlot1Time}</strong> · Evening PYQ (Slot 2):{' '}
              <strong className="text-[#1F080C] dark:text-[#FBF5E9]">{SLOT_2_TIME}</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleSlot1NightMode}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors shrink-0"
          >
            {slot1NightMode ? (
              <>
                <Moon className="w-4 h-4 text-[#7A1222] dark:text-[#E5C158]" />
                <span>Slot 1: {SLOT_1_NIGHT_TIME} (Switch to 10 AM)</span>
              </>
            ) : (
              <>
                <Sun className="w-4 h-4 text-[#7A1222] dark:text-[#E5C158]" />
                <span>Slot 1: {SLOT_1_DAY_TIME} (Switch to 10 PM)</span>
              </>
            )}
          </button>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* 3 Phase Filter Buttons + All */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {PHASE_META.map((phase) => {
              const active = phaseFilter === phase.id;
              return (
                <button
                  key={String(phase.id)}
                  type="button"
                  onClick={() => setPhaseFilter(phase.id)}
                  className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    active
                      ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                      : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
                  }`}
                >
                  <span>{phase.shortLabel}</span>
                  <span className="ml-1.5 opacity-80 font-normal">({phase.dateRange})</span>
                </button>
              );
            })}
          </div>

          {/* Export PDF, Print & Reset Stream */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={() => exportStreamPlanToPdf(stream, progress)}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export PDF</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] text-[#1F080C] dark:text-[#FBF5E9] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print</span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-300 dark:border-rose-500/40 bg-[#FAF7F2] dark:bg-[#160306] text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Reset {stream.shortName}</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-rose-400 dark:border-rose-500/60 bg-rose-50 dark:bg-rose-950/50 text-xs">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-300 shrink-0" />
                <span className="text-rose-800 dark:text-rose-200 font-medium whitespace-nowrap">
                  Clear {stream.shortName} progress?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onResetStream();
                    setConfirmReset(false);
                  }}
                  className="min-h-[32px] px-2.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white font-semibold cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[32px] px-2 rounded-lg text-rose-800 dark:text-rose-200 hover:underline cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. Daily Schedule Cards (Jan 1, 2027 – Mar 27, 2027) */}
      <section className="space-y-4">
        {filteredDays.map((day) => {
          const s1Checks = getSlotChecks(progress, day.dayNumber, 1);
          const s2Checks = getSlotChecks(progress, day.dayNumber, 2);
          const dayDoneCount =
            s1Checks.filter(Boolean).length + s2Checks.filter(Boolean).length;
          const isToday = day.dateISO === todayISO;
          const phaseMeta = PHASE_META.find((p) => p.id === day.phase);

          const customOverride = customSlotSubjects[String(day.dayNumber)];
          const effectiveSlot1Subject = customOverride?.slot1 ?? day.slots[0].subject;
          const effectiveSlot2Subject = customOverride?.slot2 ?? day.slots[1].subject;
          const hasHisPolConflict = isHistoryPolSciConflict(
            effectiveSlot1Subject,
            effectiveSlot2Subject
          );

          return (
            <article
              key={day.dayNumber}
              className={`rounded-2xl border bg-white dark:bg-[#24060B] overflow-hidden transition-colors ${
                hasHisPolConflict
                  ? 'border-rose-600 dark:border-rose-400'
                  : day.isExamDay
                  ? 'border-[#7A1222] dark:border-[#E5C158]'
                  : isToday
                  ? 'border-[#7A1222]/60 dark:border-[#D4AF37]/60'
                  : 'border-[#E5D8C5] dark:border-[#D4AF37]/25'
              }`}
            >
              {/* Day Header */}
              <div className="px-4 sm:px-5 py-3.5 border-b border-[#EFE5D7] dark:border-[#D4AF37]/15 flex flex-wrap items-center justify-between gap-2 bg-[#FAF7F2]/70 dark:bg-[#1B0408]">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <CalendarDays className="w-4 h-4 text-[#7A1222] dark:text-[#E5C158] shrink-0" />
                  <span className="font-mono tabular-nums text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                    {day.dateShort} ({day.weekday})
                  </span>
                  <span className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                    · Day {day.dayNumber} · {phaseMeta?.shortLabel}
                    {isToday ? ' · Today' : ''}
                  </span>
                  {day.isExamDay && day.examSubjectToday && (
                    <span className="text-xs font-bold uppercase tracking-wider text-[#7A1222] dark:text-[#E5C158]">
                      · Exam Day: {day.examSubjectToday}
                    </span>
                  )}
                  {hasHisPolConflict && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300 text-[11px] font-bold">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      Warning: History &amp; Political Science paired on same day
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 font-mono tabular-nums text-xs">
                  <span
                    className={
                      dayDoneCount === 6
                        ? 'font-bold text-emerald-700 dark:text-emerald-400'
                        : 'text-[#5C3B40] dark:text-[#D5BFA8]'
                    }
                  >
                    {dayDoneCount}/6 steps
                  </span>
                </div>
              </div>

              {/* 2 Study Slots */}
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#EFE5D7] dark:divide-[#D4AF37]/15">
                {day.slots.map((slot) => {
                  const checks = slot.slotIndex === 1 ? s1Checks : s2Checks;
                  const slotAllDone = checks.every(Boolean);
                  const effectiveSubject =
                    slot.slotIndex === 1 ? effectiveSlot1Subject : effectiveSlot2Subject;
                  const slotTimeWindow =
                    slot.slotIndex === 1 ? activeSlot1Time : SLOT_2_TIME;

                  return (
                    <div key={slot.slotIndex} className="p-4 sm:p-5 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7A1222] dark:text-[#E5C158]">
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {slot.slotIndex === 1 ? 'Morning PYQ · Slot 1' : 'Evening PYQ · Slot 2'} ({slotTimeWindow}) · {effectiveSubject}
                            </span>
                          </div>
                          <h3 className="text-sm sm:text-base font-semibold text-[#1F080C] dark:text-[#FBF5E9] leading-snug">
                            {slot.topic}
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleWholeSlot(day.dayNumber, slot.slotIndex)}
                          title={slotAllDone ? 'Uncheck all 3 tasks' : 'Mark all 3 tasks complete'}
                          className={`min-h-[36px] px-2.5 py-1 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition-colors cursor-pointer ${
                            slotAllDone
                              ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                              : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
                          }`}
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          <span>{slotAllDone ? 'Done' : 'All'}</span>
                        </button>
                      </div>

                      {/* Manual Subject Pairing Control (Demonstrates History + Pol Sci Conflict Guard) */}
                      <div className="no-print flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-[#5C3B40] dark:text-[#D5BFA8]">
                          Assigned Subject:
                        </span>
                        <select
                          aria-label={`Override subject for Day ${day.dayNumber} Slot ${slot.slotIndex}`}
                          value={effectiveSubject}
                          onChange={(e) =>
                            onChangeCustomSlotSubject(day.dayNumber, slot.slotIndex, e.target.value)
                          }
                          className="px-2 py-1 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#1F080C] dark:text-[#FBF5E9] font-semibold cursor-pointer"
                        >
                          {stream.subjects.map((subj) => (
                            <option key={subj.id} value={subj.name}>
                              {subj.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* 3 Interactive Checkboxes */}
                      <div className="space-y-2">
                        {SLOT_CHECKLIST_LABELS.map((label, idx) => {
                          const checkIdx = idx as 0 | 1 | 2;
                          const checked = checks[checkIdx];
                          return (
                            <button
                              key={label}
                              type="button"
                              role="checkbox"
                              aria-checked={checked}
                              onClick={() =>
                                onToggleSlotCheck(day.dayNumber, slot.slotIndex, checkIdx)
                              }
                              className={`w-full min-h-[44px] px-3 py-2 rounded-xl border text-left flex items-center gap-3 transition-colors cursor-pointer ${
                                checked
                                  ? 'border-emerald-500/40 bg-emerald-500/10 text-[#1F080C] dark:text-[#FBF5E9]'
                                  : 'border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2]/60 dark:bg-[#160306]/70 hover:bg-[#FAF7F2] dark:hover:bg-[#3A0A12]/50 text-[#1F080C] dark:text-[#FBF5E9]'
                              }`}
                            >
                              <span
                                className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                                  checked
                                    ? 'border-emerald-600 bg-emerald-600 text-white'
                                    : 'border-[#B9A38A] dark:border-[#D4AF37]/50 bg-white dark:bg-[#24060B]'
                                }`}
                              >
                                {checked && <Check className="w-3.5 h-3.5" strokeWidth={2.75} />}
                              </span>
                              <span
                                className={`text-xs sm:text-sm leading-snug ${
                                  checked ? 'line-through opacity-75' : ''
                                }`}
                              >
                                {label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}

function uOr(val: string) {
  return val;
}
