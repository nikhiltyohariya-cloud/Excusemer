import { Dispatch, SetStateAction, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  Flame,
  Moon,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Settings2,
  Sun,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import {
  CustomExamDate,
  PlannerSlot,
  PlannerState,
  PlannerSubjectId,
} from '../../types';
import {
  DEFAULT_START_DATE_ISO,
  PLANNER_SUBJECTS,
  PLANNER_SUBJECT_ORDER,
  addDays,
  formatReadableDate,
  formatShortWeekday,
  formatWeekday,
  generateDefault60DaySchedule,
  hasHistoryPolSciConflict,
  parseLocalDate,
  toLocalDateISO,
} from '../../data/plannerSyllabus';
import {
  createDefaultPlannerState,
  loadPlannerState,
  savePlannerState,
} from '../../utils/plannerStorage';
import { PlannerSlotCard } from './PlannerSlotCard';

type PhaseFilter = 'all' | '1' | '2';
type StatusFilter = 'all' | 'pending' | 'completed';
type PrintScope = 'week' | 'all';

const WEEK_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

interface StudyPlannerWorkspaceProps {
  state?: PlannerState;
  setState?: Dispatch<SetStateAction<PlannerState>>;
}

export function StudyPlannerWorkspace({
  state: externalState,
  setState: externalSetState,
}: StudyPlannerWorkspaceProps = {}) {
  const [internalState, setInternalState] = useState<PlannerState>(() =>
    loadPlannerState()
  );
  const state = externalState ?? internalState;
  const setState = externalSetState ?? setInternalState;

  // UI filters & controls
  const [activeWeek, setActiveWeek] = useState<number | 'all'>(1);
  const [subjectFilter, setSubjectFilter] = useState<PlannerSubjectId | 'all'>('all');
  const [phaseFilter, setPhaseFilter] = useState<PhaseFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Inline Settings & Confirmations (no window.confirm/alert)
  const [showSettings, setShowSettings] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [printScope, setPrintScope] = useState<PrintScope>('week');

  // Add custom exam form
  const [newExamLabel, setNewExamLabel] = useState('');
  const [newExamDate, setNewExamDate] = useState('2027-01-20');

  const dayCardRefs = useRef<Record<number, HTMLElement | null>>({});

  // Persist automatically to localStorage when used standalone
  useEffect(() => {
    if (!externalState) {
      savePlannerState(internalState);
    }
  }, [externalState, internalState]);

  // Real local "today" date
  const todayDate = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);
  const todayISO = toLocalDateISO(todayDate);

  // Map each day (1..60) to its exact computed Date
  const dayDates = useMemo(() => {
    return state.days.map((d) => addDays(state.startDateISO, d.dayNumber - 1));
  }, [state.days, state.startDateISO]);

  // Determine Today's Focus Day (exact match if inside 60-day range, else Day 1 if upcoming or Day 60 if passed)
  const focusDayInfo = useMemo(() => {
    const start = parseLocalDate(state.startDateISO);
    const diffDays = Math.round(
      (todayDate.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diffDays < 0) {
      return {
        day: state.days[0],
        date: dayDates[0],
        relation: 'upcoming' as const,
        daysUntilStart: Math.abs(diffDays),
      };
    }
    if (diffDays >= 60) {
      return {
        day: state.days[59],
        date: dayDates[59],
        relation: 'completed' as const,
        daysUntilStart: 0,
      };
    }
    return {
      day: state.days[diffDays],
      date: dayDates[diffDays],
      relation: 'today' as const,
      daysUntilStart: 0,
    };
  }, [state.days, state.startDateISO, todayDate, dayDates]);

  // Keep initial activeWeek aligned to focusDay's week on mount only
  const initializedWeekRef = useRef(false);
  useEffect(() => {
    if (!initializedWeekRef.current) {
      initializedWeekRef.current = true;
      setActiveWeek(focusDayInfo.day.weekNumber);
    }
  }, [focusDayInfo.day.weekNumber]);

  // Nearest upcoming exam countdown
  const nextExamInfo = useMemo(() => {
    const sorted = [...state.examDates]
      .map((exam) => {
        const dt = parseLocalDate(exam.dateISO);
        const daysLeft = Math.ceil(
          (dt.getTime() - todayDate.getTime()) / (1000 * 60 * 60 * 24)
        );
        return { ...exam, dt, daysLeft };
      })
      .sort((a, b) => a.dt.getTime() - b.dt.getTime());

    const upcoming = sorted.find((e) => e.daysLeft >= 0) ?? sorted[sorted.length - 1] ?? null;
    return { upcoming, allSorted: sorted };
  }, [state.examDates, todayDate]);

  // Overall syllabus metrics + per-subject progress + study streak
  const metrics = useMemo(() => {
    let totalSlots = 0;
    let completedSlots = 0;
    let completedDays = 0;
    let phase1Total = 0;
    let phase1Done = 0;
    let phase2Total = 0;
    let phase2Done = 0;
    let conflictCount = 0;

    const perSubject: Record<PlannerSubjectId, { total: number; done: number }> = {
      his: { total: 0, done: 0 },
      pol: { total: 0, done: 0 },
      geo: { total: 0, done: 0 },
      eng: { total: 0, done: 0 },
      pe: { total: 0, done: 0 },
    };

    for (const day of state.days) {
      if (hasHistoryPolSciConflict(day)) conflictCount++;
      const s0Done = day.slots[0].completed;
      const s1Done = day.slots[1].completed;
      if (s0Done && s1Done) completedDays++;

      for (const slot of day.slots) {
        totalSlots++;
        perSubject[slot.subjectId].total++;
        if (day.phase === 1) phase1Total++;
        else phase2Total++;

        if (slot.completed) {
          completedSlots++;
          perSubject[slot.subjectId].done++;
          if (day.phase === 1) phase1Done++;
          else phase2Done++;
        }
      }
    }

    // Calculate active daily study streak:
    // Count consecutive active schedule days ending at the latest day that has at least 1 completed slot
    // (or anchored at today's focus day if completed).
    let currentStreak = 0;
    let bestStreak = 0;
    let running = 0;
    let lastDoneIdx = -1;

    state.days.forEach((day, idx) => {
      const hasProgress = day.slots[0].completed || day.slots[1].completed;
      if (hasProgress) {
        running += 1;
        lastDoneIdx = idx;
        if (running > bestStreak) bestStreak = running;
      } else {
        running = 0;
      }
    });

    if (lastDoneIdx >= 0) {
      let cursor = lastDoneIdx;
      while (
        cursor >= 0 &&
        (state.days[cursor].slots[0].completed || state.days[cursor].slots[1].completed)
      ) {
        currentStreak += 1;
        cursor -= 1;
      }
    }

    const overallPct = totalSlots > 0 ? Math.round((completedSlots / totalSlots) * 100) : 0;

    return {
      totalSlots,
      completedSlots,
      completedDays,
      overallPct,
      phase1Total,
      phase1Done,
      phase2Total,
      phase2Done,
      currentStreak,
      bestStreak,
      conflictCount,
      perSubject,
    };
  }, [state.days]);

  // Handlers
  const handleToggleSlotComplete = (dayNumber: number, slotNumber: 1 | 2) => {
    setState((prev) => ({
      ...prev,
      days: prev.days.map((day) => {
        if (day.dayNumber !== dayNumber) return day;
        const idx = slotNumber === 1 ? 0 : 1;
        const nextSlots: [PlannerSlot, PlannerSlot] = [...day.slots] as [
          PlannerSlot,
          PlannerSlot,
        ];
        const nextCompleted = !nextSlots[idx].completed;
        nextSlots[idx] = {
          ...nextSlots[idx],
          completed: nextCompleted,
          completedAt: nextCompleted ? new Date().toISOString() : undefined,
        };
        return { ...day, slots: nextSlots };
      }),
    }));
  };

  const handleUpdateSlot = (
    dayNumber: number,
    slotNumber: 1 | 2,
    patch: Partial<PlannerSlot>
  ) => {
    setState((prev) => ({
      ...prev,
      days: prev.days.map((day) => {
        if (day.dayNumber !== dayNumber) return day;
        const idx = slotNumber === 1 ? 0 : 1;
        const nextSlots: [PlannerSlot, PlannerSlot] = [...day.slots] as [
          PlannerSlot,
          PlannerSlot,
        ];
        nextSlots[idx] = { ...nextSlots[idx], ...patch };
        return { ...day, slots: nextSlots };
      }),
    }));
  };

  const handleToggleSlot2Mode = () => {
    setState((prev) => ({
      ...prev,
      slot2Mode: prev.slot2Mode === 'night' ? 'morning' : 'night',
    }));
  };

  const handleChangeStartDate = (nextStartISO: string) => {
    if (!nextStartISO) return;
    setState((prev) => {
      // Regenerate weekday-aligned schedule for the new start date while preserving completion flags by dayNumber/slotNumber
      const regenerated = generateDefault60DaySchedule(nextStartISO);
      const merged = regenerated.map((newDay, idx) => {
        const oldDay = prev.days[idx];
        if (!oldDay) return newDay;
        return {
          ...newDay,
          slots: [
            { ...newDay.slots[0], completed: oldDay.slots[0].completed },
            { ...newDay.slots[1], completed: oldDay.slots[1].completed },
          ] as [PlannerSlot, PlannerSlot],
        };
      });
      return {
        ...prev,
        startDateISO: nextStartISO,
        days: merged,
      };
    });
  };

  const handleAddCustomExam = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newExamLabel.trim();
    if (!label || !newExamDate) return;
    const item: CustomExamDate = {
      id: `custom-${Date.now()}`,
      label,
      dateISO: newExamDate,
    };
    setState((prev) => ({
      ...prev,
      examDates: [...prev.examDates, item],
    }));
    setNewExamLabel('');
  };

  const handleRemoveExamDate = (id: string) => {
    setState((prev) => ({
      ...prev,
      examDates: prev.examDates.filter((e) => e.id !== id),
    }));
  };

  const handleResetToDefault = () => {
    setState(createDefaultPlannerState(DEFAULT_START_DATE_ISO));
    setConfirmReset(false);
    setSubjectFilter('all');
    setPhaseFilter('all');
    setStatusFilter('all');
    setSearchQuery('');
    setActiveWeek(1);
  };

  const handleJumpToToday = () => {
    setSubjectFilter('all');
    setPhaseFilter('all');
    setStatusFilter('all');
    setSearchQuery('');
    setActiveWeek(focusDayInfo.day.weekNumber);
    window.setTimeout(() => {
      const el = dayCardRefs.current[focusDayInfo.day.dayNumber];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
  };

  const handlePrint = (scope: PrintScope) => {
    setPrintScope(scope);
    window.setTimeout(() => {
      window.print();
    }, 60);
  };

  // Filtered 60-day schedule list
  const filteredDays = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.days
      .map((day, idx) => ({ day, date: dayDates[idx] }))
      .filter(({ day }) => {
        if (activeWeek !== 'all' && day.weekNumber !== activeWeek) return false;
        if (phaseFilter !== 'all' && String(day.phase) !== phaseFilter) return false;

        if (subjectFilter !== 'all') {
          const matchesSubj =
            day.slots[0].subjectId === subjectFilter ||
            day.slots[1].subjectId === subjectFilter;
          if (!matchesSubj) return false;
        }

        if (statusFilter === 'completed') {
          if (!day.slots[0].completed && !day.slots[1].completed) return false;
        } else if (statusFilter === 'pending') {
          if (day.slots[0].completed && day.slots[1].completed) return false;
        }

        if (q) {
          const haystack = [
            `day ${day.dayNumber}`,
            day.slots[0].topic,
            day.slots[0].bookTag,
            day.slots[0].notes,
            PLANNER_SUBJECTS[day.slots[0].subjectId].name,
            day.slots[1].topic,
            day.slots[1].bookTag,
            day.slots[1].notes,
            PLANNER_SUBJECTS[day.slots[1].subjectId].name,
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }

        return true;
      });
  }, [
    state.days,
    dayDates,
    activeWeek,
    phaseFilter,
    subjectFilter,
    statusFilter,
    searchQuery,
  ]);

  const printableDays = useMemo(() => {
    const all = state.days.map((day, idx) => ({ day, date: dayDates[idx] }));
    if (printScope === 'all' || activeWeek === 'all') return all;
    return all.filter(({ day }) => day.weekNumber === activeWeek);
  }, [state.days, dayDates, printScope, activeWeek]);

  const hasActiveFilters =
    subjectFilter !== 'all' || phaseFilter !== 'all' || statusFilter !== 'all' || searchQuery.trim().length > 0;

  const slot2LabelShort =
    state.slot2Mode === 'night' ? '10:00 PM – 12:00 AM' : '10:00 AM – 12:00 PM';

  const endDate = dayDates[dayDates.length - 1];

  return (
    <div className="space-y-8">
      {/* Screen Workspace (hidden during timetable print) */}
      <div className="no-print space-y-7">
        {/* Top Header & Action Controls */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>CBSE Class 12 Arts · 2026–27 Syllabus</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {formatReadableDate(dayDates[0])} – {formatReadableDate(endDate)}
              </span>
              <span aria-hidden="true">·</span>
              <span>Zero History + Pol. Science Overlap</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              Day-Wise Board Study Planner
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              60-day structured timetable pairing 2 focused 2-hour slots daily across History, Political Science, Geography, English Elective, and Physical Education.
            </p>
          </div>

          {/* Primary Utility Bar */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* One-Click Slot 2 Time Toggle */}
            <button
              type="button"
              onClick={handleToggleSlot2Mode}
              title="Toggle Slot 2 between Night (10 PM–12 AM) and Morning (10 AM–12 PM)"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              {state.slot2Mode === 'night' ? (
                <Moon className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              )}
              <span className="font-mono tabular-nums">Slot 2: {slot2LabelShort}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowSettings((s) => !s)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                showSettings
                  ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200'
                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Settings2 className="w-3.5 h-3.5" />
              Dates &amp; Exams
            </button>

            <button
              type="button"
              onClick={() => handlePrint('week')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print {activeWeek === 'all' ? 'All' : `Week ${activeWeek}`}
            </button>

            <button
              type="button"
              onClick={() => handlePrint('all')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              PDF Full 60 Days
            </button>
          </div>
        </section>

        {/* Expandable Settings Drawer: Start Date, Custom Exam Dates & Reset */}
        {showSettings && (
          <section
            aria-label="Schedule and exam date settings"
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5"
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Schedule Start Date &amp; Exam Dates
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Adjust Day 1 or add custom pre-board and mock dates. All edits auto-save locally.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                aria-label="Close settings"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Start Date & Reset Column */}
              <div className="lg:col-span-4 space-y-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Day 1 Start Date (60-Day Span)
                  </span>
                  <input
                    type="date"
                    value={state.startDateISO}
                    onChange={(e) => handleChangeStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    Day 60 ends on {formatReadableDate(endDate)} ({formatShortWeekday(endDate)})
                  </span>
                </label>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Reset Planner Data
                  </span>
                  {confirmReset ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetToDefault}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium cursor-pointer"
                      >
                        Confirm Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-rose-400 dark:hover:border-rose-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-rose-700 dark:hover:text-rose-300 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset to Default Syllabus
                    </button>
                  )}
                </div>
              </div>

              {/* Custom Exam Dates Column */}
              <div className="lg:col-span-8 space-y-3">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Upcoming Board &amp; Custom Exam Dates ({state.examDates.length})
                </div>

                <form
                  onSubmit={handleAddCustomExam}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
                >
                  <input
                    type="text"
                    value={newExamLabel}
                    onChange={(e) => setNewExamLabel(e.target.value)}
                    placeholder="e.g., History Pre-Board II or Practical Exam"
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <input
                    type="date"
                    value={newExamDate}
                    onChange={(e) => setNewExamDate(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Exam
                  </button>
                </form>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {nextExamInfo.allSorted.map((exam) => (
                    <div
                      key={exam.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-slate-900 dark:text-slate-100 truncate">
                          {exam.label}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {formatReadableDate(exam.dt)} ·{' '}
                          {exam.daysLeft >= 0 ? `${exam.daysLeft}d left` : 'Completed'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveExamDate(exam.id)}
                        aria-label={`Remove ${exam.label}`}
                        className="p-1 rounded text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Top Dashboard KPIs (4 Clean Metric Cards) */}
        <section
          aria-label="Study progress overview"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {/* KPI 1: Today's Date & Phase Indicator */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Today &amp; Active Phase</span>
              <Calendar className="w-4 h-4 text-slate-400" />
            </div>
            <div className="font-mono text-lg font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
              {formatReadableDate(todayDate)}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center justify-between gap-2">
              <span>{formatWeekday(todayDate)}</span>
              <span className="font-medium text-blue-700 dark:text-blue-400 tabular-nums">
                {focusDayInfo.day.phase === 1
                  ? 'Phase 1 · Full Syllabus'
                  : 'Phase 2 · Revision'}
              </span>
            </div>
          </div>

          {/* KPI 2: Nearest Exam Countdown */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Next Board Exam</span>
              <CalendarClock className="w-4 h-4 text-slate-400" />
            </div>
            <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
              {nextExamInfo.upcoming
                ? nextExamInfo.upcoming.daysLeft >= 0
                  ? `${nextExamInfo.upcoming.daysLeft} Days`
                  : 'Completed'
                : 'Not Set'}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 truncate">
              {nextExamInfo.upcoming
                ? `${nextExamInfo.upcoming.label} · ${formatReadableDate(nextExamInfo.upcoming.dt)}`
                : 'Add exam dates in Settings'}
            </div>
          </div>

          {/* KPI 3: Overall Syllabus Completion */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Overall Syllabus Completion</span>
              <CheckCircle2 className="w-4 h-4 text-slate-400" />
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
                {metrics.overallPct}%
              </span>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {metrics.completedSlots}/{metrics.totalSlots} slots
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-700 dark:bg-blue-500 transition-all duration-300"
                style={{ width: `${metrics.overallPct}%` }}
              />
            </div>
          </div>

          {/* KPI 4: Daily Study Streak & Phase Breakdown */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Daily Study Streak</span>
              <Flame className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
                {metrics.currentStreak} {metrics.currentStreak === 1 ? 'Day' : 'Days'}
              </span>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {metrics.completedDays}/60 full days
              </span>
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 font-mono tabular-nums">
              P1: {metrics.phase1Done}/{metrics.phase1Total} · P2: {metrics.phase2Done}/
              {metrics.phase2Total}
            </div>
          </div>
        </section>

        {/* Subject Progress Tracker (All 5 Subjects) */}
        <section
          aria-labelledby="subject-progress-heading"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="subject-progress-heading"
              className="text-sm font-semibold text-slate-900 dark:text-slate-100"
            >
              Subject Progress Tracker
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Click any subject to filter the 60-day schedule
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {PLANNER_SUBJECT_ORDER.map((subjId) => {
              const meta = PLANNER_SUBJECTS[subjId];
              const stat = metrics.perSubject[subjId];
              const pct = stat.total > 0 ? Math.round((stat.done / stat.total) * 100) : 0;
              const isFiltered = subjectFilter === subjId;

              return (
                <button
                  key={subjId}
                  type="button"
                  onClick={() =>
                    setSubjectFilter((prev) => (prev === subjId ? 'all' : subjId))
                  }
                  className={`text-left rounded-lg border p-3.5 space-y-2.5 transition-colors cursor-pointer ${
                    isFiltered
                      ? `border-slate-900 dark:border-blue-400 bg-slate-50 dark:bg-slate-800/70 ring-2 ${meta.ringClass}`
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold whitespace-nowrap ${meta.pillClass}`}
                    >
                      {meta.shortName}
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      {pct}%
                    </span>
                  </div>

                  <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${meta.barClass}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    <span>Code {meta.code}</span>
                    <span>
                      {stat.done}/{stat.total} slots
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Pinned Today's Focus Card */}
        <section
          aria-labelledby="todays-focus-heading"
          className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Target className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                <span className="font-semibold text-blue-700 dark:text-blue-400">
                  {focusDayInfo.relation === 'today'
                    ? "Today's Focus"
                    : focusDayInfo.relation === 'upcoming'
                      ? `Up Next · Starts in ${focusDayInfo.daysUntilStart} ${focusDayInfo.daysUntilStart === 1 ? 'Day' : 'Days'}`
                      : 'Final Scheduled Day'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  Day {focusDayInfo.day.dayNumber} of 60 · Week {focusDayInfo.day.weekNumber}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {focusDayInfo.day.phase === 1
                    ? 'Phase 1: Full Syllabus'
                    : 'Phase 2: Intensive Revision'}
                </span>
              </div>
              <h2
                id="todays-focus-heading"
                className="font-display text-xl sm:text-2xl font-semibold text-slate-900 dark:text-slate-50"
              >
                {formatWeekday(focusDayInfo.date)}, {formatReadableDate(focusDayInfo.date)}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {hasHistoryPolSciConflict(focusDayInfo.day) && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 text-xs font-medium">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  Avoid pairing History &amp; Political Science on the same day
                </span>
              )}
              <button
                type="button"
                onClick={handleJumpToToday}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-medium text-slate-800 dark:text-slate-100 whitespace-nowrap cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5" />
                Jump to Day {focusDayInfo.day.dayNumber}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {focusDayInfo.day.slots.map((slot) => (
              <PlannerSlotCard
                key={slot.id}
                slot={slot}
                slot2Mode={state.slot2Mode}
                emphasized
                onToggleComplete={() =>
                  handleToggleSlotComplete(focusDayInfo.day.dayNumber, slot.slotNumber)
                }
                onUpdateSlot={(patch) =>
                  handleUpdateSlot(focusDayInfo.day.dayNumber, slot.slotNumber, patch)
                }
              />
            ))}
          </div>
        </section>

        {/* Full 60-Day Schedule Section: Week 1–9 Tabs + Filters + Day Cards */}
        <section aria-labelledby="schedule-list-heading" className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h2
                id="schedule-list-heading"
                className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-50"
              >
                60-Day Timetable
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Phase 1 (Days 1–42): 100% NCERT Syllabus Coverage · Phase 2 (Days 43–60): Intensive Revision, Map Drills &amp; Full PYQ Papers
              </p>
            </div>

            <div className="flex items-center gap-2">
              {metrics.conflictCount > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 text-xs font-medium">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {metrics.conflictCount}{' '}
                  {metrics.conflictCount === 1 ? 'day has' : 'days have'} History + Pol. Sci overlap
                </span>
              )}
              <button
                type="button"
                onClick={handleJumpToToday}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium whitespace-nowrap cursor-pointer"
              >
                <Target className="w-3.5 h-3.5" />
                Jump to Today
              </button>
            </div>
          </div>

          {/* Week 1–9 Tabs + All 60 Days */}
          <div
            role="tablist"
            aria-label="Filter schedule by week"
            className="flex items-center gap-1.5 overflow-x-auto pb-1"
          >
            {WEEK_OPTIONS.map((wk) => {
              const isPhase2 = wk >= 7;
              const isActive = activeWeek === wk;
              return (
                <button
                  key={wk}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveWeek(wk)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    isActive
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-blue-500 dark:bg-blue-600'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  Week {wk}{' '}
                  <span className="opacity-70 font-mono text-[10px]">
                    {isPhase2 ? 'P2' : 'P1'}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              role="tab"
              aria-selected={activeWeek === 'all'}
              onClick={() => setActiveWeek('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                activeWeek === 'all'
                  ? 'border-slate-900 bg-slate-900 text-white dark:border-blue-500 dark:bg-blue-600'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              All 60 Days
            </button>
          </div>

          {/* Filters Row: Subject, Phase, Status, Search */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by subject"
                value={subjectFilter}
                onChange={(e) =>
                  setSubjectFilter(e.target.value as PlannerSubjectId | 'all')
                }
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                <option value="all">All 5 Subjects</option>
                {PLANNER_SUBJECT_ORDER.map((id) => (
                  <option key={id} value={id}>
                    {PLANNER_SUBJECTS[id].name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by study phase"
                value={phaseFilter}
                onChange={(e) => setPhaseFilter(e.target.value as PhaseFilter)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                <option value="all">All Phases (Days 1–60)</option>
                <option value="1">Phase 1: Syllabus (Days 1–42)</option>
                <option value="2">Phase 2: Revision (Days 43–60)</option>
              </select>

              <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'pending', label: 'Pending' },
                    { id: 'completed', label: 'Completed' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStatusFilter(item.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      statusFilter === item.id
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search chapter, book, or notes..."
                  aria-label="Search study schedule"
                  className="w-full pl-8 pr-8 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSubjectFilter('all');
                    setPhaseFilter('all');
                    setStatusFilter('all');
                    setSearchQuery('');
                  }}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 whitespace-nowrap cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Day-Wise Cards List */}
          {filteredDays.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center space-y-2.5">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                No scheduled days match your current filter selection.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveWeek('all');
                  setSubjectFilter('all');
                  setPhaseFilter('all');
                  setStatusFilter('all');
                  setSearchQuery('');
                }}
                className="px-3.5 py-1.5 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-xs font-medium cursor-pointer"
              >
                Show All 60 Days
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredDays.map(({ day, date }) => {
                const dateISO = toLocalDateISO(date);
                const isToday = dateISO === todayISO;
                const isConflict = hasHistoryPolSciConflict(day);
                const doneCount =
                  (day.slots[0].completed ? 1 : 0) + (day.slots[1].completed ? 1 : 0);

                return (
                  <article
                    key={day.dayNumber}
                    ref={(el) => {
                      dayCardRefs.current[day.dayNumber] = el;
                    }}
                    className={`rounded-xl border p-4 sm:p-5 space-y-3.5 transition-colors ${
                      isToday
                        ? 'border-blue-600 dark:border-blue-500 bg-blue-50/25 dark:bg-blue-950/15'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                    }`}
                  >
                    {/* Day Header Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                          Day {day.dayNumber}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                          ·
                        </span>
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                          {formatWeekday(date)}, {formatReadableDate(date)}
                        </span>
                        {isToday && (
                          <span className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                            (Today)
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 text-xs">
                        {isConflict && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 text-[11px] font-medium">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            Avoid pairing History &amp; Political Science on the same day
                          </span>
                        )}

                        <span className="text-slate-500 dark:text-slate-400 font-mono text-[11px] tabular-nums">
                          Week {day.weekNumber} ·{' '}
                          {day.phase === 1 ? 'Phase 1' : 'Phase 2'}
                        </span>

                        <span
                          className={`font-mono text-[11px] font-semibold tabular-nums ${
                            doneCount === 2
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : doneCount === 1
                                ? 'text-blue-700 dark:text-blue-400'
                                : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {doneCount}/2 Done
                        </span>
                      </div>
                    </div>

                    {/* Two Daily Study Slots */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                      {day.slots.map((slot) => (
                        <PlannerSlotCard
                          key={slot.id}
                          slot={slot}
                          slot2Mode={state.slot2Mode}
                          onToggleComplete={() =>
                            handleToggleSlotComplete(day.dayNumber, slot.slotNumber)
                          }
                          onUpdateSlot={(patch) =>
                            handleUpdateSlot(day.dayNumber, slot.slotNumber, patch)
                          }
                        />
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Dedicated Clean Print / PDF Timetable Sheet */}
      <div className="hidden print-only print-container print-monochrome">
        <div className="border-b-2 border-slate-900 pb-3 mb-4 flex items-end justify-between">
          <div>
            <h1 className="font-display text-xl font-bold">
              Day-Wise Board Study Planner — CBSE Class 12 Arts (2026–27)
            </h1>
            <p className="text-xs mt-0.5">
              {printScope === 'all' || activeWeek === 'all'
                ? `Complete 60-Day Schedule (${formatReadableDate(dayDates[0])} – ${formatReadableDate(endDate)})`
                : `Week ${activeWeek} Timetable`}
              {' · '}Slot 1: 3:00 PM – 5:00 PM · Slot 2: {slot2LabelShort}
            </p>
          </div>
          <div className="font-mono text-xs text-right tabular-nums">
            Progress: {metrics.completedSlots}/{metrics.totalSlots} ({metrics.overallPct}%)
          </div>
        </div>

        <table className="w-full border-collapse text-[10pt]">
          <thead>
            <tr className="border-b-2 border-slate-900 text-left">
              <th className="py-1.5 pr-2 font-semibold w-16">Day</th>
              <th className="py-1.5 pr-2 font-semibold w-28">Date</th>
              <th className="py-1.5 pr-2 font-semibold">
                Slot 1 (3:00 PM – 5:00 PM)
              </th>
              <th className="py-1.5 font-semibold">
                Slot 2 ({slot2LabelShort})
              </th>
            </tr>
          </thead>
          <tbody>
            {printableDays.map(({ day, date }) => {
              const s1 = day.slots[0];
              const s2 = day.slots[1];
              return (
                <tr
                  key={day.dayNumber}
                  className="border-b border-slate-300 align-top print-avoid-break"
                >
                  <td className="py-2 pr-2 font-mono font-semibold tabular-nums whitespace-nowrap">
                    D{day.dayNumber} (P{day.phase})
                  </td>
                  <td className="py-2 pr-2 font-mono text-xs whitespace-nowrap">
                    {formatShortWeekday(date)}, {formatReadableDate(date)}
                  </td>
                  <td className="py-2 pr-3">
                    <div className="font-semibold">
                      [{s1.completed ? '✓' : ' '}] {PLANNER_SUBJECTS[s1.subjectId].name} —{' '}
                      {s1.topic}
                    </div>
                    <div className="text-xs">{s1.bookTag}</div>
                    {s1.notes && <div className="text-xs italic">Note: {s1.notes}</div>}
                  </td>
                  <td className="py-2">
                    <div className="font-semibold">
                      [{s2.completed ? '✓' : ' '}] {PLANNER_SUBJECTS[s2.subjectId].name} —{' '}
                      {s2.topic}
                    </div>
                    <div className="text-xs">{s2.bookTag}</div>
                    {s2.notes && <div className="text-xs italic">Note: {s2.notes}</div>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
