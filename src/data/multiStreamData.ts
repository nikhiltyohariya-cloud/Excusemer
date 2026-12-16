export type StreamId = 'arts' | 'commerce' | 'science';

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
  dateISO: string; // '2026-12-18' .. '2027-03-27'
  dateShort: string; // 'Dec 18'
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

export const TIMETABLE_START_DATE = '2026-12-18';

export const SLOT_1_DAY_TIME = '10:00 AM – 12:00 PM';
export const SLOT_1_NIGHT_TIME = '10:00 PM – 12:00 AM';
export const SLOT_2_TIME = '3:00 PM – 5:00 PM';

export const SLOT_CHECKLIST_LABELS = [
  'Rapid NCERT / Notes Revision (1 hr)',
  'Solve 1 PYQ Paper/Set (1 hr)',
  'Mistake Analysis & Weak Topic Fix',
] as const;

export const PHASE_META: {
  id: 'all' | PreBoardPhase;
  shortLabel: string;
  fullLabel: string;
  dateRange: string;
}[] = [
  { id: 'all', shortLabel: 'All Days', fullLabel: 'Full Board Timeline', dateRange: 'Dec 18 – Mar 27' },
  {
    id: 1,
    shortLabel: 'Phase 1',
    fullLabel: 'Phase 1: Pre-Board 2 Revision + Daily PYQ Sprint',
    dateRange: 'Dec 18 – Jan 4',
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
  // Dec 18, 2026 = month index 11, day 18 (Friday)
  const dt = new Date(Date.UTC(2026, 11, 18 + offset));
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
// STREAM 1: ARTS (Dec 18, 2026 – Mar 27, 2027 · 100 Days)
// Strictly ZERO History + Political Science overlap on the same day.
// History Queue days: Dec 18, 20, 22, 24, 26, 28, 30, Jan 1, Jan 3 (Phase 1)
//                     Jan 7 (PB2 History), Jan 15, 17, 19, 21, 23, 25, 27, 29, 31 (Phase 3)
// ============================================================================
const ARTS_PHASE1_AND_2: RawDayEntry[] = [
  // Phase 1: Dec 18, 2026 – Jan 4, 2027 (18 Days)
  {
    // Day 1 — Fri Dec 18
    phase: 1,
    slot1: { subject: 'History', topic: 'Book 1 (Themes 1–2): Harappan Civilisation & Early States + PYQ 2385-1_61-1-1' },
    slot2: { subject: 'Geography', topic: 'Human Geo (Ch 1–3): Nature, World Population & Human Development' },
  },
  {
    // Day 2 — Sat Dec 19
    phase: 1,
    slot1: { subject: 'Political Science', topic: 'World Politics (Ch 1–2): End of Bipolarity & Centres of Power' },
    slot2: { subject: 'English Elective', topic: 'Short Stories: Kaleidoscope Prose & Extract Analysis' },
  },
  {
    // Day 3 — Sun Dec 20
    phase: 1,
    slot1: { subject: 'History', topic: 'Book 1 (Themes 3–4): Kinship, Caste & Thinkers + PYQ 2386-1_61-2-1' },
    slot2: { subject: 'Physical Education', topic: 'Units 1–2: Management of Sporting Events & Children/Women' },
  },
  {
    // Day 4 — Mon Dec 21
    phase: 1,
    slot1: { subject: 'Political Science', topic: 'World Politics (Ch 3–4): South Asia & International Organisations' },
    slot2: { subject: 'Geography', topic: 'Human Geo (Ch 4–6): Primary, Secondary & Tertiary Activities' },
  },
  {
    // Day 5 — Tue Dec 22
    phase: 1,
    slot1: { subject: 'History', topic: 'Book 2 (Themes 5–6): Eyes of Travellers & Bhakti-Sufi + PYQ 61-3-1' },
    slot2: { subject: 'English Elective', topic: 'Poetry: Poetic Devices, Critical Appreciation & Reference to Context' },
  },
  {
    // Day 6 — Wed Dec 23
    phase: 1,
    slot1: { subject: 'Political Science', topic: 'World Politics (Ch 5–7): Security, Environment & Globalisation' },
    slot2: { subject: 'Physical Education', topic: 'Units 3–5: Yoga Preventive Asanas, CWSN & Sports Nutrition' },
  },
  {
    // Day 7 — Thu Dec 24
    phase: 1,
    slot1: { subject: 'History', topic: 'Book 2 (Themes 7–8): Vijayanagara & Zamindars + PYQ 61-4-1' },
    slot2: { subject: 'Geography', topic: 'Human Geo (Ch 7–8) + India Geo (Ch 1–2): Transport, Trade & Population' },
  },
  {
    // Day 8 — Fri Dec 25
    phase: 1,
    slot1: { subject: 'Political Science', topic: 'India Politics (Ch 1–3): Nation-Building, One-Party & Planned Dev.' },
    slot2: { subject: 'English Elective', topic: 'Non-Fiction Essays & Applied Grammar Drills' },
  },
  {
    // Day 9 — Sat Dec 26
    phase: 1,
    slot1: { subject: 'History', topic: 'Book 3 (Themes 9–10): Colonialism & 1857 Revolt + PYQ 61-5-1' },
    slot2: { subject: 'Physical Education', topic: 'Units 6–7: SAI Khelo India Tests & Physiology / Sports Injuries' },
  },
  {
    // Day 10 — Sun Dec 27
    phase: 1,
    slot1: { subject: 'Political Science', topic: 'India Politics (Ch 4–6): External Relations, Congress & Emergency' },
    slot2: { subject: 'Geography', topic: 'India Geo (Ch 3–6): Land, Water, Minerals & Planning' },
  },
  {
    // Day 11 — Mon Dec 28
    phase: 1,
    slot1: { subject: 'History', topic: 'Book 3 (Themes 11–12 + Maps): Gandhi & Constitution + PYQ 61-1-1' },
    slot2: { subject: 'English Elective', topic: 'Fiction / Novel + Unseen Reading & Formal Writing Formats' },
  },
  {
    // Day 12 — Tue Dec 29
    phase: 1,
    slot1: { subject: 'Political Science', topic: 'India Politics (Ch 7–8 + Cartoons/Maps): Regional & Recent Politics' },
    slot2: { subject: 'Physical Education', topic: 'Units 8–10: Biomechanics, Psychology & Training in Sports' },
  },
  {
    // Day 13 — Wed Dec 30
    phase: 1,
    slot1: { subject: 'History', topic: 'Full Syllabus Mock & Source Extracts + PYQ 61-2-1 (History)' },
    slot2: { subject: 'Geography', topic: 'India Geo (Ch 7–9): Transport, Trade & Geographical Perspectives' },
  },
  {
    // Day 14 — Thu Dec 31
    phase: 1,
    slot1: { subject: 'Political Science', topic: 'Full-Length Pol. Science PYQ Set (80 Marks + Cartoons & Maps)' },
    slot2: { subject: 'English Elective', topic: 'Full-Length English Elective PYQ Set (Reading, Grammar & Lit)' },
  },
  {
    // Day 15 — Fri Jan 1
    phase: 1,
    slot1: { subject: 'History', topic: 'Full-Length History PYQ Timed Sprint + PYQ 61-4-1_HISTORY' },
    slot2: { subject: 'Physical Education', topic: 'Full-Length Phy. Edu PYQ Set (70 Marks + Fixtures & Asanas)' },
  },
  {
    // Day 16 — Sat Jan 2
    phase: 1,
    slot1: { subject: 'Geography', topic: 'Book 1 (Human Geography) Rapid Revision + Map Pinning' },
    slot2: { subject: 'Political Science', topic: 'World & India Politics High-Weightage 6-Mark Value Points + 1 PYQ' },
  },
  {
    // Day 17 — Sun Jan 3
    phase: 1,
    slot1: { subject: 'History', topic: 'Chronology, Maps & Source-Based 4-Mark Sprint + PYQ 61-5-1_HISTORY' },
    slot2: { subject: 'Geography', topic: 'Book 2 (India: People & Economy) Revision + 1 Full PYQ Paper' },
  },
  {
    // Day 18 — Mon Jan 4
    phase: 1,
    slot1: { subject: 'Geography', topic: 'Pre-Board 2 Final Geography Revision: Maps, Tables & Case Studies' },
    slot2: { subject: 'Geography', topic: 'Pre-Board 2 Eve: 2 Rapid Geography PYQ Drills & Formula Check' },
  },

  // Phase 2: Jan 5 – Jan 13, 2027 (9 Days) — Pre-Board 2 Exam Window
  {
    // Day 19 — Tue Jan 5
    phase: 2,
    examSubjectToday: 'Geography',
    slot1: { subject: 'Geography', topic: 'Pre-Board 2 Exam Morning: Geography (029)', isExamMorning: true },
    slot2: { subject: 'History', topic: 'Light Post-Exam Revision + History Themes 1–6 Recap' },
  },
  {
    // Day 20 — Wed Jan 6
    phase: 2,
    slot1: { subject: 'History', topic: 'Next-Day Paper Prep: History Themes 7–12 & Maps Light Revision' },
    slot2: { subject: 'History', topic: '1 Timed History PYQ Audit & 8-Mark Value-Point Checklist' },
  },
  {
    // Day 21 — Thu Jan 7
    phase: 2,
    examSubjectToday: 'History',
    slot1: { subject: 'History', topic: 'Pre-Board 2 Exam Morning: History (027)', isExamMorning: true },
    slot2: { subject: 'Physical Education', topic: 'Light Post-Exam Revision + PE Units 1–5 & Fixtures Recap' },
  },
  {
    // Day 22 — Fri Jan 8
    phase: 2,
    slot1: { subject: 'Physical Education', topic: 'Next-Day Paper Prep: PE Units 6–10, Tests & Asanas' },
    slot2: { subject: 'Physical Education', topic: '1 Rapid Physical Education PYQ + Assertion-Reason Drill' },
  },
  {
    // Day 23 — Sat Jan 9
    phase: 2,
    examSubjectToday: 'Physical Education',
    slot1: { subject: 'Physical Education', topic: 'Pre-Board 2 Exam Morning: Physical Education (048)', isExamMorning: true },
    slot2: { subject: 'Political Science', topic: 'Light Post-Exam Revision + World Politics (Part A) Recap' },
  },
  {
    // Day 24 — Sun Jan 10
    phase: 2,
    slot1: { subject: 'Political Science', topic: 'Next-Day Paper Prep: India Politics (Part B), Cartoons & Maps' },
    slot2: { subject: 'Political Science', topic: '1 Timed Political Science PYQ Paper & 6-Mark Outline Review' },
  },
  {
    // Day 25 — Mon Jan 11
    phase: 2,
    examSubjectToday: 'Political Science',
    slot1: { subject: 'Political Science', topic: 'Pre-Board 2 Exam Morning: Political Science (028)', isExamMorning: true },
    slot2: { subject: 'English Elective', topic: 'Light Post-Exam Revision + Short Stories & Poetry Recap' },
  },
  {
    // Day 26 — Tue Jan 12
    phase: 2,
    slot1: { subject: 'English Elective', topic: 'Next-Day Paper Prep: Novel, Essays, Grammar Lab & Writing Formats' },
    slot2: { subject: 'English Elective', topic: '1 Timed English Elective PYQ Paper & Word-Limit Check' },
  },
  {
    // Day 27 — Wed Jan 13
    phase: 2,
    examSubjectToday: 'English Elective',
    slot1: { subject: 'English Elective', topic: 'Pre-Board 2 Exam Morning: English Elective (001)', isExamMorning: true },
    slot2: { subject: 'Geography', topic: 'Pre-Board 2 Post-Exam Debrief & Final Board Phase 3 Transition' },
  },
];

// Build Phase 3 for Arts: Jan 14 (offset 27) through Mar 27 (offset 99) -> 73 days
function buildArtsPhase3(): RawDayEntry[] {
  const entries: RawDayEntry[] = [];
  const startDate = Date.UTC(2026, 11, 18);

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

  for (let offset = 27; offset <= 99; offset += 1) {
    const dt = new Date(startDate + offset * 86400000);
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const d = String(dt.getUTCDate()).padStart(2, '0');
    const dateISO = `${y}-${m}-${d}`;

    // Official CBSE 2027 Arts Board Exams + Gap-Day Windows
    if (dateISO >= '2027-02-15' && dateISO <= '2027-02-17') {
      entries.push({
        phase: 3,
        slot1: { subject: 'Physical Education', topic: 'PE (048) Board Final Revision: All 10 Units, Fixtures & Asanas' },
        slot2: { subject: 'Physical Education', topic: 'Solve Full 3-Hr Physical Education Board PYQ Paper & Case Studies' },
      });
      continue;
    }
    if (dateISO === '2027-02-18') {
      entries.push({
        phase: 3,
        examSubjectToday: 'Physical Education',
        slot1: { subject: 'Physical Education', topic: 'CBSE BOARD EXAM (10:30 AM IST): Physical Education (048)', isExamMorning: true },
        slot2: { subject: 'Geography', topic: 'Gap-Day Reset: Geography (029) Book 1 Chapters 1–4 Recap' },
      });
      continue;
    }
    if (dateISO >= '2027-02-19' && dateISO <= '2027-02-24') {
      const gapNum = offset - 62;
      entries.push({
        phase: 3,
        slot1: { subject: 'Geography', topic: `Geography (029) Gap-Day ${gapNum}: NCERT Tables, Concepts & World/India Maps` },
        slot2: { subject: 'Geography', topic: `Solve Full 3-Hr Geography Board PYQ Paper (Gap Set ${gapNum})` },
      });
      continue;
    }
    if (dateISO === '2027-02-25') {
      entries.push({
        phase: 3,
        examSubjectToday: 'Geography',
        slot1: { subject: 'Geography', topic: 'CBSE BOARD EXAM (10:30 AM IST): Geography (029)', isExamMorning: true },
        slot2: { subject: 'English Elective', topic: 'Gap-Day Reset: English Elective (001) Short Stories & Poetry Recap' },
      });
      continue;
    }
    if (dateISO >= '2027-02-26' && dateISO <= '2027-03-04') {
      const gapNum = offset - 69;
      entries.push({
        phase: 3,
        slot1: { subject: 'English Elective', topic: `English Elective (001) Gap-Day ${gapNum}: Kaleidoscope, Novel & Grammar Lab` },
        slot2: { subject: 'English Elective', topic: `Solve Full 3-Hr English Elective Board PYQ Paper (Gap Set ${gapNum})` },
      });
      continue;
    }
    if (dateISO === '2027-03-05') {
      entries.push({
        phase: 3,
        examSubjectToday: 'English Elective',
        slot1: { subject: 'English Elective', topic: 'CBSE BOARD EXAM (10:30 AM IST): English Elective (001)', isExamMorning: true },
        slot2: { subject: 'Political Science', topic: 'Gap-Day Reset: Political Science (028) World Politics Overview' },
      });
      continue;
    }
    if (dateISO >= '2027-03-06' && dateISO <= '2027-03-18') {
      const gapNum = offset - 76;
      entries.push({
        phase: 3,
        slot1: { subject: 'Political Science', topic: `Political Science (028) Gap-Day ${gapNum}: NCERT Part A/B, Cartoons & Maps` },
        slot2: { subject: 'Political Science', topic: `Solve Full 3-Hr Political Science Board PYQ Paper (Gap Set ${gapNum})` },
      });
      continue;
    }
    if (dateISO === '2027-03-19') {
      entries.push({
        phase: 3,
        examSubjectToday: 'Political Science',
        slot1: { subject: 'Political Science', topic: 'CBSE BOARD EXAM (10:30 AM IST): Political Science (028)', isExamMorning: true },
        slot2: { subject: 'Political Science', topic: 'Post-Exam Paper Debrief & Final-Subject Transition Rest' },
      });
      continue;
    }
    if (dateISO >= '2027-03-20' && dateISO <= '2027-03-26') {
      const gapNum = offset - 90;
      entries.push({
        phase: 3,
        slot1: { subject: 'History', topic: `History (027) Final Gap-Day ${gapNum}: All 12 Themes, Sources & Map Sites` },
        slot2: { subject: 'History', topic: `Solve Full 3-Hr History Board PYQ Paper & Value-Point Audit (Gap Set ${gapNum})` },
      });
      continue;
    }
    if (dateISO === '2027-03-27') {
      entries.push({
        phase: 3,
        examSubjectToday: 'History',
        slot1: { subject: 'History', topic: 'CBSE BOARD EXAM (10:30 AM IST): History (027)', isExamMorning: true },
        slot2: { subject: 'History', topic: 'Board 2027 Final Exam Complete — Post-Exam Archive Review' },
      });
      continue;
    }

    // Jan 14 – Feb 14: Full-paper sprint alternating History & Political Science strictly on separate days
    const dayOfMonth = dt.getUTCDate();
    if (dateISO >= '2027-01-14' && dateISO <= '2027-01-31') {
      if (dayOfMonth % 2 === 1) {
        // Odd Jan days (15, 17, ..., 31): exact History PYQ Queue + Geography or PE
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
          slot1: { subject: 'History', topic: `Full 3-Hr History Board PYQ: ${assignedFile}` },
          slot2: { subject: secondarySubj, topic: `${secondarySubj} Full-Paper Section Drills & Mistake Fix` },
        });
      } else {
        // Even Jan days (14, 16, ..., 30): Political Science + Geography / PE / English Elective
        const evenPairIndex = (dayOfMonth - 14) / 2;
        const secondarySubj =
          evenPairIndex % 3 === 0
            ? 'Geography'
            : evenPairIndex % 3 === 1
            ? 'English Elective'
            : 'Physical Education';
        entries.push({
          phase: 3,
          slot1: { subject: 'Political Science', topic: `Full 3-Hr Political Science PYQ Set ${evenPairIndex + 3} (80 Marks + Cartoons)` },
          slot2: { subject: secondarySubj, topic: `${secondarySubj} Board PYQ Practice & Marking-Scheme Review` },
        });
      }
    } else {
      // Feb 1 – Feb 14: alternate History and Pol Sci on even/odd offsets (never same day)
      const febCycle = offset - 45;
      const secondaryCycle = ['Physical Education', 'Geography', 'English Elective'];
      const secondarySubj = secondaryCycle[febCycle % 3];
      if (febCycle % 2 === 0) {
        entries.push({
          phase: 3,
          slot1: { subject: 'History', topic: `History Full 3-Hr Board Paper Revision (Themes, Maps & Sources)` },
          slot2: { subject: secondarySubj, topic: `${secondarySubj} Timed Full-Paper PYQ Simulation` },
        });
      } else {
        entries.push({
          phase: 3,
          slot1: { subject: 'Political Science', topic: `Political Science Full 3-Hr Board Paper Revision (Cartoons & 6-Markers)` },
          slot2: { subject: secondarySubj, topic: `${secondarySubj} Timed Full-Paper PYQ Simulation` },
        });
      }
    }
  }

  return entries;
}

const ARTS_DAYS = hydrateDays([...ARTS_PHASE1_AND_2, ...buildArtsPhase3()]);

// ============================================================================
// STREAM 2: COMMERCE (Dec 18, 2026 – Mar 29, 2027)
// ============================================================================
const COMMERCE_BASE: RawDayEntry[] = [
  // Phase 1: Dec 18 – Jan 4 (18 Days)
  { phase: 1, slot1: { subject: 'Accountancy', topic: 'Partnership Fundamentals & Goodwill Valuation' }, slot2: { subject: 'English Core', topic: 'Reading Comprehension & Formal Writing Formats' } },
  { phase: 1, slot1: { subject: 'Economics', topic: 'Macroeconomics: National Income & Related Aggregates' }, slot2: { subject: 'Business Studies', topic: 'Nature & Significance + Principles of Management' } },
  { phase: 1, slot1: { subject: 'Accountancy', topic: 'Admission of a Partner (Revaluation & Capital Adjustments)' }, slot2: { subject: 'Physical Education', topic: 'Units 1–2: Sporting Events Fixtures & Children/Women' } },
  { phase: 1, slot1: { subject: 'Economics', topic: 'Money, Banking & Income Determination' }, slot2: { subject: 'Business Studies', topic: 'Business Environment & Planning (Case-Study Drills)' } },
  { phase: 1, slot1: { subject: 'Accountancy', topic: 'Retirement, Death of a Partner & Dissolution' }, slot2: { subject: 'English Core', topic: 'Flamingo Prose (Themes, Extracts & Character Notes)' } },
  { phase: 1, slot1: { subject: 'Economics', topic: 'Government Budget & Balance of Payments' }, slot2: { subject: 'Physical Education', topic: 'Units 3–5: Yoga Asanas, CWSN & Sports Nutrition' } },
  { phase: 1, slot1: { subject: 'Accountancy', topic: 'Accounting for Share Capital (Pro-Rata & Forfeiture)' }, slot2: { subject: 'Business Studies', topic: 'Organising & Staffing (Process & Selection Tests)' } },
  { phase: 1, slot1: { subject: 'Economics', topic: 'Indian Economic Development: Pre-1991 & LPG Reforms' }, slot2: { subject: 'English Core', topic: 'Flamingo Poetry (Poetic Devices & Extract MCQs)' } },
  { phase: 1, slot1: { subject: 'Accountancy', topic: 'Issue of Debentures (Collateral & Redemption)' }, slot2: { subject: 'Business Studies', topic: 'Directing & Controlling (Motivation & Leadership)' } },
  { phase: 1, slot1: { subject: 'Economics', topic: 'Indian Eco: Human Capital, Rural Dev & Employment' }, slot2: { subject: 'Physical Education', topic: 'Units 6–7: SAI Tests & Physiology / Sports Injuries' } },
  { phase: 1, slot1: { subject: 'Accountancy', topic: 'Financial Statements Analysis & Accounting Ratios' }, slot2: { subject: 'Business Studies', topic: 'Financial Management & Markets (SEBI / Stock Exch.)' } },
  { phase: 1, slot1: { subject: 'Economics', topic: 'Sustainable Dev & India–China–Pakistan Comparison' }, slot2: { subject: 'English Core', topic: 'Vistas Supplementary Reader & Writing Formats' } },
  { phase: 1, slot1: { subject: 'Accountancy', topic: 'Cash Flow Statement (Operating, Investing & Financing)' }, slot2: { subject: 'Business Studies', topic: 'Marketing Mix & Consumer Protection Act 2019' } },
  { phase: 1, slot1: { subject: 'Accountancy', topic: 'Full-Length Accountancy Board PYQ — Set 1 (80 Marks)' }, slot2: { subject: 'Business Studies', topic: 'Full-Length Business Studies PYQ — Set 1 (Case Studies)' } },
  { phase: 1, slot1: { subject: 'Economics', topic: 'Full-Length Economics PYQ — Set 1 (Macro Numericals + IED)' }, slot2: { subject: 'English Core', topic: 'Full-Length English Core PYQ — Set 1 (80 Marks)' } },
  { phase: 1, slot1: { subject: 'Accountancy', topic: 'Partnership & Company Accounts Final Rapid PYQ Sprint' }, slot2: { subject: 'Physical Education', topic: 'Full-Length Physical Education PYQ — Set 1 (70 Marks)' } },
  { phase: 1, slot1: { subject: 'Accountancy', topic: 'Accounting Ratios & Cash Flow Statement Sprint' }, slot2: { subject: 'Economics', topic: 'Full-Length Economics PYQ — Set 2 (Data & Graphs)' } },
  { phase: 1, slot1: { subject: 'Accountancy', topic: 'Pre-Board 2 Eve: Complete Journal Entries & Balance Sheet Check' }, slot2: { subject: 'Accountancy', topic: 'Pre-Board 2 Eve: Solve 2 Rapid Accountancy PYQ Sets' } },

  // Phase 2: Jan 5 – Jan 13 (9 Days) — Pre-Board 2 Exam Window
  { phase: 2, examSubjectToday: 'Accountancy', slot1: { subject: 'Accountancy', topic: 'Pre-Board 2 Exam Morning: Accountancy (055)', isExamMorning: true }, slot2: { subject: 'Economics', topic: 'Light Post-Exam Revision + Macro National Income Recap' } },
  { phase: 2, slot1: { subject: 'Economics', topic: 'Next-Day Paper Prep: Full Macro Diagrams & Indian Eco Data' }, slot2: { subject: 'Economics', topic: '1 Timed Economics PYQ Audit & Numerical Check' } },
  { phase: 2, examSubjectToday: 'Economics', slot1: { subject: 'Economics', topic: 'Pre-Board 2 Exam Morning: Economics (030)', isExamMorning: true }, slot2: { subject: 'Physical Education', topic: 'Light Post-Exam Revision + PE Units 1–5 & Fixtures' } },
  { phase: 2, slot1: { subject: 'Physical Education', topic: 'Next-Day Paper Prep: PE Units 6–10, Asanas & Biomechanics' }, slot2: { subject: 'Physical Education', topic: '1 Rapid Physical Education PYQ + Assertion Drill' } },
  { phase: 2, examSubjectToday: 'Physical Education', slot1: { subject: 'Physical Education', topic: 'Pre-Board 2 Exam Morning: Physical Education (048)', isExamMorning: true }, slot2: { subject: 'Business Studies', topic: 'Light Post-Exam Revision + Management Functions Recap' } },
  { phase: 2, slot1: { subject: 'Business Studies', topic: 'Next-Day Paper Prep: Financial Mgmt, Marketing & Keywords' }, slot2: { subject: 'Business Studies', topic: '1 Timed Business Studies Case-Study PYQ Paper' } },
  { phase: 2, examSubjectToday: 'Business Studies', slot1: { subject: 'Business Studies', topic: 'Pre-Board 2 Exam Morning: Business Studies (054)', isExamMorning: true }, slot2: { subject: 'English Core', topic: 'Light Post-Exam Revision + Flamingo & Vistas Themes' } },
  { phase: 2, slot1: { subject: 'English Core', topic: 'Next-Day Paper Prep: Writing Formats, Unseen & Literature' }, slot2: { subject: 'English Core', topic: '1 Timed English Core PYQ Paper & Word-Limit Audit' } },
  { phase: 2, examSubjectToday: 'English Core', slot1: { subject: 'English Core', topic: 'Pre-Board 2 Exam Morning: English Core (301)', isExamMorning: true }, slot2: { subject: 'Accountancy', topic: 'Pre-Board 2 Post-Exam Debrief & Final Board Phase 3 Transition' } },
];

function buildCommercePhase3(): RawDayEntry[] {
  const entries: RawDayEntry[] = [];
  const startDate = Date.UTC(2026, 11, 18);
  const subjects = ['Accountancy', 'Economics', 'Business Studies', 'English Core', 'Physical Education'];
  for (let offset = 27; offset <= 101; offset += 1) {
    const dt = new Date(startDate + offset * 86400000);
    const dateISO = dt.toISOString().slice(0, 10);
    if (dateISO === '2027-02-18') {
      entries.push({ phase: 3, examSubjectToday: 'Physical Education', slot1: { subject: 'Physical Education', topic: 'CBSE BOARD EXAM (10:30 AM IST): Physical Education (048)', isExamMorning: true }, slot2: { subject: 'English Core', topic: 'Gap-Day Reset: Flamingo Prose & Poetry Recap' } });
    } else if (dateISO === '2027-03-05') {
      entries.push({ phase: 3, examSubjectToday: 'English Core', slot1: { subject: 'English Core', topic: 'CBSE BOARD EXAM (10:30 AM IST): English Core (301)', isExamMorning: true }, slot2: { subject: 'Economics', topic: 'Gap-Day Reset: Macro Numericals & Aggregates Recap' } });
    } else if (dateISO === '2027-03-17') {
      entries.push({ phase: 3, examSubjectToday: 'Economics', slot1: { subject: 'Economics', topic: 'CBSE BOARD EXAM (10:30 AM IST): Economics (030)', isExamMorning: true }, slot2: { subject: 'Accountancy', topic: 'Gap-Day Reset: Partnership Adjustments & Cash Flow Recap' } });
    } else if (dateISO === '2027-03-23') {
      entries.push({ phase: 3, examSubjectToday: 'Accountancy', slot1: { subject: 'Accountancy', topic: 'CBSE BOARD EXAM (10:30 AM IST): Accountancy (055)', isExamMorning: true }, slot2: { subject: 'Business Studies', topic: 'Gap-Day Reset: Principles of Mgmt & Case-Study Keywords' } });
    } else if (dateISO === '2027-03-29') {
      entries.push({ phase: 3, examSubjectToday: 'Business Studies', slot1: { subject: 'Business Studies', topic: 'CBSE BOARD EXAM (10:30 AM IST): Business Studies (054)', isExamMorning: true }, slot2: { subject: 'Business Studies', topic: 'Commerce Board 2027 Complete — Post-Exam Archive Review' } });
    } else {
      const s1 = subjects[(offset - 27) % subjects.length];
      const s2 = subjects[(offset - 25) % subjects.length];
      entries.push({
        phase: 3,
        slot1: { subject: s1, topic: `Full 3-Hr ${s1} Board PYQ Paper & Marking Scheme Audit` },
        slot2: { subject: s2, topic: `${s2} High-Yield Chapter Revision & Weak Topic Drill` },
      });
    }
  }
  return entries;
}

const COMMERCE_DAYS = hydrateDays([...COMMERCE_BASE, ...buildCommercePhase3()]);

// ============================================================================
// STREAM 3: SCIENCE (Dec 18, 2026 – Mar 25, 2027)
// ============================================================================
const SCIENCE_BASE: RawDayEntry[] = [
  // Phase 1: Dec 18 – Jan 4 (18 Days)
  { phase: 1, slot1: { subject: 'Physics', topic: 'Electrostatics & Capacitance (Gauss Law & Capacitors)' }, slot2: { subject: 'English Core', topic: 'Reading Comprehension & Formal Writing Formats' } },
  { phase: 1, slot1: { subject: 'Chemistry', topic: 'Solutions & Electrochemistry (Nernst Eq. & Colligative)' }, slot2: { subject: 'Biology', topic: 'Reproduction Unit (Flowering Plants, Human & Health)' } },
  { phase: 1, slot1: { subject: 'Physics', topic: 'Current Electricity & Moving Charges and Magnetism' }, slot2: { subject: 'Physical Education', topic: 'Units 1–2: Sporting Events Fixtures & Children/Women' } },
  { phase: 1, slot1: { subject: 'Chemistry', topic: 'Chemical Kinetics & d- and f-Block Elements' }, slot2: { subject: 'Biology', topic: 'Genetics: Inheritance & Molecular Basis' } },
  { phase: 1, slot1: { subject: 'Physics', topic: 'Magnetism, EMI & Alternating Current Circuits' }, slot2: { subject: 'English Core', topic: 'Flamingo Prose (Themes, Extracts & Long Answers)' } },
  { phase: 1, slot1: { subject: 'Chemistry', topic: 'Coordination Compounds (IUPAC, VBT, CFT & Isomerism)' }, slot2: { subject: 'Physical Education', topic: 'Units 3–5: Yoga Asanas, CWSN & Sports Nutrition' } },
  { phase: 1, slot1: { subject: 'Physics', topic: 'EM Waves & Ray Optics (Lens/Prism/Instruments)' }, slot2: { subject: 'Biology', topic: 'Evolution & Human Health and Disease (Immunity)' } },
  { phase: 1, slot1: { subject: 'Chemistry', topic: 'Haloalkanes/Haloarenes & Alcohols, Phenols, Ethers' }, slot2: { subject: 'English Core', topic: 'Flamingo Poetry (Poetic Devices & Extract MCQs)' } },
  { phase: 1, slot1: { subject: 'Physics', topic: 'Wave Optics (YDSE/Diffraction) & Dual Nature' }, slot2: { subject: 'Biology', topic: 'Microbes in Human Welfare & Biotechnology (PCR / rDNA)' } },
  { phase: 1, slot1: { subject: 'Chemistry', topic: 'Aldehydes, Ketones & Carboxylic Acids (Name Reactions)' }, slot2: { subject: 'Physical Education', topic: 'Units 6–7: SAI Tests & Physiology / Sports Injuries' } },
  { phase: 1, slot1: { subject: 'Physics', topic: 'Atoms, Nuclei & Semiconductor Electronics (Diodes)' }, slot2: { subject: 'Biology', topic: 'Ecology, Populations, Ecosystem & Biodiversity' } },
  { phase: 1, slot1: { subject: 'Chemistry', topic: 'Amines & Biomolecules (Carbohydrates, Proteins, DNA)' }, slot2: { subject: 'English Core', topic: 'Vistas Supplementary Reader & Full Writing Formats' } },
  { phase: 1, slot1: { subject: 'Physics', topic: 'Complete Derivations, Formula Sheet & Numericals Recap' }, slot2: { subject: 'Physical Education', topic: 'Units 8–10: Biomechanics, Psychology & Training' } },
  { phase: 1, slot1: { subject: 'Physics', topic: 'Full-Length Physics Board PYQ — Set 1 (70 Marks Timed)' }, slot2: { subject: 'English Core', topic: 'Full-Length English Core PYQ — Set 1 (80 Marks)' } },
  { phase: 1, slot1: { subject: 'Chemistry', topic: 'Full-Length Chemistry PYQ — Set 1 (70 Marks Timed)' }, slot2: { subject: 'Biology', topic: 'Full-Length Biology PYQ — Set 1 (70 Marks + Diagrams)' } },
  { phase: 1, slot1: { subject: 'Physics', topic: 'Book 1 & Book 2 Derivations + Ray/Circuit Graphs Sprint' }, slot2: { subject: 'Physical Education', topic: 'Full-Length Physical Education PYQ — Set 1 (70 Marks)' } },
  { phase: 1, slot1: { subject: 'Chemistry', topic: 'Organic Conversions & Name-Reactions Sprint + 1 PYQ' }, slot2: { subject: 'Biology', topic: 'Genetics & Biotech Case-Study Sprint + 1 PYQ' } },
  { phase: 1, slot1: { subject: 'Physics', topic: 'Pre-Board 2 Eve: Complete Formula & Derivation Sheet Audit' }, slot2: { subject: 'Physics', topic: 'Pre-Board 2 Eve: Solve 2 Rapid Physics PYQ Sets' } },

  // Phase 2: Jan 5 – Jan 13 (9 Days) — Pre-Board 2 Exam Window
  { phase: 2, examSubjectToday: 'Physics', slot1: { subject: 'Physics', topic: 'Pre-Board 2 Exam Morning: Physics (042)', isExamMorning: true }, slot2: { subject: 'Biology', topic: 'Light Post-Exam Revision + Reproduction & Genetics Recap' } },
  { phase: 2, slot1: { subject: 'Biology', topic: 'Next-Day Paper Prep: NCERT Diagrams, Biotech & Ecology' }, slot2: { subject: 'Biology', topic: '1 Timed Biology PYQ Audit & Terminology Check' } },
  { phase: 2, examSubjectToday: 'Biology', slot1: { subject: 'Biology', topic: 'Pre-Board 2 Exam Morning: Biology (044)', isExamMorning: true }, slot2: { subject: 'Physical Education', topic: 'Light Post-Exam Revision + PE Units 1–5 & Fixtures' } },
  { phase: 2, slot1: { subject: 'Physical Education', topic: 'Next-Day Paper Prep: PE Units 6–10, Asanas & Biomechanics' }, slot2: { subject: 'Physical Education', topic: '1 Rapid Physical Education PYQ + Assertion Drill' } },
  { phase: 2, examSubjectToday: 'Physical Education', slot1: { subject: 'Physical Education', topic: 'Pre-Board 2 Exam Morning: Physical Education (048)', isExamMorning: true }, slot2: { subject: 'Chemistry', topic: 'Light Post-Exam Revision + Physical & Inorganic Formulas' } },
  { phase: 2, slot1: { subject: 'Chemistry', topic: 'Next-Day Paper Prep: Organic Name Reactions & Conversions' }, slot2: { subject: 'Chemistry', topic: '1 Timed Chemistry PYQ Paper & Mechanism Check' } },
  { phase: 2, examSubjectToday: 'Chemistry', slot1: { subject: 'Chemistry', topic: 'Pre-Board 2 Exam Morning: Chemistry (043)', isExamMorning: true }, slot2: { subject: 'English Core', topic: 'Light Post-Exam Revision + Flamingo & Vistas Themes' } },
  { phase: 2, slot1: { subject: 'English Core', topic: 'Next-Day Paper Prep: Writing Formats, Unseen & Literature' }, slot2: { subject: 'English Core', topic: '1 Timed English Core PYQ Paper & Word-Limit Audit' } },
  { phase: 2, examSubjectToday: 'English Core', slot1: { subject: 'English Core', topic: 'Pre-Board 2 Exam Morning: English Core (301)', isExamMorning: true }, slot2: { subject: 'Physics', topic: 'Pre-Board 2 Post-Exam Debrief & Final Board Phase 3 Transition' } },
];

function buildSciencePhase3(): RawDayEntry[] {
  const entries: RawDayEntry[] = [];
  const startDate = Date.UTC(2026, 11, 18);
  const subjects = ['Physics', 'Chemistry', 'Biology', 'English Core', 'Physical Education'];
  for (let offset = 27; offset <= 97; offset += 1) {
    const dt = new Date(startDate + offset * 86400000);
    const dateISO = dt.toISOString().slice(0, 10);
    if (dateISO === '2027-02-18') {
      entries.push({ phase: 3, examSubjectToday: 'Physical Education', slot1: { subject: 'Physical Education', topic: 'CBSE BOARD EXAM (10:30 AM IST): Physical Education (048)', isExamMorning: true }, slot2: { subject: 'Physics', topic: 'Gap-Day Reset: Electrostatics & Current Electricity Recap' } });
    } else if (dateISO === '2027-02-21') {
      entries.push({ phase: 3, examSubjectToday: 'Physics', slot1: { subject: 'Physics', topic: 'CBSE BOARD EXAM (10:30 AM IST): Physics (042)', isExamMorning: true }, slot2: { subject: 'Chemistry', topic: 'Gap-Day Reset: Solutions & Electrochemistry Formulas' } });
    } else if (dateISO === '2027-02-27') {
      entries.push({ phase: 3, examSubjectToday: 'Chemistry', slot1: { subject: 'Chemistry', topic: 'CBSE BOARD EXAM (10:30 AM IST): Chemistry (043)', isExamMorning: true }, slot2: { subject: 'English Core', topic: 'Gap-Day Reset: Flamingo & Vistas Summary Recap' } });
    } else if (dateISO === '2027-03-05') {
      entries.push({ phase: 3, examSubjectToday: 'English Core', slot1: { subject: 'English Core', topic: 'CBSE BOARD EXAM (10:30 AM IST): English Core (301)', isExamMorning: true }, slot2: { subject: 'Biology', topic: 'Gap-Day Reset: Reproduction & Genetics High-Yield Notes' } });
    } else if (dateISO === '2027-03-25') {
      entries.push({ phase: 3, examSubjectToday: 'Biology', slot1: { subject: 'Biology', topic: 'CBSE BOARD EXAM (10:30 AM IST): Biology (044)', isExamMorning: true }, slot2: { subject: 'Biology', topic: 'Science Board 2027 Complete — Post-Exam Archive Review' } });
    } else {
      const s1 = subjects[(offset - 27) % subjects.length];
      const s2 = subjects[(offset - 25) % subjects.length];
      entries.push({
        phase: 3,
        slot1: { subject: s1, topic: `Full 3-Hr ${s1} Board PYQ Paper & Marking Scheme Audit` },
        slot2: { subject: s2, topic: `${s2} NCERT Diagrams / Numericals & Mistake Fix` },
      });
    }
  }
  return entries;
}

const SCIENCE_DAYS = hydrateDays([...SCIENCE_BASE, ...buildSciencePhase3()]);

export const STREAMS: Record<StreamId, StreamDefinition> = {
  arts: {
    id: 'arts',
    name: 'Arts Board 2027',
    shortName: 'Arts',
    tagline: 'Phy. Edu (048) · Geography (029) · English Elec. (001) · Pol. Science (028) · History (027)',
    balanceRule: 'Strict Rule: History (027) and Political Science (028) are never scheduled on the same day.',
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
        defaultTargetPyqs: 18,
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
        defaultTargetPyqs: 14,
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
        defaultTargetPyqs: 14,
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
        defaultTargetPyqs: 12,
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
        defaultTargetPyqs: 12,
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
  commerce: {
    id: 'commerce',
    name: 'Commerce Board 2027',
    shortName: 'Commerce',
    tagline: 'Phy. Edu (048) · English Core (301) · Economics (030) · Accountancy (055) · Business St. (054)',
    balanceRule: 'Balance Rule: Numerical-heavy Accountancy is paired with theory/light subjects and kept separate from Economics.',
    exams: [
      { id: 'com-pe', code: '048', dateISO: '2027-02-18', dateLabel: '18 Feb (Thu)', timeLabel: '10:30 AM IST', subject: 'Physical Education', shortSubject: 'Phy. Edu' },
      { id: 'com-eng', code: '301', dateISO: '2027-03-05', dateLabel: '05 Mar (Fri)', timeLabel: '10:30 AM IST', subject: 'English Core', shortSubject: 'English' },
      { id: 'com-eco', code: '030', dateISO: '2027-03-17', dateLabel: '17 Mar (Wed)', timeLabel: '10:30 AM IST', subject: 'Economics', shortSubject: 'Economics' },
      { id: 'com-acc', code: '055', dateISO: '2027-03-23', dateLabel: '23 Mar (Tue)', timeLabel: '10:30 AM IST', subject: 'Accountancy', shortSubject: 'Accountancy' },
      { id: 'com-bst', code: '054', dateISO: '2027-03-29', dateLabel: '29 Mar (Mon)', timeLabel: '10:30 AM IST', subject: 'Business Studies', shortSubject: 'Business St.' },
    ],
    subjects: [
      {
        id: 'acc',
        code: '055',
        name: 'Accountancy',
        shortName: 'Accountancy',
        defaultMaxMarks: 80,
        defaultTargetPyqs: 16,
        chapters: ['Partnership Fundamentals', 'Admission of Partner', 'Retirement & Death', 'Dissolution of Firm', 'Share Capital', 'Debentures', 'Financial Ratios', 'Cash Flow Statement'],
      },
      {
        id: 'eco',
        code: '030',
        name: 'Economics',
        shortName: 'Economics',
        defaultMaxMarks: 80,
        defaultTargetPyqs: 14,
        chapters: ['National Income', 'Money & Banking', 'Income & Employment', 'Government Budget', 'BoP & Foreign Exchange', 'IED: Pre-1991 & Reforms', 'Human Capital, Rural Dev & Employment', 'India–China–Pakistan'],
      },
      {
        id: 'bst',
        code: '054',
        name: 'Business Studies',
        shortName: 'Business St.',
        defaultMaxMarks: 80,
        defaultTargetPyqs: 14,
        chapters: ['Nature & Principles of Mgmt', 'Business Environment', 'Planning & Organising', 'Staffing & Directing', 'Controlling', 'Financial Management', 'Financial Markets', 'Marketing & Consumer Protection'],
      },
      {
        id: 'eng',
        code: '301',
        name: 'English Core',
        shortName: 'English',
        defaultMaxMarks: 80,
        defaultTargetPyqs: 12,
        chapters: ['Unseen Passages', 'Notice & Invitations', 'Letter to Editor & Job App', 'Article & Report Writing', 'Flamingo Prose & Poetry', 'Vistas Supplementary'],
      },
      {
        id: 'pe',
        code: '048',
        name: 'Physical Education',
        shortName: 'Phy. Edu',
        defaultMaxMarks: 70,
        defaultTargetPyqs: 12,
        chapters: ['Sporting Events & Fixtures', 'Children & Women', 'Yoga Preventive Asanas', 'CWSN & Nutrition', 'Test & Measurement', 'Physiology & Biomechanics', 'Psychology & Training'],
      },
    ],
    days: COMMERCE_DAYS,
  },
  science: {
    id: 'science',
    name: 'Science Board 2027',
    shortName: 'Science',
    tagline: 'Phy. Edu (048) · Physics (042) · Chemistry (043) · English Core (301) · Biology (044)',
    balanceRule: 'Balance Rule: Derivation & numerical-heavy Physics and Chemistry are balanced with Biology, Physical Edu, or English.',
    exams: [
      { id: 'sci-pe', code: '048', dateISO: '2027-02-18', dateLabel: '18 Feb (Thu)', timeLabel: '10:30 AM IST', subject: 'Physical Education', shortSubject: 'Phy. Edu' },
      { id: 'sci-phy', code: '042', dateISO: '2027-02-21', dateLabel: '21 Feb (Sun)', timeLabel: '10:30 AM IST', subject: 'Physics', shortSubject: 'Physics' },
      { id: 'sci-che', code: '043', dateISO: '2027-02-27', dateLabel: '27 Feb (Sat)', timeLabel: '10:30 AM IST', subject: 'Chemistry', shortSubject: 'Chemistry' },
      { id: 'sci-eng', code: '301', dateISO: '2027-03-05', dateLabel: '05 Mar (Fri)', timeLabel: '10:30 AM IST', subject: 'English Core', shortSubject: 'English' },
      { id: 'sci-bio', code: '044', dateISO: '2027-03-25', dateLabel: '25 Mar (Thu)', timeLabel: '10:30 AM IST', subject: 'Biology', shortSubject: 'Biology' },
    ],
    subjects: [
      {
        id: 'phy',
        code: '042',
        name: 'Physics',
        shortName: 'Physics',
        defaultMaxMarks: 70,
        defaultTargetPyqs: 16,
        chapters: ['Electrostatics & Capacitance', 'Current Electricity', 'Magnetism & Matter', 'EMI & AC Circuits', 'EM Waves & Ray Optics', 'Wave Optics', 'Dual Nature & Atoms/Nuclei', 'Semiconductors'],
      },
      {
        id: 'che',
        code: '043',
        name: 'Chemistry',
        shortName: 'Chemistry',
        defaultMaxMarks: 70,
        defaultTargetPyqs: 16,
        chapters: ['Solutions', 'Electrochemistry', 'Chemical Kinetics', 'd & f Block Elements', 'Coordination Compounds', 'Haloalkanes & Alcohols', 'Aldehydes, Ketones & Acids', 'Amines & Biomolecules'],
      },
      {
        id: 'bio',
        code: '044',
        name: 'Biology',
        shortName: 'Biology',
        defaultMaxMarks: 70,
        defaultTargetPyqs: 14,
        chapters: ['Sexual Reproduction in Plants', 'Human Reproduction & Health', 'Principles of Inheritance', 'Molecular Basis of Inheritance', 'Evolution', 'Human Health & Microbes', 'Biotechnology & Applications', 'Ecology & Biodiversity'],
      },
      {
        id: 'eng',
        code: '301',
        name: 'English Core',
        shortName: 'English',
        defaultMaxMarks: 80,
        defaultTargetPyqs: 12,
        chapters: ['Unseen Passages', 'Notice & Invitations', 'Letter to Editor & Job App', 'Article & Report Writing', 'Flamingo Prose & Poetry', 'Vistas Supplementary'],
      },
      {
        id: 'pe',
        code: '048',
        name: 'Physical Education',
        shortName: 'Phy. Edu',
        defaultMaxMarks: 70,
        defaultTargetPyqs: 12,
        chapters: ['Sporting Events & Fixtures', 'Children & Women', 'Yoga Preventive Asanas', 'CWSN & Nutrition', 'Test & Measurement', 'Physiology & Biomechanics', 'Psychology & Training'],
      },
    ],
    days: SCIENCE_DAYS,
  },
};

export const STREAM_LIST: StreamDefinition[] = [STREAMS.arts, STREAMS.commerce, STREAMS.science];

export function isHistoryPolSciConflict(subject1: string, subject2: string): boolean {
  const s1 = subject1.toLowerCase();
  const s2 = subject2.toLowerCase();
  const hasHistory = s1.includes('history') || s2.includes('history');
  const hasPolSci = s1.includes('political') || s2.includes('political');
  return hasHistory && hasPolSci;
}
