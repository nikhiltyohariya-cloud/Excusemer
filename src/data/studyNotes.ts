import { StudyChapter } from '../types';

export const STUDY_NOTES: StudyChapter[] = [
  // ================= PHYSICAL EDUCATION (048) =================
  {
    id: 'pe-ch1',
    subjectId: 'pe',
    chapterNumber: 1,
    title: 'Management of Sporting Events',
    unit: 'Unit I — Sports Management',
    weightage: '9 Marks (High Yield)',
    introduction:
      'Effective sports event management transforms athletic vision into fair, safe, and smooth competition through structured Planning, Organizing, Staffing, Directing, and Controlling. CBSE consistently tests Knock-Out & League fixtures, committee responsibilities, and community sports programs.',
    flowchart: `SPORTS EVENT MANAGEMENT
 ├── Functions: Planning → Organising → Staffing → Directing → Controlling
 ├── Key Committees
 │    ├── Pre-Event: Finance, Technical, Publicity, Reception
 │    ├── During-Event: Technical (Officials), First-Aid, Refreshment, Ground
 │    └── Post-Event: Prize Distribution, Finance Audit, Record Maintenance
 └── Tournament Formats
      ├── Knock-Out: Matches = N − 1 | Byes = 2ⁿ − N | Seeding / Special Seeding
      ├── League (Round Robin): Matches = N(N−1)/2 | Cyclic & Staircase Methods
      └── Intramural (Within Campus) vs. Extramural (Inter-Institutional)`,
    sections: [
      {
        roman: 'I',
        heading: 'Functions of Sports Event Management',
        points: [
          { lead: 'Planning & Forecasting', detail: 'Defines objectives, budgets, schedules, and contingency plans before execution to eliminate last-minute bottlenecks.', keywords: ['Planning', 'Objectives'] },
          { lead: 'Organising & Staffing', detail: 'Allocates specific duties across specialized committees (Technical, Logistics, Finance, Marketing) and recruits qualified referees/coordinators.', keywords: ['Technical Committee', 'Logistics Committee'] },
          { lead: 'Directing & Controlling', detail: 'Guides staff during live matches and benchmarks real-time operations against safety, fairness, and financial standards.', keywords: ['Directing', 'Controlling'] },
        ],
      },
      {
        roman: 'II',
        heading: 'Knock-Out Tournament Fixture Formulas (Guaranteed 3–5 Marks)',
        points: [
          { lead: 'Total Matches & Rounds', detail: 'Total matches = N − 1. Total rounds = highest exponent of 2 greater than or equal to N (e.g., for 19 teams, 2⁵ = 32 → 5 rounds).', keywords: ['N − 1', 'Rounds'] },
          { lead: 'Upper & Lower Half Split', detail: 'For odd N: Upper Half = (N + 1)/2, Lower Half = (N − 1)/2. For even N: N/2 in each half.', keywords: ['Upper Half', 'Lower Half'] },
          { lead: 'Bye Allocation Order', detail: 'Total Byes (NB) = Next power of 2 − N. Order: 1st Bye → Last team of Lower Half; 2nd → First team of Upper Half; 3rd → First team of Lower Half; 4th → Last team of Upper Half.', keywords: ['Byes', 'Next Power of 2'] },
          { lead: 'Seeding Strategy', detail: 'Places top-ranked teams symmetrically in opposite halves/quarters so strong contenders do not eliminate each other in early rounds.', keywords: ['Seeding', 'Special Seeding'] },
        ],
      },
      {
        roman: 'III',
        heading: 'League (Round Robin) Fixtures & Scoring',
        points: [
          { lead: 'Cyclic Method', detail: 'For even N, fix Team 1 at top-right and rotate others clockwise for (N − 1) rounds. For odd N, fix "Bye" at top-right and rotate all N teams across N rounds.', keywords: ['Cyclic Method', 'N(N−1)/2'] },
          { lead: 'Staircase Method', detail: 'Pairs every team sequentially like steps without requiring byes—ideal for quick tabular fixtures.', keywords: ['Staircase Method'] },
          { lead: 'Winner Determination', detail: 'British Method: (Total Points Obtained ÷ Total Possible Points) × 100. American Method: (Matches Won ÷ Matches Played) × 100.', keywords: ['British Method', 'American Method'] },
        ],
      },
    ],
    ncertKeywords: ['Planning', 'Technical Committee', 'Knock-Out', 'Byes', 'Seeding', 'Cyclic Method', 'Staircase Method', 'Intramural', 'Extramural', 'British Method'],
    conclusion:
      'In board answers, always display the exact formula first (e.g., Byes = 2ⁿ − N) before drawing a clean, labeled bracket or cyclic round table to secure full step-marking.',
  },
  {
    id: 'pe-ch2',
    subjectId: 'pe',
    chapterNumber: 2,
    title: 'Children and Women in Sports',
    unit: 'Unit II — Growth & Posture',
    weightage: '8 Marks (High Yield)',
    introduction:
      'Physical activity across life stages follows WHO exercise guidelines while correcting common postural deformities and safeguarding female athletes from the Female Athlete Triad.',
    flowchart: `CHILDREN & WOMEN IN SPORTS
 ├── WHO Exercise Guidelines: <5 yrs (180m play) | 5–17 yrs (60m MVPA/day) | 18–64 yrs (150–300m/wk)
 ├── Postural Deformities
 │    ├── Spinal: Kyphosis (Round upper back) | Lordosis (Hollow lower back) | Scoliosis (S/C lateral curve)
 │    └── Lower Limb: Knock Knees (Genu Valgum) | Bow Legs (Genu Varum) | Flat Foot (Pes Planus)
 └── Special Considerations for Women
      ├── Menarche & Menstrual Dysfunction
      └── Female Athlete Triad: Low Energy Availability → Amenorrhea → Osteoporosis`,
    sections: [
      {
        roman: 'I',
        heading: 'Common Postural Deformities & Corrective Measures',
        points: [
          { lead: 'Spinal Curvatures', detail: 'Kyphosis (thoracic hunch → Bhujangasana, Dhanurasana); Lordosis (lumbar sway-back → Halasana, Paschimottanasana); Scoliosis (lateral S/C bend → Trikonasana, hanging on horizontal bar).', keywords: ['Kyphosis', 'Lordosis', 'Scoliosis'] },
          { lead: 'Lower-Limb Deformities', detail: 'Knock Knees (knees touch, ankles apart → Horse riding, Padmasana, pillow between knees); Bow Legs (wide knee gap → Garudasana, Vitamin D); Flat Foot (absent plantar arch → toe/heel walking, picking marbles with toes).', keywords: ['Knock Knees', 'Bow Legs', 'Flat Foot'] },
        ],
      },
      {
        roman: 'II',
        heading: 'Female Athlete Triad (Board Case-Study Favorite)',
        points: [
          { lead: 'Low Energy Availability', detail: 'Chronic caloric deficit due to disordered eating (Anorexia Nervosa / Bulimia Nervosa) or extreme endurance training without matching nutrition.', keywords: ['Low Energy Availability', 'Anorexia Nervosa', 'Bulimia Nervosa'] },
          { lead: 'Amenorrhea', detail: 'Absence of menstruation for 3+ consecutive cycles (Secondary) or failure to begin by age 15 (Primary) caused by suppressed estrogen.', keywords: ['Amenorrhea', 'Estrogen'] },
          { lead: 'Osteoporosis', detail: 'Low bone mineral density from estrogen deficiency and low calcium intake, causing brittle bones and recurrent stress fractures.', keywords: ['Osteoporosis', 'Bone Mineral Density'] },
        ],
      },
    ],
    ncertKeywords: ['WHO Guidelines', 'Kyphosis', 'Lordosis', 'Scoliosis', 'Knock Knees', 'Flat Foot', 'Menarche', 'Female Athlete Triad', 'Amenorrhea', 'Osteoporosis'],
    conclusion:
      'Link every postural deformity directly to its anatomical curve direction and name at least two NCERT-prescribed corrective exercises or yogic asanas.',
  },
  {
    id: 'pe-ch3',
    subjectId: 'pe',
    chapterNumber: 3,
    title: 'Yoga as Preventive Measure for Lifestyle Disease',
    unit: 'Unit III — Preventive Health',
    weightage: '7 Marks (Guaranteed 5-Marker)',
    introduction:
      'Sedentary habits trigger five major lifestyle disorders covered in the CBSE syllabus: Obesity, Diabetes, Asthma, Hypertension, and Back Pain/Arthritis. Yogic asanas restore autonomic balance without pharmaceutical side effects.',
    flowchart: `YOGA FOR LIFESTYLE DISEASES
 ├── Obesity ───────► Tadasana, Katichakrasana, Pavanmuktasana, Matsyasana, Halasana, Ardha Matsyendrasana
 ├── Diabetes ──────► Bhujangasana, Paschimottanasana, Pavanmuktasana, Mandukasana, Kapalbhati
 ├── Asthma ────────► Tadasana, Urdhva Hastottanasana, Bhujangasana, Gomukhasana, Matsyasana, Anulom-Vilom
 ├── Hypertension ──► Tadasana, Katichakrasana, Uttanpadasana, Ardha Halasana, Makarasana, Shavasana
 └── Back Pain ─────► Tadasana, Urdhva Hastottanasana, Bhujangasana, Shalabhasana, Vakrasana`,
    sections: [
      {
        roman: 'I',
        heading: 'High-Utility Multi-Disease Asanas (Smart Topper Strategy)',
        points: [
          { lead: 'Bhujangasana (Cobra Pose)', detail: 'Prone backbend expanding thorax and toning abdomen; valid across Diabetes, Asthma, Obesity, and Back Pain. Contraindicated in hernia, ulcers, pregnancy.', keywords: ['Bhujangasana', 'Thoracic Expansion'] },
          { lead: 'Tadasana (Mountain Pose)', detail: 'Standing vertical stretch improving spinal alignment and calm respiration; valid across Obesity, Asthma, Hypertension, and Back Pain. Avoid in severe vertigo/low BP.', keywords: ['Tadasana', 'Postural Alignment'] },
          { lead: 'Matsyasana & Gomukhasana', detail: 'Open bronchial airways and stretch intercostal muscles, directly preventing Asthma attacks. Avoid Matsyasana in severe cervical spondylitis or high BP.', keywords: ['Matsyasana', 'Gomukhasana'] },
        ],
      },
      {
        roman: 'II',
        heading: 'Answer-Writing Template for 5-Mark Yoga Questions',
        points: [
          { lead: 'Four-Part Structure', detail: 'Always divide each asana into: (1) Starting Posture & Procedure, (2) Breathing Cue (inhale on expansion, exhale on forward fold), (3) Two Physiological Benefits, (4) Two Specific Contraindications.', keywords: ['Procedure', 'Benefits', 'Contraindications'] },
        ],
      },
    ],
    ncertKeywords: ['Obesity', 'Diabetes', 'Asthma', 'Hypertension', 'Bhujangasana', 'Tadasana', 'Paschimottanasana', 'Matsyasana', 'Shavasana', 'Contraindications'],
    conclusion:
      'Mastering four versatile asanas—Tadasana, Bhujangasana, Matsyasana, and Paschimottanasana—with exact contraindications covers almost every CBSE lifestyle-disease question.',
  },
  {
    id: 'pe-ch4',
    subjectId: 'pe',
    chapterNumber: 4,
    title: 'Biomechanics, Physiology & Sports Training',
    unit: 'Units VII, VIII & X — Sports Science',
    weightage: '18 Marks (Combined Core)',
    introduction:
      'Biomechanics applies Newton’s Laws, Levers, Equilibrium, Friction, and Projectile Motion to optimize athletic technique, while Sports Physiology and Training Methods govern endurance, strength, and injury management.',
    flowchart: `SPORTS SCIENCE SYNTHESIS
 ├── Newton's Laws: 1st (Inertia) | 2nd (F = ma Acceleration) | 3rd (Action-Reaction)
 ├── Human Levers (FLE 1-2-3): Class 1 (Fulcrum mid) | Class 2 (Load mid) | Class 3 (Effort mid)
 ├── Soft-Tissue & Bone Care: PRICE Protocol | Fractures (Greenstick, Comminuted, Impacted, Oblique)
 └── Training Methods
      ├── Strength: Isometric (Static) | Isotonic (Concentric/Eccentric) | Isokinetic (Constant Speed)
      └── Endurance: Continuous | Interval (Incomplete Recovery) | Fartlek (Speed Play)`,
    sections: [
      {
        roman: 'I',
        heading: 'Newton’s Laws & Human Lever Mechanics',
        points: [
          { lead: 'Three Laws in Sport', detail: 'First Law: A football stays stationary until kicked. Second Law: Greater muscular force accelerates a lighter javelin faster (F = ma). Third Law: Pushing backward on starting blocks propels a sprinter forward.', keywords: ['Law of Inertia', 'Law of Acceleration', 'Action-Reaction'] },
          { lead: 'Lever Classification (FLE 1-2-3)', detail: 'Class 1 (Fulcrum center): Neck nod/triceps throw. Class 2 (Load center): Rising on toes for calf raise. Class 3 (Effort center): Biceps curl—dominant in human limbs for speed and range.', keywords: ['Fulcrum', 'Third-Class Lever'] },
          { lead: 'Projectile & Equilibrium', detail: 'Optimal theoretical release angle is 45° (slightly lower ~40–42° in shot-put due to release height). Stability rises with wider base of support, lower Centre of Gravity (CG), and line of gravity within base.', keywords: ['Projectile', 'Centre of Gravity'] },
        ],
      },
      {
        roman: 'II',
        heading: 'Sports Injuries & Endurance/Strength Conditioning',
        points: [
          { lead: 'Soft-Tissue & Bone Injuries', detail: 'Sprain = Ligament; Strain = Muscle/Tendon; Abrasion = Skin scrape; Contusion = Muscle bruise. Manage acute injuries with PRICE (Protection, Rest, Ice, Compression, Elevation).', keywords: ['Sprain', 'Strain', 'PRICE Protocol', 'Greenstick Fracture'] },
          { lead: 'Training Modalities', detail: 'Fartlek ("Speed Play", Gösta Holmér) blends aerobic & anaerobic terrain bursts; Interval training exploits incomplete recovery to raise VO2 max; Isokinetic machines deliver constant angular velocity.', keywords: ['Fartlek Training', 'Interval Training', 'Isokinetic'] },
        ],
      },
    ],
    ncertKeywords: ['Newton’s Laws', 'Third-Class Lever', 'Centre of Gravity', 'Projectile', 'Friction', 'PRICE Protocol', 'Slow-Twitch Fibers', 'VO2 Max', 'Fartlek', 'Isokinetic'],
    conclusion:
      'Always anchor every biomechanical law or training method to a concrete sporting example (sprinter, swimmer, shot-putter) to earn full application marks.',
  },

  // ================= GEOGRAPHY (029) =================
  {
    id: 'geo-ch1',
    subjectId: 'geo',
    chapterNumber: 1,
    title: 'Human Geography: Nature, Scope & Human Development',
    unit: 'Book I — Fundamentals of Human Geography',
    weightage: '10 Marks',
    introduction:
      'Human Geography studies the dynamic relationship between the physical environment and socio-cultural human worlds, culminating in the Human Development paradigm pioneered by Dr. Mahbub-ul-Haq and Prof. Amartya Sen.',
    flowchart: `HUMAN GEOGRAPHY & DEVELOPMENT
 ├── Man–Environment Ideologies
 │    ├── Environmental Determinism (Naturalisation of Humans — Ratzel, Semple)
 │    ├── Possibilism (Humanisation of Nature — Vidal de la Blache)
 │    └── Neo-Determinism ("Stop & Go" Traffic Controller — Griffith Taylor)
 └── Human Development (UNDP HDI since 1990)
      ├── 4 Pillars: Equity | Sustainability | Productivity | Empowerment
      ├── 4 Approaches: Income | Welfare | Basic Needs (ILO) | Capability (Amartya Sen)
      └── 3 HDI Indicators: Health (Life Expectancy) + Education (Literacy/Enrolment) + Resources (PPP GNI)`,
    sections: [
      {
        roman: 'I',
        heading: 'Three Paradigms of Human–Nature Interaction',
        points: [
          { lead: 'Environmental Determinism', detail: 'Early societies with low technology submitted to nature’s forces and revered it as Mother Nature (e.g., Benda in Abujhmad forests).', keywords: ['Environmental Determinism', 'Naturalisation of Humans'] },
          { lead: 'Possibilism', detail: 'With rising technology, humans modify nature to create cultural landscapes—resorts in highlands, urban ports, satellites in space.', keywords: ['Possibilism', 'Humanisation of Nature'] },
          { lead: 'Neo-Determinism (Middle Path)', detail: 'Griffith Taylor compared nature to a traffic controller: humans may accelerate or pause development, but cannot violate ecological limits without triggering climate crisis.', keywords: ['Neo-Determinism', 'Griffith Taylor'] },
        ],
      },
      {
        roman: 'II',
        heading: 'Growth vs. Development & The Four Pillars',
        points: [
          { lead: 'Qualitative Distinction', detail: 'Growth is quantitative and value-neutral (+ or −). Development is qualitative and always value-positive—expanding human choices and dignity.', keywords: ['Dr. Mahbub-ul-Haq', 'Capability Approach'] },
          { lead: 'Four Pillars (ESPE)', detail: 'Equity (equal opportunity regardless of gender/caste/race), Sustainability (protecting resources for future generations), Productivity (investing in human health/skills), Empowerment (power to make free choices).', keywords: ['Equity', 'Sustainability', 'Productivity', 'Empowerment'] },
        ],
      },
    ],
    ncertKeywords: ['Environmental Determinism', 'Possibilism', 'Neo-Determinism', 'Griffith Taylor', 'Dr. Mahbub-ul-Haq', 'Amartya Sen', 'HDI', 'Gross National Happiness', 'Equity', 'Sustainability'],
    conclusion:
      'Distinguish clearly between the 4 Pillars (ESPE) and 4 Approaches (Income, Welfare, Basic Needs, Capability), and cite Bhutan’s GNH as a qualitative counter-example to pure GDP metrics.',
  },
  {
    id: 'geo-ch2',
    subjectId: 'geo',
    chapterNumber: 2,
    title: 'Primary, Secondary & Tertiary Economic Activities',
    unit: 'Book I — World Economic Geography',
    weightage: '16 Marks (Core Pillar)',
    introduction:
      'Global economic activities evolve across resource extraction (Primary), value-added manufacturing (Secondary), service exchange (Tertiary), knowledge/research (Quaternary), and apex decision-making (Quinary).',
    flowchart: `ECONOMIC ACTIVITIES SPECTRUM
 ├── Primary (Red-Collar): Gathering, Nomadic Herding, Commercial Livestock, Plantation, Extensive Grain, Viticulture
 ├── Secondary (Blue-Collar): Manufacturing Location Factors | Footloose vs. Basic | High-Tech Technopolies
 └── Services
      ├── Tertiary: Trade, Transport, Tourism, Communication
      ├── Quaternary: Information, R&D, Software, Financial Analytics
      └── Quinary (Gold-Collar): CEOs, Policy Makers, Senior Legal/Medical Consultants`,
    sections: [
      {
        roman: 'I',
        heading: 'Global Agricultural Systems (Frequent 5-Markers)',
        points: [
          { lead: 'Plantation Agriculture', detail: 'Colonial-origin large estates (Fazendas), heavy capital, scientific management, single cash-crop monoculture (tea, coffee, rubber, cocoa), linked via ports to export markets.', keywords: ['Plantation Agriculture', 'Fazendas'] },
          { lead: 'Extensive Commercial Grain Farming', detail: 'Practiced in mid-latitude semi-arid grasslands (Steppes, Prairies, Pampas, Velds, Downs); highly mechanized wheat cultivation with low yield per acre but high yield per person.', keywords: ['Prairies', 'Pampas', 'Steppes', 'Downs'] },
          { lead: 'Mediterranean & Dairy Farming', detail: 'Mediterranean excels in Viticulture (grapes/olives/citrus) in dry summers; Dairy farming is capital-intensive near urban markets using refrigeration and pasteurization.', keywords: ['Viticulture', 'Dairy Farming', 'Kolkhoz'] },
        ],
      },
      {
        roman: 'II',
        heading: 'Industrial Location & High-Tech Technopolies',
        points: [
          { lead: 'Location Factors', detail: 'Access to Market, Raw Materials (weight-losing vs footloose), Energy/Power, Labor, Transport, and Agglomeration Economies.', keywords: ['Footloose Industries', 'Agglomeration Economies'] },
          { lead: 'Quaternary & Quinary Surge', detail: 'Outsourcing (BPO/KPO) and Medical Tourism have propelled developing hubs like India while Digital Divide highlights uneven global ICT access.', keywords: ['Gold-Collar', 'KPO', 'Digital Divide'] },
        ],
      },
    ],
    ncertKeywords: ['Plantation Agriculture', 'Viticulture', 'Kolkhoz', 'Transhumance', 'Footloose Industries', 'Technopolies', 'Quaternary', 'Quinary', 'Gold-Collar', 'Digital Divide'],
    conclusion:
      'Always pair every world farming type with its exact regional grassland/country name—this simultaneously locks in Section D theory marks and Section E World Map points.',
  },
  {
    id: 'geo-ch3',
    subjectId: 'geo',
    chapterNumber: 3,
    title: 'Transport, Communication & International Trade',
    unit: 'Book I — Global Connectivity',
    weightage: '12 Marks',
    introduction:
      'Trans-continental railways, oceanic canals (Suez & Panama), pipelines, and entrepot ports weave the world into an interdependent trading system governed by WTO frameworks.',
    flowchart: `GLOBAL CONNECTIVITY & TRADE
 ├── Trans-Continental Railways
 │    ├── Trans-Siberian: St. Petersburg ──► Vladivostok (9,332 km, Russia)
 │    ├── Trans-Canadian: Halifax ──► Vancouver (7,050 km, Wheat & Meat artery)
 │    └── Australian Trans-Continental: Perth ──► Sydney
 ├── Inter-Oceanic Canals
 │    ├── Suez Canal (1869): Port Said ↔ Port Suez (Sea-level, No locks, 160 km)
 │    └── Panama Canal: Colon ↔ Panama City (6-lock system, 72 km)
 └── International Trade
      ├── 5 Bases: National Resources | Population | Economic Stage | Foreign Investment | Transport
      └── Ports: Entrepot (Singapore/Rotterdam) | Out Ports | Oil Ports | Packet Stations`,
    sections: [
      {
        roman: 'I',
        heading: 'Suez Canal vs. Panama Canal (Classic CBSE Comparison)',
        points: [
          { lead: 'Suez Canal (Egypt, 1869)', detail: 'Connects Mediterranean (Port Said) and Red Sea (Port Suez) at sea level without locks; shortens India–Europe voyage by ~7,000 km.', keywords: ['Port Said', 'Port Suez', 'Sea-Level Canal'] },
          { lead: 'Panama Canal (Central America)', detail: 'Connects Atlantic (Colon) and Pacific (Panama City) across elevated hilly terrain using a 6-lock system; cuts New York–San Francisco distance by 13,000 km.', keywords: ['Colon', 'Panama City', 'Lock System'] },
        ],
      },
      {
        roman: 'II',
        heading: 'International Trade & Port Typology',
        points: [
          { lead: 'Balance of Trade & WTO', detail: 'Favourable balance occurs when exports exceed imports. GATT (1948) transformed into WTO (1995, Geneva) to regulate global trade rules.', keywords: ['Balance of Trade', 'WTO', 'Dumping'] },
          { lead: 'Specialized Port Types', detail: 'Entrepot Ports (Singapore, Rotterdam) act as re-export collection hubs; Out Ports serve deep-draft vessels for parent ports (Piraeus for Athens); Packet Stations run short ferry crossings (Dover–Calais).', keywords: ['Entrepot Ports', 'Out Ports', 'Packet Stations'] },
        ],
      },
    ],
    ncertKeywords: ['Trans-Siberian Railway', 'Trans-Canadian Railway', 'Suez Canal', 'Panama Canal', 'Big Inch Pipeline', 'Entrepot Ports', 'Balance of Trade', 'WTO'],
    conclusion:
      'Memorize terminal pairs (St. Petersburg–Vladivostok, Halifax–Vancouver, Port Said–Port Suez) as exact spelling earns rapid marks across MCQs and Map work.',
  },
  {
    id: 'geo-ch4',
    subjectId: 'geo',
    chapterNumber: 4,
    title: 'India: Water, Minerals & Sustainable Development',
    unit: 'Book II — India: People and Economy',
    weightage: '18 Marks (High Yield)',
    introduction:
      'India’s development hinges on reconciling rising agricultural and industrial resource demands with watershed conservation, renewable energy, and regional sustainability models like Bharmaur ITDP and Indira Gandhi Canal.',
    flowchart: `INDIA'S RESOURCES & SUSTAINABLE PLANNING
 ├── Water Conservation: Watershed Management (Haryali, Neeru-Meeru, Arvary Pani Sansad) + Rainwater Harvesting
 ├── Mineral Belts: NE Plateau (Chhotanagpur) | SW Plateau (Karnataka–Goa) | NW Aravalli Belt
 ├── Energy Transition: Fossil Fuels (Exhaustible) ──► Solar, Wind, Geothermal (Manikaran), Biogas
 └── Sustainable Planning Case Studies
      ├── Target Area: Hill Area / Drought Prone Area / ITDP Bharmaur (Gaddi Tribe)
      └── Command Area: Indira Gandhi Canal (Harike Barrage → Thar Desert; Warabandi & Shelterbelts)`,
    sections: [
      {
        roman: 'I',
        heading: 'Watershed Management & Rainwater Harvesting',
        points: [
          { lead: 'Community Watershed Models', detail: 'Haryali (Central Govt), Neeru-Meeru (Andhra Pradesh), Arvary Pani Sansad (Alwar, Rajasthan), and Ralegan Siddhi (Maharashtra) show people’s participation revitalizes rural water security.', keywords: ['Haryali', 'Neeru-Meeru', 'Arvary Pani Sansad', 'Ralegan Siddhi'] },
          { lead: 'Rainwater Harvesting', detail: 'Traditional Kunds/Tankas in Rajasthan and mandatory rooftop harvesting in Tamil Nadu recharge groundwater, dilute fluoride/nitrates, and curb urban floods.', keywords: ['Rainwater Harvesting', 'Kunds', 'Tankas'] },
        ],
      },
      {
        roman: 'II',
        heading: 'Target Area & Sustainable Development Case Studies',
        points: [
          { lead: 'ITDP Bharmaur (Himachal Pradesh)', detail: 'Inhabited by transhumant Gaddi tribe; transformed via schools, roads, and horticulture—raising female literacy from 1.88% (1971) to >65% (2011).', keywords: ['ITDP Bharmaur', 'Gaddi Tribe'] },
          { lead: 'Indira Gandhi Canal Sustainability', detail: 'Draws Sutlej–Beas water from Harike Barrage; combat waterlogging/salinity via lined canals, Warabandi equitable rotation, drought-tolerant crops, and shelterbelt afforestation.', keywords: ['Harike Barrage', 'Warabandi', 'Shelterbelts', 'Brundtland Report'] },
        ],
      },
    ],
    ncertKeywords: ['Watershed Management', 'Neeru-Meeru', 'Rainwater Harvesting', 'Chhotanagpur Belt', 'Non-Conventional Energy', 'ITDP Bharmaur', 'Gaddi Tribe', 'Indira Gandhi Canal', 'Warabandi', 'Sustainable Development'],
    conclusion:
      'Cite the Brundtland Commission ("Our Common Future", 1987) definition of Sustainable Development in every planning essay to immediately anchor topper-grade precision.',
  },

  // ================= ENGLISH ELECTIVE (001) =================
  {
    id: 'eng-ch1',
    subjectId: 'eng',
    chapterNumber: 1,
    title: 'Kaleidoscope Poetry: Metaphysical to Modern Voices',
    unit: 'Section C — Poetry Anthology',
    weightage: '12 Marks',
    introduction:
      'CBSE English Elective poetry traces four centuries of evolving sensibility—from John Donne’s intellectual conceits and Milton’s Puritan invocation to Coleridge’s Romantic imagination, Blake’s symbolic contrasts, and Ramanujan’s urban irony.',
    flowchart: `KALEIDOSCOPE POETRY ARC
 ├── Metaphysical & Epic: Donne ("A Lecture Upon the Shadow") + Milton ("On Time" / "On Shakespeare")
 ├── Romantic & Symbolic: Blake ("The Divine Image" / "The Human Abstract") + Coleridge ("Kubla Khan")
 └── Modern & Indian Voices: Yeats ("Wild Swans at Coole") + Emily Dickinson + A. K. Ramanujan ("Time and Time Again")`,
    sections: [
      {
        roman: 'I',
        heading: 'John Donne — "A Lecture Upon the Shadow"',
        points: [
          { lead: 'Core Metaphysical Conceit', detail: 'Love’s progression mirrors the sun’s diurnal arc: morning shadows = early disguises from others; noon (sun overhead) = transparent maturity ("brave clearness"); afternoon shadows = self-deception and decline.', keywords: ['Metaphysical Conceit', 'Brave Clearness', 'Noon'] },
          { lead: 'Final Epigrammatic Warning', detail: '"Love is a growing, or full constant light; / And his first minute, after noon, is night"—true love permits zero stagnation or deceit.', keywords: ['Constant Light', 'Decline'] },
        ],
      },
      {
        roman: 'II',
        heading: 'Coleridge ("Kubla Khan") & Blake ("The Human Abstract")',
        points: [
          { lead: 'Reconciliation of Opposites', detail: 'Coleridge fuses Kubla’s ordered pleasure-dome with the wild, sacred subterranean chasm ("sunny pleasure-dome with caves of ice") to celebrate sublime poetic vision.', keywords: ['Pleasure-Dome', 'Romantic Chasm', 'Abyssinian Maid'] },
          { lead: 'Blake’s Social Irony', detail: 'In "The Human Abstract," Blake exposes how Mercy and Pity depend on poverty and misery—while Cruelty and Mystery grow inside the human brain rather than nature.', keywords: ['Songs of Experience', 'Human Brain', 'Irony'] },
        ],
      },
      {
        roman: 'III',
        heading: 'W. B. Yeats & A. K. Ramanujan',
        points: [
          { lead: 'Permanence vs. Aging', detail: 'Yeats contrasts the ageless, passionate flight of the 59 swans at Coole Park with his own aging, weary heart across 19 autumns.', keywords: ['Wild Swans at Coole', 'Impermanence'] },
          { lead: 'Urban Communal Fractures', detail: 'Ramanujan’s mismatched city clocktowers ("Time and Time Again") symbolize latent religious and civic tensions threatening to erupt into riots.', keywords: ['Clocktowers', 'Communal Tension'] },
        ],
      },
    ],
    ncertKeywords: ['Metaphysical Conceit', 'Brave Clearness', 'Sublime Imagination', 'Caves of Ice', 'Songs of Experience', 'Impermanence', 'Irony', 'Personification'],
    conclusion:
      'In poetry answers, weave one short, accurate 4–6 word textual quote directly into your analysis and name the literary device (conceit, juxtaposition, irony) to signal examiner-level mastery.',
  },
  {
    id: 'eng-ch2',
    subjectId: 'eng',
    chapterNumber: 2,
    title: 'Kaleidoscope Short Stories: Paralysis, Memory & Illusion',
    unit: 'Section C — Short Fiction',
    weightage: '10 Marks',
    introduction:
      'The prescribed short stories probe modern psychological dilemmas—from James Joyce’s theme of moral paralysis in Dublin to Conrad’s tragic self-deception and Singer’s haunted post-Holocaust memory.',
    flowchart: `KALEIDOSCOPE SHORT STORIES
 ├── "I Sell My Dreams" (García Márquez) ──► Magical Realism, Frau Frida, superstition vs. destiny
 ├── "Eveline" (James Joyce) ──────────────► Paralysis, duty vs. freedom, Frank & Buenos Aires
 ├── "A Wedding in Brownsville" (Singer) ──► Holocaust trauma, Dr. Margolin, illusion of Raizel
 └── "Tomorrow" (Joseph Conrad) ───────────► Capt. Hagberd's obsession, Bessie Carvil, illusion vs. reality`,
    sections: [
      {
        roman: 'I',
        heading: 'James Joyce — "Eveline" (Paralysis & Duty)',
        points: [
          { lead: 'Torn Between Past and Future', detail: 'Eveline dreams of escaping an abusive father and drudgery by eloping to Buenos Aires with warm-hearted sailor Frank.', keywords: ['Buenos Aires', 'Frank', 'Duty'] },
          { lead: 'The Iron Railing Climax', detail: 'Haunted by her mother’s dying promise and paralyzed by fear of the unknown, she grips the iron railing like a "helpless animal"—incapable of crossing into freedom.', keywords: ['Paralysis', 'Iron Railing', 'Epiphany'] },
        ],
      },
      {
        roman: 'II',
        heading: 'Conrad ("Tomorrow") & Singer ("A Wedding in Brownsville")',
        points: [
          { lead: 'Destructive Illusion in "Tomorrow"', detail: 'Captain Hagberd clings insanely to the promise that his lost son Harry will return "tomorrow"; when the real Harry arrives, Hagberd rejects him to preserve his fantasy, crushing Bessie Carvil.', keywords: ['Delusion', 'Captain Hagberd', 'Bessie Carvil'] },
          { lead: 'Haunted Survivor Guilt', detail: 'Dr. Solomon Margolin feels alienated amid noisy Brooklyn festivities until his surreal meeting with Raizel reveals the thin veil between memory and mortality.', keywords: ['Survivor Guilt', 'Dr. Margolin', 'Alienation'] },
        ],
      },
    ],
    ncertKeywords: ['Magical Realism', 'Paralysis', 'Epiphany', 'Duty vs Freedom', 'Survivor Guilt', 'Alienation', 'Illusion vs Reality', 'Symbolism'],
    conclusion:
      'Contrast the protagonist’s inner conflict with the story’s central physical symbol (Eveline’s iron railing, Frau Frida’s serpent ring, Hagberd’s garden spade) for sharp analytical depth.',
  },
  {
    id: 'eng-ch3',
    subjectId: 'eng',
    chapterNumber: 3,
    title: 'Kaleidoscope Non-Fiction & Drama: Freedom, Reason & Chandalika',
    unit: 'Section C — Essays & Drama',
    weightage: '10 Marks',
    introduction:
      'From George Bernard Shaw’s trenchant satire on liberty and Amartya Sen’s defense of pluralistic debate to Rabindranath Tagore’s lyrical drama "Chandalika," these texts interrogate dignity, caste, and human freedom.',
    flowchart: `NON-FICTION & DRAMA
 ├── "Freedom" (G. B. Shaw): Natural Slavery (Nature's needs) vs. Unnatural Slavery (Human exploitation)
 ├── "The Argumentative Indian" (Amartya Sen): Heterodoxy, Gargi, Ashoka, Akbar → Indigenous Democracy
 └── "Chandalika" (Rabindranath Tagore)
      └── Prakriti's Arc: Caste Despair → Ananda's "Give me water" → Possessive Ego → Tragic Redemption`,
    sections: [
      {
        roman: 'I',
        heading: 'Key Arguments in Non-Fiction Essays',
        points: [
          { lead: 'Shaw on True Freedom', detail: 'Humans gladly obey "natural slavery" (eating, sleeping) because nature rewards obedience with pleasure; we must dismantle "unnatural slavery"—economic class oppression masquerading as law.', keywords: ['Natural Slavery', 'Unnatural Slavery', 'Leisure'] },
          { lead: 'Sen’s Argumentative Tradition', detail: 'India’s democracy and secularism stem from ancient public reasoning—evidenced by Gargi debating Yajnavalkya, Ashoka’s Buddhist councils, and Akbar’s interfaith Ibadat Khana.', keywords: ['Public Reasoning', 'Heterodoxy', 'Gargi', 'Akbar'] },
        ],
      },
      {
        roman: 'II',
        heading: 'Rabindranath Tagore — "Chandalika" (Drama)',
        points: [
          { lead: 'Spiritual Rebirth & Egoistic Fall', detail: 'Monk Ananda’s simple request "Give me water" awakens untouchable Prakriti to her equal humanity; yet she misuses this awakening by forcing her mother’s black magic to drag Ananda back.', keywords: ['New Birth', 'Give Me Water', 'Caste Dignity'] },
          { lead: 'Redemption Through Renunciation', detail: 'Seeing Ananda’s spiritual radiance agonized in the magic mirror breaks Prakriti’s pride; true love liberates the beloved rather than enslaving them.', keywords: ['Magic Mirror', 'Redemption', 'True Love'] },
        ],
      },
    ],
    ncertKeywords: ['Natural Slavery', 'Unnatural Slavery', 'Argumentative Tradition', 'Heterodoxy', 'Chandalika', 'Prakriti', 'Ananda', 'New Birth', 'Redemption'],
    conclusion:
      'In long 8-mark drama answers on Chandalika, trace all four psychological phases of Prakriti sequentially to ensure zero value points are missed.',
  },
  {
    id: 'eng-ch4',
    subjectId: 'eng',
    chapterNumber: 4,
    title: 'R. K. Narayan’s Fiction & Applied Grammar Mastery',
    unit: 'Section B & C — Novels & Grammar',
    weightage: '16 Marks',
    introduction:
      'R. K. Narayan’s Malgudi novels ("The Financial Expert" and "A Tiger for Malgudi") blend gentle comic irony with timeless spiritual philosophy, while Section B Applied Grammar rewards precision in sentence transformation.',
    flowchart: `NOVELS & APPLIED GRAMMAR
 ├── The Financial Expert: Margayya (Banyan Tree → Dr. Pal → Pyramid Collapse → Tin Box) + Balu's alienation
 ├── A Tiger for Malgudi: Raja's 4 Ashramas (Jungle Monarch → Circus Captive → Town Panic → Master's Ahimsa)
 └── High-Yield Grammar Transformations
      ├── Inversion: "No sooner did ... than" | "Hardly had ... when" | "Not only did ... but also"
      ├── Conditionals: Type 3 ("Had + S + V3, S + would have + V3")
      └── Voice, Reported Speech, Degree & Removing "Too"`,
    sections: [
      {
        roman: 'I',
        heading: 'R. K. Narayan’s Literary Craft',
        points: [
          { lead: 'Margayya’s Ironic Circle', detail: 'Obsessed with Goddess Lakshmi, Margayya rises via Dr. Pal’s dubious manuscript and a 20%-interest deposit scheme, loses his son Balu’s trust, crashes overnight, and calmly returns to his tin box.', keywords: ['Margayya', 'Dr. Pal', 'Balu', 'Gentle Irony'] },
          { lead: 'Raja’s Spiritual Journey', detail: 'Narrated by the tiger himself, Raja moves from Mempi jungle pride and Captain’s brutal circus whip to serene non-violence (ahimsa) under the compassionate Master.', keywords: ['Raja', 'Captain', 'The Master', 'Ahimsa'] },
        ],
      },
      {
        roman: 'II',
        heading: 'Zero-Error CBSE Grammar Checklist',
        points: [
          { lead: 'Negative Inversion Rules', detail: 'Always invert auxiliary before subject after "No sooner", "Hardly/Scarcely", and "Not only". Pair No sooner → than; Hardly/Scarcely → when.', keywords: ['No Sooner ... Than', 'Hardly ... When', 'Inversion'] },
          { lead: 'Removing "Too" & Degrees', detail: '"Too + adj + to" → "so + adj + that + cannot/could not". "One of the + superlative" → "Very few + plural noun + plural verb + as...as".', keywords: ['Transformation', 'Positive Degree'] },
        ],
      },
    ],
    ncertKeywords: ['Malgudi', 'Margayya', 'Gentle Irony', 'Raja', 'Ahimsa', 'Subject-Auxiliary Inversion', 'Third Conditional', 'Reported Speech'],
    conclusion:
      'Double-check verb tense agreement and punctuation in every 1-mark grammar transformation—a single missing auxiliary or "when" instead of "than" forfeits the full mark.',
  },

  // ================= POLITICAL SCIENCE (028) =================
  {
    id: 'pol-ch1',
    subjectId: 'pol',
    chapterNumber: 1,
    title: 'The End of Bipolarity & Contemporary Centres of Power',
    unit: 'Part A — Contemporary World Politics',
    weightage: '12 Marks',
    introduction:
      'The 1991 dissolution of the USSR ended Cold War bipolarity, unleashing Shock Therapy in post-Soviet states while elevating alternative economic-political poles: the European Union, ASEAN, and China.',
    flowchart: `POST-COLD WAR MULTIPOLARITY
 ├── USSR Disintegration (Dec 1991)
 │    ├── Causes: Economic stagnation, CPSU unaccountability, Gorbachev's Perestroika/Glasnost, Nationalism
 │    └── Aftermath: Shock Therapy ("Largest Garage Sale"), 15 Republics (CIS), US Unipolarity
 └── Alternative Centres of Power
      ├── European Union: Maastricht (1992), Euro, Single Market, France (UNSC/Nuclear)
      ├── ASEAN (1967 Bangkok Decl.): 3 Pillars (Security, Economic, Socio-Cultural) + "ASEAN Way"
      └── China: 1978 Open Door (Deng Xiaoping) → Agri (1982) → Industry (1998) → SEZs → WTO (2001)`,
    sections: [
      {
        roman: 'I',
        heading: 'Disintegration of USSR & Shock Therapy',
        points: [
          { lead: 'Gorbachev’s Reforms Backfire', detail: 'Mikhail Gorbachev launched Perestroika (restructuring) and Glasnost (openness) to modernize the stagnant Soviet economy, inadvertently unleashing pent-up nationalist demands in Baltic and European republics.', keywords: ['Perestroika', 'Glasnost', 'Mikhail Gorbachev'] },
          { lead: 'Consequences of Shock Therapy', detail: 'Abrupt IMF/World Bank privatization led to the "largest garage sale in history," ruble collapse, hyperinflation, erosion of social welfare, and rise of oligarchs/mafia.', keywords: ['Shock Therapy', 'Largest Garage Sale', 'CIS'] },
        ],
      },
      {
        roman: 'II',
        heading: 'EU, ASEAN & China’s Economic Ascent',
        points: [
          { lead: 'ASEAN Way & Three Pillars', detail: 'Founded via the 1967 Bangkok Declaration, ASEAN emphasizes informal, non-confrontationist consensus ("ASEAN Way") and launched Security, Economic, and Socio-Cultural pillars in 2003.', keywords: ['Bangkok Declaration', 'ASEAN Way', 'ARF'] },
          { lead: 'China’s Gradualist Model', detail: 'Unlike Soviet Shock Therapy, China opened incrementally: US thaw (1972), Four Modernisations (1973), Open Door Policy (1978), SEZs, and WTO accession (2001)—creating rapid growth alongside stark coastal–inland inequality.', keywords: ['Open Door Policy', 'Deng Xiaoping', 'SEZs', 'WTO'] },
        ],
      },
    ],
    ncertKeywords: ['Perestroika', 'Glasnost', 'Shock Therapy', 'CIS', 'Maastricht Treaty', 'Bangkok Declaration', 'ASEAN Way', 'Open Door Policy', 'Four Modernisations'],
    conclusion:
      'Always contrast Russia’s sudden "Shock Therapy" with China’s gradualist step-by-step opening—examiners frequently reward this comparative insight.',
  },
  {
    id: 'pol-ch2',
    subjectId: 'pol',
    chapterNumber: 2,
    title: 'International Organisations, Security & Global Environment',
    unit: 'Part A — Global Governance',
    weightage: '14 Marks',
    introduction:
      'Post-Cold War governance demands reforming the 1945 UN Security Council, broadening security beyond warfare to human survival, and resolving North–South climate equity through Common but Differentiated Responsibilities.',
    flowchart: `GLOBAL GOVERNANCE & ENVIRONMENT
 ├── UN Reform: UNSC Expansion (5 Permanent Veto + 10 Non-Permanent) → India's Claim
 ├── Security Paradigm
 │    ├── Traditional: External military threats (Deterrence, Balance of Power, Arms Control)
 │    └── Non-Traditional: Human & Global Security (Pandemics, Terrorism, Climate, Migration)
 └── Environmental Politics
      ├── Rio Earth Summit (1992): Agenda 21 & CBDR
      └── Global Commons: Antarctica (1959), Ozone/Montreal (1987), Kyoto (1997), Paris (2015)`,
    sections: [
      {
        roman: 'I',
        heading: 'UNSC Reform & India’s Permanent Seat Claim',
        points: [
          { lead: 'Why UNSC Must Reform', detail: 'Its 5 permanent veto holders reflect 1945 geopolitical realities, excluding Africa, Latin America, and modern Asian powers.', keywords: ['UNSC', 'Veto Power', 'Equitable Representation'] },
          { lead: 'India’s Credentials', detail: 'Most populous nation and largest democracy, major emerging economy, steady UN budget contributor, and premier troop contributor to UN Peacekeeping operations.', keywords: ['UN Peacekeeping', 'Permanent Membership'] },
        ],
      },
      {
        roman: 'II',
        heading: 'CBDR, Global Commons & India’s Climate Stand',
        points: [
          { lead: 'Common but Differentiated Responsibilities', detail: 'Endorsed at the 1992 Rio Summit: industrialized North caused most historical emissions and must lead emission cuts while funding clean-tech transfer to the Global South.', keywords: ['Rio Earth Summit', 'CBDR', 'Kyoto Protocol'] },
          { lead: 'India’s Domestic Action', detail: 'Ratified Kyoto (2002) & Paris (2016); implemented National Auto-Fuel Policy, CNG transit, Energy Conservation Act (2001), Electricity Act (2003), and International Solar Alliance.', keywords: ['Global Commons', 'Energy Conservation Act', 'Paris Agreement'] },
        ],
      },
    ],
    ncertKeywords: ['UNSC Reform', 'Veto Power', 'Human Security', 'Cooperative Security', 'Global Commons', 'Rio Earth Summit', 'CBDR', 'Kyoto Protocol', 'Montreal Protocol'],
    conclusion:
      'Memorize key treaty years (1959 Antarctic, 1987 Montreal, 1992 Rio, 1997 Kyoto, 2015 Paris) to score effortlessly across MCQs and 6-mark environmental answers.',
  },
  {
    id: 'pol-ch3',
    subjectId: 'pol',
    chapterNumber: 3,
    title: 'Challenges of Nation-Building & Era of One-Party Dominance',
    unit: 'Part B — Politics in India Since Independence',
    weightage: '12 Marks',
    introduction:
      'Independent India navigated Partition’s trauma, integrated 565 princely states under Sardar Patel, reorganized states linguistically (1956), and conducted the world’s boldest experiment in universal adult franchise.',
    flowchart: `FOUNDING THE INDIAN REPUBLIC (1947–1967)
 ├── 3 Immediate Challenges: Unity in Diversity | Establishing Democracy | Inclusive Development
 ├── Integration of 565 Princely States (Sardar Patel + Instrument of Accession)
 │    └── Special Cases: Junagadh | Hyderabad (Razakars → Sept 1948) | Manipur (1948 Election → 1949 Merger) | J&K
 ├── Linguistic Reorganisation: Potti Sriramulu (Andhra 1952) → SRC (1953) → Act (1956: 14 States, 6 UTs)
 └── Congress System: Sukumar Sen (1951–52 Elections) | Rainbow Social & Ideological Coalition`,
    sections: [
      {
        roman: 'I',
        heading: 'Princely State Integration & Linguistic States',
        points: [
          { lead: 'Patel’s Diplomatic Mastery', detail: 'Sardar Patel combined flexible regional accommodation with firm resolve to bring nearly all 565 states into India via the Instrument of Accession.', keywords: ['Sardar Patel', 'Instrument of Accession'] },
          { lead: 'Hyderabad & Manipur', detail: 'Indian Army intervened in Hyderabad (Sept 1948) to end Nizam’s Razakar atrocities; Manipur held India’s first universal-franchise election (June 1948) before signing the Merger Agreement (Sept 1949).', keywords: ['Razakars', 'Bodhachandra Singh', 'Merger Agreement'] },
          { lead: 'Unity Through Linguistic Federalism', detail: 'States Reorganisation Act (1956) defused separatism, brought vernacular masses into politics, and deepened "Unity in Diversity."', keywords: ['Potti Sriramulu', 'States Reorganisation Act 1956'] },
        ],
      },
      {
        roman: 'II',
        heading: 'Nature of Congress Dominance (1952–1967)',
        points: [
          { lead: 'Democratic Rainbow Coalition', detail: 'Unlike China’s legal single-party monopoly, Congress won free multiparty elections run by Chief Election Commissioner Sukumar Sen because it acted as an inclusive social and ideological umbrella.', keywords: ['Sukumar Sen', 'Ideological Coalition', 'Factions'] },
        ],
      },
    ],
    ncertKeywords: ['Tryst with Destiny', 'Two-Nation Theory', 'Instrument of Accession', 'Razakars', 'Potti Sriramulu', 'States Reorganisation Commission', 'Sukumar Sen', 'Congress System'],
    conclusion:
      'Keep exact chronology crisp: 1947 Independence → 1948 Hyderabad/Manipur elections → 1951–52 First Election → 1952 Andhra → 1953 SRC → 1956 Reorganisation Act.',
  },
  {
    id: 'pol-ch4',
    subjectId: 'pol',
    chapterNumber: 4,
    title: 'Crisis of Democratic Order, Regional Aspirations & Coalition Era',
    unit: 'Part B — Indian Democracy Since 1975',
    weightage: '16 Marks (High Yield)',
    introduction:
      'From the 1975–77 Emergency and regional peace accords in Punjab, Assam, and Mizoram to the post-1989 coalition era and Mandal politics, Indian democracy repeatedly adapted through constitutional resilience.',
    flowchart: `DEMOCRATIC RESILIENCE (1975–PRESENT)
 ├── 1975–77 Emergency (Art. 352 "Internal Disturbance")
 │    ├── Prelude: Inflation, Railway Strike (1974), Gujarat/Bihar JP Movement, Allahabad HC Verdict (12 June 1975)
 │    └── Aftermath: 1977 Janata Victory, Shah Commission, 44th Amendment (1978: "Armed Rebellion")
 ├── Regional Accords: Punjab (Rajiv–Longowal 1985) | Assam (AASU 1985) | Mizoram (Laldenga 1986)
 └── Post-1989 Coalition Era: Mandal Commission (27% OBC, 1990) | 1991 LPG Reforms | 4 Areas of Consensus`,
    sections: [
      {
        roman: 'I',
        heading: 'The 1975 National Emergency & Its Constitutional Lessons',
        points: [
          { lead: 'Crisis Context (1973–75)', detail: '30% inflation, 1974 Railway Strike, Jayaprakash Narayan’s "Total Revolution" in Bihar, and the 12 June 1975 Allahabad High Court verdict triggered the midnight proclamation under Article 352.', keywords: ['Article 352', 'Total Revolution', 'Allahabad High Court'] },
          { lead: 'Safeguards & Democratic Recovery', detail: 'Voters peacefully ousted the regime in March 1977. The Shah Commission probed excesses, and the 44th Amendment (1978) replaced "internal disturbance" with "armed rebellion" requiring written Cabinet advice.', keywords: ['Shah Commission', '44th Amendment', 'Preventive Detention'] },
        ],
      },
      {
        roman: 'II',
        heading: 'Regional Accords & Four Consensus Pillars After 1989',
        points: [
          { lead: 'Negotiated Peace Template', detail: 'Mizoram Accord (1986, Rajiv Gandhi & Laldenga) stands as India’s most successful peace agreement alongside Punjab (1985) and Assam (1985) Accords.', keywords: ['Mizoram Accord', 'Laldenga', 'Punjab Accord', 'AASU'] },
          { lead: 'Four-Point Coalition Consensus', detail: 'Broad cross-party agreement emerged on (1) 1991 New Economic Policies, (2) OBC social justice/Mandal reservation (Indira Sawhney 1992), (3) Role of regional parties, and (4) Pragmatic governance over rigid ideology.', keywords: ['Mandal Commission', 'Indira Sawhney Case', 'Coalition Consensus'] },
        ],
      },
    ],
    ncertKeywords: ['Article 352', 'Total Revolution', 'Shah Commission', '44th Amendment', 'Punjab Accord', 'Mizoram Accord', 'Mandal Commission', 'Indira Sawhney Case', 'Coalition Era'],
    conclusion:
      'Always emphasize the NCERT core takeaway on regional aspirations: democratic negotiation and power-sharing resolve regional tension far more effectively than coercion.',
  },

  // ================= HISTORY (027) =================
  {
    id: 'his-ch1',
    subjectId: 'his',
    chapterNumber: 1,
    title: 'Bricks, Beads and Bones: The Harappan Civilisation',
    unit: 'Theme 1 — Ancient India',
    weightage: '8 Marks',
    introduction:
      'Flourishing between c. 2600 and 1900 BCE, the Mature Harappan Civilisation showcased extraordinary urban planning, standardized craft/weight systems, and maritime trade stretching to Oman and Mesopotamia.',
    flowchart: `HARAPPAN CIVILISATION (c. 2600–1900 BCE)
 ├── Urban Planning (Mohenjodaro): Citadel (Great Bath, Warehouse) + Lower Town (Grid Streets, Covered Drains)
 ├── Subsistence & Crafts: Ploughed Field (Kalibangan) | Craft Hub (Chanhudaro) | Shell (Nageshwar/Balakot) | Lapis (Shortughai)
 ├── Trade & Governance: Dilmun (Bahrain), Magan (Oman), Meluhha (Harappa) | Binary/Decimal Chert Weights
 └── Discovery & Decline: Cunningham's Confusion → John Marshall (1924) → Wheeler's Stratigraphy`,
    sections: [
      {
        roman: 'I',
        heading: 'Urban Planning & Domestic Architecture (Mohenjodaro)',
        points: [
          { lead: 'Two-Tier Settlement Design', detail: 'Small elevated Citadel (walled, containing Great Bath and Warehouse) stood beside a larger planned Lower Town built on standardized sun-dried/baked brick platforms (ratio 4:2:1).', keywords: ['Citadel', 'Great Bath', 'Standardized Bricks'] },
          { lead: 'Drainage & Privacy', detail: 'Streets and covered baked-brick drains were laid out first in a grid pattern; courtyard houses had zero street-facing ground windows and private bathrooms linked to street sewers.', keywords: ['Grid Pattern', 'Covered Drainage', 'Courtyard'] },
        ],
      },
      {
        roman: 'II',
        heading: 'Craft Specialisation, Trade & Archaeological Methods',
        points: [
          { lead: 'Raw Material Procurement', detail: 'Harappans established specialized settlements near sources: Nageshwar & Balakot (shell), Shortughai in Afghanistan (lapis lazuli), Lothal (carnelian/dockyard), Khetri (copper).', keywords: ['Chanhudaro', 'Lothal', 'Shortughai', 'Khetri'] },
          { lead: 'Standardization & Script', detail: 'Cubical chert weights followed binary (1,2,4,8...) and decimal ratios; steatite seals carried motifs and an undeciphered right-to-left pictographic script (~375–400 signs).', keywords: ['Steatite Seals', 'Chert Weights', 'Meluhha'] },
        ],
      },
    ],
    ncertKeywords: ['Citadel', 'Great Bath', 'Kalibangan', 'Chanhudaro', 'Lothal', 'Shortughai', 'Meluhha', 'Steatite Seals', 'John Marshall', 'Stratigraphy'],
    conclusion:
      'Distinguish clearly between Alexander Cunningham’s early textual-focused mistake and R. E. M. Wheeler’s stratigraphic precision when answering archaeology methodology questions.',
  },
  {
    id: 'his-ch2',
    subjectId: 'his',
    chapterNumber: 2,
    title: 'Bhakti-Sufi Traditions & Vijayanagara Empire',
    unit: 'Themes 6 & 7 — Medieval India',
    weightage: '16 Marks (High Yield)',
    introduction:
      'Between the 8th and 17th centuries, devotional Bhakti and Sufi currents democratized spirituality across vernacular languages, while the Vijayanagara Empire fused sacred temple architecture with military-hydraulic grandeur at Hampi.',
    flowchart: `MEDIEVAL DEVOTION & IMPERIAL ARCHITECTURE
 ├── Bhakti Streams
 │    ├── Saguna (With Attributes): Alvars (Nalayira Divyaprabandham) | Nayanars (Tevaram) | Mirabai | Tulsidas
 │    └── Nirguna (Formless): Kabir (Bijak, Ulatbansi) | Guru Nanak (Ek Onkar, Sangat, Langar, Adi Granth)
 ├── Chishti Sufis: Muinuddin (Ajmer) → Nizamuddin Auliya (Delhi) | Khanqah, Sama, Ziyarat, Urs, Futuh
 └── Vijayanagara (Hampi, 1336–1565)
      ├── Rulers: Harihara & Bukka | Krishnadeva Raya (Amuktamalyada) | Battle of Talikota (1565)
      └── Features: Amara-Nayaka (Iqta model) | 7 Fortification Lines (Abdur Razzaq) | Mahanavami Dibba | Virupaksha & Vitthala`,
    sections: [
      {
        roman: 'I',
        heading: 'Bhakti & Chishti Sufi Synthesis',
        points: [
          { lead: 'Early South Indian Devotion', detail: 'Tamil Alvars (Vishnu — Andal) and Nayanars (Shiva — Karaikkal Ammaiyar) challenged caste orthodoxy and received Chola royal temple patronage; 12th-century Basavanna led Karnataka’s Virashaivas.', keywords: ['Alvars', 'Nayanars', 'Nalayira Divyaprabandham', 'Basavanna'] },
          { lead: 'Nirguna Masters & Chishti Khanqahs', detail: 'Kabir and Guru Nanak rejected caste and idol worship for one formless God; Chishti Sufis welcomed all classes in open Khanqahs funded by unsolicited futuh while staying aloof from royal posts.', keywords: ['Kabir Bijak', 'Guru Nanak', 'Khanqah', 'Sama', 'Ziyarat'] },
        ],
      },
      {
        roman: 'II',
        heading: 'Vijayanagara’s Urban, Hydraulic & Sacred Core',
        points: [
          { lead: 'Water & Fortifications', detail: 'Kamalapuram tank and Hiriya canal harnessed the Tungabhadra; Abdur Razzaq documented 7 mortarless fortification lines enclosing cultivated fields against sieges.', keywords: ['Hiriya Canal', 'Kamalapuram Tank', 'Abdur Razzaq'] },
          { lead: 'Royal & Sacred Centres', detail: 'Royal Centre housed the Mahanavami Dibba (Dussehra rituals), Lotus Mahal, and Hazara Rama temple; Sacred Centre featured towering Raya Gopurams and musical pillars of the Vitthala temple.', keywords: ['Amara-Nayaka', 'Mahanavami Dibba', 'Raya Gopuram', 'Colin Mackenzie'] },
        ],
      },
    ],
    ncertKeywords: ['Saguna', 'Nirguna', 'Alvars', 'Basavanna', 'Kabir', 'Guru Nanak', 'Chishti Silsila', 'Khanqah', 'Amara-Nayaka', 'Mahanavami Dibba', 'Raya Gopuram'],
    conclusion:
      'Name primary travellers (Abdur Razzaq, Domingo Paes, Nicolo de Conti) and surveyor Colin Mackenzie (1800) to elevate any Vijayanagara essay to 8/8 standards.',
  },
  {
    id: 'his-ch3',
    subjectId: 'his',
    chapterNumber: 3,
    title: 'Colonialism, the Countryside & the Revolt of 1857',
    unit: 'Themes 10 & 11 — Colonial India',
    weightage: '14 Marks',
    introduction:
      'British revenue experiments—Permanent Settlement in Bengal and Ryotwari in the Deccan—disrupted agrarian relations and triggered tribal and peasant revolts, culminating in the massive 1857 Uprising centered intensely in Awadh.',
    flowchart: `COLONIAL AGRARIAN CHANGE & 1857 REVOLT
 ├── Revenue Systems
 │    ├── Bengal (1793 Permanent Settlement — Cornwallis): Sunset Law, Zamindar Defaults, Rise of Jotedars, Fifth Report (1813)
 │    ├── Rajmahal Hills: Paharias (Hoe) vs. Santhals (Plough, Damin-i-Koh 1832 → Santhal Rebellion 1855–56)
 │    └── Deccan Ryotwari: Cotton Boom (US Civil War 1861) → Crash → Deccan Riots (1875)
 └── Revolt of 1857 ("Rebels and the Raj")
      ├── Triggers: Enfield Cartridges, Rumours/Chapatis, Annexation of Awadh (1856 — Wajid Ali Shah)
      └── Vision & Unity: Azamgarh Proclamation (Hindu–Muslim brotherhood), Rani Lakshmi Bai, Kunwar Singh, Nana Sahib`,
    sections: [
      {
        roman: 'I',
        heading: 'Agrarian Dislocation in Bengal, Rajmahal & Deccan',
        points: [
          { lead: 'Zamindars vs. Jotedars', detail: 'High initial demand and the rigid Sunset Law forced Bengal zamindars into estate auctions (which they often resisted via benami fictitious sales), while rich rural Jotedars consolidated village power.', keywords: ['Permanent Settlement', 'Sunset Law', 'Jotedars', 'Fifth Report'] },
          { lead: 'Santhals & Deccan Ryots', detail: 'Santhals cleared Damin-i-Koh but revolted (1855–56) against diku moneylenders and colonial taxes; in Bombay Deccan, the post-1865 cotton crash sparked the 1875 burning of moneylender account books (bahi-khatas).', keywords: ['Damin-i-Koh', 'Santhal Rebellion', 'Ryotwari', 'Deccan Riots 1875'] },
        ],
      },
      {
        roman: 'II',
        heading: '1857 Uprising: Awadh, Rumours & Visual Representations',
        points: [
          { lead: 'Why Awadh Exploded', detail: 'Annexation (1856), exile of Nawab Wajid Ali Shah, Summary Settlement dispossessing Taluqdars, and sepoy ties ("Nursery of Bengal Army") fused rural peasants and soldiers into mass resistance.', keywords: ['Awadh 1856', 'Summary Settlement', 'Taluqdars'] },
          { lead: 'Rebel Vision & Colonial Art', detail: 'The Azamgarh Proclamation (Aug 1857) appealed across Hindus and Muslims; British art like Thomas Jones Barker’s "Relief of Lucknow" and Noel Paton’s "In Memoriam" shaped imperial vengeance narratives.', keywords: ['Azamgarh Proclamation', 'In Memoriam', 'Relief of Lucknow'] },
        ],
      },
    ],
    ncertKeywords: ['Permanent Settlement', 'Sunset Law', 'Jotedars', 'Fifth Report', 'Damin-i-Koh', 'Ryotwari', 'Awadh Annexation', 'Taluqdars', 'Azamgarh Proclamation'],
    conclusion:
      'Always evaluate British official records (Fifth Report 1813, Deccan Riots Commission) critically rather than taking colonial claims at face value—a key CBSE analytical rubric.',
  },
  {
    id: 'his-ch4',
    subjectId: 'his',
    chapterNumber: 4,
    title: 'Mahatma Gandhi, Mass Nationalism & Framing the Constitution',
    unit: 'Themes 13 & 15 — Modern India',
    weightage: '18 Marks (Guaranteed 8-Markers)',
    introduction:
      'Between 1916 and 1947, Mahatma Gandhi transformed nationalism into an inclusive mass movement through Champaran, Non-Cooperation, Salt Satyagraha, and Quit India—culminating in the Constituent Assembly’s democratic debates (1946–49).',
    flowchart: `GANDHIAN ERA & CONSTITUTIONAL FRAMING
 ├── Nationalist Milestones
 │    ├── 1916 BHU Speech → 1917–18 Champaran, Kheda, Ahmedabad
 │    ├── 1919 Rowlatt → 1920–22 Non-Cooperation–Khilafat (Suspended after Chauri Chaura)
 │    ├── 1930 Salt Satyagraha (Dandi March: 12 Mar–6 Apr) → 1931 Gandhi–Irwin Pact → Round Table Conf.
 │    └── 1942 Quit India ("Do or Die") → 1947 Independence & Gandhi's Peace Missions
 └── Constituent Assembly (Dec 1946 – Nov 1949; Enforced 26 Jan 1950)
      ├── Objectives Resolution (Nehru, 13 Dec 1946) + Drafting Committee (Dr. B. R. Ambedkar)
      └── 3 Landmark Debates: Separate Electorates | Strong Centre vs. States | Official Language Compromise`,
    sections: [
      {
        roman: 'I',
        heading: 'Three Great Gandhian Mass Movements',
        points: [
          { lead: 'Non-Cooperation–Khilafat (1920–22)', detail: 'United Hindus and Muslims via boycott of British courts, schools, titles, and foreign cloth; abruptly suspended after Chauri Chaura violence (Feb 1922) to protect ahimsa.', keywords: ['Non-Cooperation', 'Khilafat', 'Chauri Chaura'] },
          { lead: 'Salt Satyagraha (1930)', detail: '240-mile Dandi March broke the oppressive salt monopoly, brought women (via Kamaladevi Chattopadhyay) into frontline protest, drew global press (Time), and forced Round Table talks.', keywords: ['Dandi March', 'Salt Monopoly', 'Kamaladevi Chattopadhyay'] },
          { lead: 'Quit India (August 1942)', detail: 'With top leaders jailed immediately, youth activists (Jayaprakash Narayan) ran underground resistance and established parallel independent governments in Satara and Medinipur.', keywords: ['Quit India', 'Parallel Governments', 'Satara'] },
        ],
      },
      {
        roman: 'II',
        heading: 'Constituent Assembly Debates (1946–1949)',
        points: [
          { lead: 'Rejecting Separate Electorates', detail: 'Despite B. Pocker Bahadur’s plea, Sardar Patel ("poison"), G. B. Pant, and Begum Aizaas Rasul rejected separate electorates to build inclusive joint citizenship backed by Fundamental Rights.', keywords: ['Objectives Resolution', 'Separate Electorates', 'Begum Aizaas Rasul'] },
          { lead: 'Strong Centre & Language Compromise', detail: 'Nehru and Ambedkar favored a strong Union (despite K. Santhanam’s fiscal caution); Language Committee made Hindi the "Official Language" (not National) while retaining English for 15 years and protecting regional tongues.', keywords: ['Dr. B. R. Ambedkar', 'K. Santhanam', 'Hindustani', 'Official Language'] },
        ],
      },
    ],
    ncertKeywords: ['BHU 1916', 'Champaran', 'Chauri Chaura', 'Dandi March', 'Quit India', 'Objectives Resolution', 'Dr. B. R. Ambedkar', 'Separate Electorates', 'K. Santhanam', 'Official Language'],
    conclusion:
      'In Constituent Assembly answers, explicitly name both sides of each debate (e.g., B. Pocker Bahadur vs. Sardar Patel; R. V. Dhulekar vs. G. Durgabai; Ambedkar vs. K. Santhanam) to guarantee full 8/8 marks.',
  },
];
