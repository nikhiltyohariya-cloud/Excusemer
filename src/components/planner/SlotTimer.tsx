import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react';

interface SlotTimerProps {
  slotLabel: string;
  onCompleteSession?: () => void;
}

type TimerMode = 'full' | 'pomodoro';

const FULL_DURATION_SEC = 120 * 60; // 2 Hours = 7200s
const POMODORO_SEQUENCE = [
  { label: 'Focus Block 1', seconds: 50 * 60, isBreak: false },
  { label: 'Short Break 1', seconds: 10 * 60, isBreak: true },
  { label: 'Focus Block 2', seconds: 50 * 60, isBreak: false },
  { label: 'Short Break 2', seconds: 10 * 60, isBreak: true },
];

function playSoftChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18); // A5
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.65);
  } catch {
    // Audio playback optional
  }
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) return `${hrs}:${pad(mins)}:${pad(secs)}`;
  return `${pad(mins)}:${pad(secs)}`;
}

export function SlotTimer({ slotLabel, onCompleteSession }: SlotTimerProps) {
  const [mode, setMode] = useState<TimerMode>('full');
  const [pomoStep, setPomoStep] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(FULL_DURATION_SEC);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);

  const activeDuration =
    mode === 'full' ? FULL_DURATION_SEC : POMODORO_SEQUENCE[pomoStep].seconds;

  const progressPct = Math.min(
    100,
    Math.max(0, Math.round(((activeDuration - secondsLeft) / activeDuration) * 100))
  );

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        playSoftChime();

        if (mode === 'pomodoro' && pomoStep < POMODORO_SEQUENCE.length - 1) {
          const nextStep = pomoStep + 1;
          setPomoStep(nextStep);
          return POMODORO_SEQUENCE[nextStep].seconds;
        }

        setRunning(false);
        setFinished(true);
        if (onCompleteSession) onCompleteSession();
        return 0;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [running, mode, pomoStep, onCompleteSession]);

  const handleSwitchMode = (nextMode: TimerMode) => {
    setRunning(false);
    setFinished(false);
    setMode(nextMode);
    setPomoStep(0);
    setSecondsLeft(nextMode === 'full' ? FULL_DURATION_SEC : POMODORO_SEQUENCE[0].seconds);
  };

  const handleReset = () => {
    setRunning(false);
    setFinished(false);
    setPomoStep(0);
    setSecondsLeft(mode === 'full' ? FULL_DURATION_SEC : POMODORO_SEQUENCE[0].seconds);
  };

  const currentStageLabel =
    mode === 'full'
      ? '2-Hour Deep Focus'
      : `${POMODORO_SEQUENCE[pomoStep].label} (${pomoStep + 1}/4)`;

  return (
    <div
      className="no-print mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5"
      aria-label={`Focus timer for ${slotLabel}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          <Timer className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
          <span className="font-medium text-slate-800 dark:text-slate-200">
            {finished ? 'Session Complete' : currentStageLabel}
          </span>
        </div>

        {/* Mode Segmented Toggle: 2-Hour vs 50/10 Pomodoro */}
        <div className="inline-flex items-center p-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => handleSwitchMode('full')}
            className={`px-2 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'full'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            2 Hr Continuous
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('pomodoro')}
            className={`px-2 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'pomodoro'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            50/10 Pomodoro
          </button>
        </div>
      </div>

      {/* Clock + Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="font-mono text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 tabular-nums">
          {formatClock(secondsLeft)}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (finished) {
                handleReset();
                setRunning(true);
              } else {
                setRunning((r) => !r);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {running ? 'Pause' : finished ? 'Restart' : 'Start'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset focus timer"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Linear Progress */}
      <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            mode === 'pomodoro' && POMODORO_SEQUENCE[pomoStep].isBreak
              ? 'bg-emerald-600 dark:bg-emerald-500'
              : 'bg-blue-700 dark:bg-blue-500'
          }`}
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </div>
  );
}
