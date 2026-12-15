import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  formatShortDate,
  PreBoardDay,
  VVV_SUBJECT_MAP,
  VVV_SUBJECTS,
  VvvSubjectId,
} from '../../data/preboard2Data';
import { getLocalTodayISO } from '../../utils/vvvStorage';

interface PreBoard2PlannerWorkspaceProps {
  days: PreBoardDay[];
  onToggleTask: (dayNumber: number, taskId: string) => void;
  onAddCustomTask: (
    dayNumber: number,
    subjectId: VvvSubjectId,
    title: string,
    targetMinutes: number
  ) => void;
  onDeleteTask: (dayNumber: number, taskId: string) => void;
  onUpdateDayNote: (dayNumber: number, note: string) => void;
  onResetPlanner: () => void;
}

export function PreBoard2PlannerWorkspace({
  days,
  onToggleTask,
  onAddCustomTask,
  onDeleteTask,
  onUpdateDayNote,
  onResetPlanner,
}: PreBoard2PlannerWorkspaceProps) {
  const todayISO = getLocalTodayISO();

  const initialDayNum = useMemo(() => {
    const match = days.find((d) => d.dateISO === todayISO);
    if (match) return match.dayNumber;
    return 1;
  }, [days, todayISO]);

  const [selectedDayNum, setSelectedDayNum] = useState<number>(initialDayNum);
  const [phaseFilter, setPhaseFilter] = useState<'all' | 1 | 2 | 3>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSubject, setNewSubject] = useState<VvvSubjectId>('his');
  const [newTitle, setNewTitle] = useState('');
  const [newMinutes, setNewMinutes] = useState('45');
  const [confirmReset, setConfirmReset] = useState(false);

  const visibleDays = useMemo(() => {
    if (phaseFilter === 'all') return days;
    return days.filter((d) => d.phase === phaseFilter);
  }, [days, phaseFilter]);

  const selectedDay = useMemo(() => {
    return days.find((d) => d.dayNumber === selectedDayNum) ?? days[0];
  }, [days, selectedDayNum]);

  const overallStats = useMemo(() => {
    let totalTasks = 0;
    let completedTasks = 0;
    let completedDays = 0;
    for (const d of days) {
      totalTasks += d.tasks.length;
      const done = d.tasks.filter((t) => t.completed).length;
      completedTasks += done;
      if (d.tasks.length > 0 && done === d.tasks.length) {
        completedDays += 1;
      }
    }
    return {
      totalTasks,
      completedTasks,
      completedDays,
      pct: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
    };
  }, [days]);

  const hasHistoryPolOverlap = useMemo(() => {
    const subjects = new Set(selectedDay.tasks.map((t) => t.subjectId));
    return subjects.has('his') && subjects.has('pol');
  }, [selectedDay]);

  const selectedDateMeta = formatShortDate(selectedDay.dateISO);
  const dayDoneCount = selectedDay.tasks.filter((t) => t.completed).length;
  const dayMinutesTotal = selectedDay.tasks.reduce((sum, t) => sum + t.targetMinutes, 0);

  const handlePhaseChange = (next: 'all' | 1 | 2 | 3) => {
    setPhaseFilter(next);
    if (next !== 'all') {
      const firstInPhase = days.find((d) => d.phase === next);
      if (firstInPhase && selectedDay.phase !== next) {
        setSelectedDayNum(firstInPhase.dayNumber);
      }
    }
  };

  const handleAddTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newTitle.trim();
    if (!cleaned) return;
    const mins = Math.max(10, Math.min(240, parseInt(newMinutes, 10) || 45));
    onAddCustomTask(selectedDay.dayNumber, newSubject, cleaned, mins);
    setNewTitle('');
    setNewMinutes('45');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Overall Progress */}
      <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#7A1222] dark:text-[#E5C158]">
              Dec 15, 2026 – Jan 13, 2027 · 30-Day Intensive Sprint
            </p>
            <h1 className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-wide text-[#1F080C] dark:text-[#FBF5E9]">
              Pre-Board 2 Planner
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right font-mono tabular-nums">
              <div className="text-sm font-semibold text-[#7A1222] dark:text-[#E5C158]">
                {overallStats.pct}% Complete
              </div>
              <div className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                {overallStats.completedTasks}/{overallStats.totalTasks} tasks ·{' '}
                {overallStats.completedDays}/30 days
              </div>
            </div>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                aria-label="Reset planner progress"
                className="min-w-[42px] min-h-[42px] flex items-center justify-center rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#7A1222] dark:hover:text-[#E5C158] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onResetPlanner();
                    setConfirmReset(false);
                  }}
                  className="min-h-[38px] px-2.5 rounded-lg bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306] text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[38px] px-2.5 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 text-xs text-[#5C3B40] dark:text-[#D5BFA8] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-2 rounded-full bg-[#EFE6D8] dark:bg-[#3B0C14] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#7A1222] dark:bg-[#D4AF37] transition-all duration-300"
            style={{ width: `${overallStats.pct}%` }}
          />
        </div>

        {/* Phase Filter Segmented Control */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {(
            [
              { id: 'all', label: 'All 30 Days' },
              { id: 1, label: 'Phase 1 · Core (Dec 15–30)' },
              { id: 2, label: 'Phase 2 · PYQs (Dec 31–Jan 7)' },
              { id: 3, label: 'Phase 3 · Mocks (Jan 8–13)' },
            ] as const
          ).map((item) => {
            const active = phaseFilter === item.id;
            return (
              <button
                key={String(item.id)}
                type="button"
                onClick={() => handlePhaseChange(item.id)}
                className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306] font-semibold'
                    : 'bg-[#FAF7F2] dark:bg-[#160306] text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Mobile-First Horizontal Date Scroller */}
      <section aria-label="Select sprint day" className="space-y-2">
        <div className="flex items-center justify-between px-1 text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
          <span>Swipe or tap a date to inspect tasks</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedDayNum((n) => Math.max(1, n - 1))}
              disabled={selectedDay.dayNumber === 1}
              aria-label="Previous day"
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSelectedDayNum((n) => Math.min(30, n + 1))}
              disabled={selectedDay.dayNumber === 30}
              aria-label="Next day"
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] disabled:opacity-35 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {visibleDays.map((day) => {
            const meta = formatShortDate(day.dateISO);
            const done = day.tasks.filter((t) => t.completed).length;
            const allDone = day.tasks.length > 0 && done === day.tasks.length;
            const isSelected = day.dayNumber === selectedDay.dayNumber;
            const isToday = day.dateISO === todayISO;

            return (
              <button
                key={day.dayNumber}
                type="button"
                onClick={() => setSelectedDayNum(day.dayNumber)}
                className={`min-w-[72px] min-h-[76px] px-2.5 py-2 rounded-xl border flex flex-col items-center justify-between shrink-0 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#7A1222] border-[#7A1222] dark:bg-[#D4AF37] dark:border-[#D4AF37] text-white dark:text-[#160306]'
                    : allDone
                      ? 'bg-emerald-600/10 border-emerald-600/35 text-[#1F080C] dark:text-[#FBF5E9]'
                      : 'bg-white dark:bg-[#24060B] border-[#E5D8C5] dark:border-[#D4AF37]/20 text-[#1F080C] dark:text-[#FBF5E9] hover:border-[#7A1222]/50 dark:hover:border-[#D4AF37]/50'
                }`}
              >
                <span
                  className={`text-[10px] font-medium ${
                    isSelected
                      ? 'text-white/85 dark:text-[#160306]/80'
                      : 'text-[#5C3B40] dark:text-[#D5BFA8]'
                  }`}
                >
                  {meta.weekday} · {meta.monthShort}
                </span>
                <span className="font-mono tabular-nums text-lg font-bold leading-none">
                  {meta.dayNum}
                </span>
                <span
                  className={`font-mono tabular-nums text-[10px] font-semibold ${
                    isSelected
                      ? 'text-white dark:text-[#160306]'
                      : allDone
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : isToday
                          ? 'text-[#7A1222] dark:text-[#E5C158]'
                          : 'text-[#5C3B40] dark:text-[#D5BFA8]'
                  }`}
                >
                  {allDone ? 'Done' : isToday ? 'Today' : `${done}/${day.tasks.length}`}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Selected Day Split (Desktop 2-Column, Mobile Stacked) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 8 Cols: Selected Day Task Checklist */}
        <div className="lg:col-span-8 rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E5D8C5] dark:border-[#D4AF37]/20">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#7A1222] dark:text-[#E5C158] font-medium">
                <Calendar className="w-3.5 h-3.5" />
                <span>Day {selectedDay.dayNumber} of 30</span>
                <span aria-hidden="true">·</span>
                <span>{selectedDateMeta.fullLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedDay.phaseTitle}</span>
              </div>
              <h2 className="mt-1.5 font-display text-lg sm:text-xl font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
                {selectedDay.focusHeading}
              </h2>
              <p className="mt-1 text-xs font-mono tabular-nums text-[#5C3B40] dark:text-[#D5BFA8]">
                {dayDoneCount}/{selectedDay.tasks.length} tasks done · Planned study load:{' '}
                {(dayMinutesTotal / 60).toFixed(1)} hrs
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Task</span>
            </button>
          </div>

          {hasHistoryPolOverlap && (
            <div className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 flex items-center gap-2.5 text-xs text-amber-800 dark:text-amber-300">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                Avoid pairing History &amp; Political Science on the same day to prevent memory overlap.
              </span>
            </div>
          )}

          {showAddForm && (
            <form
              onSubmit={handleAddTaskSubmit}
              className="mt-4 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] p-4 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-4">
                  <label className="block text-xs font-medium text-[#5C3B40] dark:text-[#D5BFA8] mb-1">
                    Subject
                  </label>
                  <select
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value as VvvSubjectId)}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] text-sm text-[#1F080C] dark:text-[#FBF5E9]"
                  >
                    {VVV_SUBJECTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-6">
                  <label className="block text-xs font-medium text-[#5C3B40] dark:text-[#D5BFA8] mb-1">
                    Chapter / PYQ Goal
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Revise Harappan Map Sites + 10 MCQs"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] text-sm text-[#1F080C] dark:text-[#FBF5E9]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#5C3B40] dark:text-[#D5BFA8] mb-1">
                    Minutes
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={240}
                    value={newMinutes}
                    onChange={(e) => setNewMinutes(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] text-sm font-mono text-[#1F080C] dark:text-[#FBF5E9]"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="min-h-[40px] px-3.5 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 text-xs text-[#5C3B40] dark:text-[#D5BFA8] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-4 rounded-lg bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306] text-xs font-semibold cursor-pointer"
                >
                  Save Task
                </button>
              </div>
            </form>
          )}

          {/* Task Rows */}
          <div className="mt-2 divide-y divide-[#EFE6D8] dark:divide-[#D4AF37]/15">
            {selectedDay.tasks.map((task) => {
              const subj = VVV_SUBJECT_MAP[task.subjectId];
              return (
                <div
                  key={task.id}
                  className="py-4 flex items-start justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onToggleTask(selectedDay.dayNumber, task.id)}
                    className="flex items-start gap-3.5 text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <span
                      className={`mt-0.5 w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        task.completed
                          ? 'bg-[#7A1222] border-[#7A1222] dark:bg-[#D4AF37] dark:border-[#D4AF37] text-white dark:text-[#160306]'
                          : 'border-[#C9B79C] dark:border-[#D4AF37]/45'
                      }`}
                    >
                      {task.completed && <Check className="w-4 h-4" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-medium leading-snug ${
                          task.completed
                            ? 'line-through text-[#8A6D71] dark:text-[#9A8174]'
                            : 'text-[#1F080C] dark:text-[#FBF5E9]'
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                        <span className="font-semibold text-[#7A1222] dark:text-[#E5C158]">
                          {subj.name}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{task.slotLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{task.targetMinutes} min</span>
                      </div>
                    </div>
                  </button>

                  {selectedDay.tasks.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteTask(selectedDay.dayNumber, task.id)}
                      aria-label={`Remove task ${task.title}`}
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#8A6D71] dark:text-[#9A8174] hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 4 Cols: Daily Revision Notes & Subject Separation Guide */}
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-5 sm:p-6 space-y-3">
            <h3 className="font-display text-base font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
              Day {selectedDay.dayNumber} Reflection &amp; Weak Spots
            </h3>
            <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
              Jot down dates, articles, map errors, or doubts to revise before Jan 14. Auto-saved locally.
            </p>
            <textarea
              rows={5}
              value={selectedDay.note}
              onChange={(e) => onUpdateDayNote(selectedDay.dayNumber, e.target.value)}
              placeholder="Write tricky dates, missed MCQs, or revision reminders for this day..."
              className="w-full rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] p-3.5 text-sm text-[#1F080C] dark:text-[#FBF5E9] placeholder:text-[#8A6D71] dark:placeholder:text-[#8E7466] focus:outline-none focus:ring-2 focus:ring-[#D4AF37] resize-y"
            />
          </div>

          <div className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-5 sm:p-6 space-y-3">
            <h3 className="font-display text-base font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
              Sprint Architecture
            </h3>
            <div className="space-y-2.5 text-xs text-[#5C3B40] dark:text-[#D5BFA8] leading-relaxed">
              <p>
                <strong className="text-[#1F080C] dark:text-[#FBF5E9]">Dec 15 – Dec 30:</strong>{' '}
                Full NCERT chapter coverage across History, Pol. Science, Geography, English &amp; PE.
              </p>
              <p>
                <strong className="text-[#1F080C] dark:text-[#FBF5E9]">Dec 31 – Jan 7:</strong>{' '}
                Chapterwise PYQs, History/Geography Map drills, and Political Science cartoons.
              </p>
              <p>
                <strong className="text-[#1F080C] dark:text-[#FBF5E9]">Jan 8 – Jan 13:</strong>{' '}
                5 Full-Length timed 3-hour Pre-Board Mocks + final calm error-log consolidation.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
