import {
  PreBoardPhase,
  SLOT_1_DAY_TIME,
  SLOT_1_NIGHT_TIME,
  SLOT_2_TIME,
  STREAMS,
  StreamId,
} from './multiStreamData';

export type PyqTargetMode = 'Full 3-Hr Paper' | '90-Min PYQ Sprint';
export type PyqSessionTime = 'morning' | 'evening';

export interface PyqTimeWindowMeta {
  id: PyqSessionTime;
  label: string;
  shortLabel: string;
  defaultWindow: string;
  nightShiftWindow?: string;
}

export const DAILY_FIVE_PYQ_WINDOWS: PyqTimeWindowMeta[] = [
  {
    id: 'morning',
    label: 'Morning Deep PYQ',
    shortLabel: 'Morning (9:00 AM)',
    defaultWindow: SLOT_1_DAY_TIME,
    nightShiftWindow: SLOT_1_NIGHT_TIME,
  },
  {
    id: 'evening',
    label: 'Evening Drill',
    shortLabel: 'Evening (4:00 PM)',
    defaultWindow: SLOT_2_TIME,
  },
];

export interface PyqExtraSetSlot {
  slotKey: string;
  setNumber: 2 | 3;
  label: string;
  suggestedFileName: string;
}

export interface DailyPyqQueueItem {
  id: string;
  streamId: StreamId;
  sessionTime: PyqSessionTime;
  sessionLabel: string;
  timeWindow: string;
  nightShiftWindow?: string;
  dateISO: string;
  dateShort: string;
  weekday: string;
  dayNumber: number;
  phase: PreBoardPhase;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  setSeed: number;
  paperCodeOrFilename: string;
  targetMode: PyqTargetMode;
  defaultDurationMinutes: 180 | 90;
  defaultMaxMarks: 70 | 80;
  extraSets?: PyqExtraSetSlot[];
}

const SUBJECT_SEED_OFFSETS: Record<string, number> = {
  his: 0,
  geo: 17,
  eng: 31,
  pol: 43,
  pe: 59,
};

function resolveSubjectId(subjectName: string): string {
  const lower = subjectName.toLowerCase();
  if (lower.includes('history')) return 'his';
  if (lower.includes('political')) return 'pol';
  if (lower.includes('geography')) return 'geo';
  if (lower.includes('english')) return 'eng';
  if (lower.includes('physical')) return 'pe';
  return 'his';
}

// Build a practical 2-block-per-day PYQ Solver Queue directly synced to the new
// 95+ PYQ Timetable (Dec 26, 2026 – Mar 27, 2027). No burnout 5-paper days.
export function buildDailyPyqQueue(streamId: StreamId): DailyPyqQueueItem[] {
  const stream = STREAMS[streamId];
  const subjMap = new Map(stream.subjects.map((s) => [s.id, s]));
  const setCounters: Record<string, number> = {};
  const queue: DailyPyqQueueItem[] = [];

  for (const day of stream.days) {
    day.slots.forEach((slot, idx) => {
      const subjectId = resolveSubjectId(slot.subject);
      const subj = subjMap.get(subjectId) ?? stream.subjects[0];
      const windowMeta = DAILY_FIVE_PYQ_WINDOWS[idx === 0 ? 0 : 1];

      setCounters[subj.id] = (setCounters[subj.id] ?? 0) + 1;
      const setNum = setCounters[subj.id];

      const isFullPaperBlock =
        idx === 0 && (day.phase === 2 || day.phase === 3) && !day.isExamDay;
      const targetMode: PyqTargetMode = isFullPaperBlock
        ? 'Full 3-Hr Paper'
        : '90-Min PYQ Sprint';

      const phaseTag =
        day.phase === 1
          ? 'Chapter PYQ'
          : day.phase === 2
          ? 'Full Past Paper'
          : day.phase === 3
          ? 'SQP Polish'
          : 'Gap-Day PYQ';

      const cleanTitle = slot.topic.length > 76 ? `${slot.topic.slice(0, 73)}...` : slot.topic;
      const paperTitle = `${phaseTag} #${setNum} · ${cleanTitle}`;
      const itemId = `pyq95-${streamId}-${day.dateISO}-s${slot.slotIndex}-${subj.id}`;

      queue.push({
        id: itemId,
        streamId,
        sessionTime: windowMeta.id,
        sessionLabel: windowMeta.label,
        timeWindow: windowMeta.defaultWindow,
        nightShiftWindow: windowMeta.nightShiftWindow,
        dateISO: day.dateISO,
        dateShort: day.dateShort,
        weekday: day.weekday,
        dayNumber: day.dayNumber,
        phase: day.phase,
        subjectId: subj.id,
        subjectName: subj.name,
        subjectCode: subj.code,
        setSeed: Math.max(1, day.dayNumber * 2 + idx + (SUBJECT_SEED_OFFSETS[subj.id] ?? 0)),
        paperCodeOrFilename: paperTitle,
        targetMode,
        defaultDurationMinutes: targetMode === 'Full 3-Hr Paper' ? 180 : 90,
        defaultMaxMarks: subj.defaultMaxMarks,
      });
    });
  }

  return queue;
}
