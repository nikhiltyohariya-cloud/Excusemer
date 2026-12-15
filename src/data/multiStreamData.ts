export type StreamId = 'arts' | 'commerce' | 'science';

export type PreBoardPhase = 1 | 2 | 3 | 4;

export interface StreamExamItem {
  id: string;
  dateISO: string; // '2027-01-05' etc.
  dateLabel: string; // '05 Jan (Tue)'
  subject: string;
  shortSubject: string;
}

export interface StreamSubjectDef {
  id: string;
  name: string;
  shortName: string;
  defaultTargetPyqs: number;
}

export interface StudySlotSeed {
  slotIndex: 1 | 2;
  subject: string;
  topic: string;
  isExamMorning?: boolean;
}

export interface StreamDaySeed {
  dayNumber: number; // 1..30
  dateISO: string; // '2026-12-15' .. '2027-01-13'
  dateShort: string; // 'Dec 15'
  weekday: string; // 'Tue'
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
  { id: 'all', shortLabel: 'All (30d)', fullLabel: 'All Phases', dateRange: 'Dec 15 – Jan 13' },
  {
    id: 1,
    shortLabel: 'Phase 1',
    fullLabel: 'Phase 1: Syllabus + 2 PYQs',
    dateRange: 'Dec 15–27',
  },
  {
    id: 2,
    shortLabel: 'Phase 2',
    fullLabel: 'Phase 2: Full-Length PYQs',
    dateRange: 'Dec 28–Jan 1',
  },
  {
    id: 3,
    shortLabel: 'Phase 3',
    fullLabel: 'Phase 3: High-Weightage Sprint',
    dateRange: 'Jan 2–4',
  },
  {
    id: 4,
    shortLabel: 'Phase 4',
    fullLabel: 'Phase 4: Board 2027 Full Mocks',
    dateRange: 'Jan 5–13',
  },
];

function buildDateInfo(offset: number): { dateISO: string; dateShort: string; weekday: string } {
  const dt = new Date(Date.UTC(2026, 11, 15 + offset)); // Dec 15, 2026 = month index 11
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
// STREAM 1: ARTS PRE-BOARD 2
// ============================================================================
const ARTS_DAYS = hydrateDays([
  // Phase 1: Dec 15 – Dec 27 (13 Days) — Strictly zero History + Political Science overlap
  {
    phase: 1,
    slot1: { subject: 'History', topic: 'Book 1 (Themes 1–2): Harappan Civilisation & Early States' },
    slot2: { subject: 'Geography', topic: 'Human Geo (Ch 1–3): Nature, Population & Human Development' },
  },
  {
    phase: 1,
    slot1: { subject: 'Political Science', topic: 'World Politics (Ch 1–2): End of Bipolarity & Centres of Power' },
    slot2: { subject: 'English Elective', topic: 'Short Stories (Kaleidoscope Prose & Key Themes)' },
  },
  {
    phase: 1,
    slot1: { subject: 'History', topic: 'Book 1 (Themes 3–4): Kinship, Caste & Thinkers/Beliefs' },
    slot2: { subject: 'Physical Education', topic: 'Units 1–2: Management of Sporting Events & Children/Women' },
  },
  {
    phase: 1,
    slot1: { subject: 'Political Science', topic: 'World Politics (Ch 3–4): Contemporary South Asia & Int. Orgs' },
    slot2: { subject: 'Geography', topic: 'Human Geo (Ch 4–6): Primary, Secondary & Tertiary Activities' },
  },
  {
    phase: 1,
    slot1: { subject: 'History', topic: 'Book 2 (Themes 5–6): Eyes of Travellers & Bhakti-Sufi' },
    slot2: { subject: 'English Elective', topic: 'Poetry (Poetic Devices, Critical Appreciation & PYQs)' },
  },
  {
    phase: 1,
    slot1: { subject: 'Political Science', topic: 'World Politics (Ch 5–7): Security, Environment & Globalisation' },
    slot2: { subject: 'Physical Education', topic: 'Units 3–5: Yoga, CWSN & Sports Nutrition' },
  },
  {
    phase: 1,
    slot1: { subject: 'Geography', topic: 'Human Geo (Ch 7–8): Transport, Communication & Int. Trade' },
    slot2: { subject: 'English Elective', topic: 'Non-Fiction (Analytical Essays & Comprehension)' },
  },
  {
    phase: 1,
    slot1: { subject: 'History', topic: 'Book 2 (Themes 7–8): Vijayanagara & Peasants/Zamindars' },
    slot2: { subject: 'Geography', topic: 'India: People & Economy (Ch 1–3): Population, Settlements & Land' },
  },
  {
    phase: 1,
    slot1: { subject: 'Political Science', topic: 'India Politics (Ch 1–3): Nation-Building, One-Party & Planning' },
    slot2: { subject: 'English Elective', topic: 'Fiction / Novel (Character Arcs, Plot & Long Answers)' },
  },
  {
    phase: 1,
    slot1: { subject: 'History', topic: 'Book 3 (Themes 9–10): Colonialism & Rebels and the Raj (1857)' },
    slot2: { subject: 'Physical Education', topic: 'Units 6–7: Test/Measurement & Physiology/Sports Injuries' },
  },
  {
    phase: 1,
    slot1: { subject: 'Political Science', topic: 'India Politics (Ch 4–6): External Relations, Congress & Emergency' },
    slot2: { subject: 'Geography', topic: 'India: People & Economy (Ch 4–6): Water, Minerals & Planning' },
  },
  {
    phase: 1,
    slot1: { subject: 'History', topic: 'Book 3 (Themes 11–12 + Maps): Mahatma Gandhi & Constitution' },
    slot2: { subject: 'English Elective', topic: 'Unseen Passages, Grammar & Writing Skills Formats' },
  },
  {
    phase: 1,
    slot1: { subject: 'Political Science', topic: 'India Politics (Ch 7–8 + Cartoons/Maps): Regional & Recent Politics' },
    slot2: { subject: 'Physical Education', topic: 'Units 8–10: Biomechanics, Psychology & Training in Sports' },
  },

  // Phase 2: Dec 28 – Jan 1 (5 Days) — 2 Full-Length PYQs/day (Zero History + Pol Sci clash)
  {
    phase: 2,
    slot1: { subject: 'History', topic: 'Full-Length Board PYQ Paper — Set 1 (80 Marks Timed)' },
    slot2: { subject: 'Geography', topic: 'Full-Length Board PYQ Paper — Set 1 (70 Marks + Maps)' },
  },
  {
    phase: 2,
    slot1: { subject: 'Political Science', topic: 'Full-Length Board PYQ Paper — Set 1 (80 Marks + Cartoons)' },
    slot2: { subject: 'Physical Education', topic: 'Full-Length Board PYQ Paper — Set 1 (70 Marks Timed)' },
  },
  {
    phase: 2,
    slot1: { subject: 'Geography', topic: 'Full-Length Board PYQ Paper — Set 2 (Data & Case Studies)' },
    slot2: { subject: 'English Elective', topic: 'Full-Length Board PYQ Paper — Set 1 (80 Marks Timed)' },
  },
  {
    phase: 2,
    slot1: { subject: 'History', topic: 'Full-Length Board PYQ Paper — Set 2 (Source Extracts + Maps)' },
    slot2: { subject: 'Physical Education', topic: 'Full-Length Board PYQ Paper — Set 2 (Fixtures & Asanas)' },
  },
  {
    phase: 2,
    slot1: { subject: 'Political Science', topic: 'Full-Length Board PYQ Paper — Set 2 (Passages & 6-Mark Essays)' },
    slot2: { subject: 'English Elective', topic: 'Full-Length Board PYQ Paper — Set 2 (Literature + Grammar)' },
  },

  // Phase 3: Jan 2 – Jan 4 (3 Days) — Geography Final Sprint
  {
    phase: 3,
    slot1: { subject: 'Geography', topic: 'Book 1 (Fundamentals of Human Geography) Complete Revision' },
    slot2: { subject: 'Geography', topic: 'Solve 2 Full-Length Geography PYQ Papers (Book 1 Focus)' },
  },
  {
    phase: 3,
    slot1: { subject: 'Geography', topic: 'Book 2 (India: People & Economy) Complete Revision' },
    slot2: { subject: 'Geography', topic: 'Solve 2 Full-Length Geography PYQ Papers (Book 2 Focus)' },
  },
  {
    phase: 3,
    slot1: { subject: 'Geography', topic: 'Complete World & India Map Pinning + Statistical Tables' },
    slot2: { subject: 'Geography', topic: '2 Rapid High-Yield Geography PYQ Sets & Mistake Audit' },
  },

  // Phase 4: Jan 5 – Jan 13 (9 Days) — Board 2027 Full Mocks: Geo → History → Phy Edu → Pol Sci → English
  {
    phase: 4,
    examSubjectToday: 'Geography',
    slot1: { subject: 'Geography', topic: 'BOARD MOCK 1: Full 3-Hr Geography Board PYQ Paper', isExamMorning: true },
    slot2: { subject: 'History', topic: 'Post-Mock Recovery + History Book 1–2 Rapid Recap & 1 PYQ' },
  },
  {
    phase: 4,
    slot1: { subject: 'History', topic: 'Board Revision Day: All 12 Themes Chronology, Sources & Map Sites' },
    slot2: { subject: 'History', topic: 'Solve 2 Full History Board PYQ Sets + 8-Mark Value-Point Audit' },
  },
  {
    phase: 4,
    examSubjectToday: 'History',
    slot1: { subject: 'History', topic: 'BOARD MOCK 2: Full 3-Hr History Board PYQ Paper', isExamMorning: true },
    slot2: { subject: 'Physical Education', topic: 'Post-Mock Reset + PE Units 1–5 & Fixtures Recap + 1 PYQ' },
  },
  {
    phase: 4,
    slot1: { subject: 'Physical Education', topic: 'Board Revision Day: Units 6–10, SAI Tests, Asanas & Biomechanics' },
    slot2: { subject: 'Physical Education', topic: 'Solve 2 Full PE Board PYQ Sets + Case-Study Assertion Drill' },
  },
  {
    phase: 4,
    examSubjectToday: 'Physical Education',
    slot1: { subject: 'Physical Education', topic: 'BOARD MOCK 3: Full 3-Hr Physical Edu Board PYQ Paper', isExamMorning: true },
    slot2: { subject: 'Political Science', topic: 'Post-Mock Reset + World Politics (Part A) Recap & 1 PYQ' },
  },
  {
    phase: 4,
    slot1: { subject: 'Political Science', topic: 'Board Revision Day: India Politics (Part B), Cartoons & Maps' },
    slot2: { subject: 'Political Science', topic: 'Solve 2 Full Political Science Board PYQ Sets + 6-Mark Outlines' },
  },
  {
    phase: 4,
    examSubjectToday: 'Political Science',
    slot1: { subject: 'Political Science', topic: 'BOARD MOCK 4: Full 3-Hr Political Science Board PYQ Paper', isExamMorning: true },
    slot2: { subject: 'English Elective', topic: 'Post-Mock Reset + Short Stories, Poetry & Novel Recap' },
  },
  {
    phase: 4,
    slot1: { subject: 'English Elective', topic: 'Board Revision Day: Grammar Lab Rules, Unseen & Writing Formats' },
    slot2: { subject: 'English Elective', topic: 'Solve 2 Full English Elective Board PYQ Sets + Word-Limit Check' },
  },
  {
    phase: 4,
    examSubjectToday: 'English Elective',
    slot1: { subject: 'English Elective', topic: 'BOARD MOCK 5: Full 3-Hr English Elective Board PYQ Paper', isExamMorning: true },
    slot2: { subject: 'Arts Board 2027', topic: 'Consolidate All 5 Subject Error Logs for Feb–Mar 2027 Boards' },
  },
]);

// ============================================================================
// STREAM 2: COMMERCE PRE-BOARD 2
// ============================================================================
const COMMERCE_DAYS = hydrateDays([
  // Phase 1: Dec 15 – Dec 27 (13 Days)
  {
    phase: 1,
    slot1: { subject: 'Accountancy', topic: 'Partnership Fundamentals & Goodwill Valuation' },
    slot2: { subject: 'English', topic: 'Reading Comprehension & Formal Writing Formats' },
  },
  {
    phase: 1,
    slot1: { subject: 'Economics', topic: 'Macroeconomics: National Income & Related Aggregates' },
    slot2: { subject: 'Business Studies', topic: 'Nature & Significance + Principles of Management' },
  },
  {
    phase: 1,
    slot1: { subject: 'Accountancy', topic: 'Admission of a Partner (Revaluation & Capital Adjustments)' },
    slot2: { subject: 'Physical Education', topic: 'Units 1–2: Sporting Events Fixtures & Children/Women' },
  },
  {
    phase: 1,
    slot1: { subject: 'Economics', topic: 'Money, Banking & Determination of Income and Employment' },
    slot2: { subject: 'Business Studies', topic: 'Business Environment & Planning (Case-Study Drills)' },
  },
  {
    phase: 1,
    slot1: { subject: 'Accountancy', topic: 'Retirement, Death of a Partner & Dissolution of Firm' },
    slot2: { subject: 'English', topic: 'Flamingo Prose (Themes, Extracts & Character Notes)' },
  },
  {
    phase: 1,
    slot1: { subject: 'Economics', topic: 'Government Budget & Balance of Payments (BoP / Forex)' },
    slot2: { subject: 'Physical Education', topic: 'Units 3–5: Yoga Preventive Asanas, CWSN & Nutrition' },
  },
  {
    phase: 1,
    slot1: { subject: 'Accountancy', topic: 'Accounting for Share Capital (Pro-Rata & Forfeiture)' },
    slot2: { subject: 'Business Studies', topic: 'Organising & Staffing (Process & Selection Tests)' },
  },
  {
    phase: 1,
    slot1: { subject: 'Economics', topic: 'Indian Economic Development: Pre-1991 & 1991 LPG Reforms' },
    slot2: { subject: 'English', topic: 'Flamingo Poetry (Poetic Devices & Extract MCQs)' },
  },
  {
    phase: 1,
    slot1: { subject: 'Accountancy', topic: 'Issue of Debentures (Collateral & Redemption Conditions)' },
    slot2: { subject: 'Business Studies', topic: 'Directing & Controlling (Motivation, Leadership & Ratios)' },
  },
  {
    phase: 1,
    slot1: { subject: 'Economics', topic: 'Indian Eco: Human Capital, Rural Development & Employment' },
    slot2: { subject: 'Physical Education', topic: 'Units 6–7: Test/Measurement & Sports Physiology/Injuries' },
  },
  {
    phase: 1,
    slot1: { subject: 'Accountancy', topic: 'Financial Statements Analysis & Accounting Ratios' },
    slot2: { subject: 'Business Studies', topic: 'Financial Management & Financial Markets (SEBI / Stock Exch.)' },
  },
  {
    phase: 1,
    slot1: { subject: 'Economics', topic: 'Sustainable Development & India–China–Pakistan Comparison' },
    slot2: { subject: 'English', topic: 'Vistas Supplementary Reader & Full Writing Section' },
  },
  {
    phase: 1,
    slot1: { subject: 'Accountancy', topic: 'Cash Flow Statement (Operating, Investing & Financing)' },
    slot2: { subject: 'Business Studies', topic: 'Marketing & Consumer Protection + Physical Edu (Units 8–10)' },
  },

  // Phase 2: Dec 28 – Jan 1 (5 Days) — 2 Full-Length PYQs/day (Accountancy & Economics separated)
  {
    phase: 2,
    slot1: { subject: 'Accountancy', topic: 'Full-Length Board PYQ Paper — Set 1 (80 Marks Timed)' },
    slot2: { subject: 'Business Studies', topic: 'Full-Length Board PYQ Paper — Set 1 (Case-Study Focus)' },
  },
  {
    phase: 2,
    slot1: { subject: 'Economics', topic: 'Full-Length Board PYQ Paper — Set 1 (Macro Numericals + IED)' },
    slot2: { subject: 'English', topic: 'Full-Length Board PYQ Paper — Set 1 (80 Marks Timed)' },
  },
  {
    phase: 2,
    slot1: { subject: 'Accountancy', topic: 'Full-Length Board PYQ Paper — Set 2 (Cash Flow & Pro-Rata)' },
    slot2: { subject: 'Physical Education', topic: 'Full-Length Board PYQ Paper — Set 1 (70 Marks Timed)' },
  },
  {
    phase: 2,
    slot1: { subject: 'Economics', topic: 'Full-Length Board PYQ Paper — Set 2 (Data & Graphs Focus)' },
    slot2: { subject: 'Business Studies', topic: 'Full-Length Board PYQ Paper — Set 2 (80 Marks Timed)' },
  },
  {
    phase: 2,
    slot1: { subject: 'English', topic: 'Full-Length Board PYQ Paper — Set 2 (Grammar + Literature)' },
    slot2: { subject: 'Physical Education', topic: 'Full-Length Board PYQ Paper — Set 2 (70 Marks Timed)' },
  },

  // Phase 3: Jan 2 – Jan 4 (3 Days) — Accountancy Final Sprint
  {
    phase: 3,
    slot1: { subject: 'Accountancy', topic: 'Partnership Accounts Complete Revision (All Adjustments)' },
    slot2: { subject: 'Accountancy', topic: 'Solve 2 Timed Accountancy PYQ Sets (Partnership Focus)' },
  },
  {
    phase: 3,
    slot1: { subject: 'Accountancy', topic: 'Company Accounts Complete (Share Forfeiture & Debentures)' },
    slot2: { subject: 'Accountancy', topic: 'Solve 2 Timed Accountancy PYQ Sets (Company Accounts)' },
  },
  {
    phase: 3,
    slot1: { subject: 'Accountancy', topic: 'Accounting Ratios Formulas & Cash Flow Statement Format' },
    slot2: { subject: 'Accountancy', topic: 'Solve 2 Rapid Full-Length Accountancy PYQ Sets' },
  },

  // Phase 4: Jan 5 – Jan 13 (9 Days) — Board 2027 Full Mocks: Accountancy → Economics → Phy Edu → BSt → English
  {
    phase: 4,
    examSubjectToday: 'Accountancy',
    slot1: { subject: 'Accountancy', topic: 'BOARD MOCK 1: Full 3-Hr Accountancy Board PYQ Paper', isExamMorning: true },
    slot2: { subject: 'Economics', topic: 'Post-Mock Reset + Macro National Income & Multiplier Recap' },
  },
  {
    phase: 4,
    slot1: { subject: 'Economics', topic: 'Board Revision Day: Full Macro Diagrams & Indian Eco Data Tables' },
    slot2: { subject: 'Economics', topic: 'Solve 2 Full Economics Board PYQ Sets + Numerical Accuracy Check' },
  },
  {
    phase: 4,
    examSubjectToday: 'Economics',
    slot1: { subject: 'Economics', topic: 'BOARD MOCK 2: Full 3-Hr Economics Board PYQ Paper', isExamMorning: true },
    slot2: { subject: 'Physical Education', topic: 'Post-Mock Reset + PE Units 1–5 & Fixtures Recap + 1 PYQ' },
  },
  {
    phase: 4,
    slot1: { subject: 'Physical Education', topic: 'Board Revision Day: Units 6–10, SAI Tests, Asanas & Biomechanics' },
    slot2: { subject: 'Physical Education', topic: 'Solve 2 Full PE Board PYQ Sets + Case-Study Assertion Drill' },
  },
  {
    phase: 4,
    examSubjectToday: 'Physical Education',
    slot1: { subject: 'Physical Education', topic: 'BOARD MOCK 3: Full 3-Hr Physical Edu Board PYQ Paper', isExamMorning: true },
    slot2: { subject: 'Business Studies', topic: 'Post-Mock Reset + Management Functions (Part A) Recap' },
  },
  {
    phase: 4,
    slot1: { subject: 'Business Studies', topic: 'Board Revision Day: Financial Mgmt, Markets, Marketing & Keywords' },
    slot2: { subject: 'Business Studies', topic: 'Solve 2 Full Business Studies Board PYQ Sets (Case-Study Mastery)' },
  },
  {
    phase: 4,
    examSubjectToday: 'Business Studies',
    slot1: { subject: 'Business Studies', topic: 'BOARD MOCK 4: Full 3-Hr Business Studies Board PYQ Paper', isExamMorning: true },
    slot2: { subject: 'English', topic: 'Post-Mock Reset + Flamingo & Vistas Key Theme Recap' },
  },
  {
    phase: 4,
    slot1: { subject: 'English', topic: 'Board Revision Day: Grammar Lab Drills, Unseen & Writing Formats' },
    slot2: { subject: 'English', topic: 'Solve 2 Full English Board PYQ Sets + Time-Budget Check' },
  },
  {
    phase: 4,
    examSubjectToday: 'English',
    slot1: { subject: 'English', topic: 'BOARD MOCK 5: Full 3-Hr English Core Board PYQ Paper', isExamMorning: true },
    slot2: { subject: 'Commerce Board 2027', topic: 'Consolidate All 5 Subject Error Logs for Feb–Mar 2027 Boards' },
  },
]);

// ============================================================================
// STREAM 3: SCIENCE PRE-BOARD 2
// ============================================================================
const SCIENCE_DAYS = hydrateDays([
  // Phase 1: Dec 15 – Dec 27 (13 Days) — Never pair heavy Physics & Chemistry on the same day
  {
    phase: 1,
    slot1: { subject: 'Physics', topic: 'Electrostatics & Capacitance (Gauss Law & Capacitors)' },
    slot2: { subject: 'English', topic: 'Reading Comprehension & Formal Writing Formats' },
  },
  {
    phase: 1,
    slot1: { subject: 'Chemistry', topic: 'Solutions & Electrochemistry (Nernst Eq. & Colligative)' },
    slot2: { subject: 'Biology', topic: 'Reproduction Unit (Flowering Plants, Human & Health)' },
  },
  {
    phase: 1,
    slot1: { subject: 'Physics', topic: 'Current Electricity & Moving Charges and Magnetism' },
    slot2: { subject: 'Physical Education', topic: 'Units 1–2: Sporting Events Fixtures & Children/Women' },
  },
  {
    phase: 1,
    slot1: { subject: 'Chemistry', topic: 'Chemical Kinetics & d- and f-Block Elements' },
    slot2: { subject: 'Biology', topic: 'Genetics: Principles of Inheritance & Molecular Basis' },
  },
  {
    phase: 1,
    slot1: { subject: 'Physics', topic: 'Magnetism, Electromagnetic Induction (EMI) & AC Circuits' },
    slot2: { subject: 'English', topic: 'Flamingo Prose (Themes, Extracts & Long Answers)' },
  },
  {
    phase: 1,
    slot1: { subject: 'Chemistry', topic: 'Coordination Compounds (IUPAC, VBT, CFT & Isomerism)' },
    slot2: { subject: 'Physical Education', topic: 'Units 3–5: Yoga Preventive Asanas, CWSN & Nutrition' },
  },
  {
    phase: 1,
    slot1: { subject: 'Physics', topic: 'Electromagnetic Waves & Ray Optics (Lens/Prism/Instruments)' },
    slot2: { subject: 'Biology', topic: 'Evolution & Human Health and Disease (Immunity)' },
  },
  {
    phase: 1,
    slot1: { subject: 'Chemistry', topic: 'Haloalkanes/Haloarenes & Alcohols, Phenols and Ethers' },
    slot2: { subject: 'English', topic: 'Flamingo Poetry (Poetic Devices & Extract Questions)' },
  },
  {
    phase: 1,
    slot1: { subject: 'Physics', topic: 'Wave Optics (YDSE/Diffraction) & Dual Nature of Radiation' },
    slot2: { subject: 'Biology', topic: 'Microbes in Human Welfare & Biotechnology (PCR / rDNA)' },
  },
  {
    phase: 1,
    slot1: { subject: 'Chemistry', topic: 'Aldehydes, Ketones & Carboxylic Acids (Name Reactions)' },
    slot2: { subject: 'Physical Education', topic: 'Units 6–7: Test/Measurement & Sports Physiology/Injuries' },
  },
  {
    phase: 1,
    slot1: { subject: 'Physics', topic: 'Atoms, Nuclei & Semiconductor Electronics (Diodes)' },
    slot2: { subject: 'Biology', topic: 'Ecology, Organisms/Populations, Ecosystem & Biodiversity' },
  },
  {
    phase: 1,
    slot1: { subject: 'Chemistry', topic: 'Amines & Biomolecules (Carbohydrates, Proteins, DNA)' },
    slot2: { subject: 'English', topic: 'Vistas Supplementary Reader & Full Writing Section' },
  },
  {
    phase: 1,
    slot1: { subject: 'Physics', topic: 'Complete Derivations, Formula Sheet & Numericals Recap' },
    slot2: { subject: 'Physical Education', topic: 'Units 8–10: Biomechanics, Psychology & Training in Sports' },
  },

  // Phase 2: Dec 28 – Jan 1 (5 Days) — 2 Full-Length PYQs/day (Physics & Chemistry separated)
  {
    phase: 2,
    slot1: { subject: 'Physics', topic: 'Full-Length Board PYQ Paper — Set 1 (70 Marks Timed)' },
    slot2: { subject: 'English', topic: 'Full-Length Board PYQ Paper — Set 1 (80 Marks Timed)' },
  },
  {
    phase: 2,
    slot1: { subject: 'Chemistry', topic: 'Full-Length Board PYQ Paper — Set 1 (70 Marks Timed)' },
    slot2: { subject: 'Biology', topic: 'Full-Length Board PYQ Paper — Set 1 (70 Marks + Diagrams)' },
  },
  {
    phase: 2,
    slot1: { subject: 'Physics', topic: 'Full-Length Board PYQ Paper — Set 2 (Case Studies + Graphs)' },
    slot2: { subject: 'Physical Education', topic: 'Full-Length Board PYQ Paper — Set 1 (70 Marks Timed)' },
  },
  {
    phase: 2,
    slot1: { subject: 'Chemistry', topic: 'Full-Length Board PYQ Paper — Set 2 (Conversions & Numericals)' },
    slot2: { subject: 'English', topic: 'Full-Length Board PYQ Paper — Set 2 (Grammar + Literature)' },
  },
  {
    phase: 2,
    slot1: { subject: 'Biology', topic: 'Full-Length Board PYQ Paper — Set 2 (Genetics & Biotech)' },
    slot2: { subject: 'Physical Education', topic: 'Full-Length Board PYQ Paper — Set 2 (70 Marks Timed)' },
  },

  // Phase 3: Jan 2 – Jan 4 (3 Days) — Physics Final Sprint
  {
    phase: 3,
    slot1: { subject: 'Physics', topic: 'Book 1 Complete Revision (Electrostatics through AC)' },
    slot2: { subject: 'Physics', topic: 'Solve 2 Timed Physics PYQ Sets (Book 1 Focus)' },
  },
  {
    phase: 3,
    slot1: { subject: 'Physics', topic: 'Book 2 Complete Revision (Optics, Modern & Semiconductors)' },
    slot2: { subject: 'Physics', topic: 'Solve 2 Timed Physics PYQ Sets (Book 2 Focus)' },
  },
  {
    phase: 3,
    slot1: { subject: 'Physics', topic: 'All Derivations, Ray/Circuit Graphs & Case-Study Drills' },
    slot2: { subject: 'Physics', topic: 'Solve 2 Rapid Full-Length Physics PYQ Sets' },
  },

  // Phase 4: Jan 5 – Jan 13 (9 Days) — Exam & Gap Days: Physics → Biology → Phy Edu → Chemistry → English
  {
    phase: 4,
    examSubjectToday: 'Physics',
    slot1: { subject: 'Physics', topic: 'BOARD MOCK 1: Full 3-Hr Physics Board PYQ Paper', isExamMorning: true },
    slot2: { subject: 'Biology', topic: 'Post-Mock Review + Reproduction & Genetics Rapid Recap' },
  },
  {
    phase: 4,
    slot1: { subject: 'Biology', topic: 'Board Revision Day: NCERT Diagrams, Biotech & Ecology Revision' },
    slot2: { subject: 'Biology', topic: 'Solve 2 Full Biology Board PYQ Sets + Terminology Audit' },
  },
  {
    phase: 4,
    examSubjectToday: 'Biology',
    slot1: { subject: 'Biology', topic: 'BOARD MOCK 2: Full 3-Hr Biology Board PYQ Paper', isExamMorning: true },
    slot2: { subject: 'Physical Education', topic: 'Post-Mock Review + PE Units 1–5 & Fixtures Recap + 1 PYQ' },
  },
  {
    phase: 4,
    slot1: { subject: 'Physical Education', topic: 'Board Revision Day: Units 6–10, SAI Tests, Asanas & Biomechanics' },
    slot2: { subject: 'Physical Education', topic: 'Solve 2 Full PE Board PYQ Sets + Case-Study Assertion Drill' },
  },
  {
    phase: 4,
    examSubjectToday: 'Physical Education',
    slot1: { subject: 'Physical Education', topic: 'BOARD MOCK 3: Full 3-Hr Physical Edu Board PYQ Paper', isExamMorning: true },
    slot2: { subject: 'Chemistry', topic: 'Post-Mock Review + Physical & Inorganic Formula Recap' },
  },
  {
    phase: 4,
    slot1: { subject: 'Chemistry', topic: 'Board Revision Day: All Organic Name Reactions, Tests & Conversions' },
    slot2: { subject: 'Chemistry', topic: 'Solve 2 Full Chemistry Board PYQ Sets + Mechanism Check' },
  },
  {
    phase: 4,
    examSubjectToday: 'Chemistry',
    slot1: { subject: 'Chemistry', topic: 'BOARD MOCK 4: Full 3-Hr Chemistry Board PYQ Paper', isExamMorning: true },
    slot2: { subject: 'English', topic: 'Post-Mock Review + Flamingo & Vistas Theme Recap' },
  },
  {
    phase: 4,
    slot1: { subject: 'English', topic: 'Board Revision Day: Grammar Lab Drills, Unseen & Writing Formats' },
    slot2: { subject: 'English', topic: 'Solve 2 Full English Board PYQ Sets + Word-Limit Audit' },
  },
  {
    phase: 4,
    examSubjectToday: 'English',
    slot1: { subject: 'English', topic: 'BOARD MOCK 5: Full 3-Hr English Core Board PYQ Paper', isExamMorning: true },
    slot2: { subject: 'Science Board 2027', topic: 'Consolidate All 5 Subject Error Logs for Feb–Mar 2027 Boards' },
  },
]);

export const STREAMS: Record<StreamId, StreamDefinition> = {
  arts: {
    id: 'arts',
    name: 'Arts Board 2027',
    shortName: 'Arts',
    tagline: 'Physical Edu · Geography · English Elective · Political Science · History',
    balanceRule: 'Zero-Overlap Rule: History and Political Science are strictly scheduled on separate days.',
    exams: [
      { id: 'arts-pe', dateISO: '2027-02-18', dateLabel: '18 Feb (Thu)', subject: 'Physical Education', shortSubject: 'Phy. Edu' },
      { id: 'arts-geo', dateISO: '2027-02-25', dateLabel: '25 Feb (Thu)', subject: 'Geography', shortSubject: 'Geography' },
      { id: 'arts-eng', dateISO: '2027-03-05', dateLabel: '05 Mar (Fri)', subject: 'English Elective', shortSubject: 'English Elec.' },
      { id: 'arts-pol', dateISO: '2027-03-19', dateLabel: '19 Mar (Fri)', subject: 'Political Science', shortSubject: 'Pol. Science' },
      { id: 'arts-his', dateISO: '2027-03-27', dateLabel: '27 Mar (Sat)', subject: 'History', shortSubject: 'History' },
    ],
    subjects: [
      { id: 'geo', name: 'Geography', shortName: 'Geography', defaultTargetPyqs: 12 },
      { id: 'his', name: 'History', shortName: 'History', defaultTargetPyqs: 12 },
      { id: 'pe', name: 'Physical Education', shortName: 'Phy. Edu', defaultTargetPyqs: 10 },
      { id: 'pol', name: 'Political Science', shortName: 'Pol. Sci', defaultTargetPyqs: 12 },
      { id: 'eng', name: 'English Elective', shortName: 'English', defaultTargetPyqs: 10 },
    ],
    days: ARTS_DAYS,
  },
  commerce: {
    id: 'commerce',
    name: 'Commerce Board 2027',
    shortName: 'Commerce',
    tagline: 'Physical Edu · English Core · Economics · Accountancy · Business Studies',
    balanceRule: 'Balance Rule: Numerical-heavy Accountancy is paired with theory/light subjects and kept separate from Economics.',
    exams: [
      { id: 'com-pe', dateISO: '2027-02-18', dateLabel: '18 Feb (Thu)', subject: 'Physical Education', shortSubject: 'Phy. Edu' },
      { id: 'com-eng', dateISO: '2027-03-05', dateLabel: '05 Mar (Fri)', subject: 'English Core', shortSubject: 'English' },
      { id: 'com-eco', dateISO: '2027-03-17', dateLabel: '17 Mar (Wed)', subject: 'Economics', shortSubject: 'Economics' },
      { id: 'com-acc', dateISO: '2027-03-23', dateLabel: '23 Mar (Tue)', subject: 'Accountancy', shortSubject: 'Accountancy' },
      { id: 'com-bst', dateISO: '2027-03-29', dateLabel: '29 Mar (Mon)', subject: 'Business Studies', shortSubject: 'Business St.' },
    ],
    subjects: [
      { id: 'acc', name: 'Accountancy', shortName: 'Accountancy', defaultTargetPyqs: 14 },
      { id: 'eco', name: 'Economics', shortName: 'Economics', defaultTargetPyqs: 12 },
      { id: 'pe', name: 'Physical Education', shortName: 'Phy. Edu', defaultTargetPyqs: 10 },
      { id: 'bst', name: 'Business Studies', shortName: 'Business St.', defaultTargetPyqs: 12 },
      { id: 'eng', name: 'English Core', shortName: 'English', defaultTargetPyqs: 10 },
    ],
    days: COMMERCE_DAYS,
  },
  science: {
    id: 'science',
    name: 'Science Board 2027',
    shortName: 'Science',
    tagline: 'Physical Edu · Physics · Chemistry · English Core · Biology',
    balanceRule: 'Balance Rule: Derivation & numerical-heavy Physics and Chemistry are balanced with Biology, Physical Edu, or English.',
    exams: [
      { id: 'sci-pe', dateISO: '2027-02-18', dateLabel: '18 Feb (Thu)', subject: 'Physical Education', shortSubject: 'Phy. Edu' },
      { id: 'sci-phy', dateISO: '2027-02-21', dateLabel: '21 Feb (Sun)', subject: 'Physics', shortSubject: 'Physics' },
      { id: 'sci-che', dateISO: '2027-02-27', dateLabel: '27 Feb (Sat)', subject: 'Chemistry', shortSubject: 'Chemistry' },
      { id: 'sci-eng', dateISO: '2027-03-05', dateLabel: '05 Mar (Fri)', subject: 'English Core', shortSubject: 'English' },
      { id: 'sci-bio', dateISO: '2027-03-25', dateLabel: '25 Mar (Thu)', subject: 'Biology', shortSubject: 'Biology' },
    ],
    subjects: [
      { id: 'phy', name: 'Physics', shortName: 'Physics', defaultTargetPyqs: 14 },
      { id: 'che', name: 'Chemistry', shortName: 'Chemistry', defaultTargetPyqs: 14 },
      { id: 'bio', name: 'Biology', shortName: 'Biology', defaultTargetPyqs: 12 },
      { id: 'pe', name: 'Physical Education', shortName: 'Phy. Edu', defaultTargetPyqs: 10 },
      { id: 'eng', name: 'English Core', shortName: 'English', defaultTargetPyqs: 10 },
    ],
    days: SCIENCE_DAYS,
  },
};

export const STREAM_LIST: StreamDefinition[] = [STREAMS.arts, STREAMS.commerce, STREAMS.science];
