import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Timer,
  Trash2,
} from 'lucide-react';
import { StreamDefinition } from '../../data/multiStreamData';
import { useFocusShield } from '../../hooks/useFocusShield';
import {
  loadStreamTimerSessions,
  saveStreamTimerSessions,
  StreamTimerSession,
} from '../../utils/multiStreamStorage';

interface StreamFocusTimerWorkspaceProps {
  stream: StreamDefinition;
  onActivity: () => void;
}

interface TimerPresetOption {
  id: string;
  label: string;
  minutes: number;
  detail: string;
}

const TIMER_PRESETS: TimerPresetOption[] = [
  {
    id: 'board180',
    label: '3-Hr Board Paper',
    minutes: 180,
    detail: 'Full 180-minute CBSE Board 2027 exam simulation',
  },
  {
    id: 'drill90',
    label: '1.5-Hr Half Drill',
    minutes: 90,
    detail: 'Timed 90-minute 2-PYQ Sprint block',
  },
  {
    id: 'pyq60',
    label: '60m PYQ Sprint',
    minutes: 60,
    detail: 'Timed 1-hour Board PYQ paper or NCERT revision slot',
  },
  {
    id: 'pomodoro25',
    label: '25m Pomodoro',
    minutes: 25,
    detail: 'High-focus Pomodoro interval for rapid recall',
  },
  {
    id: 'break5',
    label: '5m Break',
    minutes: 5,
    detail: 'Short eyes-off-screen recharge between study blocks',
  },
];

function playCompletionTone() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t0 = ctx.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.14, t0 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.5);
    });
  } catch {
    // ignore audio autoplay restrictions
  }
}

export function StreamFocusTimerWorkspace({
  stream,
  onActivity,
}: StreamFocusTimerWorkspaceProps) {
  const [presetId, setPresetId] = useState<string>('pyq60');
  const [selectedSubject, setSelectedSubject] = useState<string>(stream.subjects[0].name);
  const [secondsLeft, setSecondsLeft] = useState<number>(60 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [sessions, setSessions] = useState<StreamTimerSession[]>(() =>
    loadStreamTimerSessions(stream.id)
  );
  const noticeTimerRef = useRef<number | null>(null);
  const focusShield = useFocusShield(isRunning);

  const activePreset =
    TIMER_PRESETS.find((p) => p.id === presetId) ?? TIMER_PRESETS[2];

  useEffect(() => {
    setSelectedSubject(stream.subjects[0].name);
    setSessions(loadStreamTimerSessions(stream.id));
  }, [stream]);

  useEffect(() => {
    saveStreamTimerSessions(stream.id, sessions);
  }, [stream.id, sessions]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const recordCompletedSession = (preset: TimerPresetOption, subj: string) => {
    if (preset.id === 'break5') return;
    const entry: StreamTimerSession = {
      id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      streamId: stream.id,
      subjectName: subj,
      presetLabel: preset.label,
      minutes: preset.minutes,
      completedAtISO: new Date().toISOString(),
    };
    setSessions((prev) => [entry, ...prev]);
    onActivity();
  };

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          playCompletionTone();
          recordCompletedSession(activePreset, selectedSubject);
          setNotice(
            `${activePreset.label} complete for ${selectedSubject}! Logged to your ${stream.shortName} study history.`
          );
          if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
          noticeTimerRef.current = window.setTimeout(() => setNotice(null), 9000);
          return activePreset.minutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, activePreset, selectedSubject, stream.shortName]);

  const handleSelectPreset = (preset: TimerPresetOption) => {
    setPresetId(preset.id);
    setIsRunning(false);
    setNotice(null);
    setSecondsLeft(preset.minutes * 60);
  };

  const totalSeconds = activePreset.minutes * 60;
  const elapsedPct = Math.min(
    100,
    Math.max(0, Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100))
  );

  const hours = Math.floor(secondsLeft / 3600);
  const mins = Math.floor((secondsLeft % 3600) / 60);
  const secs = secondsLeft % 60;
  const formattedTime =
    hours > 0
      ? `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
      : `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const totalFocusedMinutes = useMemo(
    () => sessions.reduce((acc, s) => acc + s.minutes, 0),
    [sessions]
  );

  const ringRadius = 92;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - elapsedPct / 100);

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A1222] dark:text-[#E5C158]">
              {stream.shortName} Board 2027 · Pomodoro, Exam Clock &amp; Focus Shield
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-[#1F080C] dark:text-[#FBF5E9]">
              Board Focus Timer
            </h1>
            <p className="text-xs sm:text-sm text-[#5C3B40] dark:text-[#D5BFA8]">
              Simulate full 3-hour CBSE Board papers, 1.5-hr PYQ drills, or 25-min Pomodoros protected by Focus Shield.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => void focusShield.toggleShield()}
              className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                focusShield.shieldActive
                  ? 'border-emerald-600 bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
                  : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#1F080C] dark:text-[#FBF5E9]'
              }`}
            >
              {focusShield.shieldActive ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              <span>{focusShield.shieldActive ? 'Focus Shield Active' : 'Enable Focus Shield'}</span>
            </button>

            <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] px-4 py-2 text-left sm:text-right">
              <div className="text-[10px] uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8]">
                Logged Focus
              </div>
              <div className="font-mono tabular-nums text-lg font-bold text-[#7A1222] dark:text-[#E5C158]">
                {Math.floor(totalFocusedMinutes / 60)}h {totalFocusedMinutes % 60}m
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Timer Console */}
        <section className="lg:col-span-7 rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-5 sm:p-6 space-y-6">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {TIMER_PRESETS.map((preset) => {
              const active = preset.id === presetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                      : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#5C3B40] dark:text-[#D5BFA8]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C3B40] dark:text-[#D5BFA8]">
              <span>Active {stream.shortName} Subject</span>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                <Shield className="w-3.5 h-3.5 text-[#7A1222] dark:text-[#E5C158]" />
                Tab Switches: {focusShield.distractions}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {stream.subjects.map((subj) => {
                const active = selectedSubject === subj.name;
                return (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={() => setSelectedSubject(subj.name)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222]/10 dark:bg-[#D4AF37]/15 text-[#7A1222] dark:text-[#E5C158]'
                        : 'border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2]/70 dark:bg-[#160306]/70 text-[#5C3B40] dark:text-[#D5BFA8]'
                    }`}
                  >
                    {subj.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Circular Ring Clock */}
          <div className="flex flex-col items-center justify-center py-2">
            <div className="relative w-56 h-56 sm:w-64 sm:h-64">
              <svg viewBox="0 0 216 216" className="w-full h-full -rotate-90">
                <circle
                  cx="108"
                  cy="108"
                  r={ringRadius}
                  fill="none"
                  strokeWidth="8"
                  className="stroke-[#EFE5D7] dark:stroke-[#3A0A12]"
                />
                <circle
                  cx="108"
                  cy="108"
                  r={ringRadius}
                  fill="none"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                  className="stroke-[#7A1222] dark:stroke-[#E5C158] transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7A1222] dark:text-[#E5C158]">
                  {selectedSubject}
                </span>
                <span className="mt-1 font-mono tabular-nums text-4xl sm:text-5xl font-bold tracking-tight text-[#1F080C] dark:text-[#FBF5E9]">
                  {formattedTime}
                </span>
                <span className="mt-1.5 text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                  {activePreset.label}
                </span>
              </div>
            </div>
            <p className="mt-2 text-xs text-center text-[#5C3B40] dark:text-[#D5BFA8]">
              {activePreset.detail}
            </p>
          </div>

          {focusShield.lastAlertMessage && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{focusShield.lastAlertMessage}</span>
              </div>
              <button
                type="button"
                onClick={focusShield.dismissAlert}
                className="font-bold underline shrink-0 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {notice && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              className="min-h-[46px] sm:col-span-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-sm font-bold transition-colors cursor-pointer"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isRunning ? 'Pause Session' : 'Start Focus Session'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setNotice(null);
                setSecondsLeft(activePreset.minutes * 60);
              }}
              className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] text-[#1F080C] dark:text-[#FBF5E9] text-sm font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          </div>
        </section>

        {/* Stream Focus Session History */}
        <section className="lg:col-span-5 rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#7A1222] dark:text-[#E5C158]" />
                <h2 className="text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                  {stream.shortName} Study Log
                </h2>
              </div>

              {sessions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSessions([])}
                  className="text-xs font-semibold text-rose-700 dark:text-rose-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear Log</span>
                </button>
              )}
            </div>

            {sessions.length === 0 ? (
              <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2]/60 dark:bg-[#160306]/70 p-6 text-center space-y-2">
                <Timer className="w-7 h-7 mx-auto text-[#7A1222] dark:text-[#E5C158] opacity-75" />
                <p className="text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
                  No completed sessions logged yet
                </p>
                <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                  Finish a Pomodoro, 60-min PYQ sprint, or 3-hour Board simulation to automatically build your {stream.shortName} focus log.
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {sessions.map((s) => (
                  <div
                    key={s.id}
                    className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2]/60 dark:bg-[#160306]/70 px-3.5 py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#1F080C] dark:text-[#FBF5E9] truncate">
                        {s.subjectName}
                      </div>
                      <div className="text-[11px] text-[#5C3B40] dark:text-[#D5BFA8]">
                        {s.presetLabel} ·{' '}
                        {new Date(s.completedAtISO).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                    <span className="font-mono tabular-nums text-xs font-bold text-[#7A1222] dark:text-[#E5C158] shrink-0">
                      +{s.minutes}m
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              if (activePreset.id === 'break5') return;
              recordCompletedSession(activePreset, selectedSubject);
              setNotice(`Manually logged ${activePreset.minutes}m for ${selectedSubject}.`);
            }}
            disabled={activePreset.id === 'break5'}
            className="min-h-[42px] w-full rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] disabled:opacity-40 text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] transition-colors cursor-pointer"
          >
            + Log Offline {activePreset.minutes}m Session ({selectedSubject})
          </button>
        </section>
      </div>
    </div>
  );
}
