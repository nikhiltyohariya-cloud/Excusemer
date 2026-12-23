import { PreBoardPhase, STREAMS, StreamId } from './multiStreamData';

export type PyqTargetMode = 'Full 3-Hr Paper' | '2-PYQ Timed Drill';
export type PyqSessionTime = 'morning' | 'evening';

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
  sessionLabel: 'Morning PYQ' | 'Evening PYQ';
  dateISO: string;
  dateShort: string;
  weekday: string;
  dayNumber: number;
  phase: PreBoardPhase;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  paperCodeOrFilename: string;
  targetMode: PyqTargetMode;
  defaultDurationMinutes: 180 | 90;
  defaultMaxMarks: 70 | 80;
  extraSets?: PyqExtraSetSlot[];
}

// Exact History PYQ identifiers mapped to History dates starting Jan 1, 2027
export const HISTORY_EXACT_QUEUE: { dateISO: string; filename: string }[] = [
  { dateISO: '2027-01-01', filename: '61-4-1_HISTORY' },
  { dateISO: '2027-01-03', filename: '61-5-1_HISTORY' },
  { dateISO: '2027-01-06', filename: '2385-1_61-1-1_History' },
  { dateISO: '2027-01-07', filename: '2386-1_61-2-1_History' },
  { dateISO: '2027-01-15', filename: '61-6-1_HISTORY' },
  { dateISO: '2027-01-17', filename: '61-7-1_HISTORY' },
  { dateISO: '2027-01-19', filename: '61-1-1_History' },
  { dateISO: '2027-01-21', filename: '61-2-1_History' },
  { dateISO: '2027-01-23', filename: '61-3-1_History' },
  { dateISO: '2027-01-25', filename: '61-1-1 History' },
  { dateISO: '2027-01-27', filename: '61-2-1 History' },
  { dateISO: '2027-01-29', filename: '61-3-1 History' },
  { dateISO: '2027-01-31', filename: '61-4-1 History' },
];

function deriveExtraSetFilename(baseName: string, setNum: 2 | 3): string {
  const clean = baseName.replace(/\.pdf$/i, '').trim();
  if (/-\d(?=[_ (]|$)/.test(clean)) {
    return clean.replace(/-1(?=[_ (]|$)/, `-${setNum}`);
  }
  return `${clean} Set-${setNum}`;
}

function findSubjectDef(streamId: StreamId, subjectName: string) {
  const stream = STREAMS[streamId];
  return (
    stream.subjects.find(
      (s) => s.name.toLowerCase() === subjectName.toLowerCase()
    ) ?? stream.subjects[0]
  );
}

export function buildDailyPyqQueue(streamId: StreamId): DailyPyqQueueItem[] {
  const stream = STREAMS[streamId];
  const historyMap = new Map(HISTORY_EXACT_QUEUE.map((h) => [h.dateISO, h.filename]));
  const setCounters: Record<string, number> = {};
  const queue: DailyPyqQueueItem[] = [];

  for (const day of stream.days) {
    // 1. MORNING PYQ (Slot 1)
    const morningSubjectName = day.slots[0].subject;
    const morningSubj = findSubjectDef(streamId, morningSubjectName);
    setCounters[morningSubj.id] = (setCounters[morningSubj.id] ?? 0) + 1;
    const morningSetNum = setCounters[morningSubj.id];

    const exactHistoryMorning =
      morningSubj.id === 'his' ? historyMap.get(day.dateISO) : undefined;
    const morningLabel =
      exactHistoryMorning ?? `${morningSubj.shortName} Morning PYQ Set ${morningSetNum}`;
    const morningId = `pyq-${streamId}-${day.dateISO}-${morningSubj.id}-m`;
    const morningMode: PyqTargetMode = day.slots[0].isExamMorning
      ? '2-PYQ Timed Drill'
      : 'Full 3-Hr Paper';

    const morningExtraSets: PyqExtraSetSlot[] | undefined =
      morningSubj.id === 'his'
        ? [
            {
              slotKey: `${morningId}-set2`,
              setNumber: 2,
              label: `Set 2 (${deriveExtraSetFilename(morningLabel, 2)})`,
              suggestedFileName: deriveExtraSetFilename(morningLabel, 2),
            },
            {
              slotKey: `${morningId}-set3`,
              setNumber: 3,
              label: `Set 3 (${deriveExtraSetFilename(morningLabel, 3)})`,
              suggestedFileName: deriveExtraSetFilename(morningLabel, 3),
            },
          ]
        : undefined;

    queue.push({
      id: morningId,
      streamId,
      sessionTime: 'morning',
      sessionLabel: 'Morning PYQ',
      dateISO: day.dateISO,
      dateShort: day.dateShort,
      weekday: day.weekday,
      dayNumber: day.dayNumber,
      phase: day.phase,
      subjectId: morningSubj.id,
      subjectName: morningSubj.name,
      subjectCode: morningSubj.code,
      paperCodeOrFilename: morningLabel,
      targetMode: morningMode,
      defaultDurationMinutes: morningMode === 'Full 3-Hr Paper' ? 180 : 90,
      defaultMaxMarks: morningSubj.defaultMaxMarks,
      extraSets: morningExtraSets,
    });

    // 2. EVENING PYQ (Slot 2) — always generated so every day has 2 PYQs (1 Morning + 1 Evening)
    const eveningSubjectName = day.slots[1].subject;
    const eveningSubj = findSubjectDef(streamId, eveningSubjectName);
    setCounters[eveningSubj.id] = (setCounters[eveningSubj.id] ?? 0) + 1;
    const eveningSetNum = setCounters[eveningSubj.id];

    const eveningLabel = `${eveningSubj.shortName} Evening PYQ Set ${eveningSetNum}`;
    const eveningId = `pyq-${streamId}-${day.dateISO}-${eveningSubj.id}-e`;
    const eveningMode: PyqTargetMode =
      day.phase === 3 && !day.isExamDay ? 'Full 3-Hr Paper' : '2-PYQ Timed Drill';

    queue.push({
      id: eveningId,
      streamId,
      sessionTime: 'evening',
      sessionLabel: 'Evening PYQ',
      dateISO: day.dateISO,
      dateShort: day.dateShort,
      weekday: day.weekday,
      dayNumber: day.dayNumber,
      phase: day.phase,
      subjectId: eveningSubj.id,
      subjectName: eveningSubj.name,
      subjectCode: eveningSubj.code,
      paperCodeOrFilename: eveningLabel,
      targetMode: eveningMode,
      defaultDurationMinutes: eveningMode === 'Full 3-Hr Paper' ? 180 : 90,
      defaultMaxMarks: eveningSubj.defaultMaxMarks,
    });
  }

  return queue;
}
