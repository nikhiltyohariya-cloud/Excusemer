import { PreBoardPhase, STREAMS, StreamId } from './multiStreamData';

export type PyqTargetMode = 'Full 3-Hr Paper' | '90-Min PYQ Sprint';
export type PyqSessionTime = 'early' | 'morning' | 'afternoon' | 'evening' | 'night';

export interface PyqTimeWindowMeta {
  id: PyqSessionTime;
  label: string;
  shortLabel: string;
  defaultWindow: string;
  nightShiftWindow?: string;
}

export const DAILY_FIVE_PYQ_WINDOWS: PyqTimeWindowMeta[] = [
  {
    id: 'early',
    label: 'Early Morning',
    shortLabel: 'Early (7:00 AM)',
    defaultWindow: '07:00 AM – 08:30 AM',
  },
  {
    id: 'morning',
    label: 'Mid-Morning',
    shortLabel: 'Morning (10:00 AM)',
    defaultWindow: '10:00 AM – 11:30 AM',
    nightShiftWindow: '10:00 PM – 11:30 PM',
  },
  {
    id: 'afternoon',
    label: 'Afternoon',
    shortLabel: 'Afternoon (1:30 PM)',
    defaultWindow: '01:30 PM – 03:00 PM',
  },
  {
    id: 'evening',
    label: 'Evening',
    shortLabel: 'Evening (4:30 PM)',
    defaultWindow: '04:30 PM – 06:00 PM',
  },
  {
    id: 'night',
    label: 'Night Review',
    shortLabel: 'Night (8:30 PM)',
    defaultWindow: '08:30 PM – 10:00 PM',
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

// Exact History PYQ identifiers mapped to key History sprint dates starting Dec 25, 2026
export const HISTORY_EXACT_QUEUE: { dateISO: string; filename: string }[] = [
  { dateISO: '2026-12-25', filename: '2385-1_61-1-1_History' },
  { dateISO: '2026-12-27', filename: '2386-1_61-2-1_History' },
  { dateISO: '2026-12-29', filename: '61-3-1_History' },
  { dateISO: '2026-12-31', filename: '61-4-1_HISTORY' },
  { dateISO: '2027-01-02', filename: '61-5-1_HISTORY' },
  { dateISO: '2027-01-06', filename: '61-1-1 (History)' },
  { dateISO: '2027-01-07', filename: '61-2-1 (History)' },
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

const SUBJECT_SEED_OFFSETS: Record<string, number> = {
  his: 0,
  geo: 17,
  eng: 31,
  pol: 43,
  pe: 59,
};

function deriveExtraSetFilename(baseName: string, setNum: 2 | 3): string {
  const clean = baseName.replace(/\.pdf$/i, '').trim();
  if (/-\d(?=[_ (]|$)/.test(clean)) {
    return clean.replace(/-1(?=[_ (]|$)/, `-${setNum}`);
  }
  return `${clean} Set-${setNum}`;
}

// Arrange all 5 Arts subjects across the 5 daily windows with balanced spacing:
// Heavy theory papers (History & Pol Sci) are separated (Early Morning vs Evening),
// while Geography, English Elective, and Physical Education rotate cleanly through Mid-Morning, Afternoon, and Night.
// On exam days, that day's exam subject moves to Early Morning (7:00 AM warm-up).
function orderSubjectsForDay(
  dayNumber: number,
  examSubjectToday?: string
): string[] {
  const threeMidSubjects = ['geo', 'eng', 'pe'];
  const rot = (dayNumber - 1) % 3;
  const rotatedMid = [
    threeMidSubjects[rot % 3],
    threeMidSubjects[(rot + 1) % 3],
    threeMidSubjects[(rot + 2) % 3],
  ];

  // Base balanced layout: [early: his, morning: rotatedMid[0], afternoon: rotatedMid[1], evening: pol, night: rotatedMid[2]]
  const baseOrder = ['his', rotatedMid[0], rotatedMid[1], 'pol', rotatedMid[2]];

  if (!examSubjectToday) return baseOrder;

  const examName = examSubjectToday.toLowerCase();
  const examId = examName.includes('history')
    ? 'his'
    : examName.includes('political')
    ? 'pol'
    : examName.includes('geography')
    ? 'geo'
    : examName.includes('english')
    ? 'eng'
    : examName.includes('physical')
    ? 'pe'
    : null;

  if (!examId) return baseOrder;
  return [examId, ...baseOrder.filter((id) => id !== examId)];
}

export function buildDailyPyqQueue(streamId: StreamId): DailyPyqQueueItem[] {
  const stream = STREAMS[streamId];
  const historyMap = new Map(HISTORY_EXACT_QUEUE.map((h) => [h.dateISO, h.filename]));
  const subjMap = new Map(stream.subjects.map((s) => [s.id, s]));
  const setCounters: Record<string, number> = {};
  const queue: DailyPyqQueueItem[] = [];

  for (const day of stream.days) {
    const orderedSubjectIds = orderSubjectsForDay(day.dayNumber, day.examSubjectToday);

    orderedSubjectIds.forEach((subjectId, slotIdx) => {
      const subj = subjMap.get(subjectId) ?? stream.subjects[slotIdx % stream.subjects.length];
      const windowMeta = DAILY_FIVE_PYQ_WINDOWS[slotIdx];

      setCounters[subj.id] = (setCounters[subj.id] ?? 0) + 1;
      const setNum = setCounters[subj.id];

      const exactHistory = subj.id === 'his' ? historyMap.get(day.dateISO) : undefined;
      const paperTitle =
        exactHistory ?? `${subj.shortName} PYQ Set ${setNum}`;
      const itemId = `pyq-${streamId}-${day.dateISO}-${subj.id}`;

      const isFocusFullCandidate =
        day.phase === 3 && !day.isExamDay && slotIdx === 1;
      const targetMode: PyqTargetMode = isFocusFullCandidate
        ? 'Full 3-Hr Paper'
        : '90-Min PYQ Sprint';

      const extraSets: PyqExtraSetSlot[] | undefined =
        exactHistory
          ? [
              {
                slotKey: `${itemId}-set2`,
                setNumber: 2,
                label: `Set 2 (${deriveExtraSetFilename(paperTitle, 2)})`,
                suggestedFileName: deriveExtraSetFilename(paperTitle, 2),
              },
              {
                slotKey: `${itemId}-set3`,
                setNumber: 3,
                label: `Set 3 (${deriveExtraSetFilename(paperTitle, 3)})`,
                suggestedFileName: deriveExtraSetFilename(paperTitle, 3),
              },
            ]
          : undefined;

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
        setSeed: Math.max(1, day.dayNumber + (SUBJECT_SEED_OFFSETS[subj.id] ?? slotIdx * 13)),
        paperCodeOrFilename: paperTitle,
        targetMode,
        defaultDurationMinutes: targetMode === 'Full 3-Hr Paper' ? 180 : 90,
        defaultMaxMarks: subj.defaultMaxMarks,
        extraSets,
      });
    });
  }

  return queue;
}
