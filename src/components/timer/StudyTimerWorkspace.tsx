import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Coffee,
  Flame,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Save,
  Settings2,
  SkipForward,
  Target,
  Timer,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { formatStudyClock, useStudyTimer } from '../../context/StudyTimerContext';
import {
  POMODORO_PRESETS,
  PomodoroSubjectTag,
  STUDY_SUBJECT_OPTIONS,
  getLocalDateKey,
} from '../../utils/pomodoroStorage';

const COUNTDOWN_PRESETS = [15, 30, 45, 60, 90, 120] as const;
const DAILY_GOAL_PRESETS = [
  { mins: 120, label: '2h' },
  { mins: 180, label: '3h' },
  { mins: 240, label: '4h' },
  { mins: 300, label: '5h' },
  { mins: 360, label: '6h' },
] as const;

function formatMinutesReadable(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function StudyTimerWorkspace() {
  const {
    settings,
    sessions,
    phase,
    cycleCount,
    displaySeconds,
    totalSeconds,
    progressRatio,
    isRunning,
    taskLabel,
    completionBanner,
    todayStats,
    setTaskLabel,
    setMode,
    toggleRunning,
    resetTimer,
    switchPhase,
    skipPhase,
    applyPreset,
    updateSettings,
    logStopwatchSession,
    deleteSession,
    clearSessions,
    dismissBanner,
  } = useStudyTimer();

  const [showCustomConfig, setShowCustomConfig] = useState(false);
  const [focusOverlay, setFocusOverlay] = useState(false);
  const [logScope, setLogScope] = useState<'today' | 'all'>('today');
  const [confirmClearLog, setConfirmClearLog] = useState(false);

  const todayKey = getLocalDateKey();

  const filteredSessions = useMemo(() => {
    if (logScope === 'today') {
      return sessions.filter((s) => s.dateKey === todayKey);
    }
    return sessions;
  }, [logScope, sessions, todayKey]);

  const subjectMinutes = useMemo(() => {
    const totals: Record<PomodoroSubjectTag, number> = {
      general: 0,
      his: 0,
      pol: 0,
      geo: 0,
      eng: 0,
      pe: 0,
    };
    const source = logScope === 'today' ? sessions.filter((s) => s.dateKey === todayKey) : sessions;
    for (const s of source) {
      totals[s.subjectTag] = (totals[s.subjectTag] ?? 0) + s.focusMinutes;
    }
    const maxMins = Math.max(1, ...Object.values(totals));
    return STUDY_SUBJECT_OPTIONS.map((opt) => ({
      ...opt,
      minutes: totals[opt.id] ?? 0,
      pct: Math.round(((totals[opt.id] ?? 0) / maxMins) * 100),
    })).sort((a, b) => b.minutes - a.minutes);
  }, [logScope, sessions, todayKey]);

  const phaseMeta = useMemo(() => {
    if (settings.mode === 'stopwatch') {
      return {
        label: 'Open Study Stopwatch',
        ringClass: 'text-blue-700 dark:text-blue-400',
        accentText: 'text-blue-700 dark:text-blue-400',
        buttonBg:
          'bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500',
      };
    }
    if (settings.mode === 'countdown') {
      return {
        label: 'Focused Countdown',
        ringClass: 'text-indigo-700 dark:text-indigo-400',
        accentText: 'text-indigo-700 dark:text-indigo-400',
        buttonBg:
          'bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-600 dark:hover:bg-indigo-500',
      };
    }
    if (phase === 'shortBreak') {
      return {
        label: 'Short Break',
        ringClass: 'text-emerald-600 dark:text-emerald-400',
        accentText: 'text-emerald-700 dark:text-emerald-400',
        buttonBg:
          'bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500',
      };
    }
    if (phase === 'longBreak') {
      return {
        label: 'Long Break',
        ringClass: 'text-amber-600 dark:text-amber-400',
        accentText: 'text-amber-700 dark:text-amber-400',
        buttonBg:
          'bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-400',
      };
    }
    return {
      label: 'Pomodoro Focus Session',
      ringClass: 'text-blue-700 dark:text-blue-400',
      accentText: 'text-blue-700 dark:text-blue-400',
      buttonBg:
        'bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500',
    };
  }, [phase, settings.mode]);

  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progressRatio);
  const completedInSet = cycleCount % settings.cyclesBeforeLongBreak;

  const activeSubjectLabel =
    STUDY_SUBJECT_OPTIONS.find((s) => s.id === settings.subjectTag)?.label ??
    'General Study';

  const hasElapsedStopwatch = settings.mode === 'stopwatch' && displaySeconds >= 60;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
            CBSE Class 12 Boards 2027 · Pomodoro, Countdown &amp; Open Stopwatch
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 mt-1">
            Study Timer
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Stay locked in with structured Pomodoro focus cycles, timed revision blocks, and automatic daily study logging — keeps running even while you browse Notes or PYQs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {settings.soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-slate-400" />
            )}
            {settings.soundEnabled ? 'Chime On' : 'Chime Muted'}
          </button>

          <button
            type="button"
            onClick={() => setFocusOverlay(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            Focus Screen
          </button>
        </div>
      </div>

      {/* Completion Banner */}
      {completionBanner && (
        <div
          role="status"
          className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 flex items-center justify-between gap-3 text-sm text-emerald-900 dark:text-emerald-200"
        >
          <span className="inline-flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            {completionBanner}
          </span>
          <button
            type="button"
            onClick={dismissBanner}
            aria-label="Dismiss message"
            className="p-1 rounded hover:bg-emerald-200/50 dark:hover:bg-emerald-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main 2-Column Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Primary Study Timer Console */}
        <section
          aria-label="Active study clock"
          className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-8 space-y-6"
        >
          {/* Mode Switcher: Pomodoro | Countdown | Stopwatch */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Study timer mode"
              className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            >
              {(
                [
                  { id: 'pomodoro', label: 'Pomodoro' },
                  { id: 'countdown', label: 'Countdown' },
                  { id: 'stopwatch', label: 'Stopwatch' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={settings.mode === m.id}
                  onClick={() => setMode(m.id)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    settings.mode === m.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {settings.mode === 'pomodoro' && (
              <button
                type="button"
                onClick={() => setShowCustomConfig((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                  showCustomConfig
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Settings2 className="w-3.5 h-3.5" />
                Intervals
              </button>
            )}
          </div>

          {/* Pomodoro Phase + Presets OR Countdown Presets */}
          {settings.mode === 'pomodoro' && (
            <div className="space-y-3">
              {/* Phase Switch */}
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'focus', label: `Focus (${settings.focusMinutes}m)` },
                    { id: 'shortBreak', label: `Short Break (${settings.shortBreakMinutes}m)` },
                    { id: 'longBreak', label: `Long Break (${settings.longBreakMinutes}m)` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => switchPhase(tab.id)}
                    className={`py-2 px-2.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      phase === tab.id
                        ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-blue-800 dark:text-blue-200'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Preset Buttons */}
              <div className="grid grid-cols-3 gap-2">
                {(Object.values(POMODORO_PRESETS) as typeof POMODORO_PRESETS[keyof typeof POMODORO_PRESETS][]).map(
                  (preset) => {
                    const active = settings.presetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setShowCustomConfig(false);
                          applyPreset(preset.id);
                        }}
                        className={`px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-slate-900 dark:border-slate-100 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="font-mono text-xs font-semibold">
                          {preset.label}
                        </div>
                        <div className="text-[11px] opacity-75 truncate mt-0.5">
                          {preset.subtitle}
                        </div>
                      </button>
                    );
                  }
                )}
              </div>

              {/* Custom Pomodoro Settings Drawer */}
              {showCustomConfig && (
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <label className="space-y-1 text-xs">
                      <span className="block text-slate-600 dark:text-slate-400">
                        Focus (min)
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={180}
                        value={settings.focusMinutes}
                        onChange={(e) =>
                          updateSettings(
                            {
                              presetId: 'custom',
                              focusMinutes: Math.max(
                                1,
                                Math.min(180, Number(e.target.value) || 25)
                              ),
                            },
                            true
                          )
                        }
                        className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs text-slate-900 dark:text-slate-100"
                      />
                    </label>
                    <label className="space-y-1 text-xs">
                      <span className="block text-slate-600 dark:text-slate-400">
                        Short Break
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={60}
                        value={settings.shortBreakMinutes}
                        onChange={(e) =>
                          updateSettings(
                            {
                              presetId: 'custom',
                              shortBreakMinutes: Math.max(
                                1,
                                Math.min(60, Number(e.target.value) || 5)
                              ),
                            },
                            true
                          )
                        }
                        className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs text-slate-900 dark:text-slate-100"
                      />
                    </label>
                    <label className="space-y-1 text-xs">
                      <span className="block text-slate-600 dark:text-slate-400">
                        Long Break
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={60}
                        value={settings.longBreakMinutes}
                        onChange={(e) =>
                          updateSettings(
                            {
                              presetId: 'custom',
                              longBreakMinutes: Math.max(
                                1,
                                Math.min(60, Number(e.target.value) || 15)
                              ),
                            },
                            true
                          )
                        }
                        className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs text-slate-900 dark:text-slate-100"
                      />
                    </label>
                    <label className="space-y-1 text-xs">
                      <span className="block text-slate-600 dark:text-slate-400">
                        Cycles
                      </span>
                      <input
                        type="number"
                        min={2}
                        max={8}
                        value={settings.cyclesBeforeLongBreak}
                        onChange={(e) =>
                          updateSettings({
                            presetId: 'custom',
                            cyclesBeforeLongBreak: Math.max(
                              2,
                              Math.min(8, Number(e.target.value) || 4)
                            ),
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs text-slate-900 dark:text-slate-100"
                      />
                    </label>
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.autoStartNext}
                      onChange={(e) =>
                        updateSettings({ autoStartNext: e.target.checked })
                      }
                      className="w-3.5 h-3.5 rounded border-slate-300 text-blue-700 cursor-pointer"
                    />
                    <span>Auto-start next break or focus session when timer finishes</span>
                  </label>
                </div>
              )}
            </div>
          )}

          {settings.mode === 'countdown' && (
            <div className="flex flex-wrap items-center gap-2">
              {COUNTDOWN_PRESETS.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => updateSettings({ countdownMinutes: mins }, true)}
                  className={`px-3 py-1.5 rounded-lg border font-mono text-xs font-medium transition-colors cursor-pointer ${
                    settings.countdownMinutes === mins
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {mins}m
                </button>
              ))}
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 ml-auto">
                <span>Custom:</span>
                <input
                  type="number"
                  min={1}
                  max={240}
                  value={settings.countdownMinutes}
                  onChange={(e) =>
                    updateSettings(
                      {
                        countdownMinutes: Math.max(
                          1,
                          Math.min(240, Number(e.target.value) || 30)
                        ),
                      },
                      true
                    )
                  }
                  className="w-16 px-2 py-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs text-slate-900 dark:text-slate-100"
                />
                <span>min</span>
              </label>
            </div>
          )}

          {/* Central Circular Timer Dial */}
          <div className="flex flex-col items-center py-3">
            <div className="relative w-60 h-60 sm:w-64 sm:h-64 flex items-center justify-center">
              <svg
                className="w-full h-full -rotate-90"
                viewBox="0 0 240 240"
                aria-hidden="true"
              >
                <circle
                  cx="120"
                  cy="120"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  className="text-slate-100 dark:text-slate-800"
                />
                <circle
                  cx="120"
                  cy="120"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className={`${phaseMeta.ringClass} transition-all duration-300`}
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
                <span className={`text-xs font-semibold ${phaseMeta.accentText}`}>
                  {phaseMeta.label}
                </span>
                <span className="font-mono tabular-nums text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-1.5">
                  {formatStudyClock(displaySeconds)}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 mt-2 truncate max-w-full">
                  {activeSubjectLabel}
                </span>
              </div>
            </div>

            {/* Pomodoro Cycle Tracker */}
            {settings.mode === 'pomodoro' && (
              <div className="flex flex-col items-center gap-1.5 mt-3">
                <div className="flex items-center gap-2">
                  {Array.from({ length: settings.cyclesBeforeLongBreak }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-2 w-8 rounded-full transition-colors ${
                        idx < completedInSet
                          ? 'bg-blue-700 dark:bg-blue-400'
                          : 'bg-slate-200 dark:bg-slate-800'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                  Cycle {completedInSet} of {settings.cyclesBeforeLongBreak} before long break
                </span>
              </div>
            )}
          </div>

          {/* Primary Action Bar */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 max-w-md mx-auto">
            <button
              type="button"
              onClick={resetTimer}
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>

            <button
              type="button"
              onClick={toggleRunning}
              className={`flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-white text-sm font-semibold transition-colors cursor-pointer ${phaseMeta.buttonBg}`}
            >
              {isRunning ? (
                <>
                  <Pause className="w-4 h-4" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  {settings.mode === 'stopwatch'
                    ? displaySeconds > 0
                      ? 'Resume Study'
                      : 'Start Stopwatch'
                    : displaySeconds < totalSeconds
                      ? 'Resume'
                      : 'Start Session'}
                </>
              )}
            </button>

            {settings.mode === 'pomodoro' && (
              <button
                type="button"
                onClick={skipPhase}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors cursor-pointer"
              >
                <SkipForward className="w-4 h-4" />
                Skip
              </button>
            )}

            {settings.mode === 'stopwatch' && (
              <button
                type="button"
                disabled={!hasElapsedStopwatch}
                onClick={logStopwatchSession}
                title={
                  hasElapsedStopwatch
                    ? 'Save this study session to your daily log'
                    : 'Study for at least 1 minute to log'
                }
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-lg border border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/70 text-xs font-semibold transition-colors disabled:opacity-40 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Log Session
              </button>
            )}
          </div>

          {/* Subject & Current Chapter Focus Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="sm:col-span-5">
              <label
                htmlFor="timer-subject-select"
                className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1"
              >
                Subject Tag
              </label>
              <select
                id="timer-subject-select"
                value={settings.subjectTag}
                onChange={(e) =>
                  updateSettings({
                    subjectTag: e.target.value as PomodoroSubjectTag,
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
              >
                {STUDY_SUBJECT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-7">
              <label
                htmlFor="timer-goal-input"
                className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1"
              >
                Current Focus Goal / Chapter
              </label>
              <input
                id="timer-goal-input"
                type="text"
                value={taskLabel}
                onChange={(e) => setTaskLabel(e.target.value)}
                placeholder="e.g., History Theme 7 Vijayanagara + 8-mark PYQs"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
              />
            </div>
          </div>
        </section>

        {/* Right: Daily Study Goal, Subject Focus Breakdown & Session Log */}
        <aside className="lg:col-span-5 space-y-5">
          {/* Card 1: Daily Study Goal */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                  Today&apos;s Study Goal
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Tracks all completed Pomodoro, Countdown &amp; Stopwatch blocks
                </p>
              </div>
              <Target className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-1" />
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-slate-50">
                  {formatMinutesReadable(todayStats.totalMinutes)}
                </span>
                <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                  / {formatMinutesReadable(settings.dailyGoalMinutes)} target
                </span>
              </div>
              <span className="font-mono tabular-nums text-xs font-semibold text-blue-700 dark:text-blue-400">
                {todayStats.goalPercent}%
              </span>
            </div>

            <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-700 dark:bg-blue-500 transition-all duration-300"
                style={{ width: `${todayStats.goalPercent}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
              <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                {todayStats.pomodoroCount} Pomodoros · {todayStats.count} total today
              </span>

              <div className="flex items-center gap-1">
                {DAILY_GOAL_PRESETS.map((g) => (
                  <button
                    key={g.mins}
                    type="button"
                    onClick={() => updateSettings({ dailyGoalMinutes: g.mins })}
                    className={`px-2 py-0.5 rounded font-mono text-[11px] transition-colors cursor-pointer ${
                      settings.dailyGoalMinutes === g.mins
                        ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Card 2: Subject Focus Breakdown */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                Focus by Subject
              </h2>
              <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px]">
                <button
                  type="button"
                  onClick={() => setLogScope('today')}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                    logScope === 'today'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setLogScope('all')}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                    logScope === 'all'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  All Time
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {subjectMinutes.map((sub) => (
                <div key={sub.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-700 dark:text-slate-300 font-medium">
                      {sub.shortLabel}
                    </span>
                    <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                      {formatMinutesReadable(sub.minutes)}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${sub.barClass}`}
                      style={{ width: `${sub.minutes > 0 ? Math.max(4, sub.pct) : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Card 3: Completed Study Session Log */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                Session Log ({filteredSessions.length})
              </h2>

              {sessions.length > 0 && (
                confirmClearLog ? (
                  <div className="inline-flex items-center gap-1.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => {
                        clearSessions();
                        setConfirmClearLog(false);
                      }}
                      className="px-2 py-0.5 rounded bg-rose-600 text-white font-medium cursor-pointer"
                    >
                      Clear All
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearLog(false)}
                      className="text-slate-500 hover:underline cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClearLog(true)}
                    className="text-xs text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                  >
                    Clear
                  </button>
                )
              )}
            </div>

            {filteredSessions.length === 0 ? (
              <div className="py-7 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-lg space-y-1">
                <Timer className="w-6 h-6 text-slate-400 mx-auto" />
                <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  No study sessions logged {logScope === 'today' ? 'today' : 'yet'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Complete a Pomodoro or Countdown block, or log a Stopwatch session.
                </p>
              </div>
            ) : (
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
                {filteredSessions.slice(0, 25).map((item) => {
                  const sub = STUDY_SUBJECT_OPTIONS.find((o) => o.id === item.subjectTag);
                  const timeStr = new Date(item.completedAt).toLocaleTimeString('en-IN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  });
                  const modeLabel =
                    item.mode === 'countdown'
                      ? 'Countdown'
                      : item.mode === 'stopwatch'
                        ? 'Stopwatch'
                        : 'Pomodoro';

                  return (
                    <div
                      key={item.id}
                      className="py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
                          {item.taskLabel}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                          {sub?.shortLabel ?? 'Study'} · {modeLabel} · {timeStr}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono tabular-nums font-semibold text-blue-700 dark:text-blue-400">
                          {item.focusMinutes}m
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteSession(item.id)}
                          aria-label="Delete session"
                          className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Distraction-Free Fullscreen Focus Overlay */}
      {focusOverlay && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full-screen study timer"
          className="fixed inset-0 z-50 bg-slate-950 text-slate-50 flex flex-col items-center justify-between p-6 sm:p-10"
        >
          <div className="w-full max-w-4xl flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
              {settings.mode === 'pomodoro' && phase !== 'focus' ? (
                <Coffee className="w-4 h-4 text-emerald-400" />
              ) : (
                <Clock className="w-4 h-4 text-blue-400" />
              )}
              <span>{activeSubjectLabel}</span>
              {taskLabel.trim() && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="truncate max-w-xs">{taskLabel}</span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setFocusOverlay(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-xs font-medium text-slate-200 cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              Exit Focus Screen
            </button>
          </div>

          <div className="flex flex-col items-center text-center space-y-5">
            <p className="text-sm font-medium text-blue-400">{phaseMeta.label}</p>
            <div className="font-mono tabular-nums text-7xl sm:text-8xl md:text-9xl font-bold tracking-tight text-white">
              {formatStudyClock(displaySeconds)}
            </div>

            <div className="flex items-center gap-3 pt-4">
              <button
                type="button"
                onClick={resetTimer}
                className="px-4 py-3 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-medium cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={toggleRunning}
                className={`px-8 py-3 rounded-lg text-white text-sm font-semibold cursor-pointer ${phaseMeta.buttonBg}`}
              >
                {isRunning ? 'Pause' : 'Start'}
              </button>
              {settings.mode === 'pomodoro' && (
                <button
                  type="button"
                  onClick={skipPhase}
                  className="px-4 py-3 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-medium cursor-pointer"
                >
                  Skip
                </button>
              )}
            </div>
          </div>

          <p className="font-mono tabular-nums text-xs text-slate-400">
            Today: {formatMinutesReadable(todayStats.totalMinutes)} /{' '}
            {formatMinutesReadable(settings.dailyGoalMinutes)} ({todayStats.goalPercent}%)
          </p>
        </div>
      )}
    </div>
  );
}
