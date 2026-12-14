import { Clock, Coffee, Maximize2, Pause, Play } from 'lucide-react';
import { formatStudyClock, useStudyTimer } from '../../context/StudyTimerContext';

interface PomodoroTimerWidgetProps {
  hidden?: boolean;
  onOpenFullTimer: () => void;
}

export function PomodoroTimerWidget({
  hidden = false,
  onOpenFullTimer,
}: PomodoroTimerWidgetProps) {
  const { settings, phase, displaySeconds, isRunning, toggleRunning } =
    useStudyTimer();

  if (hidden) return null;

  const isBreak = settings.mode === 'pomodoro' && phase !== 'focus';
  const modeLabel =
    settings.mode === 'stopwatch'
      ? 'Stopwatch'
      : settings.mode === 'countdown'
        ? 'Countdown'
        : phase === 'focus'
          ? isRunning
            ? 'Focus'
            : 'Study Timer'
          : phase === 'shortBreak'
            ? 'Break'
            : 'Long Break';

  const buttonBg = isBreak
    ? phase === 'shortBreak'
      ? 'bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500'
      : 'bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-400'
    : 'bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500';

  const iconColor = isBreak
    ? phase === 'shortBreak'
      ? 'text-emerald-600 dark:text-emerald-400'
      : 'text-amber-600 dark:text-amber-400'
    : 'text-blue-700 dark:text-blue-400';

  return (
    <div className="no-print fixed bottom-4 right-4 z-40 flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg overflow-hidden">
      <button
        type="button"
        onClick={onOpenFullTimer}
        aria-label="Open full Study Timer workspace"
        className="flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
      >
        {isBreak ? (
          <Coffee className={`w-4 h-4 ${iconColor}`} />
        ) : (
          <Clock className={`w-4 h-4 ${iconColor}`} />
        )}
        <span className="font-mono tabular-nums font-semibold text-sm">
          {formatStudyClock(displaySeconds)}
        </span>
        <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline">
          · {modeLabel}
        </span>
        <Maximize2 className="w-3 h-3 text-slate-400 hidden sm:inline ml-0.5" />
      </button>

      <button
        type="button"
        onClick={toggleRunning}
        aria-label={isRunning ? 'Pause study timer' : 'Start study timer'}
        className={`px-3 py-2.5 text-white transition-colors cursor-pointer ${buttonBg}`}
      >
        {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
}
