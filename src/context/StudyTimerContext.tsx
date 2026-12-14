import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  POMODORO_PRESETS,
  PomodoroPersistedData,
  PomodoroPhase,
  PomodoroPresetId,
  PomodoroSessionRecord,
  PomodoroSettings,
  STUDY_SUBJECT_OPTIONS,
  StudyTimerMode,
  getLocalDateKey,
  loadPomodoroData,
  savePomodoroData,
} from '../utils/pomodoroStorage';

interface StudyTimerContextValue {
  settings: PomodoroSettings;
  sessions: PomodoroSessionRecord[];
  phase: PomodoroPhase;
  cycleCount: number;
  displaySeconds: number;
  totalSeconds: number;
  progressRatio: number;
  isRunning: boolean;
  taskLabel: string;
  completionBanner: string | null;
  todayStats: {
    count: number;
    pomodoroCount: number;
    totalMinutes: number;
    allTimeCount: number;
    allTimeMinutes: number;
    goalPercent: number;
  };
  setTaskLabel: (val: string) => void;
  setMode: (mode: StudyTimerMode) => void;
  toggleRunning: () => void;
  resetTimer: () => void;
  switchPhase: (phase: PomodoroPhase) => void;
  skipPhase: () => void;
  applyPreset: (presetId: Exclude<PomodoroPresetId, 'custom'>) => void;
  updateSettings: (patch: Partial<PomodoroSettings>, resetClock?: boolean) => void;
  logStopwatchSession: () => boolean;
  deleteSession: (id: string) => void;
  clearSessions: () => void;
  dismissBanner: () => void;
}

const StudyTimerContext = createContext<StudyTimerContextValue | null>(null);

function playCompletionChime(kind: 'focus' | 'break') {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = kind === 'focus' ? [523.25, 659.25, 783.99] : [659.25, 523.25];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.16;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.11, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.38);
    });
  } catch {
    // Ignore audio context autoplay restrictions
  }
}

export function formatStudyClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function StudyTimerProvider({ children }: { children: ReactNode }) {
  const [persisted, setPersisted] = useState<PomodoroPersistedData>(() =>
    loadPomodoroData()
  );
  const { settings, sessions } = persisted;

  const [phase, setPhase] = useState<PomodoroPhase>('focus');
  const [cycleCount, setCycleCount] = useState(0);
  const [taskLabel, setTaskLabel] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [completionBanner, setCompletionBanner] = useState<string | null>(null);

  // Remaining seconds for Pomodoro/Countdown; elapsed seconds for Stopwatch
  const [secondsValue, setSecondsValue] = useState<number>(() => {
    if (settings.mode === 'stopwatch') return 0;
    if (settings.mode === 'countdown') return settings.countdownMinutes * 60;
    return settings.focusMinutes * 60;
  });

  const originalTitleRef = useRef<string | null>(null);

  useEffect(() => {
    savePomodoroData(persisted);
  }, [persisted]);

  const getPhaseDurationSeconds = useCallback(
    (targetPhase: PomodoroPhase, s = settings) => {
      if (targetPhase === 'focus') return s.focusMinutes * 60;
      if (targetPhase === 'shortBreak') return s.shortBreakMinutes * 60;
      return s.longBreakMinutes * 60;
    },
    [settings]
  );

  const totalSeconds = useMemo(() => {
    if (settings.mode === 'stopwatch') return 3600; // visual 1-hour ring cycle
    if (settings.mode === 'countdown') return settings.countdownMinutes * 60;
    return getPhaseDurationSeconds(phase);
  }, [getPhaseDurationSeconds, phase, settings.countdownMinutes, settings.mode]);

  const progressRatio = useMemo(() => {
    if (settings.mode === 'stopwatch') {
      return (secondsValue % 3600) / 3600;
    }
    if (totalSeconds <= 0) return 0;
    return Math.min(1, Math.max(0, (totalSeconds - secondsValue) / totalSeconds));
  }, [secondsValue, settings.mode, totalSeconds]);

  // Live document.title countdown while timer runs
  useEffect(() => {
    if (originalTitleRef.current === null) {
      originalTitleRef.current = document.title;
    }
    if (isRunning) {
      const tag =
        settings.mode === 'stopwatch'
          ? 'Study'
          : settings.mode === 'countdown'
            ? 'Countdown'
            : phase === 'focus'
              ? 'Focus'
              : phase === 'shortBreak'
                ? 'Break'
                : 'Long Break';
      document.title = `${formatStudyClock(secondsValue)} · ${tag} — CBSE 12 Prep`;
    } else if (originalTitleRef.current) {
      document.title = originalTitleRef.current;
    }
    return () => {
      if (originalTitleRef.current) {
        document.title = originalTitleRef.current;
      }
    };
  }, [isRunning, phase, secondsValue, settings.mode]);

  const appendSession = useCallback(
    (minutes: number, modeUsed: StudyTimerMode) => {
      const subjLabel =
        STUDY_SUBJECT_OPTIONS.find((o) => o.id === settings.subjectTag)?.label ??
        'Study';
      const newRecord: PomodoroSessionRecord = {
        id: `study-${Date.now()}`,
        mode: modeUsed,
        subjectTag: settings.subjectTag,
        taskLabel: taskLabel.trim() || `${subjLabel} Session`,
        focusMinutes: Math.max(1, Math.round(minutes)),
        completedAt: new Date().toISOString(),
        dateKey: getLocalDateKey(),
      };
      setPersisted((prev) => ({
        ...prev,
        sessions: [newRecord, ...prev.sessions].slice(0, 150),
      }));
    },
    [settings.subjectTag, taskLabel]
  );

  const advancePomodoro = useCallback(
    (completedNaturally: boolean) => {
      if (completedNaturally && settings.soundEnabled) {
        playCompletionChime(phase === 'focus' ? 'focus' : 'break');
      }

      if (phase === 'focus') {
        const nextCount = cycleCount + 1;
        const isLongBreak = nextCount % settings.cyclesBeforeLongBreak === 0;
        const nextPhase: PomodoroPhase = isLongBreak ? 'longBreak' : 'shortBreak';

        if (completedNaturally) {
          appendSession(settings.focusMinutes, 'pomodoro');
          setCompletionBanner(
            isLongBreak
              ? `Cycle complete! Logged ${settings.focusMinutes}m focus. Enjoy a ${settings.longBreakMinutes}m long break.`
              : `Focus complete! Logged ${settings.focusMinutes}m. Take a ${settings.shortBreakMinutes}m short break.`
          );
        }

        setCycleCount(nextCount);
        setPhase(nextPhase);
        setSecondsValue(getPhaseDurationSeconds(nextPhase));
        setIsRunning(completedNaturally ? settings.autoStartNext : false);
      } else {
        if (completedNaturally) {
          setCompletionBanner('Break finished — ready to start your next focus block.');
        }
        setPhase('focus');
        setSecondsValue(getPhaseDurationSeconds('focus'));
        setIsRunning(completedNaturally ? settings.autoStartNext : false);
      }
    },
    [
      appendSession,
      cycleCount,
      getPhaseDurationSeconds,
      phase,
      settings.autoStartNext,
      settings.cyclesBeforeLongBreak,
      settings.focusMinutes,
      settings.longBreakMinutes,
      settings.shortBreakMinutes,
      settings.soundEnabled,
    ]
  );

  const completeCountdown = useCallback(() => {
    if (settings.soundEnabled) {
      playCompletionChime('focus');
    }
    appendSession(settings.countdownMinutes, 'countdown');
    setCompletionBanner(
      `Countdown complete! Logged ${settings.countdownMinutes}m study session.`
    );
    setIsRunning(false);
    setSecondsValue(settings.countdownMinutes * 60);
  }, [appendSession, settings.countdownMinutes, settings.soundEnabled]);

  // Accurate 1-second tick loop
  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsValue((prev) => {
        if (settings.mode === 'stopwatch') {
          return prev + 1;
        }
        if (prev <= 1) {
          window.clearInterval(id);
          window.setTimeout(() => {
            if (settings.mode === 'pomodoro') {
              advancePomodoro(true);
            } else {
              completeCountdown();
            }
          }, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [advancePomodoro, completeCountdown, isRunning, settings.mode]);

  useEffect(() => {
    if (!completionBanner) return;
    const t = window.setTimeout(() => setCompletionBanner(null), 7000);
    return () => window.clearTimeout(t);
  }, [completionBanner]);

  const updateSettings = useCallback(
    (patch: Partial<PomodoroSettings>, resetClock = false) => {
      setPersisted((prev) => {
        const nextSettings = { ...prev.settings, ...patch };
        if (resetClock) {
          setIsRunning(false);
          if (nextSettings.mode === 'stopwatch') {
            setSecondsValue(0);
          } else if (nextSettings.mode === 'countdown') {
            setSecondsValue(nextSettings.countdownMinutes * 60);
          } else {
            const secs =
              phase === 'focus'
                ? nextSettings.focusMinutes * 60
                : phase === 'shortBreak'
                  ? nextSettings.shortBreakMinutes * 60
                  : nextSettings.longBreakMinutes * 60;
            setSecondsValue(secs);
          }
        }
        return { ...prev, settings: nextSettings };
      });
    },
    [phase]
  );

  const setMode = useCallback(
    (mode: StudyTimerMode) => {
      setIsRunning(false);
      setPersisted((prev) => {
        const nextSettings = { ...prev.settings, mode };
        if (mode === 'stopwatch') {
          setSecondsValue(0);
        } else if (mode === 'countdown') {
          setSecondsValue(nextSettings.countdownMinutes * 60);
        } else {
          setPhase('focus');
          setSecondsValue(nextSettings.focusMinutes * 60);
        }
        return { ...prev, settings: nextSettings };
      });
    },
    []
  );

  const applyPreset = useCallback(
    (presetId: Exclude<PomodoroPresetId, 'custom'>) => {
      const preset = POMODORO_PRESETS[presetId];
      setIsRunning(false);
      setPhase('focus');
      setSecondsValue(preset.focusMinutes * 60);
      setPersisted((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          mode: 'pomodoro',
          presetId,
          focusMinutes: preset.focusMinutes,
          shortBreakMinutes: preset.shortBreakMinutes,
          longBreakMinutes: preset.longBreakMinutes,
          cyclesBeforeLongBreak: preset.cyclesBeforeLongBreak,
        },
      }));
    },
    []
  );

  const switchPhase = useCallback(
    (targetPhase: PomodoroPhase) => {
      setIsRunning(false);
      setPhase(targetPhase);
      setSecondsValue(getPhaseDurationSeconds(targetPhase));
    },
    [getPhaseDurationSeconds]
  );

  const resetTimer = useCallback(() => {
    setIsRunning(false);
    if (settings.mode === 'stopwatch') {
      setSecondsValue(0);
    } else if (settings.mode === 'countdown') {
      setSecondsValue(settings.countdownMinutes * 60);
    } else {
      setSecondsValue(getPhaseDurationSeconds(phase));
    }
  }, [getPhaseDurationSeconds, phase, settings.countdownMinutes, settings.mode]);

  const logStopwatchSession = useCallback(() => {
    if (settings.mode !== 'stopwatch' || secondsValue < 60) return false;
    const mins = Math.max(1, Math.round(secondsValue / 60));
    appendSession(mins, 'stopwatch');
    setIsRunning(false);
    setSecondsValue(0);
    setCompletionBanner(`Logged ${mins}-minute stopwatch study session.`);
    return true;
  }, [appendSession, secondsValue, settings.mode]);

  const deleteSession = useCallback((id: string) => {
    setPersisted((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== id),
    }));
  }, []);

  const clearSessions = useCallback(() => {
    setPersisted((prev) => ({ ...prev, sessions: [] }));
  }, []);

  const todayStats = useMemo(() => {
    const todayKey = getLocalDateKey();
    const todaySessions = sessions.filter((s) => s.dateKey === todayKey);
    const totalMinutes = todaySessions.reduce((acc, s) => acc + s.focusMinutes, 0);
    const pomodoroCount = todaySessions.filter(
      (s) => !s.mode || s.mode === 'pomodoro'
    ).length;
    const allTimeMinutes = sessions.reduce((acc, s) => acc + s.focusMinutes, 0);
    const goalPercent =
      settings.dailyGoalMinutes > 0
        ? Math.min(100, Math.round((totalMinutes / settings.dailyGoalMinutes) * 100))
        : 0;
    return {
      count: todaySessions.length,
      pomodoroCount,
      totalMinutes,
      allTimeCount: sessions.length,
      allTimeMinutes,
      goalPercent,
    };
  }, [sessions, settings.dailyGoalMinutes]);

  const value: StudyTimerContextValue = {
    settings,
    sessions,
    phase,
    cycleCount,
    displaySeconds: secondsValue,
    totalSeconds,
    progressRatio,
    isRunning,
    taskLabel,
    completionBanner,
    todayStats,
    setTaskLabel,
    setMode,
    toggleRunning: () => setIsRunning((r) => !r),
    resetTimer,
    switchPhase,
    skipPhase: () => advancePomodoro(false),
    applyPreset,
    updateSettings,
    logStopwatchSession,
    deleteSession,
    clearSessions,
    dismissBanner: () => setCompletionBanner(null),
  };

  return (
    <StudyTimerContext.Provider value={value}>
      {children}
    </StudyTimerContext.Provider>
  );
}

export function useStudyTimer(): StudyTimerContextValue {
  const ctx = useContext(StudyTimerContext);
  if (!ctx) {
    throw new Error('useStudyTimer must be used within StudyTimerProvider');
  }
  return ctx;
}
