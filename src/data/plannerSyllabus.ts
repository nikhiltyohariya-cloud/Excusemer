import {
  CustomExamDate,
  PlannerDay,
  PlannerSlot,
  PlannerSubjectId,
} from '../types';

export const DEFAULT_START_DATE_ISO = '2026-12-14'; // Monday, Dec 14, 2026 → Day 60 = Feb 11, 2027

export interface PlannerSubjectMeta {
  id: PlannerSubjectId;
  name: string;
  shortName: string;
  code: string;
  // Distinct soft color pills (WCAG AA contrast in both Light and Dark themes)
  pillClass: string;
  barClass: string;
  ringClass: string;
}

export const PLANNER_SUBJECTS: Record<PlannerSubjectId, PlannerSubjectMeta> = {
  his: {
    id: 'his',
    name: 'History',
    shortName: 'History',
    code: '027',
    pillClass:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-800/70',
    barClass: 'bg-amber-600 dark:bg-amber-500',
    ringClass: 'ring-amber-500/30',
  },
  pol: {
    id: 'pol',
    name: 'Political Science',
    shortName: 'Pol. Science',
    code: '028',
    pillClass:
      'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-200 dark:border-indigo-800/70',
    barClass: 'bg-indigo-600 dark:bg-indigo-500',
    ringClass: 'ring-indigo-500/30',
  },
  geo: {
    id: 'geo',
    name: 'Geography',
    shortName: 'Geography',
    code: '029',
    pillClass:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-800/70',
    barClass: 'bg-emerald-600 dark:bg-emerald-500',
    ringClass: 'ring-emerald-500/30',
  },
  eng: {
    id: 'eng',
    name: 'English Elective',
    shortName: 'English Elec.',
    code: '001',
    pillClass:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-800/70',
    barClass: 'bg-rose-600 dark:bg-rose-500',
    ringClass: 'ring-rose-500/30',
  },
  pe: {
    id: 'pe',
    name: 'Physical Education',
    shortName: 'Physical Ed.',
    code: '048',
    pillClass:
      'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-200 dark:border-sky-800/70',
    barClass: 'bg-sky-600 dark:bg-sky-500',
    ringClass: 'ring-sky-500/30',
  },
};

export const PLANNER_SUBJECT_ORDER: PlannerSubjectId[] = [
  'his',
  'pol',
  'geo',
  'eng',
  'pe',
];

export const DEFAULT_EXAM_DATES: CustomExamDate[] = [
  { id: 'exam-pe', label: 'Physical Education (048)', dateISO: '2027-02-18', subjectId: 'pe' },
  { id: 'exam-geo', label: 'Geography (029)', dateISO: '2027-02-25', subjectId: 'geo' },
  { id: 'exam-eng', label: 'English Elective (001)', dateISO: '2027-03-05', subjectId: 'eng' },
  { id: 'exam-pol', label: 'Political Science (028)', dateISO: '2027-03-19', subjectId: 'pol' },
  { id: 'exam-his', label: 'History (027)', dateISO: '2027-03-27', subjectId: 'his' },
];

interface TopicItem {
  topic: string;
  bookTag: string;
  notes?: string;
}

// --- PHASE 1 SYLLABUS QUEUES (Days 1–42: 100% Full Syllabus Coverage) ---

// History: 12 Themes across 12 Mon/Thu slots
const HISTORY_PHASE1: TopicItem[] = [
  { topic: 'Theme 1: Bricks, Beads and Bones (The Harappan Civilisation)', bookTag: 'Themes Part I' },
  { topic: 'Theme 2: Kings, Farmers and Towns', bookTag: 'Themes Part I' },
  { topic: 'Theme 3: Kinship, Caste and Class', bookTag: 'Themes Part I' },
  { topic: 'Theme 4: Thinkers, Beliefs and Buildings', bookTag: 'Themes Part I' },
  { topic: 'Theme 5: Through the Eyes of Travellers', bookTag: 'Themes Part II' },
  { topic: 'Theme 6: Bhakti-Sufi Traditions', bookTag: 'Themes Part II' },
  { topic: 'Theme 7: An Imperial Capital: Vijayanagara', bookTag: 'Themes Part II' },
  { topic: 'Theme 8: Peasants, Zamindars and the State', bookTag: 'Themes Part II' },
  { topic: 'Theme 9: Colonialism and the Countryside', bookTag: 'Themes Part III' },
  { topic: 'Theme 10: Rebels and the Raj', bookTag: 'Themes Part III' },
  { topic: 'Theme 11: Mahatma Gandhi and the National Movement', bookTag: 'Themes Part III' },
  { topic: 'Theme 12: Framing the Constitution', bookTag: 'Themes Part III' },
];

// Political Science: 15 Chapters across 12 Tue/Fri slots (Book 1: 7 chs, Book 2: 8 chs)
const POLSCI_PHASE1: TopicItem[] = [
  { topic: 'Ch. 1: The End of Bipolarity', bookTag: 'Contemporary World Politics' },
  { topic: 'Ch. 2: Contemporary Centres of Power', bookTag: 'Contemporary World Politics' },
  { topic: 'Ch. 3: Contemporary South Asia', bookTag: 'Contemporary World Politics' },
  { topic: 'Ch. 4: International Organisations', bookTag: 'Contemporary World Politics' },
  {
    topic: 'Ch. 5: Security in the Contemporary World & Ch. 6: Environment and Natural Resources',
    bookTag: 'Contemporary World Politics',
  },
  { topic: 'Ch. 7: Globalisation', bookTag: 'Contemporary World Politics' },
  { topic: 'Ch. 8: Challenges of Nation-Building', bookTag: 'Politics in India Since Independence' },
  {
    topic: 'Ch. 9: Era of One-Party Dominance & Ch. 10: Politics of Planned Development',
    bookTag: 'Politics in India Since Independence',
  },
  { topic: "Ch. 11: India's External Relations", bookTag: 'Politics in India Since Independence' },
  {
    topic: 'Ch. 12: Challenges to and Restoration of the Congress System',
    bookTag: 'Politics in India Since Independence',
  },
  { topic: 'Ch. 13: The Crisis of Democratic Order', bookTag: 'Politics in India Since Independence' },
  {
    topic: 'Ch. 14: Regional Aspirations & Ch. 15: Recent Developments in Indian Politics',
    bookTag: 'Politics in India Since Independence',
  },
];

// Geography: 17 Chapters across 12 Wed/Sat slots (Book 1: 8 chs, Book 2: 9 chs)
const GEO_PHASE1: TopicItem[] = [
  {
    topic: 'Ch. 1: Human Geography: Nature and Scope & Ch. 2: The World Population: Distribution, Density and Growth',
    bookTag: 'Fundamentals of Human Geography',
  },
  { topic: 'Ch. 3: Human Development', bookTag: 'Fundamentals of Human Geography' },
  { topic: 'Ch. 4: Primary Activities', bookTag: 'Fundamentals of Human Geography' },
  { topic: 'Ch. 5: Secondary Activities', bookTag: 'Fundamentals of Human Geography' },
  { topic: 'Ch. 6: Tertiary and Quaternary Activities', bookTag: 'Fundamentals of Human Geography' },
  {
    topic: 'Ch. 7: Transport and Communication (World) & Ch. 8: International Trade (World)',
    bookTag: 'Fundamentals of Human Geography',
  },
  {
    topic: 'Ch. 9: Population: Distribution, Density, Growth and Composition & Ch. 10: Human Settlements',
    bookTag: 'India: People and Economy',
  },
  { topic: 'Ch. 11: Land Resources and Agriculture', bookTag: 'India: People and Economy' },
  {
    topic: 'Ch. 12: Water Resources & Ch. 13: Mineral and Energy Resources',
    bookTag: 'India: People and Economy',
  },
  {
    topic: 'Ch. 14: Planning and Sustainable Development in Indian Context',
    bookTag: 'India: People and Economy',
  },
  {
    topic: 'Ch. 15: Transport and Communication (India) & Ch. 16: International Trade (India)',
    bookTag: 'India: People and Economy',
  },
  {
    topic: 'Ch. 17: Geographical Perspective on Selected Issues and Problems',
    bookTag: 'India: People and Economy',
  },
];

// Friday Slot 2: Geography Map / Data Work (6 Phase 1 slots — paired with Pol Sci Slot 1, zero History overlap)
const GEO_MAP_PHASE1: TopicItem[] = [
  { topic: 'World Map Work: Major Areas of Subsistence Gathering, Nomadic Herding & Commercial Farming', bookTag: 'Geo Map & Data Work' },
  { topic: 'World Map Work: Trans-Continental Railways (Trans-Siberian, Trans-Canadian, Australian)', bookTag: 'Geo Map & Data Work' },
  { topic: 'World Map Work: Major Sea Ports, Inland Waterways (Rhine, Suez, Panama) & Airports', bookTag: 'Geo Map & Data Work' },
  { topic: 'India Map Work: Population Density, Leading Crop-Producing States (Rice, Wheat, Cotton, Tea, Coffee)', bookTag: 'Geo Map & Data Work' },
  { topic: 'India Map Work: Iron Ore, Manganese, Copper, Bauxite, Coal Mines & Oil Refineries', bookTag: 'Geo Map & Data Work' },
  { topic: 'India Map Work: Major Sea Ports, International Airports & Source/Data Graph Practice', bookTag: 'Geo Map & Data Work' },
];

// English Elective: All Kaleidoscope Stories, Poetry, Non-Fiction, Drama + A Tiger for Malgudi + Language Skills (15 Phase 1 slots)
const ENGLISH_PHASE1: TopicItem[] = [
  { topic: 'Short Stories: I Sell My Dreams & Eveline', bookTag: 'Kaleidoscope · Short Stories' },
  { topic: 'Short Stories: A Wedding in Brownsville & Tomorrow', bookTag: 'Kaleidoscope · Short Stories' },
  { topic: 'Short Story: One Centimetre + Poetry: A Lecture Upon the Shadow', bookTag: 'Kaleidoscope · Stories & Poetry' },
  { topic: 'Language Skills: Unseen Comprehension & Unseen Poetry Analysis', bookTag: 'Reading & Comprehension' },
  { topic: 'Poetry: Poems by Milton & Poems by Blake', bookTag: 'Kaleidoscope · Poetry' },
  { topic: 'Poetry: Kubla Khan & Trees', bookTag: 'Kaleidoscope · Poetry' },
  { topic: 'Poetry: The Wild Swans at Coole, Time and Time Again & Blood', bookTag: 'Kaleidoscope · Poetry' },
  { topic: 'Non-Fiction: Freedom & The Mark on the Wall', bookTag: 'Kaleidoscope · Non-Fiction' },
  { topic: 'Language Skills: Applied Grammar (Sentence Transformation Drills)', bookTag: 'Applied Grammar' },
  { topic: 'Non-Fiction: Film-making & Why the Novel Matters', bookTag: 'Kaleidoscope · Non-Fiction' },
  { topic: 'Non-Fiction: The Argumentative Indian & On Science Fiction', bookTag: 'Kaleidoscope · Non-Fiction' },
  { topic: 'Drama: Chandalika (Rabindranath Tagore) & Broken Images (Girish Karnad)', bookTag: 'Kaleidoscope · Drama' },
  { topic: 'Language Skills: Creative Writing (Discursive/Argumentative Essays, Articles, Reports, Speeches)', bookTag: 'Creative Writing' },
  { topic: 'Fiction: A Tiger for Malgudi — Part I (Plot, Raja’s Arc & Key Themes)', bookTag: 'Prescribed Novel' },
  { topic: 'Fiction: A Tiger for Malgudi — Part II (Master, Satire & Long-Answer PYQs)', bookTag: 'Prescribed Novel' },
];

// Physical Education: All 10 Units + Consolidation across 15 Phase 1 Tue/Thu/Sat slots
const PE_PHASE1: TopicItem[] = [
  { topic: 'Unit 1: Management of Sporting Events', bookTag: 'Physical Ed. · Unit 1' },
  { topic: 'Unit 2: Children and Women in Sports', bookTag: 'Physical Ed. · Unit 2' },
  { topic: 'Unit 3: Yoga as Preventive Measure for Lifestyle Disease', bookTag: 'Physical Ed. · Unit 3' },
  { topic: 'Unit 4: Physical Education & Sports for CWSN', bookTag: 'Physical Ed. · Unit 4' },
  { topic: 'PE Revision: Units 1–4 (Knock-Out/League Fixtures, Postural Deformities & Asanas)', bookTag: 'PE Revision · Units 1–4' },
  { topic: 'Unit 5: Sports & Nutrition', bookTag: 'Physical Ed. · Unit 5' },
  { topic: 'Unit 6: Test and Measurement in Sports', bookTag: 'Physical Ed. · Unit 6' },
  { topic: 'Unit 7: Physiology & Injuries in Sport', bookTag: 'Physical Ed. · Unit 7' },
  { topic: 'Unit 8: Biomechanics and Sports', bookTag: 'Physical Ed. · Unit 8' },
  { topic: 'PE Revision: Units 5–8 (BMR Equations, SAI Khelo India, Levers & Projectiles)', bookTag: 'PE Revision · Units 5–8' },
  { topic: 'Unit 9: Psychology and Sports', bookTag: 'Physical Ed. · Unit 9' },
  { topic: 'Unit 10: Training in Sports', bookTag: 'Physical Ed. · Unit 10' },
  { topic: 'PE PYQ Practice: Units 1–5 (1M MCQs, Assertion-Reason & 2/3M Answers)', bookTag: 'PE PYQ Drill' },
  { topic: 'PE PYQ Practice: Units 6–10 (4M Case Studies & 5M Long Answers)', bookTag: 'PE PYQ Drill' },
  { topic: 'PE Consolidation: Full 10-Unit Formulas, Asanas & Circuit Training Quick Review', bookTag: 'PE Complete Recap' },
];

// --- PHASE 2 REVISION & BOARD PREP QUEUES (Days 43–60) ---

const HISTORY_PHASE2: TopicItem[] = [
  { topic: 'Book-Wise Revision: Themes Part I (Themes 1–4) + Source-Based Extracts', bookTag: 'Phase 2 · Revision' },
  { topic: 'Book-Wise Revision: Themes Part II (Themes 5–8) + Vijayanagara & Mughal PYQs', bookTag: 'Phase 2 · Revision' },
  { topic: 'Book-Wise Revision: Themes Part III (Themes 9–12) + 1857 & Gandhi Chronology', bookTag: 'Phase 2 · Revision' },
  { topic: 'History Map Work Drill: Harappan Sites, Buddhist Sites, Mughal Territories & 1857/National Movement Centres', bookTag: 'Phase 2 · Map Drill' },
  { topic: 'History Full-Length CBSE Previous Year Paper (2024/2025 Timed Practice)', bookTag: 'Phase 2 · Full PYQ Paper' },
  { topic: 'History Final Revision: High-Weightage 8-Mark Frameworks, Timelines & Map Polish', bookTag: 'Phase 2 · Board Polish' },
];

const POLSCI_PHASE2: TopicItem[] = [
  { topic: 'Book 1 Revision: Contemporary World Politics (Ch. 1–7) + Key Treaties & Years', bookTag: 'Phase 2 · Revision' },
  { topic: 'Book 2 Revision: Politics in India Since Independence (Ch. 8–15) + Political Timeline', bookTag: 'Phase 2 · Revision' },
  { topic: 'Political Science Cartoon, Passage & India Political Map PYQ Drill', bookTag: 'Phase 2 · Visual & Map Drill' },
  { topic: 'Political Science Full-Length CBSE Previous Year Paper (2024/2025 Timed Practice)', bookTag: 'Phase 2 · Full PYQ Paper' },
  { topic: 'Political Science Final Revision: 6-Mark Value Points, Alliances & Constitutional Landmarks', bookTag: 'Phase 2 · Board Polish' },
  { topic: 'Political Science Rapid Capsule Review: Amendments, Commissions & Regional Accords', bookTag: 'Phase 2 · Rapid Review' },
];

const GEO_PHASE2: TopicItem[] = [
  { topic: 'Book 1 Revision: Fundamentals of Human Geography (Ch. 1–8) + Core Diagrams', bookTag: 'Phase 2 · Revision' },
  { topic: 'Book 2 Revision: India: People and Economy (Ch. 9–17) + Census & Case Studies', bookTag: 'Phase 2 · Revision' },
  { topic: 'Geography Full-Length CBSE Previous Year Paper (2024/2025 Timed Practice)', bookTag: 'Phase 2 · Full PYQ Paper' },
  { topic: 'Geography High-Yield 5-Mark Long Answers & Source-Based Questions', bookTag: 'Phase 2 · Long Answer Drill' },
  { topic: 'Geography Final Board Simulation: World + India Map Polish & Data Tables', bookTag: 'Phase 2 · Board Polish' },
];

const GEO_MAP_PHASE2: TopicItem[] = [
  { topic: 'Geography World Map Intensive Drill: All NCERT Prescribed Locations (2020–2025 PYQs)', bookTag: 'Phase 2 · World Map Drill' },
  { topic: 'Geography India Map Intensive Drill: Mines, Refineries, Crops, Ports & Airports', bookTag: 'Phase 2 · India Map Drill' },
  { topic: 'Geography Combined Map + Data Interpretation Speed Test (25-Min Precision)', bookTag: 'Phase 2 · Map Speed Drill' },
];

const ENGLISH_PHASE2: TopicItem[] = [
  { topic: 'Kaleidoscope Revision: All Short Stories & Poetry Extracts (4-Mark & 8-Mark PYQs)', bookTag: 'Phase 2 · Literature Revision' },
  { topic: 'Kaleidoscope Revision: Non-Fiction Essays & Drama (Chandalika & Broken Images)', bookTag: 'Phase 2 · Literature Revision' },
  { topic: 'English Writing & Grammar Drill: Sentence Transformations + Discursive Essay & Report', bookTag: 'Phase 2 · Writing & Grammar' },
  { topic: 'Fiction Revision: A Tiger for Malgudi + Unseen Literary Passage & Poem Timed Drill', bookTag: 'Phase 2 · Novel & Reading' },
  { topic: 'English Elective Full-Length CBSE Previous Year Paper (001 Timed Practice)', bookTag: 'Phase 2 · Full PYQ Paper' },
  { topic: 'English Elective Final Polish: Grammar Rules, Essay Templates & Key Quotes Checklist', bookTag: 'Phase 2 · Board Polish' },
  { topic: 'English Elective Mock Paper #2: Creative Writing & Long-Answer Refinement', bookTag: 'Phase 2 · Board Polish' },
];

const PE_PHASE2: TopicItem[] = [
  { topic: 'PE Units 1–5 Intensive Revision: Fixtures, Female Athlete Triad, Yoga & Nutrition', bookTag: 'Phase 2 · Revision' },
  { topic: 'PE Units 6–10 Intensive Revision: Rikli-Jones, Injuries, Newton’s Laws & Training Methods', bookTag: 'Phase 2 · Revision' },
  { topic: 'Physical Education Full-Length CBSE Previous Year Paper (048 — 1st Board Exam Prep)', bookTag: 'Phase 2 · Full PYQ Paper' },
  { topic: 'PE Case-Based Questions (Sec D) & 5-Mark Diagram/Procedure Scoring Drill', bookTag: 'Phase 2 · Case Study Drill' },
  { topic: 'PE Timed Board Simulation #2 (70 Marks · 37 Qs — Official Blueprint Practice)', bookTag: 'Phase 2 · Board Simulation' },
  { topic: 'PE Final High-Yield Revision: Asanas, Contraindications, Fixtures & Biomechanics', bookTag: 'Phase 2 · Final Sprint' },
  { topic: 'PE Final Quick Capsule Checklist (Ready for 18 Feb Board Exam)', bookTag: 'Phase 2 · Final Sprint' },
];

// Sunday Single-Subject Timed Mock Rotation: History → Political Science → Geography (zero History + Pol Sci overlap!)
const SUNDAY_ROTATION: {
  subjectId: PlannerSubjectId;
  slot1: TopicItem;
  slot2: { subjectId: PlannerSubjectId; topic: string; bookTag: string };
}[] = [
  // Week 1 Sun (Day 7) — History
  {
    subjectId: 'his',
    slot1: { topic: 'Single-Subject Timed Mock / PYQ Solving: History Part I (Themes 1–2)', bookTag: 'Sunday Timed Mock · History' },
    slot2: { subjectId: 'his', topic: 'History Backlog Catch-Up, Harappan Map & Source-Based Practice', bookTag: 'Same-Subject Catch-Up' },
  },
  // Week 2 Sun (Day 14) — Political Science
  {
    subjectId: 'pol',
    slot1: { topic: 'Single-Subject Timed Mock / PYQ Solving: Political Science Book 1 (Ch. 1–4)', bookTag: 'Sunday Timed Mock · Pol. Science' },
    slot2: { subjectId: 'pol', topic: 'Political Science Backlog Catch-Up & Cartoon/Passage Analysis', bookTag: 'Same-Subject Catch-Up' },
  },
  // Week 3 Sun (Day 21) — Geography
  {
    subjectId: 'geo',
    slot1: { topic: 'Single-Subject Timed Mock / PYQ Solving: Geography Book 1 (Ch. 1–8)', bookTag: 'Sunday Timed Mock · Geography' },
    slot2: { subjectId: 'geo', topic: 'Geography Backlog Catch-Up & World Map Accuracy Verification', bookTag: 'Same-Subject Catch-Up' },
  },
  // Week 4 Sun (Day 28) — History
  {
    subjectId: 'his',
    slot1: { topic: 'Single-Subject Timed Mock / PYQ Solving: History Parts I & II (Themes 1–8)', bookTag: 'Sunday Timed Mock · History' },
    slot2: { subjectId: 'eng', topic: 'Backlog Catch-Up: History Weak Notes + English Elective Poetry Extracts', bookTag: 'Backlog & English Catch-Up' },
  },
  // Week 5 Sun (Day 35) — Political Science
  {
    subjectId: 'pol',
    slot1: { topic: 'Single-Subject Timed Mock / PYQ Solving: Political Science Book 2 (Ch. 8–13)', bookTag: 'Sunday Timed Mock · Pol. Science' },
    slot2: { subjectId: 'pe', topic: 'Backlog Catch-Up: Political Science Timeline + PE Units 1–8 Weak Topics', bookTag: 'Backlog & PE Catch-Up' },
  },
  // Week 6 Sun (Day 42) — Geography
  {
    subjectId: 'geo',
    slot1: { topic: 'Single-Subject Timed Mock / PYQ Solving: Full Geography Syllabus (Books 1 & 2)', bookTag: 'Sunday Timed Mock · Geography' },
    slot2: { subjectId: 'geo', topic: 'Phase 1 Wrap-Up: Geography Backlog Catch-Up & India Map Audit', bookTag: 'Same-Subject Catch-Up' },
  },
  // Week 7 Sun (Day 49) — History (Phase 2)
  {
    subjectId: 'his',
    slot1: { topic: 'Full-Length 80-Mark Board Mock Paper: History (027) — Strict Timed Conditions', bookTag: 'Phase 2 · Sunday Board Mock' },
    slot2: { subjectId: 'his', topic: 'History Mock Self-Evaluation, Marking Scheme Audit & Map Error Fix', bookTag: 'Same-Subject Catch-Up' },
  },
  // Week 8 Sun (Day 56) — Political Science (Phase 2)
  {
    subjectId: 'pol',
    slot1: { topic: 'Full-Length 80-Mark Board Mock Paper: Political Science (028) — Strict Timed Conditions', bookTag: 'Phase 2 · Sunday Board Mock' },
    slot2: { subjectId: 'pol', topic: 'Political Science Mock Self-Evaluation, 6-Mark Value Points & Backlog Catch-Up', bookTag: 'Same-Subject Catch-Up' },
  },
  // Fallback Week 9 Sun (if user shifts start date) — Geography
  {
    subjectId: 'geo',
    slot1: { topic: 'Full-Length 70-Mark Board Mock Paper: Geography (029) — Strict Timed Conditions', bookTag: 'Phase 2 · Sunday Board Mock' },
    slot2: { subjectId: 'geo', topic: 'Geography Mock Self-Evaluation & Final Map Polish', bookTag: 'Same-Subject Catch-Up' },
  },
];

/**
 * Parses a local YYYY-MM-DD date string safely without UTC timezone drift.
 */
export function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/**
 * Formats a Date object as YYYY-MM-DD in local time.
 */
export function toLocalDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(baseISO: string, offsetDays: number): Date {
  const dt = parseLocalDate(baseISO);
  dt.setDate(dt.getDate() + offsetDays);
  return dt;
}

export function formatReadableDate(date: Date): string {
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatWeekday(date: Date): string {
  return date.toLocaleDateString('en-IN', { weekday: 'long' });
}

export function formatShortWeekday(date: Date): string {
  return date.toLocaleDateString('en-IN', { weekday: 'short' });
}

/**
 * STRICT SEPARATION RULE:
 * Returns true if a day pairs History ('his') and Political Science ('pol') in its two slots.
 */
export function hasHistoryPolSciConflict(day: PlannerDay): boolean {
  const s1 = day.slots[0].subjectId;
  const s2 = day.slots[1].subjectId;
  return (s1 === 'his' && s2 === 'pol') || (s1 === 'pol' && s2 === 'his');
}

function nextFrom<T>(queue: T[], idxRef: { value: number }): T {
  const item = queue[idxRef.value % queue.length];
  idxRef.value += 1;
  return item;
}

/**
 * Generates the complete 60-day CBSE Class 12 Arts study plan starting from `startDateISO`.
 * Strictly enforces the Mon–Sun weekly rotation with ZERO History + Political Science overlap.
 */
export function generateDefault60DaySchedule(
  startDateISO: string = DEFAULT_START_DATE_ISO
): PlannerDay[] {
  const days: PlannerDay[] = [];

  // Independent cursors for Phase 1 & Phase 2 queues
  const p1His = { value: 0 };
  const p1Pol = { value: 0 };
  const p1Geo = { value: 0 };
  const p1GeoMap = { value: 0 };
  const p1Eng = { value: 0 };
  const p1Pe = { value: 0 };

  const p2His = { value: 0 };
  const p2Pol = { value: 0 };
  const p2Geo = { value: 0 };
  const p2GeoMap = { value: 0 };
  const p2Eng = { value: 0 };
  const p2Pe = { value: 0 };

  let satCount = 0;
  let sunCount = 0;

  for (let i = 0; i < 60; i++) {
    const dayNumber = i + 1;
    const phase: 1 | 2 = dayNumber <= 42 ? 1 : 2;
    const weekNumber = Math.floor(i / 7) + 1; // 1..9
    const date = addDays(startDateISO, i);
    const dow = date.getDay(); // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat

    let slot1Subject: PlannerSubjectId = 'his';
    let slot1Item: TopicItem;
    let slot2Subject: PlannerSubjectId = 'eng';
    let slot2Item: TopicItem;

    if (dow === 1) {
      // Monday: History (3–5 PM) + English Elective (Slot 2)
      slot1Subject = 'his';
      slot1Item = phase === 1 ? nextFrom(HISTORY_PHASE1, p1His) : nextFrom(HISTORY_PHASE2, p2His);
      slot2Subject = 'eng';
      slot2Item = phase === 1 ? nextFrom(ENGLISH_PHASE1, p1Eng) : nextFrom(ENGLISH_PHASE2, p2Eng);
    } else if (dow === 2) {
      // Tuesday: Political Science (3–5 PM) + Physical Education (Slot 2)
      slot1Subject = 'pol';
      slot1Item = phase === 1 ? nextFrom(POLSCI_PHASE1, p1Pol) : nextFrom(POLSCI_PHASE2, p2Pol);
      slot2Subject = 'pe';
      slot2Item = phase === 1 ? nextFrom(PE_PHASE1, p1Pe) : nextFrom(PE_PHASE2, p2Pe);
    } else if (dow === 3) {
      // Wednesday: Geography (3–5 PM) + English Elective (Slot 2)
      slot1Subject = 'geo';
      slot1Item = phase === 1 ? nextFrom(GEO_PHASE1, p1Geo) : nextFrom(GEO_PHASE2, p2Geo);
      slot2Subject = 'eng';
      slot2Item = phase === 1 ? nextFrom(ENGLISH_PHASE1, p1Eng) : nextFrom(ENGLISH_PHASE2, p2Eng);
    } else if (dow === 4) {
      // Thursday: History (3–5 PM) + Physical Education (Slot 2)
      slot1Subject = 'his';
      slot1Item = phase === 1 ? nextFrom(HISTORY_PHASE1, p1His) : nextFrom(HISTORY_PHASE2, p2His);
      slot2Subject = 'pe';
      slot2Item = phase === 1 ? nextFrom(PE_PHASE1, p1Pe) : nextFrom(PE_PHASE2, p2Pe);
    } else if (dow === 5) {
      // Friday: Political Science (3–5 PM) + Geography Map/Data Work (Slot 2)
      slot1Subject = 'pol';
      slot1Item = phase === 1 ? nextFrom(POLSCI_PHASE1, p1Pol) : nextFrom(POLSCI_PHASE2, p2Pol);
      slot2Subject = 'geo';
      slot2Item =
        phase === 1 ? nextFrom(GEO_MAP_PHASE1, p1GeoMap) : nextFrom(GEO_MAP_PHASE2, p2GeoMap);
    } else if (dow === 6) {
      // Saturday: Geography (3–5 PM) + English Writing/Grammar or PE Revision (Slot 2)
      satCount += 1;
      slot1Subject = 'geo';
      slot1Item = phase === 1 ? nextFrom(GEO_PHASE1, p1Geo) : nextFrom(GEO_PHASE2, p2Geo);
      if (satCount % 2 === 1) {
        slot2Subject = 'eng';
        slot2Item = phase === 1 ? nextFrom(ENGLISH_PHASE1, p1Eng) : nextFrom(ENGLISH_PHASE2, p2Eng);
      } else {
        slot2Subject = 'pe';
        slot2Item = phase === 1 ? nextFrom(PE_PHASE1, p1Pe) : nextFrom(PE_PHASE2, p2Pe);
      }
    } else {
      // Sunday: Single-Subject Timed Mock Test / PYQ Solving (alternating His → Pol → Geo) + Same-Subject or Eng/PE Backlog
      const sunPlan = SUNDAY_ROTATION[sunCount % SUNDAY_ROTATION.length];
      sunCount += 1;
      slot1Subject = sunPlan.subjectId;
      slot1Item = sunPlan.slot1;
      slot2Subject = sunPlan.slot2.subjectId;
      slot2Item = { topic: sunPlan.slot2.topic, bookTag: sunPlan.slot2.bookTag };
    }

    const slot1: PlannerSlot = {
      id: `day-${dayNumber}-slot-1`,
      slotNumber: 1,
      subjectId: slot1Subject,
      topic: slot1Item.topic,
      bookTag: slot1Item.bookTag,
      notes: slot1Item.notes ?? '',
      completed: false,
    };

    const slot2: PlannerSlot = {
      id: `day-${dayNumber}-slot-2`,
      slotNumber: 2,
      subjectId: slot2Subject,
      topic: slot2Item.topic,
      bookTag: slot2Item.bookTag,
      notes: slot2Item.notes ?? '',
      completed: false,
    };

    days.push({
      dayNumber,
      phase,
      weekNumber,
      slots: [slot1, slot2],
    });
  }

  return days;
}
