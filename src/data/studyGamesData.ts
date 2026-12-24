export type StudyGameId = 'chronicle_catcher' | 'matrix_match' | 'concept_forge';

export type ChronicleDeckId = 'history' | 'polsci' | 'mixed';

export interface ChronicleItem {
  id: string;
  label: string;
  clue: string;
  gateIndex: 0 | 1 | 2;
}

export interface ChronicleDeck {
  id: ChronicleDeckId;
  title: string;
  subtitle: string;
  gates: [string, string, string];
  gateSubtitles: [string, string, string];
  items: ChronicleItem[];
}

export const CHRONICLE_DECKS: Record<ChronicleDeckId, ChronicleDeck> = {
  history: {
    id: 'history',
    title: 'History (027) Timeline Catcher',
    subtitle: 'Steer the royal decree chest to catch each historical event in its true era gate.',
    gates: ['Ancient Era', 'Medieval Era', 'Modern Era'],
    gateSubtitles: ['2600 BCE – 600 CE', '1000 – 1707 CE', '1793 – 1950 CE'],
    items: [
      { id: 'h1', label: 'Harappa Mature Phase (2600 BCE)', clue: 'Grid streets & drainage bricks', gateIndex: 0 },
      { id: 'h2', label: 'Chanhudaro Bead Workshop', clue: 'Carnelian craft & tiny drills', gateIndex: 0 },
      { id: 'h3', label: 'Ashoka Dhamma Mahamatta', clue: 'Mauryan rock & pillar edicts', gateIndex: 0 },
      { id: 'h4', label: 'Prayaga Prashasti (Harishena)', clue: 'Samudragupta Gupta inscription', gateIndex: 0 },
      { id: 'h5', label: 'Sanchi Stupa Gateway', clue: 'Bhopal Begums & Buddhist art', gateIndex: 0 },
      { id: 'h6', label: 'Manusmriti Compilation', clue: 'Brahmanical norms (200 BCE–200 CE)', gateIndex: 0 },
      { id: 'h7', label: 'Al-Biruni Kitab-ul-Hind', clue: '11th-century Arabic treatise', gateIndex: 1 },
      { id: 'h8', label: 'Ibn Battuta Rihla', clue: 'Moroccan traveller in Delhi Sultanate', gateIndex: 1 },
      { id: 'h9', label: 'Kabir & Mirabai Bhakti', clue: 'Nirguna & Saguna devotion', gateIndex: 1 },
      { id: 'h10', label: 'Krishnadeva Raya (Tuluva)', clue: 'Amuktamalyada & Vittala Temple', gateIndex: 1 },
      { id: 'h11', label: 'Battle of Rakshasi-Tangadi (1565)', clue: 'Talikota defeat of Vijayanagara', gateIndex: 1 },
      { id: 'h12', label: 'Ain-i-Akbari (Abul Fazl)', clue: 'Mughal agrarian & revenue record', gateIndex: 1 },
      { id: 'h13', label: 'Permanent Settlement (1793)', clue: 'Cornwallis & Bengal Zamindars', gateIndex: 2 },
      { id: 'h14', label: 'Santhal Hul Rebellion (1855)', clue: 'Sidhu & Kanhu against Damin-i-Koh', gateIndex: 2 },
      { id: 'h15', label: 'Azamgarh Proclamation (1857)', clue: 'Rebels unity call across communities', gateIndex: 2 },
      { id: 'h16', label: 'Dandi Salt March (1930)', clue: 'Sabarmati to coastal Salt Law protest', gateIndex: 2 },
      { id: 'h17', label: 'Objectives Resolution (1946)', clue: 'Nehru’s constitutional vision speech', gateIndex: 2 },
      { id: 'h18', label: 'Constitution Enforced (1950)', clue: '26 Jan 1950 Republic inauguration', gateIndex: 2 },
    ],
  },
  polsci: {
    id: 'polsci',
    title: 'Political Science (028) Policy Catcher',
    subtitle: 'Route world summits, Indian milestones, and contemporary doctrines to the right gate.',
    gates: ['World Summits', 'India (1947–77)', 'Contemporary Era'],
    gateSubtitles: ['UN · NAM · EU · Climate', 'Nation Building & 1975', '1990s – Present'],
    items: [
      { id: 'p1', label: 'NAM Belgrade Summit (1961)', clue: 'Nehru, Tito, Nasser non-alignment', gateIndex: 0 },
      { id: 'p2', label: 'USSR Dissolution (Dec 1991)', clue: 'End of Cold War bipolarity', gateIndex: 0 },
      { id: 'p3', label: 'Maastricht Treaty (1992)', clue: 'Formal birth of European Union', gateIndex: 0 },
      { id: 'p4', label: 'Kyoto Protocol (1997)', clue: 'Binding greenhouse targets', gateIndex: 0 },
      { id: 'p5', label: 'Rio Earth Summit (1992)', clue: 'Agenda 21 & Common Responsibilities', gateIndex: 0 },
      { id: 'p6', label: 'ASEAN Regional Forum (1994)', clue: 'Southeast Asian security dialogue', gateIndex: 0 },
      { id: 'p7', label: 'States Reorg Commission (1953)', clue: 'Linguistic boundaries framework', gateIndex: 1 },
      { id: 'p8', label: 'Indus Waters Treaty (1960)', clue: 'India-Pakistan river sharing via World Bank', gateIndex: 1 },
      { id: 'p9', label: 'Non-Congressism (1967)', clue: 'Ram Manohar Lohia opposition alliance', gateIndex: 1 },
      { id: 'p10', label: 'Bank Nationalisation (1969)', clue: 'Indira Gandhi Ten-Point Programme', gateIndex: 1 },
      { id: 'p11', label: 'Shimla Agreement (1972)', clue: 'Indira Gandhi & Z.A. Bhutto pact', gateIndex: 1 },
      { id: 'p12', label: 'National Emergency (1975)', clue: 'Article 352 internal disturbance', gateIndex: 1 },
      { id: 'p13', label: 'Mandal Commission (1990)', clue: '27% OBC reservation implementation', gateIndex: 2 },
      { id: 'p14', label: 'New Economic Policy (1991)', clue: 'Liberalisation, Privatisation & Globalisation', gateIndex: 2 },
      { id: 'p15', label: 'WTO Established (1995)', clue: 'Replaced GATT for global trade rules', gateIndex: 2 },
      { id: 'p16', label: 'UPA Coalition Era (2004)', clue: 'Multi-party alliance consensus politics', gateIndex: 2 },
      { id: 'p17', label: 'NITI Aayog (2015)', clue: 'Replaced Five-Year Planning Commission', gateIndex: 2 },
      { id: 'p18', label: 'Paris Climate Accord (2015)', clue: 'Nationally Determined Contributions', gateIndex: 2 },
    ],
  },
  mixed: {
    id: 'mixed',
    title: 'All-Arts 5-Subject Blitz',
    subtitle: 'Rapidly classify board facts across History/Pol Sci, Geography (029), and English/PE.',
    gates: ['History & Pol Sci', 'Geography (029)', 'English & Phy. Edu'],
    gateSubtitles: ['027 & 028', 'Human & India Geo', '001 & 048'],
    items: [
      { id: 'm1', label: 'Dholavira Water Reservoirs', clue: 'Harappan citadel & signboard', gateIndex: 0 },
      { id: 'm2', label: 'Shock Therapy (1990s)', clue: 'Post-Soviet market transition', gateIndex: 0 },
      { id: 'm3', label: 'Instrument of Accession', clue: 'Princely states joining Indian Union', gateIndex: 0 },
      { id: 'm4', label: 'Tryst with Destiny', clue: '14–15 Aug 1947 midnight address', gateIndex: 0 },
      { id: 'm5', label: 'Kalinga Edict XIII', clue: 'Ashoka remorse after war', gateIndex: 0 },
      { id: 'm6', label: 'SAARC Dhaka Charter (1985)', clue: 'South Asian regional cooperation', gateIndex: 0 },
      { id: 'm7', label: 'Truck Farming', clue: 'Overnight vegetable transport to cities', gateIndex: 1 },
      { id: 'm8', label: 'Suez Canal (1869)', clue: 'Links Mediterranean & Red Sea', gateIndex: 1 },
      { id: 'm9', label: 'Ruhr Coalfield', clue: 'Industrial heartland of Germany', gateIndex: 1 },
      { id: 'm10', label: 'Quinary Activities', clue: 'Gold-collar top policy decision makers', gateIndex: 1 },
      { id: 'm11', label: 'Garrison Town (Ambala)', clue: 'Military & cantonment settlement', gateIndex: 1 },
      { id: 'm12', label: 'Brundtland Report (1987)', clue: 'Our Common Future sustainability', gateIndex: 1 },
      { id: 'm13', label: 'A Tiger for Malgudi', clue: 'R.K. Narayan philosophical novel', gateIndex: 2 },
      { id: 'm14', label: 'Ardha Matsyendrasana', clue: 'Preventive yoga asana for diabetes', gateIndex: 2 },
      { id: 'm15', label: 'Newton’s 3rd Law', clue: 'Swimming push & sprinter starting block', gateIndex: 2 },
      { id: 'm16', label: 'Knock-Out Bye Formula', clue: 'Next power of 2 minus N teams', gateIndex: 2 },
      { id: 'm17', label: 'Enjambment (Poetry)', clue: 'Sentence runs past line break without pause', gateIndex: 2 },
      { id: 'm18', label: 'Flamingo/Harvard Step Test', clue: 'Cardiovascular endurance fitness check', gateIndex: 2 },
    ],
  },
};

export interface MatrixMatchPair {
  id: string;
  subject: 'his' | 'pol' | 'geo' | 'eng' | 'pe';
  subjectLabel: string;
  promptCard: string;
  answerCard: string;
}

export const MATRIX_MATCH_PAIRS: MatrixMatchPair[] = [
  // History (027)
  { id: 'mm-h1', subject: 'his', subjectLabel: 'History', promptCard: 'R.E.M. Wheeler (1944)', answerCard: 'Military precision archaeology at Harappa' },
  { id: 'mm-h2', subject: 'his', subjectLabel: 'History', promptCard: 'James Prinsep (1838)', answerCard: 'Deciphered Brahmi & Kharosthi scripts' },
  { id: 'mm-h3', subject: 'his', subjectLabel: 'History', promptCard: 'Colin Mackenzie', answerCard: 'First Surveyor General · Hampi survey' },
  { id: 'mm-h4', subject: 'his', subjectLabel: 'History', promptCard: 'Fifth Report (1813)', answerCard: 'British Parliament audit of EIC Bengal rule' },
  { id: 'mm-h5', subject: 'his', subjectLabel: 'History', promptCard: 'Amara-Nayaka System', answerCard: 'Vijayanagara military commander land grants' },
  { id: 'mm-h6', subject: 'his', subjectLabel: 'History', promptCard: 'Basavanna (12th C)', answerCard: 'Lingayat / Virashaiva movement in Karnataka' },

  // Political Science (028)
  { id: 'mm-p1', subject: 'pol', subjectLabel: 'Pol. Sci', promptCard: 'Mikhail Gorbachev', answerCard: 'Perestroika & Glasnost reforms (1985)' },
  { id: 'mm-p2', subject: 'pol', subjectLabel: 'Pol. Sci', promptCard: 'Sukumar Sen', answerCard: 'First Chief Election Commissioner of India' },
  { id: 'mm-p3', subject: 'pol', subjectLabel: 'Pol. Sci', promptCard: 'Panchsheel (1954)', answerCard: 'Five Principles of Peaceful Coexistence' },
  { id: 'mm-p4', subject: 'pol', subjectLabel: 'Pol. Sci', promptCard: 'P.C. Mahalanobis', answerCard: 'Architect of 2nd Five-Year Plan (Heavy Ind.)' },
  { id: 'mm-p5', subject: 'pol', subjectLabel: 'Pol. Sci', promptCard: 'Shah Commission (1977)', answerCard: 'Inquiry into 1975–77 Emergency excesses' },
  { id: 'mm-p6', subject: 'pol', subjectLabel: 'Pol. Sci', promptCard: 'Antonio Guterres', answerCard: 'UN Secretary-General & Global Diplomacy' },

  // Geography (029)
  { id: 'mm-g1', subject: 'geo', subjectLabel: 'Geography', promptCard: 'Griffith Taylor', answerCard: 'Neo-determinism (Stop & Go Determinism)' },
  { id: 'mm-g2', subject: 'geo', subjectLabel: 'Geography', promptCard: 'Mahbub-ul-Haq', answerCard: 'Human Development Index (1990) pioneer' },
  { id: 'mm-g3', subject: 'geo', subjectLabel: 'Geography', promptCard: 'Kuchchh / Jamnagar', answerCard: 'Major salt & petrochemical port belt' },
  { id: 'mm-g4', subject: 'geo', subjectLabel: 'Geography', promptCard: 'Khetri (Rajasthan)', answerCard: 'Historic Copper mining centre in India' },
  { id: 'mm-g5', subject: 'geo', subjectLabel: 'Geography', promptCard: 'Trans-Siberian Rail', answerCard: 'St. Petersburg to Vladivostok (Longest)' },
  { id: 'mm-g6', subject: 'geo', subjectLabel: 'Geography', promptCard: 'Viticulture', answerCard: 'Mediterranean specialty grape cultivation' },

  // English Elective (001)
  { id: 'mm-e1', subject: 'eng', subjectLabel: 'English Elec.', promptCard: 'Eveline (James Joyce)', answerCard: 'Paralysis between duty & escape in Dublin' },
  { id: 'mm-e2', subject: 'eng', subjectLabel: 'English Elec.', promptCard: 'Chandalika (Tagore)', answerCard: 'Prakriti’s spiritual awakening & caste critique' },
  { id: 'mm-e3', subject: 'eng', subjectLabel: 'English Elec.', promptCard: 'Kubla Khan (Coleridge)', answerCard: 'Xanadu pleasure-dome Romantic dream vision' },
  { id: 'mm-e4', subject: 'eng', subjectLabel: 'English Elec.', promptCard: 'W.B. Yeats', answerCard: 'The Wild Swans at Coole · Aging & beauty' },
  { id: 'mm-e5', subject: 'eng', subjectLabel: 'English Elec.', promptCard: 'Alliteration', answerCard: 'Repetition of initial consonant sounds' },
  { id: 'mm-e6', subject: 'eng', subjectLabel: 'English Elec.', promptCard: 'Oxymoron', answerCard: 'Juxtaposition of contradictory terms' },

  // Physical Education (048)
  { id: 'mm-pe1', subject: 'pe', subjectLabel: 'Phy. Edu', promptCard: 'Pavanamuktasana', answerCard: 'Obesity & digestive preventive yoga pose' },
  { id: 'mm-pe2', subject: 'pe', subjectLabel: 'Phy. Edu', promptCard: 'Female Athlete Triad', answerCard: 'Osteoporosis · Amenorrhea · Eating Disorder' },
  { id: 'mm-pe3', subject: 'pe', subjectLabel: 'Phy. Edu', promptCard: 'Fartlek Training', answerCard: 'Swedish speed-play endurance method' },
  { id: 'mm-pe4', subject: 'pe', subjectLabel: 'Phy. Edu', promptCard: 'Rikli & Jones Test', answerCard: 'Senior Citizen Functional Fitness Battery' },
  { id: 'mm-pe5', subject: 'pe', subjectLabel: 'Phy. Edu', promptCard: 'Greenstick Fracture', answerCard: 'Incomplete bend-break common in children' },
  { id: 'mm-pe6', subject: 'pe', subjectLabel: 'Phy. Edu', promptCard: '2nd Class Lever', answerCard: 'Load between Fulcrum & Effort (Calf Raise)' },
];

export interface ConceptForgePuzzle {
  id: string;
  subject: 'his' | 'pol' | 'geo' | 'eng' | 'pe';
  subjectLabel: string;
  answer: string; // Uppercase A-Z only (spaces displayed automatically)
  clue: string;
  chapterHint: string;
}

export const CONCEPT_FORGE_PUZZLES: ConceptForgePuzzle[] = [
  { id: 'cf1', subject: 'his', subjectLabel: 'History (027)', answer: 'DHOLAVIRA', clue: 'Rann of Kutch Harappan site famous for stone water reservoirs & a 10-sign inscription.', chapterHint: 'Theme 1: Bricks, Beads & Bones' },
  { id: 'cf2', subject: 'his', subjectLabel: 'History (027)', answer: 'SANCHI', clue: 'Madhya Pradesh Buddhist stupa preserved by Shahjehan Begum & Sultan Jehan Begum.', chapterHint: 'Theme 4: Thinkers & Buildings' },
  { id: 'cf3', subject: 'his', subjectLabel: 'History (027)', answer: 'HAMPI', clue: 'UNESCO capital ruins of the Vijayanagara Empire along the Tungabhadra River.', chapterHint: 'Theme 7: Imperial Capital Vijayanagara' },
  { id: 'cf4', subject: 'his', subjectLabel: 'History (027)', answer: 'SANTHAL', clue: 'Tribal community settled in Damin-i-Koh who led the 1855 Hul revolt.', chapterHint: 'Theme 9: Colonialism & Countryside' },
  { id: 'cf5', subject: 'pol', subjectLabel: 'Pol. Sci (028)', answer: 'BELGRADE', clue: 'European city that hosted the 1st Non-Aligned Movement Summit in 1961.', chapterHint: 'NAM & India’s External Relations' },
  { id: 'cf6', subject: 'pol', subjectLabel: 'Pol. Sci (028)', answer: 'MAASTRICHT', clue: '1992 treaty that formally established the European Union and common policy pillars.', chapterHint: 'Contemporary Centres of Power' },
  { id: 'cf7', subject: 'pol', subjectLabel: 'Pol. Sci (028)', answer: 'MANDAL', clue: 'Commission recommending 27% reservation for SEBC/OBC implemented in 1990.', chapterHint: 'Recent Developments in Indian Politics' },
  { id: 'cf8', subject: 'pol', subjectLabel: 'Pol. Sci (028)', answer: 'KYOTO', clue: '1997 international protocol setting legally binding greenhouse emission reductions.', chapterHint: 'Environment & Natural Resources' },
  { id: 'cf9', subject: 'geo', subjectLabel: 'Geography (029)', answer: 'QUINARY', clue: 'Highest tier of service activities performed by gold-collar executives & policy advisors.', chapterHint: 'Tertiary & Quaternary Activities' },
  { id: 'cf10', subject: 'geo', subjectLabel: 'Geography (029)', answer: 'KOLKHOZ', clue: 'Collective farming model introduced in the erstwhile Soviet Union.', chapterHint: 'Primary Activities' },
  { id: 'cf11', subject: 'geo', subjectLabel: 'Geography (029)', answer: 'PANAMA', clue: '72-km lock-system canal connecting the Atlantic and Pacific Oceans.', chapterHint: 'Transport & Communication' },
  { id: 'cf12', subject: 'geo', subjectLabel: 'Geography (029)', answer: 'JHARIYA', clue: 'Largest bituminous coalfield belt located in Jharkhand.', chapterHint: 'Mineral & Energy Resources' },
  { id: 'cf13', subject: 'eng', subjectLabel: 'English Elec. (001)', answer: 'XANADU', clue: 'Imaginary palace setting where Coleridge’s Kubla Khan decreed a pleasure-dome.', chapterHint: 'Kaleidoscope Poetry' },
  { id: 'cf14', subject: 'eng', subjectLabel: 'English Elec. (001)', answer: 'MALGUDI', clue: 'Iconic fictional South Indian town created by R.K. Narayan.', chapterHint: 'Fiction / Novel Unit' },
  { id: 'cf15', subject: 'eng', subjectLabel: 'English Elec. (001)', answer: 'OXYMORON', clue: 'Figure of speech combining opposite terms like "deafening silence".', chapterHint: 'Applied Poetics & Grammar' },
  { id: 'cf16', subject: 'pe', subjectLabel: 'Phy. Edu (048)', answer: 'FARTLEK', clue: 'Swedish "speed-play" training mixing fast sprints and slow recovery across terrain.', chapterHint: 'Unit 10: Training in Sports' },
  { id: 'cf17', subject: 'pe', subjectLabel: 'Phy. Edu (048)', answer: 'LORDOSIS', clue: 'Postural deformity marked by excessive inward curvature of the lumbar spine.', chapterHint: 'Unit 2: Children & Women in Sports' },
  { id: 'cf18', subject: 'pe', subjectLabel: 'Phy. Edu (048)', answer: 'ISOKINETIC', clue: 'Contraction type performed on specialized machines maintaining constant angular speed.', chapterHint: 'Unit 10: Strength Training' },
];

export interface StudyGamesStats {
  highScoreChronicle: number;
  bestMatrixStars: number;
  conceptsForged: number;
  gamesPlayed: number;
  totalXp: number;
}

const GAME_STATS_KEY = 'vvv_arts_study_games_v1';

export function loadStudyGameStats(): StudyGamesStats {
  try {
    const raw = localStorage.getItem(GAME_STATS_KEY);
    if (!raw) {
      return {
        highScoreChronicle: 0,
        bestMatrixStars: 0,
        conceptsForged: 0,
        gamesPlayed: 0,
        totalXp: 0,
      };
    }
    const parsed = JSON.parse(raw) as Partial<StudyGamesStats>;
    return {
      highScoreChronicle: typeof parsed.highScoreChronicle === 'number' ? parsed.highScoreChronicle : 0,
      bestMatrixStars: typeof parsed.bestMatrixStars === 'number' ? parsed.bestMatrixStars : 0,
      conceptsForged: typeof parsed.conceptsForged === 'number' ? parsed.conceptsForged : 0,
      gamesPlayed: typeof parsed.gamesPlayed === 'number' ? parsed.gamesPlayed : 0,
      totalXp: typeof parsed.totalXp === 'number' ? parsed.totalXp : 0,
    };
  } catch {
    return {
      highScoreChronicle: 0,
      bestMatrixStars: 0,
      conceptsForged: 0,
      gamesPlayed: 0,
      totalXp: 0,
    };
  }
}

export function saveStudyGameStats(stats: StudyGamesStats): void {
  try {
    localStorage.setItem(GAME_STATS_KEY, JSON.stringify(stats));
  } catch {
    // ignore storage errors
  }
}

export function playGameSfx(
  kind: 'catch' | 'combo' | 'wrong' | 'flip' | 'win',
  muted: boolean
): void {
  if (muted) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    if (kind === 'flip') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(560, now + 0.06);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
      return;
    }

    if (kind === 'wrong') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(140, now + 0.16);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
      return;
    }

    const freqs =
      kind === 'win'
        ? [523.25, 659.25, 783.99, 1046.5]
        : kind === 'combo'
        ? [659.25, 880]
        : [587.33, 783.99];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      const t0 = now + idx * 0.07;
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.exponentialRampToValueAtTime(0.1, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.24);
    });
  } catch {
    // ignore audio restrictions
  }
}
