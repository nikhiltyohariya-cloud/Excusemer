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

  if (hidden || !isRunning) return null;

  const isBreak = settings.mode === 'pomodoro' && phase !== 'focus';
  const modeLabel =
    settings.mode === 'stopwatch'
      ? 'Stopwatch'
      : settings.mode === 'countdown'
        ? 'Countdown'
        : phase === 'focus'
          ? 'Focus'
          : phase === 'shortBreak'
            ? 'Break'
            : 'Long Break';

  return (
    <div className="no-print fixed bottom-20 md:bottom-5 right-4 z-40 flex items-center rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/35 bg-white dark:bg-[#24060B] shadow-xl overflow-hidden">
      <button
        type="button"
        onClick={onOpenFullTimer}
        aria-label="Open full Study Timer workspace"
        className="flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-[#1F080C] dark:text-[#FBF5E9] hover:bg-[#FAF7F2] dark:hover:bg-[#340A11] transition-colors cursor-pointer whitespace-nowrap"
      >
        {isBreak ? (
          <Coffee className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <Clock className="w-4 h-4 text-[#7A1222] dark:text-[#E5C158]" />
        )}
        <span className="font-mono tabular-nums font-semibold text-sm">
          {formatStudyClock(displaySeconds)}
        </span>
        <span className="text-[11px] text-[#5C3B40] dark:text-[#D5BFA8] hidden sm:inline">
          · {modeLabel}
        </span>
        <Maximize2 className="w-3 h-3 text-[#8A6D71] dark:text-[#D5BFA8] hidden sm:inline ml-0.5" />
      </button>

      <button
        type="button"
        onClick={toggleRunning}
        aria-label={isRunning ? 'Pause study timer' : 'Start study timer'}
        className="min-w-[40px] min-h-[40px] px-3 py-2.5 bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] transition-colors cursor-pointer flex items-center justify-center"
      >
        {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
}
