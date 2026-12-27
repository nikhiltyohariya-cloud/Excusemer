export type StreamId = 'arts';

export type PreBoardPhase = 1 | 2 | 3 | 4;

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
  dateISO: string; // '2026-12-26' .. '2027-03-27'
  dateShort: string; // 'Dec 26'
  weekday: string; // 'Sat'
  phase: PreBoardPhase;
  isExamDay?: boolean;
  isBufferDay?: boolean;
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

export const TIMETABLE_START_DATE = '2026-12-26';

// Sustainable ~5.5-hour daily study blocks tuned to the real 10:30 AM CBSE exam clock
export const SLOT_1_DAY_TIME = '9:00 AM – 12:00 PM';
export const SLOT_1_NIGHT_TIME = '8:30 PM – 11:30 PM';
export const SLOT_2_TIME = '4:00 PM – 6:30 PM';

export const DAILY_95_BLUEPRINT = [
  {
    window: '9:00 AM – 12:00 PM',
    title: 'Morning Deep PYQ Block',
    detail: '45m keyword recall · 90m PYQ / full paper · 25m marking-scheme audit & error log (matches 10:30 AM Board clock).',
  },
  {
    window: '12:00 PM – 4:00 PM',
    title: 'Meals, Rest & Light Refresh',
    detail: 'Full cognitive recovery, lunch, short walk or nap — zero burnout so evening retention stays sharp.',
  },
  {
    window: '4:00 PM – 6:30 PM',
    title: 'Evening Active Recall & Drill',
    detail: '2nd contrasting subject: 20–30 MCQs + 4–6 subjective value-point answers + Map / Cartoon / Grammar / Fixture work.',
  },
  {
    window: '8:30 PM – 9:00 PM',
    title: 'Bedtime Mistake Scan (Optional)',
    detail: 'Quick 30-min flip through Mistake Book & underlined keywords before sleep — sleep by 10:30 PM for memory lock.',
  },
] as const;

export const SLOT_CHECKLIST_LABELS = [
  'Active Recall & Marking-Scheme Keywords (45 min)',
  'Solve Assigned PYQ Paper / Bank Drill (90 min)',
  'Check Answers, Underline Points & Log Mistakes (25 min)',
] as const;

export const PHASE_META: {
  id: 'all' | PreBoardPhase;
  shortLabel: string;
  fullLabel: string;
  dateRange: string;
}[] = [
  {
    id: 'all',
    shortLabel: 'All 92 Days',
    fullLabel: 'Complete 95+ PYQ Roadmap',
    dateRange: 'Dec 26 – Mar 27',
  },
  {
    id: 1,
    shortLabel: 'Phase 1',
    fullLabel: 'Phase 1: Chapter-Wise PYQ Foundation',
    dateRange: 'Dec 26 – Jan 15',
  },
  {
    id: 2,
    shortLabel: 'Phase 2',
    fullLabel: 'Phase 2: Full-Syllabus Past Papers (2019–2025)',
    dateRange: 'Jan 16 – Feb 4',
  },
  {
    id: 3,
    shortLabel: 'Phase 3',
    fullLabel: 'Phase 3: CBSE SQP Polish & Weak-Spot Repair',
    dateRange: 'Feb 5 – Feb 14',
  },
  {
    id: 4,
    shortLabel: 'Phase 4',
    fullLabel: 'Phase 4: Board Exam Gap-Day Mastery',
    dateRange: 'Feb 15 – Mar 27',
  },
];

function buildDateInfo(offset: number): { dateISO: string; dateShort: string; weekday: string } {
  // Dec 26, 2026 = month index 11, day 26 (Saturday)
  const dt = new Date(Date.UTC(2026, 11, 26 + offset));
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
  isBufferDay?: boolean;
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
      isBufferDay: Boolean(entry.isBufferDay),
      examSubjectToday: entry.examSubjectToday,
      slots: [
        { slotIndex: 1, ...entry.slot1 },
        { slotIndex: 2, ...entry.slot2 },
      ],
    };
  });
}

// ============================================================================
// NEW PRACTICAL 95+ PYQ TIMETABLE (Dec 26, 2026 – Mar 27, 2027 · 92 Days)
// Strictly ZERO History (027) + Political Science (028) collision on any day.
// Sustainable 2 focused blocks/day (~5.5 hrs) + built-in Sunday Error Resets.
// ============================================================================
const PHASE_1_DAYS: RawDayEntry[] = [
  // Dec 26 (Sat) – Day 1
  {
    phase: 1,
    slot1: {
      subject: 'History',
      topic: 'Theme 1–2 Chapter PYQs: Bricks, Beads & Bones + Kings, Farmers & Towns (3M/8M + 30 MCQs)',
    },
    slot2: {
      subject: 'Physical Education',
      topic: 'Unit 1–2 PYQs: Knock-Out/League Fixtures, Bye Formula & Children/Women in Sports',
    },
  },
  // Dec 27 (Sun) – Day 2 (Buffer / Reset)
  {
    phase: 1,
    isBufferDay: true,
    slot1: {
      subject: 'Geography',
      topic: 'Book 1 Ch 1–3 PYQs: Human Geography, World Population & Human Development (Data + MCQs)',
    },
    slot2: {
      subject: 'English Elective',
      topic: 'Weekly Catch-Up & Sunday Reset: Grammar Lab Rules + 1 Unseen Passage + Mistake Book Scan',
    },
  },
  // Dec 28 (Mon) – Day 3
  {
    phase: 1,
    slot1: {
      subject: 'Political Science',
      topic: 'Part A Ch 1–2 PYQs: End of Bipolarity & Contemporary Centres of Power (6M + Cartoons)',
    },
    slot2: {
      subject: 'English Elective',
      topic: 'Kaleidoscope Short Stories PYQs (I Sell My Dreams, Eveline, A Wedding in Brownsville)',
    },
  },
  // Dec 29 (Tue) – Day 4
  {
    phase: 1,
    slot1: {
      subject: 'History',
      topic: 'Theme 3–4 Chapter PYQs: Kinship, Caste & Class + Thinkers, Beliefs & Buildings (Sources + 8M)',
    },
    slot2: {
      subject: 'Geography',
      topic: 'Book 1 Ch 4–5 PYQs: Primary Activities (Farming/Mining) & Secondary Industries',
    },
  },
  // Dec 30 (Wed) – Day 5
  {
    phase: 1,
    slot1: {
      subject: 'Political Science',
      topic: 'Part A Ch 3–4 PYQs: Contemporary South Asia & International Organisations (UN Reforms)',
    },
    slot2: {
      subject: 'Physical Education',
      topic: 'Unit 3–4 PYQs: Yoga Asanas (Benefits/Contraindications) & CWSN Adaptive PE',
    },
  },
  // Dec 31 (Thu) – Day 6
  {
    phase: 1,
    slot1: {
      subject: 'History',
      topic: 'Theme 5–6 Chapter PYQs: Eyes of Travellers & Bhakti-Sufi Traditions (Quotes + Value Points)',
    },
    slot2: {
      subject: 'English Elective',
      topic: 'Kaleidoscope Poetry PYQs (A Lecture Upon the Shadow, Poems by Milton/Blake/Kubla Khan)',
    },
  },
  // Jan 1 (Fri) – Day 7
  {
    phase: 1,
    slot1: {
      subject: 'Political Science',
      topic: 'Part A Ch 5–7 PYQs: Security, Environment & Natural Resources + Globalisation',
    },
    slot2: {
      subject: 'Geography',
      topic: 'Book 1 Ch 6–8 PYQs: Tertiary/Quaternary Services, Transport & International Trade + World Maps',
    },
  },
  // Jan 2 (Sat) – Day 8
  {
    phase: 1,
    slot1: {
      subject: 'History',
      topic: 'Theme 7–8 Chapter PYQs: Vijayanagara Empire & Peasants, Zamindars and the State (8M Outlines)',
    },
    slot2: {
      subject: 'Physical Education',
      topic: 'Unit 5–6 PYQs: Sports Nutrition (Macros/Micros) & SAI Khelo India / Rikli-Jones Fitness Tests',
    },
  },
  // Jan 3 (Sun) – Day 9 (Buffer / Reset)
  {
    phase: 1,
    isBufferDay: true,
    slot1: {
      subject: 'English Elective',
      topic: 'Mid-Phase Check: 1,000+ MCQ Missed Review + Kaleidoscope Non-Fiction & Drama PYQs',
    },
    slot2: {
      subject: 'Geography',
      topic: 'Sunday Reset: Book 1 World Map Practice (Canals, Ports, Airports, Grasslands) & Mistake Book',
    },
  },
  // Jan 4 (Mon) – Day 10
  {
    phase: 1,
    slot1: {
      subject: 'Political Science',
      topic: 'Part B Ch 1–2 PYQs: Challenges of Nation-Building & Era of One-Party Dominance',
    },
    slot2: {
      subject: 'Physical Education',
      topic: 'Unit 7–8 PYQs: Physiology, Sports Injuries (PRICE/Fractures) & Biomechanics (Newton/Levers)',
    },
  },
  // Jan 5 (Tue) – Day 11
  {
    phase: 1,
    slot1: {
      subject: 'History',
      topic: 'Theme 9–10 Chapter PYQs: Colonialism & Countryside + Rebels and the Raj (1857 Visuals/Sources)',
    },
    slot2: {
      subject: 'Geography',
      topic: 'Book 2 Ch 1–3 PYQs: India Population Density, Human Settlements & Land Resources/Agriculture',
    },
  },
  // Jan 6 (Wed) – Day 12
  {
    phase: 1,
    slot1: {
      subject: 'Political Science',
      topic: 'Part B Ch 3–4 PYQs: Planned Development & India’s External Relations (1962/65/71 + NAM)',
    },
    slot2: {
      subject: 'English Elective',
      topic: 'Novel PYQs: A Tiger for Malgudi (Characters, Turning Points, Themes) + Applied Editing',
    },
  },
  // Jan 7 (Thu) – Day 13
  {
    phase: 1,
    slot1: {
      subject: 'History',
      topic: 'Theme 11–12 Chapter PYQs: Mahatma Gandhi National Movement & Framing the Constitution',
    },
    slot2: {
      subject: 'Physical Education',
      topic: 'Unit 9–10 PYQs: Psychology (Big Five/Aggression/Goal-Setting) & Training Cycles (Strength/Endurance)',
    },
  },
  // Jan 8 (Fri) – Day 14
  {
    phase: 1,
    slot1: {
      subject: 'Political Science',
      topic: 'Part B Ch 5–6 PYQs: Challenges to Congress System & Crisis of Democratic Order (1975 Emergency)',
    },
    slot2: {
      subject: 'Geography',
      topic: 'Book 2 Ch 4–6 PYQs: Water Resources, Mineral/Energy Reserves & Planning in India',
    },
  },
  // Jan 9 (Sat) – Day 15
  {
    phase: 1,
    slot1: {
      subject: 'History',
      topic: 'History Map Work Mastery + Source-Based Case Questions (Themes 1–12 Rapid Drill)',
    },
    slot2: {
      subject: 'English Elective',
      topic: 'Creative Writing PYQs: Discursive Essay, Report, Article & Speech (Structure & Word Limits)',
    },
  },
  // Jan 10 (Sun) – Day 16 (Buffer / Reset)
  {
    phase: 1,
    isBufferDay: true,
    slot1: {
      subject: 'Political Science',
      topic: 'Part B Ch 7–8 PYQs: Regional Aspirations & Recent Developments in Indian Politics (Coalition Era)',
    },
    slot2: {
      subject: 'Physical Education',
      topic: 'Sunday Reset: Full 10-Unit PE Formula/Terms Sheet + Clear Flagged Subjective Questions',
    },
  },
  // Jan 11 (Mon) – Day 17
  {
    phase: 1,
    slot1: {
      subject: 'Geography',
      topic: 'Book 2 Ch 7–9 PYQs: Transport, International Trade & Geographical Perspective on Issues + India Maps',
    },
    slot2: {
      subject: 'History',
      topic: 'History 8-Mark Long Answer Blueprint Drill (Structure, Dates, Sub-Headings, Conclusion)',
    },
  },
  // Jan 12 (Tue) – Day 18
  {
    phase: 1,
    slot1: {
      subject: 'Political Science',
      topic: 'Pol. Sci Cartoon + Passage + Map Work Mega Drill (Part A & Part B High-Yield Items)',
    },
    slot2: {
      subject: 'English Elective',
      topic: 'English Elective Grammar + Unseen Comprehension Speed & Accuracy Set (30 Questions)',
    },
  },
  // Jan 13 (Wed) – Day 19
  {
    phase: 1,
    slot1: {
      subject: 'History',
      topic: 'History 1,000+ MCQ Sprint (50 Mixed Qs across Themes 1–12) + Weak Chapter Repair',
    },
    slot2: {
      subject: 'Geography',
      topic: 'Geography 1,000+ MCQ Sprint (50 Mixed Qs) + 3M/5M Assertion-Reason Check',
    },
  },
  // Jan 14 (Thu) – Day 20
  {
    phase: 1,
    slot1: {
      subject: 'Political Science',
      topic: 'Pol. Sci 1,000+ MCQ Sprint (50 Mixed Qs across Ch 1–15) + 6-Mark Value-Point Audit',
    },
    slot2: {
      subject: 'Physical Education',
      topic: 'PE 1,000+ MCQ Sprint (50 Mixed Qs) + 5M Fixture & Asana Case-Study Drill',
    },
  },
  // Jan 15 (Fri) – Day 21
  {
    phase: 1,
    slot1: {
      subject: 'English Elective',
      topic: 'English Elective Full 1,000+ MCQ Review + Topper Literary Evidence & Quotes Sheet',
    },
    slot2: {
      subject: 'Geography',
      topic: 'Phase 1 Wrap-Up: Clear All Active Mistake Book Items Before Starting Full Past Papers',
    },
  },
];

// Phase 2: Jan 16 – Feb 4, 2027 (20 Days) — Full-Syllabus Past Board Papers (2019–2025)
const PHASE_2_DAYS: RawDayEntry[] = [
  // Jan 16 (Sat) – Day 22
  {
    phase: 2,
    slot1: { subject: 'Physical Education', topic: 'Full Board Paper #1: PE (048) CBSE 2024 Past Paper (70M, 10:30 AM Exam Clock)' },
    slot2: { subject: 'History', topic: 'Evening Drill: History Themes 1–4 Marking-Scheme Subjective Review (10 Qs)' },
  },
  // Jan 17 (Sun) – Day 23 (Reset)
  {
    phase: 2,
    isBufferDay: true,
    slot1: { subject: 'Geography', topic: 'Full Board Paper #1: Geography (029) CBSE 2024 Past Paper (70M) + Map Marking' },
    slot2: { subject: 'English Elective', topic: 'Sunday Audit: Grammar Missed Qs + Essay Format Check + Mistake Book Cleanup' },
  },
  // Jan 18 (Mon) – Day 24
  {
    phase: 2,
    slot1: { subject: 'History', topic: 'Full Board Paper #1: History (027) CBSE 2024 Past Paper (80M) + Marking Scheme Check' },
    slot2: { subject: 'Physical Education', topic: 'Evening Drill: Fix Weak PE Paper #1 Units + 20 Case-Based MCQs' },
  },
  // Jan 19 (Tue) – Day 25
  {
    phase: 2,
    slot1: { subject: 'Political Science', topic: 'Full Board Paper #1: Pol. Sci (028) CBSE 2024 Past Paper (80M) + Cartoons' },
    slot2: { subject: 'English Elective', topic: 'Evening Drill: Kaleidoscope 5M Character/Theme Answer Rewrite + Editing Drill' },
  },
  // Jan 20 (Wed) – Day 26
  {
    phase: 2,
    slot1: { subject: 'English Elective', topic: 'Full Board Paper #1: English Elec. (001) CBSE 2024 Past Paper (80M)' },
    slot2: { subject: 'Geography', topic: 'Evening Drill: India & World Map Test (10/10 Target) + NCERT Data Table Flash' },
  },
  // Jan 21 (Thu) – Day 27
  {
    phase: 2,
    slot1: { subject: 'History', topic: 'Full Board Paper #2: History (027) CBSE 2023 Past Paper (80M) + Source Analysis' },
    slot2: { subject: 'Geography', topic: 'Evening Drill: Geography Weak-Chapter Subjective Answers (Book 1)' },
  },
  // Jan 22 (Fri) – Day 28
  {
    phase: 2,
    slot1: { subject: 'Political Science', topic: 'Full Board Paper #2: Pol. Sci (028) CBSE 2023 Past Paper (80M)' },
    slot2: { subject: 'Physical Education', topic: 'Evening Drill: PE Fixture Calculations + Asana Contraindications Rapid Recall' },
  },
  // Jan 23 (Sat) – Day 29
  {
    phase: 2,
    slot1: { subject: 'Geography', topic: 'Full Board Paper #2: Geography (029) CBSE 2023 Past Paper (70M)' },
    slot2: { subject: 'History', topic: 'Evening Drill: History Chronology Timeline + 3 Source-Based Passages' },
  },
  // Jan 24 (Sun) – Day 30 (Reset)
  {
    phase: 2,
    isBufferDay: true,
    slot1: { subject: 'English Elective', topic: 'Full Board Paper #2: English Elec. (001) CBSE 2023 Past Paper (80M)' },
    slot2: { subject: 'Political Science', topic: 'Sunday Audit: Rewrite 2 Weakest 6-Mark Pol. Sci Answers + Mistake Book Reset' },
  },
  // Jan 25 (Mon) – Day 31
  {
    phase: 2,
    slot1: { subject: 'Physical Education', topic: 'Full Board Paper #2: PE (048) CBSE 2023 Past Paper (70M)' },
    slot2: { subject: 'History', topic: 'Evening Drill: History Themes 5–8 Subjective Bank (10 Marking-Scheme Qs)' },
  },
  // Jan 26 (Tue) – Day 32
  {
    phase: 2,
    slot1: { subject: 'Political Science', topic: 'Full Board Paper #3: Pol. Sci (028) CBSE 2022 Past Paper (80M)' },
    slot2: { subject: 'Geography', topic: 'Evening Drill: Geography Book 2 Industries, Resources & Ports Quick Drill' },
  },
  // Jan 27 (Wed) – Day 33
  {
    phase: 2,
    slot1: { subject: 'History', topic: 'Full Board Paper #3: History (027) CBSE 2022 Past Paper (80M)' },
    slot2: { subject: 'English Elective', topic: 'Evening Drill: Unseen Poem/Passage + Discursive Essay Opening/Closing Polish' },
  },
  // Jan 28 (Thu) – Day 34
  {
    phase: 2,
    slot1: { subject: 'Geography', topic: 'Full Board Paper #3: Geography (029) CBSE 2022 Past Paper (70M)' },
    slot2: { subject: 'Political Science', topic: 'Evening Drill: Part A & B Constitutional/Summit Dates Flash + 25 MCQs' },
  },
  // Jan 29 (Fri) – Day 35
  {
    phase: 2,
    slot1: { subject: 'English Elective', topic: 'Full Board Paper #3: English Elec. (001) CBSE 2022 Past Paper (80M)' },
    slot2: { subject: 'Physical Education', topic: 'Evening Drill: Biomechanics Levers, Newton Laws & Training Methods Qs' },
  },
  // Jan 30 (Sat) – Day 36
  {
    phase: 2,
    slot1: { subject: 'History', topic: 'Full Board Paper #4: History (027) CBSE 2025 Past Paper / Compartment Set (80M)' },
    slot2: { subject: 'Physical Education', topic: 'Evening Drill: PE 2022 Past Paper High-Yield 3M/5M Sprint' },
  },
  // Jan 31 (Sun) – Day 37 (Reset)
  {
    phase: 2,
    isBufferDay: true,
    slot1: { subject: 'Political Science', topic: 'Full Board Paper #4: Pol. Sci (028) CBSE 2025 Past Paper / Set-2 (80M)' },
    slot2: { subject: 'Geography', topic: 'Sunday Audit: Clear All Phase 2 Mistake Book Errors + Re-verify Both Maps' },
  },
  // Feb 1 (Mon) – Day 38
  {
    phase: 2,
    slot1: { subject: 'Geography', topic: 'Full Board Paper #4: Geography (029) CBSE 2025 Past Paper / Set-2 (70M)' },
    slot2: { subject: 'History', topic: 'Evening Drill: History Themes 9–12 Subjective Value-Point Checklist' },
  },
  // Feb 2 (Tue) – Day 39
  {
    phase: 2,
    slot1: { subject: 'English Elective', topic: 'Full Board Paper #4: English Elec. (001) CBSE 2025 Past Paper / Set-2 (80M)' },
    slot2: { subject: 'Political Science', topic: 'Evening Drill: Pol. Sci 2020–2019 High-Frequency 6-Markers Outline Audit' },
  },
  // Feb 3 (Wed) – Day 40
  {
    phase: 2,
    slot1: { subject: 'Physical Education', topic: 'Full Board Paper #3: PE (048) CBSE 2025 Past Paper / Set-2 (70M)' },
    slot2: { subject: 'Geography', topic: 'Evening Drill: Compare Data-Based Case Passages & Trade Patterns' },
  },
  // Feb 4 (Thu) – Day 41
  {
    phase: 2,
    slot1: { subject: 'History', topic: 'Full Board Paper #5: History (027) CBSE 2020 High-Yield Paper (80M)' },
    slot2: { subject: 'English Elective', topic: 'Evening Drill: Novel (A Tiger for Malgudi) 6M Extract & Character Drills' },
  },
];

// Phase 3: Feb 5 – Feb 14, 2027 (10 Days) — Official CBSE SQP Polish & 95+ Precision
const PHASE_3_DAYS: RawDayEntry[] = [
  // Feb 5 (Fri) – Day 42
  {
    phase: 3,
    slot1: { subject: 'Political Science', topic: 'Official CBSE SQP Simulation: Political Science (028) — Strict Keyword Audit' },
    slot2: { subject: 'Physical Education', topic: 'Evening Polish: Fix Weakest PE Units + 30 Assertion-Reason MCQs' },
  },
  // Feb 6 (Sat) – Day 43
  {
    phase: 3,
    slot1: { subject: 'History', topic: 'Official CBSE SQP Simulation: History (027) — 8-Mark Structure & Neatness Audit' },
    slot2: { subject: 'Geography', topic: 'Evening Polish: World & India Map Final Blind Test (Zero Labels Allowed)' },
  },
  // Feb 7 (Sun) – Day 44 (Reset)
  {
    phase: 3,
    isBufferDay: true,
    slot1: { subject: 'Geography', topic: 'Official CBSE SQP Simulation: Geography (029) — Tables, Diagrams & Maps' },
    slot2: { subject: 'English Elective', topic: 'Sunday Polish: Grammar Lab 100% Accuracy Pass + Essay Word-Limit Drill' },
  },
  // Feb 8 (Mon) – Day 45
  {
    phase: 3,
    slot1: { subject: 'English Elective', topic: 'Official CBSE SQP Simulation: English Elective (001) — Full Presentation Check' },
    slot2: { subject: 'History', topic: 'Evening Polish: Top 15 Repeated Board 3-Markers & Source Passages' },
  },
  // Feb 9 (Tue) – Day 46
  {
    phase: 3,
    slot1: { subject: 'Physical Education', topic: 'Official CBSE SQP Simulation: Physical Education (048) — Diagrams & Fixtures' },
    slot2: { subject: 'Political Science', topic: 'Evening Polish: All Cartoon Questions + Unresolved Mistake Book Items' },
  },
  // Feb 10 (Wed) – Day 47
  {
    phase: 3,
    slot1: { subject: 'History', topic: 'Weak-Spot Final Repair: History (Re-attempt Missed MCQs & Flagged 8M Answers)' },
    slot2: { subject: 'English Elective', topic: 'Evening Polish: Quote Bank & Poetic Devices Rapid Flashcards' },
  },
  // Feb 11 (Thu) – Day 48
  {
    phase: 3,
    slot1: { subject: 'Political Science', topic: 'Weak-Spot Final Repair: Pol. Sci (Re-attempt Missed MCQs & Flagged 6M Answers)' },
    slot2: { subject: 'Geography', topic: 'Evening Polish: Rapid Review of Top 20 Repeated Geography PYQs' },
  },
  // Feb 12 (Fri) – Day 49
  {
    phase: 3,
    slot1: { subject: 'Geography', topic: 'Weak-Spot Final Repair: Geography (All 5M Analytical Answers + Map Check)' },
    slot2: { subject: 'Physical Education', topic: 'Evening Polish: PE Exam-Week Transition (Units 1–5 Complete Sweep)' },
  },
  // Feb 13 (Sat) – Day 50
  {
    phase: 3,
    slot1: { subject: 'English Elective', topic: 'Weak-Spot Final Repair: English Elec. (Applied Grammar + Creative Writing)' },
    slot2: { subject: 'Physical Education', topic: 'Evening Polish: PE Exam-Week Transition (Units 6–10 Complete Sweep)' },
  },
  // Feb 14 (Sun) – Day 51
  {
    phase: 3,
    isBufferDay: true,
    slot1: { subject: 'Physical Education', topic: 'Pre-Board-Week Light Calibration: PE Formulas, Byes, Tests & Asanas Sheet' },
    slot2: { subject: 'Physical Education', topic: 'Rest & Mindset: Pack Admit Card/Stationery + Early Sleep Before PE Sprint' },
  },
];

// Phase 4: Feb 15 – Mar 27, 2027 (41 Days) — Official Board Exam Gap-Day Mastery
function buildPhase4Days(): RawDayEntry[] {
  const entries: RawDayEntry[] = [];
  const startDate = Date.UTC(2026, 11, 26);

  for (let offset = 51; offset <= 91; offset += 1) {
    const dt = new Date(startDate + offset * 86400000);
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const d = String(dt.getUTCDate()).padStart(2, '0');
    const dateISO = `${y}-${m}-${d}`;

    // Feb 15–17: PE (048) Final 3-Day Lock-In
    if (dateISO === '2027-02-15') {
      entries.push({
        phase: 4,
        slot1: { subject: 'Physical Education', topic: 'PE Gap-Day 1: Units 1–5 Deep Revision + Knock-Out/League Fixture Drawing Practice' },
        slot2: { subject: 'Physical Education', topic: 'PE Full Mock Paper (70M) + Instant Marking-Scheme Keyword Check' },
      });
      continue;
    }
    if (dateISO === '2027-02-16') {
      entries.push({
        phase: 4,
        slot1: { subject: 'Physical Education', topic: 'PE Gap-Day 2: Units 6–10 Deep Revision (Tests, Injuries, Biomechanics, Psychology, Training)' },
        slot2: { subject: 'Physical Education', topic: 'All Flagged PE Subjective Questions + 50-MCQ Rapid Confidence Drill' },
      });
      continue;
    }
    if (dateISO === '2027-02-17') {
      entries.push({
        phase: 4,
        slot1: { subject: 'Physical Education', topic: 'PE Eve Final Scan: All 10 Unit Mind-Maps, Asana Names & Key Numericals' },
        slot2: { subject: 'Physical Education', topic: 'Light Mistake Book Review + Relax & Sleep by 10:00 PM (No Late Cramming)' },
      });
      continue;
    }
    // Feb 18: EXAM DAY — Physical Education (048)
    if (dateISO === '2027-02-18') {
      entries.push({
        phase: 4,
        examSubjectToday: 'Physical Education',
        slot1: { subject: 'Physical Education', topic: 'CBSE BOARD EXAM (10:30 AM IST): Physical Education (048) — Calm Execution', isExamMorning: true },
        slot2: { subject: 'Geography', topic: 'Post-Exam Reset & Gentle Start: Geography (029) Book 1 Ch 1–3 Quick Overview' },
      });
      continue;
    }

    // Feb 19–24: 6 Gap Days → Geography (029)
    if (dateISO >= '2027-02-19' && dateISO <= '2027-02-24') {
      const gPlans: [string, string][] = [
        ['Geo Gap 1: Book 1 Ch 1–4 (Human Geo, Population, HD, Primary Activities)', 'Book 1 PYQs + 40 Geography MCQs & World Map Pinning'],
        ['Geo Gap 2: Book 1 Ch 5–8 (Secondary, Tertiary, Transport, Int. Trade)', 'Past Paper 2024/2023 Case Studies + World Ports & Waterways Map'],
        ['Geo Gap 3: Book 2 Ch 1–4 (India Population, Settlements, Land & Water)', 'India Population/Crop Distribution Map Practice + 3M/5M Keywords'],
        ['Geo Gap 4: Book 2 Ch 5–9 (Minerals, Planning, Transport, Trade, Issues)', 'Full Timed Geography Past Paper (70M) + Marking-Scheme Audit'],
        ['Geo Gap 5: Full Syllabus Mistake Book Clear + Repeated 5-Mark Answers', 'Blind Map Test (India + World, Target 10/10) + NCERT Data Recap'],
        ['Geo Eve Final Scan: All Diagrams, Flowcharts, Map Keys & Core Terms', 'Light Mistake Scan + Pack Geometry/Map Pencils & Sleep Early'],
      ];
      const idx = dt.getUTCDate() - 19;
      entries.push({
        phase: 4,
        slot1: { subject: 'Geography', topic: gPlans[idx][0] },
        slot2: { subject: 'Geography', topic: gPlans[idx][1] },
      });
      continue;
    }
    // Feb 25: EXAM DAY — Geography (029)
    if (dateISO === '2027-02-25') {
      entries.push({
        phase: 4,
        examSubjectToday: 'Geography',
        slot1: { subject: 'Geography', topic: 'CBSE BOARD EXAM (10:30 AM IST): Geography (029) — Map Neatness & Data Check', isExamMorning: true },
        slot2: { subject: 'English Elective', topic: 'Post-Exam Reset & Gentle Start: English Elec. (001) Short Stories Overview' },
      });
      continue;
    }

    // Feb 26–Mar 4: 7 Gap Days → English Elective (001)
    if (dateISO >= '2027-02-26' && dateISO <= '2027-03-04') {
      const eDay = dateISO === '2027-02-26' ? 0 : dateISO === '2027-02-27' ? 1 : dateISO === '2027-02-28' ? 2 : dt.getUTCDate() + 2;
      const ePlans: [string, string][] = [
        ['Eng Gap 1: Kaleidoscope Short Stories Deep Recall (Themes, Lines, Irony)', 'Short-Story PYQs (2M/5M) + Quote Underlining'],
        ['Eng Gap 2: Kaleidoscope Poetry (Imagery, Figures of Speech, Tone)', 'Poetry PYQ Extracts + 1 Unseen Poem Comprehension Drill'],
        ['Eng Gap 3: Non-Fiction & Drama Chapters (Arguments, Characters, Scenes)', 'Non-Fiction/Drama PYQs + Grammar Lab Editing Sprint'],
        ['Eng Gap 4: Novel — A Tiger for Malgudi (Plot Arc, Key Quotes, Values)', 'Long-Answer Novel Practice + Applied Grammar 30-MCQ Drill'],
        ['Eng Gap 5: Full Timed English Elective Paper (80M, 10:30 AM Clock)', 'Audit Word Limits, Paragraph Structure & Grammar Accuracy'],
        ['Eng Gap 6: Creative Writing Mastery (Discursive Essay, Report, Article, Speech)', 'Mistake Book Clear + Re-read High-Scoring Sample Introductions'],
        ['Eng Eve Final Scan: Formats, Literary Quotes, Poetic Devices & Story Titles', 'Light Confidence Check + Early Sleep Before English Elec. Board'],
      ];
      entries.push({
        phase: 4,
        slot1: { subject: 'English Elective', topic: ePlans[eDay][0] },
        slot2: { subject: 'English Elective', topic: ePlans[eDay][1] },
      });
      continue;
    }
    // Mar 5: EXAM DAY — English Elective (001)
    if (dateISO === '2027-03-05') {
      entries.push({
        phase: 4,
        examSubjectToday: 'English Elective',
        slot1: { subject: 'English Elective', topic: 'CBSE BOARD EXAM (10:30 AM IST): English Elective (001) — Neat Paragraphing', isExamMorning: true },
        slot2: { subject: 'Political Science', topic: 'Post-Exam Reset & Gentle Start: Pol. Sci (028) Part A Index & Chronology' },
      });
      continue;
    }

    // Mar 6–18: 13 Gap Days → Political Science (028)
    if (dateISO >= '2027-03-06' && dateISO <= '2027-03-18') {
      const pIdx = dt.getUTCDate() - 6;
      const pPlans: [string, string][] = [
        ['Pol Gap 1: Part A Ch 1–2 (Bipolarity, Centres of Power)', 'Marking-Scheme PYQs + EU/ASEAN/China Cartoon Recall'],
        ['Pol Gap 2: Part A Ch 3–4 (South Asia, International Organisations)', 'UN Reforms 6M Outlines + SAARC/India-Neighbourhood Timeline'],
        ['Pol Gap 3: Part A Ch 5–7 (Security, Environment, Globalisation)', 'Part A 40-MCQ Drill + Globalisation Pros/Cons Structured Notes'],
        ['Pol Gap 4: Full Part A Past Paper Revision & Timed 40M Section', 'Audit Key Terms, Treaties, Years & Leaders'],
        ['Pol Gap 5: Part B Ch 1–2 (Nation-Building, One-Party Dominance)', 'Princely States Map + Elections & Congress System PYQs'],
        ['Pol Gap 6: Part B Ch 3–4 (Planned Development, External Relations)', 'Five-Year Plans + 1962/1965/1971 War & NAM Key Facts'],
        ['Pol Gap 7: Part B Ch 5–6 (Congress Challenge, 1975 Emergency)', 'JP Movement, Emergency Lessons & Constitutional Amendments'],
        ['Pol Gap 8: Part B Ch 7–8 (Regional Aspirations, Recent Developments)', 'Punjab/NE/Kashmir Accord + Mandal/Coalition/1991 Reforms'],
        ['Pol Gap 9: Full Timed Board Paper #1 (80M, 10:30 AM Clock)', 'Strict Keyword Audit + Rewrite Weakest 6-Marker'],
        ['Pol Gap 10: Cartoon, Passage & India Map Complete Mastery Day', 'Re-attempt All Missed Pol. Sci MCQs in 1,000+ Bank'],
        ['Pol Gap 11: Full Timed Board Paper #2 (80M CBSE SQP Style)', 'Underline Sub-Headings + Check Answer-Length Balance'],
        ['Pol Gap 12: Mistake Book Clear + All Flagged Subjective Qs', 'Top 15 High-Probability 6-Mark Value-Point Flashcards'],
        ['Pol Eve Final Scan: Full Part A + B Timeline, Leaders, Cartoons & Maps', 'Relax, Pack Admit Card & Sleep by 10:00 PM'],
      ];
      entries.push({
        phase: 4,
        slot1: { subject: 'Political Science', topic: pPlans[pIdx][0] },
        slot2: { subject: 'Political Science', topic: pPlans[pIdx][1] },
      });
      continue;
    }
    // Mar 19: EXAM DAY — Political Science (028)
    if (dateISO === '2027-03-19') {
      entries.push({
        phase: 4,
        examSubjectToday: 'Political Science',
        slot1: { subject: 'Political Science', topic: 'CBSE BOARD EXAM (10:30 AM IST): Political Science (028) — Pointwise 6-Markers', isExamMorning: true },
        slot2: { subject: 'Political Science', topic: 'Post-Exam Rest & Recovery — Lay Out History (027) Books, Map Atlas & Start Fresh Tomorrow' },
      });
      continue;
    }

    // Mar 20–26: 7 Gap Days → History (027)
    if (dateISO >= '2027-03-20' && dateISO <= '2027-03-26') {
      const hIdx = dt.getUTCDate() - 20;
      const hPlans: [string, string][] = [
        ['His Gap 1: Themes 1–4 Ancient India (Harappa, Maurya, Mahabharata, Sanchi)', 'Ancient India Source Passages + 8M Outlines & 35 MCQs'],
        ['His Gap 2: Themes 5–8 Medieval India (Travellers, Bhakti-Sufi, Vijayanagara, Ain)', 'Medieval Quotes, Key Authors & 8M Structural Answers'],
        ['His Gap 3: Themes 9–10 Colonial India (Permanent Settlement, Santhal, 1857)', '1857 Revolt Visuals/Proclamations + Source-Based PYQs'],
        ['His Gap 4: Themes 11–12 Modern India (Gandhi, Partition, Constitution)', 'Constituent Assembly Debates + National Movement Timeline'],
        ['His Gap 5: Full Timed History Board Paper (80M, 10:30 AM Clock)', 'Audit All 8M Answers (Intro + 4 Headings + Conclusion) + Map Check'],
        ['His Gap 6: History Complete Map Work Blind Test + Mistake Book Clear', 'Re-attempt All Missed History MCQs & Flagged Subjective Qs'],
        ['His Eve Final Scan: Full 12-Theme Timeline, Sources & Map Sites Sheet', 'Calm Final Review & Early Sleep — Finish Boards Strong!'],
      ];
      entries.push({
        phase: 4,
        slot1: { subject: 'History', topic: hPlans[hIdx][0] },
        slot2: { subject: 'History', topic: hPlans[hIdx][1] },
      });
      continue;
    }

    // Mar 27: FINAL EXAM DAY — History (027)
    entries.push({
      phase: 4,
      examSubjectToday: 'History',
      slot1: { subject: 'History', topic: 'CBSE BOARD EXAM (10:30 AM IST): History (027) — Final Paper, Peak Execution', isExamMorning: true },
      slot2: { subject: 'History', topic: 'CBSE Class 12 Arts Board 2027 Complete — Celebrate & Archive Results!' },
    });
  }

  return entries;
}

const ARTS_DAYS = hydrateDays([
  ...PHASE_1_DAYS,
  ...PHASE_2_DAYS,
  ...PHASE_3_DAYS,
  ...buildPhase4Days(),
]);

export const STREAMS: Record<StreamId, StreamDefinition> = {
  arts: {
    id: 'arts',
    name: 'Arts Board 2027 · 95+ PYQ Plan',
    shortName: 'Arts',
    tagline: 'Phy. Edu (048) · Geography (029) · English Elec. (001) · Pol. Science (028) · History (027)',
    balanceRule:
      'Practical 95+ PYQ Routine (~5.5 hrs/day): Morning Deep PYQ (9:00 AM–12:00 PM, matches 10:30 AM Board clock) + Evening Active Recall (4:00–6:30 PM). Zero History & Political Science collision; Sunday Buffer & Mistake-Book Reset built in.',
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
        defaultTargetPyqs: 14,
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
        defaultTargetPyqs: 12,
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
        defaultTargetPyqs: 10,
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
