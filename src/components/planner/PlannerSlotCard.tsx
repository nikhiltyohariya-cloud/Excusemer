import { useState } from 'react';
import {
  Check,
  Clock,
  Pencil,
  Save,
  StickyNote,
  Timer,
  X,
} from 'lucide-react';
import { PlannerSlot, PlannerSubjectId, Slot2TimeMode } from '../../types';
import {
  PLANNER_SUBJECTS,
  PLANNER_SUBJECT_ORDER,
} from '../../data/plannerSyllabus';
import { SlotTimer } from './SlotTimer';

interface PlannerSlotCardProps {
  slot: PlannerSlot;
  slot2Mode: Slot2TimeMode;
  emphasized?: boolean;
  onToggleComplete: () => void;
  onUpdateSlot: (updated: Partial<PlannerSlot>) => void;
}

export function PlannerSlotCard({
  slot,
  slot2Mode,
  emphasized = false,
  onToggleComplete,
  onUpdateSlot,
}: PlannerSlotCardProps) {
  const [editing, setEditing] = useState(false);
  const [showTimer, setShowTimer] = useState(false);

  const [draftSubject, setDraftSubject] = useState<PlannerSubjectId>(slot.subjectId);
  const [draftTopic, setDraftTopic] = useState(slot.topic);
  const [draftBookTag, setDraftBookTag] = useState(slot.bookTag);
  const [draftNotes, setDraftNotes] = useState(slot.notes);

  const subject = PLANNER_SUBJECTS[slot.subjectId];
  const timeWindow =
    slot.slotNumber === 1
      ? '3:00 PM – 5:00 PM (2 Hrs)'
      : slot2Mode === 'night'
        ? '10:00 PM – 12:00 AM (2 Hrs)'
        : '10:00 AM – 12:00 PM (2 Hrs)';

  const openEditor = () => {
    setDraftSubject(slot.subjectId);
    setDraftTopic(slot.topic);
    setDraftBookTag(slot.bookTag);
    setDraftNotes(slot.notes);
    setEditing(true);
  };

  const handleSaveEdit = () => {
    const cleanTopic = draftTopic.trim() || slot.topic;
    onUpdateSlot({
      subjectId: draftSubject,
      topic: cleanTopic,
      bookTag: draftBookTag.trim(),
      notes: draftNotes.trim(),
    });
    setEditing(false);
  };

  return (
    <div
      className={`rounded-lg border p-3.5 sm:p-4 transition-colors ${
        slot.completed
          ? 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40'
          : emphasized
            ? 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
      }`}
    >
      {/* Top Row: Time Window + Subject Soft Pill + Book Tag */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold whitespace-nowrap ${subject.pillClass}`}
          >
            {subject.name}
          </span>
          {slot.bookTag && (
            <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[210px]">
              {slot.bookTag}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap shrink-0">
          <Clock className="w-3 h-3 shrink-0" />
          <span>
            Slot {slot.slotNumber} · {timeWindow}
          </span>
        </div>
      </div>

      {/* Main Content or Inline Editor */}
      {editing ? (
        <div className="space-y-3 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                Subject
              </span>
              <select
                value={draftSubject}
                onChange={(e) => setDraftSubject(e.target.value as PlannerSubjectId)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {PLANNER_SUBJECT_ORDER.map((id) => (
                  <option key={id} value={id}>
                    {PLANNER_SUBJECTS[id].name} ({PLANNER_SUBJECTS[id].code})
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                Book / Section Tag
              </span>
              <input
                type="text"
                value={draftBookTag}
                onChange={(e) => setDraftBookTag(e.target.value)}
                placeholder="e.g., Themes Part II"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
              Chapter / Topic Target
            </span>
            <input
              type="text"
              value={draftTopic}
              onChange={(e) => setDraftTopic(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
              Personal Study Notes (optional)
            </span>
            <textarea
              rows={2}
              value={draftNotes}
              onChange={(e) => setDraftNotes(e.target.value)}
              placeholder="Add key NCERT page numbers, PYQ targets, or reminders..."
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 resize-none"
            />
          </label>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveEdit}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save Slot
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-start gap-3">
            {/* Completion Checkbox */}
            <button
              type="button"
              role="checkbox"
              aria-checked={slot.completed}
              aria-label={`Mark "${slot.topic}" as ${slot.completed ? 'pending' : 'completed'}`}
              onClick={onToggleComplete}
              className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                slot.completed
                  ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500'
                  : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 hover:border-blue-600 dark:hover:border-blue-400'
              }`}
            >
              {slot.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
            </button>

            <div className="flex-1 min-w-0 space-y-1">
              <p
                className={`text-sm font-medium leading-snug ${
                  slot.completed
                    ? 'line-through text-slate-400 dark:text-slate-500'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {slot.topic}
              </p>

              {slot.notes && (
                <p className="flex items-start gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                  <StickyNote className="w-3.5 h-3.5 mt-0.5 text-slate-400 shrink-0" />
                  <span>{slot.notes}</span>
                </p>
              )}
            </div>
          </div>

          {/* Slot Action Footer */}
          <div className="no-print flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {slot.completed ? 'Completed' : 'Pending'}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowTimer((prev) => !prev)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  showTimer
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent'
                }`}
              >
                <Timer className="w-3.5 h-3.5" />
                {showTimer ? 'Hide Timer' : '2h Timer'}
              </button>

              <button
                type="button"
                onClick={openEditor}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit
              </button>
            </div>
          </div>

          {showTimer && (
            <SlotTimer
              slotLabel={`Slot ${slot.slotNumber}: ${slot.topic}`}
              onCompleteSession={() => {
                if (!slot.completed) onToggleComplete();
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
