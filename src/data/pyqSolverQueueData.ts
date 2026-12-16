import { PreBoardPhase, STREAMS, StreamId } from './multiStreamData';

export type PyqTargetMode = 'Full 3-Hr Paper' | '2-PYQ Timed Drill';

export interface PyqExtraSetSlot {
  slotKey: string;
  setNumber: 2 | 3;
  label: string;
  suggestedFileName: string;
}

export interface DailyPyqQueueItem {
  id: string;
  streamId: StreamId;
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

// Exact 18 History PYQ filenames from the user's archive mapped to their exact dates
export const HISTORY_EXACT_QUEUE: { dateISO: string; filename: string }[] = [
  { dateISO: '2026-12-18', filename: '2385-1_61-1-1_History.pdf' },
  { dateISO: '2026-12-20', filename: '2386-1_61-2-1_History.pdf' },
  { dateISO: '2026-12-22', filename: '61-3-1_History.pdf' },
  { dateISO: '2026-12-24', filename: '61-4-1_History.pdf' },
  { dateISO: '2026-12-26', filename: '61-5-1_History.pdf' },
  { dateISO: '2026-12-28', filename: '61-1-1 (History).pdf' },
  { dateISO: '2026-12-30', filename: '61-2-1 (History).pdf' },
  { dateISO: '2027-01-01', filename: '61-4-1_HISTORY.pdf' },
  { dateISO: '2027-01-03', filename: '61-5-1_HISTORY.pdf' },
  { dateISO: '2027-01-15', filename: '61-6-1_HISTORY.pdf' },
  { dateISO: '2027-01-17', filename: '61-7-1_HISTORY.pdf' },
  { dateISO: '2027-01-19', filename: '61-1-1_History.pdf' },
  { dateISO: '2027-01-21', filename: '61-2-1_History.pdf' },
  { dateISO: '2027-01-23', filename: '61-3-1_History.pdf' },
  { dateISO: '2027-01-25', filename: '61-1-1 History.pdf' },
  { dateISO: '2027-01-27', filename: '61-2-1 History.pdf' },
  { dateISO: '2027-01-29', filename: '61-3-1 History.pdf' },
  { dateISO: '2027-01-31', filename: '61-4-1 History.pdf' },
];

function deriveExtraSetFilename(baseFilename: string, setNum: 2 | 3): string {
  // Replace `-1` before `_` / ` (` / ` ` with `-2` or `-3` cleanly
  if (/-\d(?=[_ (\.]|$)/.test(baseFilename)) {
    return baseFilename.replace(/-1(?=[_ (\.]|$)/, `-${setNum}`);
  }
  return baseFilename.replace(/\.pdf$/i, ` Set-${setNum}.pdf`);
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
    // Primary PYQ assignment for the day from Slot 1 (or Slot 2 if Slot 1 is exam morning debrief or secondary)
    const primarySubjectName = day.slots[0].subject;
    const subjDef = findSubjectDef(streamId, primarySubjectName);

    setCounters[subjDef.id] = (setCounters[subjDef.id] ?? 0) + 1;
    const setNum = setCounters[subjDef.id];

    const exactHistoryFile =
      streamId === 'arts' && subjDef.id === 'his'
        ? historyMap.get(day.dateISO)
        : undefined;

    const assignedLabel =
      exactHistoryFile ?? `${subjDef.shortName} PYQ Set ${setNum}.pdf`;

    const isSprintDrill = day.phase === 1 && !exactHistoryFile && setNum % 2 === 0;
    const targetMode: PyqTargetMode =
      day.phase === 1 && !day.isExamDay && isSprintDrill
        ? '2-PYQ Timed Drill'
        : 'Full 3-Hr Paper';

    const itemId = `pyq-${streamId}-${day.dateISO}-${subjDef.id}`;

    const extraSets: PyqExtraSetSlot[] | undefined =
      streamId === 'arts' && subjDef.id === 'his'
        ? [
            {
              slotKey: `${itemId}-set2`,
              setNumber: 2,
              label: `Set 2 (${deriveExtraSetFilename(assignedLabel, 2)})`,
              suggestedFileName: deriveExtraSetFilename(assignedLabel, 2),
            },
            {
              slotKey: `${itemId}-set3`,
              setNumber: 3,
              label: `Set 3 (${deriveExtraSetFilename(assignedLabel, 3)})`,
              suggestedFileName: deriveExtraSetFilename(assignedLabel, 3),
            },
          ]
        : undefined;

    queue.push({
      id: itemId,
      streamId,
      dateISO: day.dateISO,
      dateShort: day.dateShort,
      weekday: day.weekday,
      dayNumber: day.dayNumber,
      phase: day.phase,
      subjectId: subjDef.id,
      subjectName: subjDef.name,
      subjectCode: subjDef.code,
      paperCodeOrFilename: assignedLabel,
      targetMode,
      defaultDurationMinutes: targetMode === 'Full 3-Hr Paper' ? 180 : 90,
      defaultMaxMarks: subjDef.defaultMaxMarks,
      extraSets,
    });

    // Also pre-create matching slots for secondary subjects in Phase 1 (Dec 18–Jan 4)
    // so Pol Sci, Geography, English Elective, and Physical Education all have ample sets ready
    if (day.phase === 1) {
      const secondarySubjectName = day.slots[1].subject;
      if (secondarySubjectName !== primarySubjectName) {
        const secDef = findSubjectDef(streamId, secondarySubjectName);
        setCounters[secDef.id] = (setCounters[secDef.id] ?? 0) + 1;
        const secSetNum = setCounters[secDef.id];
        const secId = `pyq-${streamId}-${day.dateISO}-${secDef.id}-s2`;
        queue.push({
          id: secId,
          streamId,
          dateISO: day.dateISO,
          dateShort: day.dateShort,
          weekday: day.weekday,
          dayNumber: day.dayNumber,
          phase: day.phase,
          subjectId: secDef.id,
          subjectName: secDef.name,
          subjectCode: secDef.code,
          paperCodeOrFilename: `${secDef.shortName} PYQ Set ${secSetNum}.pdf`,
          targetMode: '2-PYQ Timed Drill',
          defaultDurationMinutes: 90,
          defaultMaxMarks: secDef.defaultMaxMarks,
        });
      }
    }
  }

  return queue;
}
