export type VvvSubjectId = 'his' | 'pol' | 'geo' | 'eng' | 'pe';

export interface PreBoardTask {
  id: string;
  slotLabel: string; // e.g., 'Core Block' | 'Secondary Block' | 'Night PYQ Sprint'
  subjectId: VvvSubjectId;
  title: string;
  targetMinutes: number;
  completed: boolean;
}

export interface PreBoardDay {
  dayNumber: number; // 1..30
  dateISO: string; // '2026-12-15' .. '2027-01-13'
  phase: 1 | 2 | 3;
  phaseTitle: string;
  focusHeading: string;
  tasks: PreBoardTask[];
  note: string;
}

export interface VvvSubjectMeta {
  id: VvvSubjectId;
  name: string;
  shortName: string;
  code: string;
  defaultPyqTarget: number;
}

export const VVV_SUBJECTS: VvvSubjectMeta[] = [
  { id: 'his', name: 'History', shortName: 'History', code: '027', defaultPyqTarget: 80 },
  { id: 'pol', name: 'Political Science', shortName: 'Pol. Science', code: '028', defaultPyqTarget: 80 },
  { id: 'geo', name: 'Geography', shortName: 'Geography', code: '029', defaultPyqTarget: 75 },
  { id: 'eng', name: 'English Elective', shortName: 'English', code: '001', defaultPyqTarget: 70 },
  { id: 'pe', name: 'Physical Education', shortName: 'Phy. Ed.', code: '048', defaultPyqTarget: 75 },
];

export const VVV_SUBJECT_MAP: Record<VvvSubjectId, VvvSubjectMeta> = {
  his: VVV_SUBJECTS[0],
  pol: VVV_SUBJECTS[1],
  geo: VVV_SUBJECTS[2],
  eng: VVV_SUBJECTS[3],
  pe: VVV_SUBJECTS[4],
};

function addDaysISO(baseISO: string, offset: number): string {
  const [y, m, d] = baseISO.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + offset));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

interface RawDaySeed {
  phase: 1 | 2 | 3;
  focusHeading: string;
  tasks: [
    { subjectId: VvvSubjectId; title: string; targetMinutes: number },
    { subjectId: VvvSubjectId; title: string; targetMinutes: number },
    { subjectId: VvvSubjectId; title: string; targetMinutes: number },
  ];
}

// 30-day Pre-Board 2 Sprint: Dec 15, 2026 -> Jan 13, 2027
// Strict Rule Honored: Zero History + Political Science overlap on any single day.
const RAW_PREBOARD2_SEEDS: RawDaySeed[] = [
  // PHASE 1: CORE SYLLABUS MASTERY (Days 1–16 | Dec 15 – Dec 30)
  {
    phase: 1,
    focusHeading: 'Harappan Foundations & English Tenses',
    tasks: [
      { subjectId: 'his', title: 'Theme 1: Bricks, Beads & Bones (Harappan Civilisation)', targetMinutes: 90 },
      { subjectId: 'eng', title: 'Grammar: Tenses & Sequence of Tenses + Kaleidoscope Short Story', targetMinutes: 60 },
      { subjectId: 'his', title: '15 History Theme 1 PYQs & Harappan Map Sites', targetMinutes: 45 },
    ],
  },
  {
    phase: 1,
    focusHeading: 'End of Bipolarity & Sports Management',
    tasks: [
      { subjectId: 'pol', title: 'Ch 1: The End of Bipolarity (USSR Disintegration & Shock Therapy)', targetMinutes: 90 },
      { subjectId: 'pe', title: 'Unit 1: Management of Sporting Events (Fixtures & Committees)', targetMinutes: 60 },
      { subjectId: 'pol', title: '15 Political Science Ch 1 MCQs & 4-Mark Answers', targetMinutes: 45 },
    ],
  },
  {
    phase: 1,
    focusHeading: 'Human Geography & Reported Speech',
    tasks: [
      { subjectId: 'geo', title: 'Book 1 Ch 1–2: Human Geography Nature & World Population', targetMinutes: 90 },
      { subjectId: 'eng', title: 'Grammar: Direct & Indirect Speech + Notice Writing Format', targetMinutes: 60 },
      { subjectId: 'geo', title: 'Geography Data-Based Questions & Density Calculations', targetMinutes: 45 },
    ],
  },
  {
    phase: 1,
    focusHeading: 'Early States, Kinship & PE Children/Women',
    tasks: [
      { subjectId: 'his', title: 'Theme 2–3: Kings, Farmers & Towns + Kinship, Caste & Class', targetMinutes: 90 },
      { subjectId: 'pe', title: 'Unit 2: Children & Women in Sports (Postural Deformities)', targetMinutes: 60 },
      { subjectId: 'his', title: 'Source-Based Passage Drill on Ashokan Inscriptions', targetMinutes: 45 },
    ],
  },
  {
    phase: 1,
    focusHeading: 'Centres of Power & World Map Work',
    tasks: [
      { subjectId: 'pol', title: 'Ch 2–3: Contemporary Centres of Power & South Asia', targetMinutes: 90 },
      { subjectId: 'geo', title: 'Book 1 Ch 3: Human Development + World Map Practicum', targetMinutes: 60 },
      { subjectId: 'pol', title: 'Cartoon-Based Questions (EU, ASEAN, SAARC)', targetMinutes: 45 },
    ],
  },
  {
    phase: 1,
    focusHeading: 'Primary & Secondary Activities + Voice',
    tasks: [
      { subjectId: 'geo', title: 'Book 1 Ch 4–5: Primary & Secondary Activities', targetMinutes: 90 },
      { subjectId: 'eng', title: 'Grammar: Active & Passive Voice + Letter to Editor', targetMinutes: 60 },
      { subjectId: 'pe', title: 'Unit 3: Yoga as Preventive Measure for Lifestyle Disease', targetMinutes: 45 },
    ],
  },
  {
    phase: 1,
    focusHeading: 'Sunday Timed Checkpoint — History Part I',
    tasks: [
      { subjectId: 'his', title: 'Theme 4: Thinkers, Beliefs & Buildings (Buddhism & Sanchi)', targetMinutes: 90 },
      { subjectId: 'his', title: 'Timed 40-Mark Mini Paper: History Part I (Themes 1–4)', targetMinutes: 75 },
      { subjectId: 'eng', title: 'Error Correction & Editing Drill (15 Sentences)', targetMinutes: 35 },
    ],
  },
  {
    phase: 1,
    focusHeading: 'International Organisations & PE CWSN',
    tasks: [
      { subjectId: 'pol', title: 'Ch 4–5: International Organisations & Contemporary Security', targetMinutes: 90 },
      { subjectId: 'pe', title: 'Unit 4: Physical Education & Sports for CWSN (Paralympics)', targetMinutes: 60 },
      { subjectId: 'pol', title: 'UN Security Council Reform & Human Security 6-Mark PYQs', targetMinutes: 45 },
    ],
  },
  {
    phase: 1,
    focusHeading: 'Travellers, Bhakti-Sufi & Clauses',
    tasks: [
      { subjectId: 'his', title: 'Theme 5–6: Through the Eyes of Travellers & Bhakti-Sufi Traditions', targetMinutes: 90 },
      { subjectId: 'eng', title: 'Grammar: Clauses & Sentence Transformation (Simple/Complex)', targetMinutes: 60 },
      { subjectId: 'his', title: 'Al-Biruni, Ibn Battuta & Kabir-Mirabai Value Point Recall', targetMinutes: 45 },
    ],
  },
  {
    phase: 1,
    focusHeading: 'Tertiary Activities, Transport & Nutrition',
    tasks: [
      { subjectId: 'geo', title: 'Book 1 Ch 6–8: Tertiary, Transport & International Trade', targetMinutes: 90 },
      { subjectId: 'pe', title: 'Unit 5: Sports & Nutrition (Macro/Micro Nutrients & BMI)', targetMinutes: 60 },
      { subjectId: 'geo', title: 'Major Sea Ports, Airports & Trans-Continental Railways Map', targetMinutes: 45 },
    ],
  },
  {
    phase: 1,
    focusHeading: 'Environment, Globalisation & Modals',
    tasks: [
      { subjectId: 'pol', title: 'Ch 6–7: Environment, Natural Resources & Globalisation', targetMinutes: 90 },
      { subjectId: 'eng', title: 'Grammar: Modals & Conditionals + Article Writing', targetMinutes: 60 },
      { subjectId: 'pol', title: 'Part A Full Rapid Revision & 20 Objective PYQs', targetMinutes: 45 },
    ],
  },
  {
    phase: 1,
    focusHeading: 'Vijayanagara, Zamindars & Test Measurement',
    tasks: [
      { subjectId: 'his', title: 'Theme 7–8: An Imperial Capital Vijayanagara & Peasants/Zamindars', targetMinutes: 90 },
      { subjectId: 'pe', title: 'Unit 6: Test & Measurement in Sports (SAI Khelo India)', targetMinutes: 60 },
      { subjectId: 'his', title: 'Hampi Architecture & Ain-i-Akbari Long Answer Outlines', targetMinutes: 45 },
    ],
  },
  {
    phase: 1,
    focusHeading: 'India Population, Settlements & Land',
    tasks: [
      { subjectId: 'geo', title: 'Book 2 Ch 1–3: India Population, Human Settlements & Land Resources', targetMinutes: 90 },
      { subjectId: 'eng', title: 'Literature: Poetry Critical Appreciation + Literary Devices', targetMinutes: 60 },
      { subjectId: 'geo', title: 'India Demographic Map & Cropping Pattern PYQs', targetMinutes: 45 },
    ],
  },
  {
    phase: 1,
    focusHeading: 'Sunday Timed Checkpoint — Political Science Part A',
    tasks: [
      { subjectId: 'pol', title: 'Book 2 Ch 8–9: Nation-Building & Era of One-Party Dominance', targetMinutes: 90 },
      { subjectId: 'pol', title: 'Timed 40-Mark Mini Paper: Contemporary World Politics', targetMinutes: 75 },
      { subjectId: 'pe', title: 'Unit 7: Physiology & Injuries in Sports (Cardiorespiratory)', targetMinutes: 45 },
    ],
  },
  {
    phase: 1,
    focusHeading: 'Colonialism, 1857 Revolt & Writing Skills',
    tasks: [
      { subjectId: 'his', title: 'Theme 9–10: Colonialism & Countryside + Rebels and the Raj', targetMinutes: 90 },
      { subjectId: 'eng', title: 'Writing Mastery: Report Writing & Discursive Essay Structure', targetMinutes: 60 },
      { subjectId: 'his', title: '1857 Centres Map Drill & Permanent Settlement vs Ryotwari', targetMinutes: 45 },
    ],
  },
  {
    phase: 1,
    focusHeading: 'Water, Minerals & Planning in India',
    tasks: [
      { subjectId: 'geo', title: 'Book 2 Ch 4–6: Water, Mineral/Energy & Planning in Indian Context', targetMinutes: 90 },
      { subjectId: 'pe', title: 'Unit 8–10: Biomechanics, Psychology & Training in Sports', targetMinutes: 75 },
      { subjectId: 'geo', title: 'Indian Oil Refineries, Coal/Iron Mines & Indira Gandhi Canal Map', targetMinutes: 45 },
    ],
  },

  // PHASE 2: CHAPTERWISE PYQS, MAPS & WEAK SPOTS (Days 17–24 | Dec 31 – Jan 7)
  {
    phase: 2,
    focusHeading: 'Planned Development, External Relations & Congress',
    tasks: [
      { subjectId: 'pol', title: 'Ch 10–12: Planned Development, External Relations & Congress System', targetMinutes: 90 },
      { subjectId: 'eng', title: 'Grammar Mixed Board Test (Tenses, Voice, Speech, Transformation)', targetMinutes: 60 },
      { subjectId: 'pol', title: 'India Foreign Policy (NAM, 1962/1971) & 1967 Election PYQs', targetMinutes: 45 },
    ],
  },
  {
    phase: 2,
    focusHeading: 'Mahatma Gandhi & Framing the Constitution',
    tasks: [
      { subjectId: 'his', title: 'Theme 11–12: Mahatma Gandhi & Framing the Constitution', targetMinutes: 90 },
      { subjectId: 'geo', title: 'Book 2 Ch 7–9: Transport, Trade & Geographical Perspective', targetMinutes: 75 },
      { subjectId: 'his', title: 'National Movement Map (Champaran, Dandi, Chauri Chaura, Amritsar)', targetMinutes: 45 },
    ],
  },
  {
    phase: 2,
    focusHeading: 'Emergency, Regional Aspirations & Coalition Era',
    tasks: [
      { subjectId: 'pol', title: 'Ch 13–15: Crisis of Democratic Order, Regional Aspirations & Recent Politics', targetMinutes: 90 },
      { subjectId: 'pe', title: 'Full PE Case-Study & Assertion-Reason PYQ Drill (30 Qs)', targetMinutes: 60 },
      { subjectId: 'pol', title: 'India Political Map Identification (States & Movements)', targetMinutes: 45 },
    ],
  },
  {
    phase: 2,
    focusHeading: 'History High-Weightage 8-Mark Writing Sprint',
    tasks: [
      { subjectId: 'his', title: 'Write 4 Full 8-Mark Model Answers (Themes 1, 6, 10, 11)', targetMinutes: 90 },
      { subjectId: 'eng', title: 'Unseen Comprehension + Editing/Omission 20-Question Sprint', targetMinutes: 60 },
      { subjectId: 'his', title: 'Review All 12 History Themes Chronology & NCERT Keywords', targetMinutes: 45 },
    ],
  },
  {
    phase: 2,
    focusHeading: 'Sunday Timed Checkpoint — Geography Complete',
    tasks: [
      { subjectId: 'geo', title: 'Full Geography Map Book Drill (World + India Complete)', targetMinutes: 75 },
      { subjectId: 'geo', title: 'Timed 70-Mark Geography Previous Year Paper (CBSE 2025)', targetMinutes: 120 },
      { subjectId: 'pe', title: 'PE Formula Sheet: Fixtures, BMR, Newton Laws & Training Cycles', targetMinutes: 40 },
    ],
  },
  {
    phase: 2,
    focusHeading: 'Political Science 6-Mark & Cartoon Marathon',
    tasks: [
      { subjectId: 'pol', title: 'Political Science Part B PYQ Sprint (2022–2025 Board Sets)', targetMinutes: 90 },
      { subjectId: 'eng', title: 'English Elective Non-Fiction & Drama Answer Structuring', targetMinutes: 60 },
      { subjectId: 'pol', title: 'All NCERT Political Cartoons & Passage Questions Revision', targetMinutes: 45 },
    ],
  },
  {
    phase: 2,
    focusHeading: 'History Source-Based & Map Perfection',
    tasks: [
      { subjectId: 'his', title: 'History Complete PYQ Bank (All 3 Parts Mixed 35 Qs)', targetMinutes: 90 },
      { subjectId: 'pe', title: 'Physical Education 5-Mark Long Answers & Asanas Diagram Drill', targetMinutes: 60 },
      { subjectId: 'eng', title: 'Grammar Weak-Spot Repair (Modals, Clauses & Prepositions)', targetMinutes: 45 },
    ],
  },
  {
    phase: 2,
    focusHeading: 'Geography Data-Interpretation & English Polish',
    tasks: [
      { subjectId: 'geo', title: 'Geography Case-Study & Graph/Table PYQs (All Units)', targetMinutes: 90 },
      { subjectId: 'eng', title: 'Full Writing Section Drill (Notice + Letter + Article + Essay)', targetMinutes: 75 },
      { subjectId: 'pe', title: 'Physical Education Rapid MCQ & Assertion-Reason Test', targetMinutes: 40 },
    ],
  },

  // PHASE 3: FULL PRE-BOARD 2 MOCKS & FINAL POLISH (Days 25–30 | Jan 8 – Jan 13)
  {
    phase: 3,
    focusHeading: 'Full Mock 1 — History (80 Marks, 3 Hours)',
    tasks: [
      { subjectId: 'his', title: 'Timed 3-Hour History Full-Length Pre-Board Mock Paper', targetMinutes: 180 },
      { subjectId: 'his', title: 'Self-Evaluation with CBSE Marking Scheme & Error Log', targetMinutes: 45 },
      { subjectId: 'eng', title: 'Light Grammar Flash Revision (20 High-Frequency Rules)', targetMinutes: 30 },
    ],
  },
  {
    phase: 3,
    focusHeading: 'Full Mock 2 — Political Science (80 Marks, 3 Hours)',
    tasks: [
      { subjectId: 'pol', title: 'Timed 3-Hour Political Science Full-Length Pre-Board Mock', targetMinutes: 180 },
      { subjectId: 'pol', title: 'Marking Scheme Audit: Timeline Dates & Treaties Check', targetMinutes: 45 },
      { subjectId: 'pe', title: 'Quick Revision: Yoga Asanas & Biomechanics Definitions', targetMinutes: 30 },
    ],
  },
  {
    phase: 3,
    focusHeading: 'Full Mock 3 — Geography (70 Marks, 3 Hours)',
    tasks: [
      { subjectId: 'geo', title: 'Timed 3-Hour Geography Pre-Board Mock + 10-Mark Map Paper', targetMinutes: 180 },
      { subjectId: 'geo', title: 'Check Map Pin Accuracy & Statistical Terminology', targetMinutes: 45 },
      { subjectId: 'eng', title: 'Quick Recall: Poetic Devices & Literature Quotes', targetMinutes: 30 },
    ],
  },
  {
    phase: 3,
    focusHeading: 'Full Mock 4 — English Elective (80 Marks, 3 Hours)',
    tasks: [
      { subjectId: 'eng', title: 'Timed 3-Hour English Full Pre-Board Mock Paper', targetMinutes: 180 },
      { subjectId: 'eng', title: 'Grammar Accuracy Check & Writing Word-Limit Audit', targetMinutes: 45 },
      { subjectId: 'his', title: 'Quick Recall: History Part I–III Important Years', targetMinutes: 30 },
    ],
  },
  {
    phase: 3,
    focusHeading: 'Full Mock 5 — Physical Education (70 Marks, 3 Hours)',
    tasks: [
      { subjectId: 'pe', title: 'Timed 3-Hour Physical Education Pre-Board Mock Paper', targetMinutes: 180 },
      { subjectId: 'pe', title: 'Review Fixture Formulas, Contraindications & SAI Tests', targetMinutes: 45 },
      { subjectId: 'pol', title: 'Quick Recall: Leaders, Coalitions & International Summits', targetMinutes: 30 },
    ],
  },
  {
    phase: 3,
    focusHeading: 'Pre-Board 2 Eve — Calm Final Consolidation',
    tasks: [
      { subjectId: 'eng', title: 'Final Grammar Golden Rules & Format Headings Scan', targetMinutes: 45 },
      { subjectId: 'geo', title: 'Final Map Checklist & Key NCERT Definitions Review', targetMinutes: 45 },
      { subjectId: 'pe', title: 'Review Personal Error Log, Pack Admit Card & Sleep Early', targetMinutes: 30 },
    ],
  },
];

const PHASE_TITLES: Record<1 | 2 | 3, string> = {
  1: 'Phase 1 · Core Syllabus Mastery',
  2: 'Phase 2 · PYQs, Maps & Weak Spots',
  3: 'Phase 3 · Full Mocks & Final Polish',
};

const SLOT_LABELS = ['Core Study Block', 'Secondary Block', 'PYQ & Recall Sprint'] as const;

export function createDefaultPreBoard2Days(): PreBoardDay[] {
  return RAW_PREBOARD2_SEEDS.map((seed, index) => {
    const dayNumber = index + 1;
    const dateISO = addDaysISO('2026-12-15', index);
    return {
      dayNumber,
      dateISO,
      phase: seed.phase,
      phaseTitle: PHASE_TITLES[seed.phase],
      focusHeading: seed.focusHeading,
      note: '',
      tasks: seed.tasks.map((t, tIdx) => ({
        id: `pb2-d${dayNumber}-t${tIdx + 1}`,
        slotLabel: SLOT_LABELS[tIdx],
        subjectId: t.subjectId,
        title: t.title,
        targetMinutes: t.targetMinutes,
        completed: false,
      })),
    };
  });
}

export function formatShortDate(dateISO: string): {
  weekday: string;
  dayNum: string;
  monthShort: string;
  fullLabel: string;
} {
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const weekday = dt.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
  const monthShort = dt.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
  const dayNum = String(d);
  return {
    weekday,
    dayNum,
    monthShort,
    fullLabel: `${weekday}, ${dayNum} ${monthShort} ${y}`,
  };
}
