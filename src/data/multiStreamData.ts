export type StreamId = 'arts';

export type PreBoardPhase = 1 | 2 | 3;

export interface StreamExamItem {
  id: string;
  code: string;
  dateISO: string; // '2027-02-18' etc.
  dateLabel: string; // '18 Feb (Thu)'
  timeLabel: string; // '10:30 AM IST'
  subject: string;
  shortSubject: string;
}

export interface StreamSubjectDef {
  id: string;
  code: string;
  name: string;
  shortName: string;
  defaultMaxMarks: 70 | 80;
  defaultTargetPyqs: number;
  chapters: string[];
}

export interface StudySlotSeed {
  slotIndex: 1 | 2;
  subject: string;
  topic: string;
  isExamMorning?: boolean;
}

export interface StreamDaySeed {
  dayNumber: number;
  dateISO: string; // '2027-01-01' .. '2027-03-27'
  dateShort: string; // 'Jan 1'
  weekday: string; // 'Fri'
  phase: PreBoardPhase;
  isExamDay?: boolean;
  examSubjectToday?: string;
  slots: [StudySlotSeed, StudySlotSeed];
}

export interface StreamDefinition {
  id: StreamId;
  name: string;
  shortName: string;
  tagline: string;
  balanceRule: string;
  exams: StreamExamItem[];
  subjects: StreamSubjectDef[];
  days: StreamDaySeed[];
}

export const TIMETABLE_START_DATE = '2026-12-25';

export const SLOT_1_DAY_TIME = '10:00 AM – 12:00 PM';
export const SLOT_1_NIGHT_TIME = '10:00 PM – 12:00 AM';
export const SLOT_2_TIME = '3:00 PM – 5:00 PM';

export const SLOT_CHECKLIST_LABELS = [
  'Rapid NCERT / Notes Revision (1 hr)',
  'Solve Assigned PYQ Set(s) & Marking Scheme',
  'Mistake Analysis & Weak Topic Fix',
] as const;

export const PHASE_META: {
  id: 'all' | PreBoardPhase;
  shortLabel: string;
  fullLabel: string;
  dateRange: string;
}[] = [
  { id: 'all', shortLabel: 'All Days', fullLabel: 'Full Board Timeline', dateRange: 'Dec 25 – Mar 27' },
  {
    id: 1,
    shortLabel: 'Phase 1',
    fullLabel: 'Phase 1: Pre-Board 2 Sprint & 5-Subject Daily PYQs',
    dateRange: 'Dec 25 – Jan 4',
  },
  {
    id: 2,
    shortLabel: 'Phase 2',
    fullLabel: 'Phase 2: Pre-Board 2 Exam Window',
    dateRange: 'Jan 5 – Jan 13',
  },
  {
    id: 3,
    shortLabel: 'Phase 3',
    fullLabel: 'Phase 3: Final Board Full-Paper & Gap-Day Revision',
    dateRange: 'Jan 14 – Mar 27',
  },
];

function buildDateInfo(offset: number): { dateISO: string; dateShort: string; weekday: string } {
  // Dec 25, 2026 = month index 11, day 25 (Friday)
  const dt = new Date(Date.UTC(2026, 11, 25 + offset));
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  const monthShort = dt.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
  const weekday = dt.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
  return {
    dateISO: `${y}-${m}-${d}`,
    dateShort: `${monthShort} ${dt.getUTCDate()}`,
    weekday,
  };
}

interface RawDayEntry {
  phase: PreBoardPhase;
  examSubjectToday?: string;
  slot1: { subject: string; topic: string; isExamMorning?: boolean };
  slot2: { subject: string; topic: string };
}

function hydrateDays(entries: RawDayEntry[]): StreamDaySeed[] {
  return entries.map((entry, idx) => {
    const info = buildDateInfo(idx);
    return {
      dayNumber: idx + 1,
      dateISO: info.dateISO,
      dateShort: info.dateShort,
      weekday: info.weekday,
      phase: entry.phase,
      isExamDay: Boolean(entry.examSubjectToday),
      examSubjectToday: entry.examSubjectToday,
      slots: [
        { slotIndex: 1, ...entry.slot1 },
        { slotIndex: 2, ...entry.slot2 },
      ],
    };
  });
}

// ============================================================================
// CBSE CLASS 12 ARTS (Dec 25, 2026 – Mar 27, 2027 · 93 Days · 5 Subject PYQs/Day)
// Planner deep-focus slots strictly maintain ZERO History + Political Science overlap.
// ============================================================================
const ARTS_PHASE1_AND_2: RawDayEntry[] = [
  // Phase 1: Dec 25, 2026 – Jan 4, 2027 (11 Days)
  {
    // Day 1 — Fri Dec 25
    phase: 1,
    slot1: {
      subject: 'History',
      topic: 'Themes 1–4 Ancient India + Harappan & Mauryan Source Audit (2385-1_61-1-1_History)',
    },
    slot2: {
      subject: 'Physical Education',
      topic: 'Units 1–3 Tournament Fixtures, Knock-Out Byes & Preventive Yoga Asanas',
    },
  },
  {
    // Day 2 — Sat Dec 26
    phase: 1,
    slot1: {
      subject: 'Political Science',
      topic: 'Part A Units 1–3: Bipolarity, Centres of Power & Contemporary South Asia',
    },
    slot2: {
      subject: 'English Elective',
      topic: 'Kaleidoscope Short Stories, Poetry Themes & Applied Grammar Drill',
    },
  },
  {
    // Day 3 — Sun Dec 27
    phase: 1,
    slot1: {
      subject: 'History',
      topic: 'Themes 5–8 Travellers, Bhakti-Sufi & Vijayanagara Architecture (2386-1_61-2-1_History)',
    },
    slot2: {
      subject: 'Geography',
      topic: 'Human Geography Core: Population, Human Development & Primary Activities',
    },
  },
  {
    // Day 4 — Mon Dec 28
    phase: 1,
    slot1: {
      subject: 'Political Science',
      topic: 'Part A Units 4–7: UN Reforms, Security, Environment & Globalisation Cartoons',
    },
    slot2: {
      subject: 'Physical Education',
      topic: 'Units 4–6 CWSN Adaptive PE, Sports Nutrition & SAI Khelo India Fitness Tests',
    },
  },
  {
    // Day 5 — Tue Dec 29
    phase: 1,
    slot1: {
      subject: 'History',
      topic: 'Themes 9–10 Colonial Countryside, Santhal & 1857 Revolt (61-3-1_History)',
    },
    slot2: {
      subject: 'English Elective',
      topic: 'Kaleidoscope Non-Fiction, Drama Extracts & Discursive Essay Structure',
    },
  },
  {
    // Day 6 — Wed Dec 30
    phase: 1,
    slot1: {
      subject: 'Political Science',
      topic: 'Part B Units 1–4: Nation-Building, One-Party Dominance, Planning & Foreign Policy',
    },
    slot2: {
      subject: 'Geography',
      topic: 'Secondary, Tertiary & International Trade + World Ports Map Pinning',
    },
  },
  {
    // Day 7 — Thu Dec 31
    phase: 1,
    slot1: {
      subject: 'History',
      topic: 'Themes 11–12 Gandhi, Partition & Framing the Constitution (61-4-1_HISTORY)',
    },
    slot2: {
      subject: 'Physical Education',
      topic: 'Units 7–10 Physiology, Biomechanics, Psychology & Training Cycles',
    },
  },
  {
    // Day 8 — Fri Jan 1
    phase: 1,
    slot1: {
      subject: 'Political Science',
      topic: 'Part B Units 5–8: Emergency 1975, Regional Aspirations & Coalition Era',
    },
    slot2: {
      subject: 'English Elective',
      topic: 'Novel (A Tiger for Malgudi / Financial Expert) & Editing Grammar Sprint',
    },
  },
  {
    // Day 9 — Sat Jan 2
    phase: 1,
    slot1: {
      subject: 'History',
      topic: 'Chronology, India Map Sites & 8-Mark Value-Point Audit (61-5-1_HISTORY)',
    },
    slot2: {
      subject: 'Geography',
      topic: 'India People & Economy: Population, Settlements & Water/Mineral Resources',
    },
  },
  {
    // Day 10 — Sun Jan 3
    phase: 1,
    slot1: {
      subject: 'History',
      topic: 'Full Themes 1–12 Rapid Source Passage & Case-Based Revision',
    },
    slot2: {
      subject: 'Physical Education',
      topic: 'All 10 Units PE Formulas, Biomechanical Levers & Assertion-Reason Sprint',
    },
  },
  {
    // Day 11 — Mon Jan 4
    phase: 1,
    slot1: {
      subject: 'Geography',
      topic: 'Pre-Board 2 Final Geography Revision: NCERT Tables, Transport & Case Studies',
    },
    slot2: {
      subject: 'Geography',
      topic: 'Pre-Board 2 Eve Rapid Geography India & World Map Verification',
    },
  },

  // Phase 2: Jan 5 – Jan 13, 2027 (9 Days) — Pre-Board 2 Exam Window
  {
    // Day 12 — Tue Jan 5
    phase: 2,
    examSubjectToday: 'Geography',
    slot1: {
      subject: 'Geography',
      topic: 'Pre-Board 2 Exam Morning: Geography (029) + Morning Rapid Map Recap',
      isExamMorning: true,
    },
    slot2: {
      subject: 'History',
      topic: 'Light Post-Exam Revision & History Themes 1–6 Recap (61-1-1 (History))',
    },
  },
  {
    // Day 13 — Wed Jan 6
    phase: 2,
    slot1: {
      subject: 'History',
      topic: 'Next-Day Paper Prep: History Themes 7–12 & Maps Revision (61-2-1 (History))',
    },
    slot2: {
      subject: 'History',
      topic: 'Timed History Audit & 8-Mark Value-Point Checklist',
    },
  },
  {
    // Day 14 — Thu Jan 7
    phase: 2,
    examSubjectToday: 'History',
    slot1: {
      subject: 'History',
      topic: 'Pre-Board 2 Exam Morning: History (027) + Morning Source Key Recap',
      isExamMorning: true,
    },
    slot2: {
      subject: 'Physical Education',
      topic: 'Light Post-Exam Revision & PE Units 1–5 Fixtures Recap',
    },
  },
  {
    // Day 15 — Fri Jan 8
    phase: 2,
    slot1: {
      subject: 'Physical Education',
      topic: 'Next-Day Paper Prep: PE Units 6–10, Tests & Asanas',
    },
    slot2: {
      subject: 'Physical Education',
      topic: 'Rapid Physical Education Assertion-Reason Drill',
    },
  },
  {
    // Day 16 — Sat Jan 9
    phase: 2,
    examSubjectToday: 'Physical Education',
    slot1: {
      subject: 'Physical Education',
      topic: 'Pre-Board 2 Exam Morning: Physical Education (048) + Quick Formula Scan',
      isExamMorning: true,
    },
    slot2: {
      subject: 'Political Science',
      topic: 'Light Post-Exam Revision & World Politics (Part A) Recap',
    },
  },
  {
    // Day 17 — Sun Jan 10
    phase: 2,
    slot1: {
      subject: 'Political Science',
      topic: 'Next-Day Paper Prep: India Politics (Part B), Cartoons & Maps',
    },
    slot2: {
      subject: 'Political Science',
      topic: 'Timed Political Science 6-Mark Outline Review',
    },
  },
  {
    // Day 18 — Mon Jan 11
    phase: 2,
    examSubjectToday: 'Political Science',
    slot1: {
      subject: 'Political Science',
      topic: 'Pre-Board 2 Exam Morning: Political Science (028) + Quick Cartoon Key',
      isExamMorning: true,
    },
    slot2: {
      subject: 'English Elective',
      topic: 'Light Post-Exam Revision & Short Stories/Poetry Recap',
    },
  },
  {
    // Day 19 — Tue Jan 12
    phase: 2,
    slot1: {
      subject: 'English Elective',
      topic: 'Next-Day Paper Prep: Novel, Essays, Grammar Lab & Formats',
    },
    slot2: {
      subject: 'English Elective',
      topic: 'Timed English Elective Word-Limit & Unseen Drill',
    },
  },
  {
    // Day 20 — Wed Jan 13
    phase: 2,
    examSubjectToday: 'English Elective',
    slot1: {
      subject: 'English Elective',
      topic: 'Pre-Board 2 Exam Morning: English Elective (001) + Format Check',
      isExamMorning: true,
    },
    slot2: {
      subject: 'Geography',
      topic: 'Pre-Board 2 Debrief & Final Board Phase 3 Transition',
    },
  },
];

// Build Phase 3 for Arts: Jan 14 (offset 20) through Mar 27 (offset 92) -> 73 days
function buildArtsPhase3(): RawDayEntry[] {
  const entries: RawDayEntry[] = [];
  const startDate = Date.UTC(2026, 11, 25);

  const hisQueuePhase3 = [
    '61-6-1_HISTORY.pdf', // Jan 15
    '61-7-1_HISTORY.pdf', // Jan 17
    '61-1-1_History.pdf', // Jan 19
    '61-2-1_History.pdf', // Jan 21
    '61-3-1_History.pdf', // Jan 23
    '61-1-1 History.pdf', // Jan 25
    '61-2-1 History.pdf', // Jan 27
    '61-3-1 History.pdf', // Jan 29
    '61-4-1 History.pdf', // Jan 31
  ];
  let hisIdx = 0;

  for (let offset = 20; offset <= 92; offset += 1) {
    const dt = new Date(startDate + offset * 86400000);
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const d = String(dt.getUTCDate()).padStart(2, '0');
    const dateISO = `${y}-${m}-${d}`;

    // Official CBSE 2027 Arts Board Exams + Gap-Day Windows
    if (dateISO >= '2027-02-15' && dateISO <= '2027-02-17') {
      entries.push({
        phase: 3,
        slot1: { subject: 'Physical Education', topic: 'PE (048) Board Final Revision: All 10 Units & Fixtures' },
        slot2: { subject: 'Physical Education', topic: 'Physical Education Case Studies & Asanas Paper' },
      });
      continue;
    }
    if (dateISO === '2027-02-18') {
      // offset = 55
      entries.push({
        phase: 3,
        examSubjectToday: 'Physical Education',
        slot1: { subject: 'Physical Education', topic: 'CBSE BOARD EXAM (10:30 AM IST): Physical Education (048)', isExamMorning: true },
        slot2: { subject: 'Geography', topic: 'Gap-Day Reset: Geography (029) Book 1 Chapters 1–4' },
      });
      continue;
    }
    if (dateISO >= '2027-02-19' && dateISO <= '2027-02-24') {
      const gapNum = offset - 55;
      entries.push({
        phase: 3,
        slot1: { subject: 'Geography', topic: `Geography (029) Gap-Day ${gapNum}: NCERT Tables & World/India Maps` },
        slot2: { subject: 'Geography', topic: `Geography Timed Paper Simulation (Gap Set ${gapNum})` },
      });
      continue;
    }
    if (dateISO === '2027-02-25') {
      // offset = 62
      entries.push({
        phase: 3,
        examSubjectToday: 'Geography',
        slot1: { subject: 'Geography', topic: 'CBSE BOARD EXAM (10:30 AM IST): Geography (029)', isExamMorning: true },
        slot2: { subject: 'English Elective', topic: 'Gap-Day Reset: English Elective (001) Stories & Poetry' },
      });
      continue;
    }
    if (dateISO >= '2027-02-26' && dateISO <= '2027-03-04') {
      const gapNum = offset - 62;
      entries.push({
        phase: 3,
        slot1: { subject: 'English Elective', topic: `English Elective (001) Gap-Day ${gapNum}: Kaleidoscope & Grammar` },
        slot2: { subject: 'English Elective', topic: `English Elective Discursive Writing & Novel Paper (Set ${gapNum})` },
      });
      continue;
    }
    if (dateISO === '2027-03-05') {
      // offset = 70
      entries.push({
        phase: 3,
        examSubjectToday: 'English Elective',
        slot1: { subject: 'English Elective', topic: 'CBSE BOARD EXAM (10:30 AM IST): English Elective (001)', isExamMorning: true },
        slot2: { subject: 'Political Science', topic: 'Gap-Day Reset: Political Science (028) World Politics Overview' },
      });
      continue;
    }
    if (dateISO >= '2027-03-06' && dateISO <= '2027-03-18') {
      const gapNum = offset - 70;
      entries.push({
        phase: 3,
        slot1: { subject: 'Political Science', topic: `Political Science (028) Gap-Day ${gapNum}: Part A/B, Cartoons & Maps` },
        slot2: { subject: 'Political Science', topic: `Political Science 6-Mark Value-Point Paper (Gap Set ${gapNum})` },
      });
      continue;
    }
    if (dateISO === '2027-03-19') {
      // offset = 84
      entries.push({
        phase: 3,
        examSubjectToday: 'Political Science',
        slot1: { subject: 'Political Science', topic: 'CBSE BOARD EXAM (10:30 AM IST): Political Science (028)', isExamMorning: true },
        slot2: { subject: 'Political Science', topic: 'Post-Exam Debrief & Final-Subject Transition Rest' },
      });
      continue;
    }
    if (dateISO >= '2027-03-20' && dateISO <= '2027-03-26') {
      const gapNum = offset - 84;
      entries.push({
        phase: 3,
        slot1: { subject: 'History', topic: `History (027) Gap-Day ${gapNum}: All 12 Themes, Sources & Map Sites` },
        slot2: { subject: 'History', topic: `History 8-Mark Value-Point Audit & Timeline Drill (Gap Set ${gapNum})` },
      });
      continue;
    }
    if (dateISO === '2027-03-27') {
      // offset = 92
      entries.push({
        phase: 3,
        examSubjectToday: 'History',
        slot1: { subject: 'History', topic: 'CBSE BOARD EXAM (10:30 AM IST): History (027)', isExamMorning: true },
        slot2: { subject: 'History', topic: 'Board 2027 Final Exam Complete — Post-Exam Answer Archive Review' },
      });
      continue;
    }

    // Jan 14 – Feb 14: alternate History & Political Science deep-focus strictly on separate days
    const dayOfMonth = dt.getUTCDate();
    if (dateISO >= '2027-01-14' && dateISO <= '2027-01-31') {
      if (dayOfMonth % 2 === 1) {
        const assignedFile = hisQueuePhase3[hisIdx] ?? `History Board Mock Set ${hisIdx + 10}`;
        hisIdx += 1;
        const secondarySubj =
          hisIdx % 3 === 1
            ? 'Geography'
            : hisIdx % 3 === 2
            ? 'Physical Education'
            : 'English Elective';
        entries.push({
          phase: 3,
          slot1: { subject: 'History', topic: `History Board PYQ Deep Focus: ${assignedFile.replace(/\.pdf$/i, '')}` },
          slot2: { subject: secondarySubj, topic: `${secondarySubj} PYQ Paper & Marking-Scheme Drill` },
        });
      } else {
        const evenPairIndex = (dayOfMonth - 14) / 2;
        const secondarySubj =
          evenPairIndex % 3 === 0
            ? 'Geography'
            : evenPairIndex % 3 === 1
            ? 'English Elective'
            : 'Physical Education';
        entries.push({
          phase: 3,
          slot1: { subject: 'Political Science', topic: `Political Science Board PYQ Set ${evenPairIndex + 5} (Cartoons & Maps)` },
          slot2: { subject: secondarySubj, topic: `${secondarySubj} PYQ Practice & Weak-Spot Fix` },
        });
      }
    } else {
      // Feb 1 (offset 38) – Feb 14 (offset 51): alternate History and Pol Sci on even/odd offsets
      const febCycle = offset - 38;
      const secondaryCycle = ['Physical Education', 'Geography', 'English Elective'];
      const secondarySubj = secondaryCycle[febCycle % 3];
      if (febCycle % 2 === 0) {
        entries.push({
          phase: 3,
          slot1: { subject: 'History', topic: 'History Board PYQ (Themes, Maps & Sources)' },
          slot2: { subject: secondarySubj, topic: `${secondarySubj} Timed PYQ Simulation` },
        });
      } else {
        entries.push({
          phase: 3,
          slot1: { subject: 'Political Science', topic: 'Political Science Board PYQ (Cartoons & 6-Markers)' },
          slot2: { subject: secondarySubj, topic: `${secondarySubj} Timed PYQ Simulation` },
        });
      }
    }
  }

  return entries;
}

const ARTS_DAYS = hydrateDays([...ARTS_PHASE1_AND_2, ...buildArtsPhase3()]);

export const STREAMS: Record<StreamId, StreamDefinition> = {
  arts: {
    id: 'arts',
    name: 'Arts Board 2027',
    shortName: 'Arts',
    tagline: 'Phy. Edu (048) · Geography (029) · English Elec. (001) · Pol. Science (028) · History (027)',
    balanceRule:
      'Dec 25 Daily 5-Subject PYQ Routine (1 PYQ Set/Subject across 5 adjusted time windows); Planner deep-focus keeps History (027) & Political Science (028) in separate focus slots.',
    exams: [
      { id: 'arts-pe', code: '048', dateISO: '2027-02-18', dateLabel: '18 Feb (Thu)', timeLabel: '10:30 AM IST', subject: 'Physical Education', shortSubject: 'Phy. Edu' },
      { id: 'arts-geo', code: '029', dateISO: '2027-02-25', dateLabel: '25 Feb (Thu)', timeLabel: '10:30 AM IST', subject: 'Geography', shortSubject: 'Geography' },
      { id: 'arts-eng', code: '001', dateISO: '2027-03-05', dateLabel: '05 Mar (Fri)', timeLabel: '10:30 AM IST', subject: 'English Elective', shortSubject: 'English Elec.' },
      { id: 'arts-pol', code: '028', dateISO: '2027-03-19', dateLabel: '19 Mar (Fri)', timeLabel: '10:30 AM IST', subject: 'Political Science', shortSubject: 'Pol. Science' },
      { id: 'arts-his', code: '027', dateISO: '2027-03-27', dateLabel: '27 Mar (Sat)', timeLabel: '10:30 AM IST', subject: 'History', shortSubject: 'History' },
    ],
    subjects: [
      {
        id: 'his',
        code: '027',
        name: 'History',
        shortName: 'History',
        defaultMaxMarks: 80,
        defaultTargetPyqs: 24,
        chapters: [
          'Theme 1: Bricks, Beads and Bones',
          'Theme 2: Kings, Farmers and Towns',
          'Theme 3: Kinship, Caste and Class',
          'Theme 4: Thinkers, Beliefs and Buildings',
          'Theme 5: Through the Eyes of Travellers',
          'Theme 6: Bhakti-Sufi Traditions',
          'Theme 7: Imperial Capital Vijayanagara',
          'Theme 8: Peasants, Zamindars and the State',
          'Theme 9: Colonialism and the Countryside',
          'Theme 10: Rebels and the Raj',
          'Theme 11: Mahatma Gandhi and National Movement',
          'Theme 12: Framing the Constitution',
          'History Map Work',
        ],
      },
      {
        id: 'pol',
        code: '028',
        name: 'Political Science',
        shortName: 'Pol. Sci',
        defaultMaxMarks: 80,
        defaultTargetPyqs: 24,
        chapters: [
          'The End of Bipolarity',
          'Contemporary Centres of Power',
          'Contemporary South Asia',
          'International Organisations',
          'Security in the Contemporary World',
          'Environment and Natural Resources',
          'Globalisation',
          'Challenges of Nation-Building',
          'Era of One-Party Dominance',
          'Politics of Planned Development',
          'India’s External Relations',
          'Crisis of Democratic Order',
          'Regional Aspirations & Recent Developments',
        ],
      },
      {
        id: 'geo',
        code: '029',
        name: 'Geography',
        shortName: 'Geography',
        defaultMaxMarks: 70,
        defaultTargetPyqs: 20,
        chapters: [
          'Human Geography: Nature & Scope',
          'World Population Distribution',
          'Human Development',
          'Primary Activities',
          'Secondary Activities',
          'Tertiary & Quaternary Activities',
          'Transport, Communication & Int. Trade',
          'India: Population & Settlements',
          'Land, Water & Mineral Resources',
          'Planning & Sustainable Development',
          'India Map & World Map Work',
        ],
      },
      {
        id: 'eng',
        code: '001',
        name: 'English Elective',
        shortName: 'English Elec.',
        defaultMaxMarks: 80,
        defaultTargetPyqs: 20,
        chapters: [
          'Unseen Reading & Case Passages',
          'Applied Grammar & Editing',
          'Essay, Report & Discursive Writing',
          'Kaleidoscope: Short Stories',
          'Kaleidoscope: Poetry',
          'Kaleidoscope: Non-Fiction & Drama',
          'Fiction / Novel (A Tiger for Malgudi / Financial Expert)',
        ],
      },
      {
        id: 'pe',
        code: '048',
        name: 'Physical Education',
        shortName: 'Phy. Edu',
        defaultMaxMarks: 70,
        defaultTargetPyqs: 18,
        chapters: [
          'Unit 1: Management of Sporting Events',
          'Unit 2: Children & Women in Sports',
          'Unit 3: Yoga as Preventive Measure',
          'Unit 4: CWSN (Adaptive PE)',
          'Unit 5: Sports & Nutrition',
          'Unit 6: Test & Measurement in Sports',
          'Unit 7: Physiology & Injuries in Sports',
          'Unit 8: Biomechanics & Sports',
          'Unit 9: Psychology & Sports',
          'Unit 10: Training in Sports',
        ],
      },
    ],
    days: ARTS_DAYS,
  },
};

export const STREAM_LIST: StreamDefinition[] = [STREAMS.arts];

export function isHistoryPolSciConflict(subject1: string, subject2: string): boolean {
  const s1 = subject1.toLowerCase();
  const s2 = subject2.toLowerCase();
  const hasHistory = s1.includes('history') || s2.includes('history');
  const hasPolSci = s1.includes('political') || s2.includes('political');
  return hasHistory && hasPolSci;
}
