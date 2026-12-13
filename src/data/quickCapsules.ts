import { QuickCapsule } from '../types';

export const QUICK_CAPSULES: QuickCapsule[] = [
  // ================= PHYSICAL EDUCATION (048) =================
  {
    id: 'cap-pe-1',
    subjectId: 'pe',
    title: 'Knock-Out & League Fixture Formulas',
    chapterRef: 'Unit I — Management of Sporting Events',
    summary: [
      'Knock-out eliminates losers immediately using powers of 2 for byes so remaining teams divide evenly from Round 2.',
      'League (Round Robin) ensures every team plays every other team via Cyclic or Staircase schedules for the fairest ranking.',
    ],
    mnemonic: {
      acronym: 'L-U-L-U (Bye Order)',
      expansion: '1st Bye → Last of Lower Half | 2nd → First of Upper Half | 3rd → First of Lower Half | 4th → Last of Upper Half',
    },
    keyFacts: [
      'Knock-Out Matches = N − 1 | Total Byes = Next Power of 2 − N',
      'Odd N: Upper Half = (N+1)/2 | Lower Half = (N−1)/2',
      'Single League Matches = N(N−1)/2 | Double League = N(N−1)',
      'British Formula = (Points Scored ÷ Max Possible Points) × 100',
    ],
    mapLocations: [
      'Bracket Anchor: Quarter 1 & 2 (Upper Half) | Quarter 3 & 4 (Lower Half)',
      'Cyclic Fix Position: Top-Right slot holds Team 1 (Even N) or BYE (Odd N)',
    ],
    flashcardPrompt: 'What are the formulas for Total Byes, Upper/Lower Half (Odd N), Single League matches, and the exact 1-2-3-4 Bye allocation sequence?',
  },
  {
    id: 'cap-pe-2',
    subjectId: 'pe',
    title: 'Postural Deformities & Female Athlete Triad',
    chapterRef: 'Unit II — Children & Women in Sports',
    summary: [
      'Spinal deformities alter sagittal/lateral curves (Kyphosis, Lordosis, Scoliosis), while lower-limb misalignment causes Knock Knees, Bow Legs, and Flat Foot.',
      'The Female Athlete Triad links low caloric availability to hormonal suppression (Amenorrhea) and bone demineralization (Osteoporosis).',
    ],
    mnemonic: {
      acronym: 'K-L-S & L-A-O',
      expansion: 'Kyphosis (Upper hunch) · Lordosis (Lumbar sway) · Scoliosis (S-curve) | Low Energy → Amenorrhea → Osteoporosis',
    },
    keyFacts: [
      'WHO Activity (5–17 yrs): 60 min/day moderate-to-vigorous aerobic activity',
      'Knock Knees remedy: Horse riding, Padmasana, pillow between knees',
      'Flat Foot remedy: Walking on toes/heels, marble pickup with toes',
      'Lordosis asanas: Halasana & Paschimottanasana | Kyphosis: Bhujangasana',
    ],
    mapLocations: [
      'Anatomical Anchors: Thoracic spine (Kyphosis) | Lumbar spine (Lordosis)',
      'Lower Limb Anchors: Medial knee gap (Genu Valgum) | Plantar arch (Pes Planus)',
    ],
    flashcardPrompt: 'Name the 3 components of the Female Athlete Triad and match Kyphosis, Lordosis, Knock Knees, and Flat Foot to one corrective measure each.',
  },
  {
    id: 'cap-pe-3',
    subjectId: 'pe',
    title: 'Yoga Asanas & Fitness Test Batteries',
    chapterRef: 'Units III & VI — Yoga & Measurement',
    summary: [
      'Preventive yogic postures regulate autonomic stress, bronchial patency, and pancreatic function across 5 major lifestyle diseases.',
      'Rikli & Jones evaluates 6 functional fitness pillars for seniors (60–94 yrs), while SAI Khelo India tracks youth motor & aerobic norms.',
    ],
    mnemonic: {
      acronym: 'C-A-S-B-8-W (Rikli & Jones)',
      expansion: 'Chair Stand · Arm Curl · Chair Sit & Reach · Back Scratch · 8-Foot Up & Go · 6-Min Walk',
    },
    keyFacts: [
      'Harvard Step Index (Short) = (100 × Duration in sec) ÷ (5.5 × Pulse 1–1.5 min)',
      'BMR Mifflin-St Jeor (Men) = 10W + 6.25H − 5A + 5 (Women: −161)',
      'Asthma Key Asanas: Matsyasana, Gomukhasana, Bhujangasana, Anulom-Vilom',
      'Hypertension Key Asanas: Tadasana, Shavasana, Ardha Halasana, Vajrasana',
    ],
    mapLocations: [
      'SAI Khelo India (5–8 yrs): BMI, Flamingo Balance, Plate Tapping',
      'SAI Khelo India (9–18 yrs): 50m Dash, 600m Run, Sit & Reach, Partial Curl-up, Push-ups',
    ],
    flashcardPrompt: 'List all 6 tests in the Rikli & Jones Senior Citizen Fitness Battery and give the Short-Form Harvard Step Test formula.',
  },
  {
    id: 'cap-pe-4',
    subjectId: 'pe',
    title: 'Biomechanics, Injuries & Training Methods',
    chapterRef: 'Units VII, VIII & X — Sports Science',
    summary: [
      'Human movement obeys Newton’s Laws and Class 1–3 levers, with optimal projectile range at 45° and acute injury care via PRICE.',
      'Endurance develops via Continuous, Interval, and Fartlek training; strength via Isometric, Isotonic, and Isokinetic methods.',
    ],
    mnemonic: {
      acronym: 'F-L-E 1-2-3 & P-R-I-C-E',
      expansion: 'Middle Component: 1st=Fulcrum, 2nd=Load, 3rd=Effort | Protection · Rest · Ice · Compression · Elevation',
    },
    keyFacts: [
      'Sprain = Ligament (Bone-to-Bone) | Strain = Muscle/Tendon (Muscle-to-Bone)',
      'Greenstick Fracture = Incomplete bend-crack common in soft children’s bones',
      'Slow-Twitch (Type I / Red) = Endurance | Fast-Twitch (Type II / White) = Sprint/Power',
      'Fartlek ("Speed Play") invented by Gösta Holmér (1937, Sweden)',
    ],
    mapLocations: [
      'Lever Joints: Neck (Class 1) | Ankle plantar flexion (Class 2) | Elbow biceps curl (Class 3)',
      'Big Five Personality: OCEAN (Openness, Conscientiousness, Extraversion, Agreeableness, Neuroticism)',
    ],
    flashcardPrompt: 'Explain the FLE 1-2-3 lever rule with sports examples, differentiate Sprain vs. Strain, and decode PRICE and OCEAN.',
  },

  // ================= GEOGRAPHY (029) =================
  {
    id: 'cap-geo-1',
    subjectId: 'geo',
    title: 'Human Geography Ideologies & HDI Pillars',
    chapterRef: 'Book I — Ch. 1 & 3',
    summary: [
      'Human–nature thought evolved from Environmental Determinism (nature dominates) through Possibilism (human agency) to Griffith Taylor’s Neo-Determinism.',
      'Human Development (Dr. Mahbub-ul-Haq & Amartya Sen) shifts focus from raw GDP growth to expanding qualitative human choices and capabilities.',
    ],
    mnemonic: {
      acronym: 'E-S-P-E & I-W-B-C',
      expansion: '4 Pillars: Equity, Sustainability, Productivity, Empowerment | 4 Approaches: Income, Welfare, Basic Needs, Capability',
    },
    keyFacts: [
      'HDI First Published by UNDP: 1990 (Score range 0 to 1; >0.800 = Very High)',
      'Gross National Happiness (GNH): Bhutan (Official progress index)',
      'Demographic Transition: Stage I (High B/D) → Stage II (Falling D, Explosion) → Stage III (Low B/D)',
      'Population Density Formula = Total Population ÷ Total Area (sq. km)',
    ],
    mapLocations: [
      'Highest HDI Region: Northern/Western Europe (Switzerland, Norway)',
      'Demographic Contrast: Niger/Kenya (Stage II) vs. Japan/Germany (Stage III)',
    ],
    flashcardPrompt: 'Who proposed Neo-Determinism? Distinguish the 4 Pillars (ESPE) from the 4 Approaches (IWBC) of Human Development.',
  },
  {
    id: 'cap-geo-2',
    subjectId: 'geo',
    title: 'World Primary Activities & Grasslands Map',
    chapterRef: 'Book I — Ch. 4 Primary Activities',
    summary: [
      'Primary livelihoods range from subsistence pastoralism and shifting cultivation to mechanized commercial grain belts and tropical plantations.',
      'Each global agricultural type maps cleanly to distinct climatic belts and regional temperate grasslands.',
    ],
    mnemonic: {
      acronym: 'S-P-P-V-D-C (Temperate Grasslands)',
      expansion: 'Steppes (Eurasia) · Prairies (N. America) · Pampas (Argentina) · Velds (S. Africa) · Downs (Australia) · Canterbury (NZ)',
    },
    keyFacts: [
      'Shifting Cultivation Names: Jhuming (NE India), Milpa (Central America/Mexico), Ladang (Indonesia/Malaysia)',
      'Collective Farming (USSR): Kolkhoz | Brazilian Coffee Estates: Fazendas',
      'Viticulture (Grapes/Wine): Mediterranean Climate (Dry Summer, Wet Winter)',
      'Truck Farming: Specialized vegetable farming delivered overnight by trucks to urban markets',
    ],
    mapLocations: [
      'Nomadic Herding: Sahara → Arabian Peninsula → Mongolia/Tundra',
      'Commercial Livestock Ranching: Western USA, Argentina/Uruguay, Australia, New Zealand',
      'Extensive Grain Farming: Canadian Prairies, Eurasian Steppes, Argentine Pampas, Australian Downs',
    ],
    flashcardPrompt: 'Name the 6 world temperate grasslands for Extensive Commercial Grain Farming and match Jhuming, Milpa, Ladang, Kolkhoz, and Fazenda.',
  },
  {
    id: 'cap-geo-3',
    subjectId: 'geo',
    title: 'Trans-Continental Railways, Canals & Ports',
    chapterRef: 'Book I — Ch. 7 & 8 Transport & Trade',
    summary: [
      'Trans-continental rail lines integrate continental interiors with coastal ports, while sea-level and lock canals slash inter-oceanic shipping times.',
      'Entrepot ports serve as global collection and re-export hubs anchored by WTO trade norms.',
    ],
    mnemonic: {
      acronym: 'S-V · H-V · P-S (Rail Terminals)',
      expansion: 'Trans-Siberian: St. Petersburg–Vladivostok | Trans-Canadian: Halifax–Vancouver | Australian: Perth–Sydney',
    },
    keyFacts: [
      'Suez Canal: Opened 1869 | 160 km | Sea-level (No locks) | Port Said ↔ Port Suez',
      'Panama Canal: 72 km | 6-Lock system | Colon (Atlantic) ↔ Panama City (Pacific)',
      'Big Inch Pipeline (USA): Gulf of Mexico oil wells → North-Eastern States',
      'GATT (1948) → WTO established 1 Jan 1995 (HQ: Geneva, Switzerland)',
    ],
    mapLocations: [
      'Major World Seaports: Rotterdam, Hamburg, Cape Town, Singapore, Yokohama, Sydney, Vancouver, Colon',
      'Major Airports: Tokyo, Beijing, Mumbai, Jeddah, Johannesburg, London, Chicago, Santiago',
    ],
    flashcardPrompt: 'Give exact western and eastern terminals of the Trans-Siberian, Trans-Canadian, and Australian railways, plus Suez vs. Panama Canal ports.',
  },
  {
    id: 'cap-geo-4',
    subjectId: 'geo',
    title: 'India Map Hotlist: Census, Mines, Refineries & Ports',
    chapterRef: 'Book II — India: People & Economy',
    summary: [
      'India’s spatial economy combines dense Ganga-plain agriculture, three metallic mineral belts, coastal refinery corridors, and 12 major seaports.',
      'Sustainable regional planning is exemplified by ITDP Bharmaur (HP) and the Indira Gandhi Canal (Rajasthan).',
    ],
    mnemonic: {
      acronym: 'B-A-K (Census 2011 Extremes)',
      expansion: 'Highest Density: Bihar (1,106) | Lowest Density: Arunachal Pradesh (17) | Highest Urbanization: Goa (62%)',
    },
    keyFacts: [
      'Indira Gandhi Canal Origin: Harike Barrage (Sutlej + Beas confluence, Punjab)',
      'Watershed Schemes: Haryali (Centre), Neeru-Meeru (AP), Arvary Pani Sansad (Alwar, RJ)',
      'Leading Crop States: Rice (WB), Wheat (UP), Cotton (Gujarat), Tea (Assam), Coffee (Karnataka)',
      'Brundtland Report ("Our Common Future"): 1987',
    ],
    mapLocations: [
      'Iron Ore Mines: Mayurbhanj (Odisha), Bailadila (Chhattisgarh), Ratnagiri (MH), Bellary (Karnataka)',
      'Copper & Bauxite: Khetri (RJ), Singhbhum (JH), Balaghat (MP) | Bauxite: Katni, Bilaspur, Koraput',
      'Oil Refineries: Mathura (UP), Jamnagar (GJ), Barauni (Bihar) | Coal: Jharia, Bokaro, Raniganj, Neyveli',
      'Major Indian Ports: Kandla, Mumbai, Marmagao, Mangalore, Kochi | Tuticorin, Chennai, Visakhapatnam, Paradwip, Haldia',
    ],
    flashcardPrompt: 'Locate Mayurbhanj, Bailadila, Khetri, Barauni, Neyveli, Tuticorin, and state the highest/lowest population density states in Census 2011.',
  },

  // ================= ENGLISH ELECTIVE (001) =================
  {
    id: 'cap-eng-1',
    subjectId: 'eng',
    title: 'Kaleidoscope Poetry Authors, Conceits & Symbols',
    chapterRef: 'Section C — Poetry Anthology',
    summary: [
      'Every CBSE Elective poem centers on a governing metaphor or structural tension—from Donne’s solar shadows to Coleridge’s sunny caves of ice.',
      'Exact poet–poem pairing plus one literary device unlocks all 4-mark extract questions instantly.',
    ],
    mnemonic: {
      acronym: 'D-M-B-C-Y-R (Poet Roster)',
      expansion: 'Donne (Shadow) · Milton (Time/Shakespeare) · Blake (Divine/Human) · Coleridge (Kubla) · Yeats (Swans) · Ramanujan (Clocks)',
    },
    keyFacts: [
      'Donne ("Lecture Upon the Shadow"): Morning = hiding love | Noon = "brave clearness" | Afternoon = deceit',
      'Coleridge ("Kubla Khan"): Sacred River Alph | Pleasure-Dome (order) vs. Romantic Chasm (wild genius)',
      'Yeats ("Wild Swans at Coole"): 59 swans | 19 autumns passed | Ageless passion vs. human aging',
      'Ramanujan ("Time and Time Again"): Mismatched clocktowers → hidden communal discord',
    ],
    mapLocations: [
      'Literary Settings: Xanadu / River Alph (Kubla Khan) | Coole Park, Ireland (Yeats)',
      'Symbolic Anchors: Overhead Sun (Donne) | City Clocktowers (Ramanujan)',
    ],
    flashcardPrompt: 'Match the central symbol/conceit in Donne, Coleridge, Blake, Yeats, and Ramanujan’s prescribed Kaleidoscope poems.',
  },
  {
    id: 'cap-eng-2',
    subjectId: 'eng',
    title: 'Short Stories: Protagonists, Motifs & Climaxes',
    chapterRef: 'Section C — Kaleidoscope Short Fiction',
    summary: [
      'Kaleidoscope short fiction examines characters caught between illusion and awakening across Havana, Dublin, Brooklyn, and an English seaside town.',
      'Anchor every literary answer to the decisive turning-point symbol in each narrative.',
    ],
    mnemonic: {
      acronym: 'F-E-M-H (Four Protagonists)',
      expansion: 'Frau Frida (Dreams) · Eveline (Iron Railing) · Dr. Margolin (Raizel/Wedding) · Capt. Hagberd (Tomorrow)',
    },
    keyFacts: [
      'I Sell My Dreams (G. G. Márquez): Gold serpent ring with emerald eyes; tidal wave at Hotel Riviera, Havana',
      'Eveline (James Joyce): Frank & Buenos Aires vs. dying mother’s promise; gripped iron railing in paralysis',
      'A Wedding in Brownsville (I. B. Singer): Dr. Solomon Margolin; survivor guilt & ghostly Raizel',
      'Tomorrow (Joseph Conrad): Captain Hagberd rejects real son Harry; Bessie Carvil’s shattered hope',
    ],
    mapLocations: [
      'Geographic Settings: Havana/Vienna (Márquez) | Dublin/Buenos Aires (Joyce)',
      'Geographic Settings: Brownsville, Brooklyn (Singer) | Colebrook seaside town (Conrad)',
    ],
    flashcardPrompt: 'Identify the author, setting, protagonist, and climactic symbol for Eveline, Tomorrow, I Sell My Dreams, and A Wedding in Brownsville.',
  },
  {
    id: 'cap-eng-3',
    subjectId: 'eng',
    title: 'Chandalika, Shaw & Amartya Sen Core Theses',
    chapterRef: 'Section C — Drama & Non-Fiction',
    summary: [
      'Tagore’s "Chandalika" dramatizes untouchable Prakriti’s journey from social erasure to possessive hubris and spiritual redemption.',
      'Shaw exposes economic "unnatural slavery," while Amartya Sen traces India’s secular democracy to millennia of public debate.',
    ],
    mnemonic: {
      acronym: 'D-A-P-R (Prakriti’s 4-Stage Arc)',
      expansion: 'Despair (Untouchable) → Awakening ("Give me water") → Possession (Mother’s Spell) → Redemption (Breaking Spell)',
    },
    keyFacts: [
      'Chandalika Characters: Prakriti, Mother (Maya), Buddhist Monk Ananda (disciple of Buddha)',
      'Shaw ("Freedom"): Natural Slavery (eating/sleeping = pleasurable) vs. Unnatural Slavery (class exploitation)',
      'Amartya Sen ("Argumentative Indian"): Gargi vs. Yajnavalkya | Ashoka’s Councils | Akbar’s interfaith dialogues',
      'Film-Making (Ingmar Bergman): Cinema as dream-language closer to music than written prose',
    ],
    mapLocations: [
      'Cultural Anchors: Ancient Buddhist Viharas (Chandalika) | Fatehpur Sikri Ibadat Khana (Sen)',
      'Analytical Anchor: Magic Mirror revealing Ananda’s dimmed spiritual light',
    ],
    flashcardPrompt: 'Outline Prakriti’s 4-stage arc (D-A-P-R) in Chandalika and contrast Shaw’s Natural vs. Unnatural Slavery.',
  },
  {
    id: 'cap-eng-4',
    subjectId: 'eng',
    title: 'R. K. Narayan Novels & Applied Grammar Rules',
    chapterRef: 'Sections B & C — Fiction & Grammar',
    summary: [
      'R. K. Narayan’s Malgudi novels critique human greed and pride with humane irony—returning Margayya to his tin box and leading tiger Raja to spiritual peace.',
      'Section B Applied Grammar tests exact inversion, voice, conditionals, and clause synthesis.',
    ],
    mnemonic: {
      acronym: 'N-H-N (Inversion Trio)',
      expansion: 'No sooner did...than | Hardly had...when | Not only did/does...but also',
    },
    keyFacts: [
      'Financial Expert: Margayya (banyan tree) → Dr. Pal’s manuscript → 20% deposit crash → son Balu',
      'A Tiger for Malgudi: Raja (Mempi jungle) → Captain (Grand Malgudi Circus) → Master (Ahimsa) → Zoo',
      'Third Conditional: Had + Subject + V3, Subject + would have + V3',
      'Remove "Too": Subject + verb + so + adj + that + pronoun + cannot/could not + V1',
    ],
    mapLocations: [
      'Fictional Geography: Malgudi Town, Mempi Forest, Cooperative Bank Banyan Tree, Lawley Extension',
      'Writing Word Limits: Discursive/Report (120–150 words) | Long Essay (200–250 words)',
    ],
    flashcardPrompt: 'State the exact inversion rules for No sooner, Hardly, and Not only, and trace Margayya’s ironic rise and fall in Malgudi.',
  },

  // ================= POLITICAL SCIENCE (028) =================
  {
    id: 'cap-pol-1',
    subjectId: 'pol',
    title: 'End of Bipolarity, EU, ASEAN & China Timeline',
    chapterRef: 'Part A — Ch. 1 & 2',
    summary: [
      'The USSR collapsed in December 1991 after Gorbachev’s reforms unleashed nationalism and economic crisis, ushering in Shock Therapy.',
      'New regional poles—EU, ASEAN, and China—counterbalanced post-Cold War US unipolarity through economic integration.',
    ],
    mnemonic: {
      acronym: 'P-G-S-C (Soviet Fall Chain)',
      expansion: 'Perestroika (Restructuring) · Glasnost (Openness) · Shock Therapy (1990s) · CIS (Commonwealth of Independent States)',
    },
    keyFacts: [
      '1967: ASEAN Bangkok Declaration (5 founders: Indonesia, Malaysia, Philippines, Singapore, Thailand)',
      '1978: Deng Xiaoping’s Open Door Policy | 1982: Agri Privatization | 1998: Industry | 2001: China joins WTO',
      '1989 (Nov): Fall of Berlin Wall | Dec 1991: USSR formally disbanded (Russia, Ukraine, Belarus)',
      '1992: Maastricht Treaty (EU formed) | 2003: ASEAN 3 Pillars (Security, Economic, Socio-Cultural)',
    ],
    mapLocations: [
      'CIS & Baltic States: Estonia, Latvia, Lithuania (joined EU/NATO) | Ukraine, Belarus, Kazakhstan',
      'ASEAN 10 Members + SAARC 8 Members (incl. Afghanistan joined 2007)',
    ],
    flashcardPrompt: 'Give exact years for ASEAN Bangkok Declaration, Deng’s Open Door Policy, Fall of Berlin Wall, USSR Collapse, Maastricht Treaty, and China’s WTO entry.',
  },
  {
    id: 'cap-pol-2',
    subjectId: 'pol',
    title: 'UN Organs, South Asia Treaties & Global Environment',
    chapterRef: 'Part A — Ch. 3, 4 & 6',
    summary: [
      'South Asian politics balances bilateral treaties (Indus Waters, Shimla, Land Boundary) with regional tensions, while global diplomacy centers on UNSC reform and climate CBDR.',
      'Environmental treaties protect Global Commons—Antarctica, the ozone layer, and Earth’s atmosphere.',
    ],
    mnemonic: {
      acronym: 'A-M-R-K-P (Green Treaties)',
      expansion: 'Antarctic (1959) → Montreal Ozone (1987) → Rio Summit/CBDR (1992) → Kyoto (1997) → Paris (2015)',
    },
    keyFacts: [
      'UN Founded: 24 Oct 1945 | UNSC: 5 Permanent (US, Russia, UK, France, China) + 10 Non-Permanent (2-yr terms)',
      'Indus Waters Treaty: 1960 (World Bank mediated) | Tashkent: 1966 | Shimla Agreement: 1972',
      'SAARC Founded: 1985 (Dhaka; Secretariat: Kathmandu) | SAFTA Signed: 2004 (Effective 2006)',
      'India ratified Kyoto Protocol: Aug 2002 | Paris Climate Agreement: 2 Oct 2016',
    ],
    mapLocations: [
      'South Asia Map: Bangladesh (1971 Liberation, Teesta/Farakka), Sri Lanka (LTTE/IPKF 1987), Nepal (2008 Republic), Maldives (1988 Operation Cactus)',
      'UN HQ: New York | ICJ HQ: The Hague | WTO HQ: Geneva',
    ],
    flashcardPrompt: 'Recite the A-M-R-K-P environmental treaty sequence with years, plus Indus Waters (1960), Shimla (1972), and SAARC (1985) milestones.',
  },
  {
    id: 'cap-pol-3',
    subjectId: 'pol',
    title: 'Nation-Building, Five-Year Plans & External Relations',
    chapterRef: 'Part B — Ch. 1–4',
    summary: [
      'Sardar Patel integrated 565 princely states while linguistic reorganisation (1956) and Sukumar Sen’s universal-franchise elections consolidated Indian unity.',
      'Nehru’s Non-Alignment (NAM) and Panchsheel shaped foreign policy, while India’s nuclear doctrine rests on Credible Minimum Deterrence and No First Use.',
    ],
    mnemonic: {
      acronym: 'K-M-S (Planning & Elections Trio)',
      expansion: 'K. N. Raj (1st Plan — Agriculture) · P. C. Mahalanobis (2nd Plan — Heavy Industry) · Sukumar Sen (1st Election Commissioner)',
    },
    keyFacts: [
      'First Universal Franchise Election in India: Manipur (June 1948) | National First General Election: 1951–52',
      'Andhra Creation: Dec 1952 (Potti Sriramulu) | SRC: 1953 | States Reorganisation Act: 1956 (14 States, 6 UTs)',
      'Panchsheel Agreement: 29 April 1954 (Nehru & Zhou Enlai) | NAM First Summit: Belgrade (1961)',
      'Pokhran-I ("Smiling Buddha"): May 1974 | Pokhran-II: May 1998 (NFU + Credible Minimum Deterrence)',
    ],
    mapLocations: [
      'Princely State Flashpoints: Hyderabad (Sept 1948), Junagadh (Plebiscite), Manipur (Sept 1949), Jammu & Kashmir (Oct 1947)',
      'Reorganisation Milestones: Andhra Pradesh (1952), Gujarat & Maharashtra (1960), Haryana/Punjab (1966), Jharkhand/Uttarakhand/Chhattisgarh (2000), Telangana (2014)',
    ],
    flashcardPrompt: 'Who drafted the 1st and 2nd Five-Year Plans? Give exact years for Manipur election, Panchsheel, SRC Act, Belgrade NAM, and Pokhran I & II.',
  },
  {
    id: 'cap-pol-4',
    subjectId: 'pol',
    title: 'Emergency (1975), Regional Accords & Coalition Era',
    chapterRef: 'Part B — Ch. 5–8',
    summary: [
      'The 1975–77 Emergency under Article 352 led to the 1977 Janata victory, Shah Commission, and protective 44th Constitutional Amendment.',
      'Post-1989 politics combined negotiated regional accords with coalition governments anchored in four consensus areas.',
    ],
    mnemonic: {
      acronym: 'E-O-R-P (4 Coalition Consensus Pillars)',
      expansion: 'Economic Reforms (1991 LPG) · OBC Claims (Mandal) · Regional Parties Role · Pragmatic Alliances over Ideology',
    },
    keyFacts: [
      '1967 Elections: "Political Earthquake", Non-Congressism (Ram Manohar Lohia), SVD coalitions, "Aya Ram Gaya Ram"',
      'Emergency: 25 June 1975 – 21 March 1977 (Art. 352) | 44th Amendment (1978): "Armed Rebellion" + Written Cabinet Advice',
      'Accords: Punjab (Rajiv–Longowal, July 1985) | Assam (AASU, Aug 1985) | Mizoram (Laldenga, June 1986)',
      'Mandal Commission (B. P. Mandal): 27% OBC quota implemented Aug 1990 | Upheld: Indira Sawhney Case (Nov 1992)',
    ],
    mapLocations: [
      'Emergency Agitations: Gujarat (Navnirman) & Bihar (JP Total Revolution) | Allahabad HC (Uttar Pradesh)',
      'Regional Aspirations Map: Punjab, Jammu & Kashmir, Assam, Mizoram, Nagaland, Goa (1961 Liberation, 1987 Statehood)',
    ],
    flashcardPrompt: 'Decode the 4 Coalition Consensus Pillars (E-O-R-P), state two changes from the 44th Amendment (1978), and match the 1985–86 Regional Accords.',
  },

  // ================= HISTORY (027) =================
  {
    id: 'cap-his-1',
    subjectId: 'his',
    title: 'Ancient India: Harappa, Mauryas, Epics & Buddhism',
    chapterRef: 'Themes 1–4 — Book I',
    summary: [
      'Harappan urbanism (2600–1900 BCE) pioneered grid drainage and standardized crafts, followed by the 6th-century BCE rise of Magadha, Ashoka’s Dhamma, and heterodox Buddhist/Jain traditions.',
      'James Prinsep’s 1838 decipherment of Brahmi/Kharosthi unlocked India’s epigraphic history alongside V. S. Sukthankar’s Mahabharata Critical Edition.',
    ],
    mnemonic: {
      acronym: 'S-V-A (Tipitaka) & P-H-S (Epigraphy)',
      expansion: 'Sutta (Teachings) · Vinaya (Monk Rules) · Abhidhamma (Philosophy) | Prinsep (1838) · Harishena (Prayaga) · Sukthankar (Mahabharata)',
    },
    keyFacts: [
      'Mature Harappa: c. 2600–1900 BCE | John Marshall announced discovery: 1924',
      'James Prinsep deciphered Brahmi & Kharosthi: 1838 ("Piyadassi" = Ashoka)',
      'Prayaga Prashasti: Harishena (for Samudragupta) | Satavahanas: Metronymics (Gotami-puta)',
      'Sanchi Stupa preserved by: Shahjehan Begum & Sultan Jehan Begum of Bhopal',
    ],
    mapLocations: [
      'Harappan Sites: Harappa, Mohenjodaro, Kalibangan (RJ), Lothal & Dholavira (GJ), Rakhigarhi & Banawali (HR)',
      'Ashokan & Buddhist Sites: Sanchi (MP), Sarnath & Kushinagara (UP), Bodh Gaya (Bihar), Amaravati (AP), Girnar (GJ)',
    ],
    flashcardPrompt: 'Identify the contents of the Three Pitakas (S-V-A), who deciphered Brahmi (1838), and locate Kalibangan, Lothal, Dholavira, and Sanchi.',
  },
  {
    id: 'cap-his-2',
    subjectId: 'his',
    title: 'Medieval Travellers, Bhakti-Sufi & Vijayanagara',
    chapterRef: 'Themes 5–8 — Book II',
    summary: [
      'Foreign travellers (Al-Biruni, Ibn Battuta, Bernier) viewed India through distinct comparative lenses, while Bhakti-Sufi saints bridged caste and creed in vernacular verse.',
      'Vijayanagara (1336–1565) excelled in Amara-Nayaka governance, hydraulic engineering, and monumental temple architecture.',
    ],
    mnemonic: {
      acronym: 'A-I-B (Three Great Travellers)',
      expansion: 'Al-Biruni (11th c., Kitab-ul-Hind, Arabic) · Ibn Battuta (14th c., Rihla, Morocco) · Bernier (17th c., France, Crown Land Thesis)',
    },
    keyFacts: [
      'Alvars (Vishnu — Nalayira Divyaprabandham) | Nayanars (Shiva — Tevaram) | Basavanna (12th c. Virashaivas)',
      'Kabir texts: Bijak, Granthavali, Adi Granth | Chishti: Muinuddin (Ajmer) & Nizamuddin Auliya (Delhi)',
      'Vijayanagara: Founded 1336 (Harihara & Bukka) | Krishnadeva Raya (1509–29) | Battle of Talikota (1565)',
      'Ain-i-Akbari (1598) by Abu’l Fazl: Land classes = Polaj, Parauti, Chachar, Banjar | Tax = Jama (assessed) & Hasil (collected)',
    ],
    mapLocations: [
      'Medieval Centres: Hampi/Vijayanagara (Karnataka), Ajmer (RJ), Delhi, Agra, Fatehpur Sikri (UP), Lahore, Bidar, Golconda',
      'Vijayanagara Landmarks: Tungabhadra River, Hiriya Canal, Mahanavami Dibba, Virupaksha & Vitthala Temples',
    ],
    flashcardPrompt: 'Compare Al-Biruni, Ibn Battuta, and Bernier’s books/centuries, name Akbar’s 4 land classes, and recall Vijayanagara’s founding & Talikota years.',
  },
  {
    id: 'cap-his-3',
    subjectId: 'his',
    title: 'Colonial Agrarian Systems & The 1857 Revolt',
    chapterRef: 'Themes 10–11 — Book III',
    summary: [
      'British revenue extraction—Permanent Settlement (1793) and Ryotwari—triggered zamindar auctions, Jotedar dominance, Santhal uprising, and Deccan Riots.',
      'The 1857 Revolt fused sepoy anger with popular rural rebellion, especially in recently annexed Awadh.',
    ],
    mnemonic: {
      acronym: 'P-D-S-A-D (Colonial Agrarian & Revolt Years)',
      expansion: 'Permanent Settlement (1793) → Damin-i-Koh (1832) → Santhal Revolt (1855) → Awadh Annexation (1856) → Deccan Riots (1875)',
    },
    keyFacts: [
      '1793: Permanent Settlement (Lord Cornwallis) | Sunset Law | Fifth Report to British Parliament: 1813',
      '1832: Damin-i-Koh demarcated for Santhals | 1855–56: Santhal Rebellion (Sidhu & Kanhu)',
      '1856: Annexation of Awadh (Dalhousie’s "cherry", Nawab Wajid Ali Shah exiled) | Summary Settlement',
      '1857 Revolt: Meerut (10 May 1857) → Delhi (11 May, Bahadur Shah Zafar) | Azamgarh Proclamation (25 Aug 1857)',
    ],
    mapLocations: [
      '1857 Revolt Centres: Delhi, Meerut, Kanpur (Nana Sahib), Lucknow (Begum Hazrat Mahal), Jhansi (Rani Lakshmi Bai), Arrah/Bihar (Kunwar Singh), Gwalior, Barrackpore',
      'Agrarian Sites: Burdwan (Bengal), Rajmahal Hills (Jharkhand), Supa/Poona (Maharashtra)',
    ],
    flashcardPrompt: 'Recite the P-D-S-A-D timeline (1793 to 1875) and match Delhi, Kanpur, Lucknow, Jhansi, and Arrah to their 1857 rebel leaders.',
  },
  {
    id: 'cap-his-4',
    subjectId: 'his',
    title: 'Gandhian Freedom Struggle & Constituent Assembly',
    chapterRef: 'Themes 13 & 15 — Book III',
    summary: [
      'Gandhi revolutionized Indian nationalism through sequential non-violent mass movements from Champaran (1917) and Dandi (1930) to Quit India (1942).',
      'Between Dec 1946 and Nov 1949, the Constituent Assembly forged India’s sovereign republic through inclusive constitutional compromises.',
    ],
    mnemonic: {
      acronym: 'C-K-A-R-N-D-Q (Gandhian Sequence)',
      expansion: 'Champaran (17) · Kheda/Ahmedabad (18) · Rowlatt (19) · Non-Cooperation (20) · Dandi (30) · Quit India (42)',
    },
    keyFacts: [
      'Jan 1915: Gandhi returns to India | Feb 1916: BHU Speech | Feb 1922: Chauri Chaura suspension',
      'Dec 1929: Lahore Congress (Purna Swaraj) | 12 Mar–6 Apr 1930: Dandi March (240 miles) | Mar 1931: Gandhi–Irwin Pact',
      '13 Dec 1946: Nehru moves Objectives Resolution | 26 Nov 1949: Constitution Adopted | 26 Jan 1950: Enforced',
      'Key Assembly Voices: Ambedkar (Drafting Chair), B. Pocker Bahadur vs. Patel/Pant/Begum Aizaas Rasul, K. Santhanam (States), G. Durgabai (Language)',
    ],
    mapLocations: [
      'National Movement Map: Champaran (Bihar), Kheda & Ahmedabad & Dandi & Bardoli (Gujarat), Amritsar (Punjab), Chauri Chaura (UP), Lahore, Calcutta, Bombay',
      'Quit India Parallel Govts: Satara (Maharashtra) & Medinipur (West Bengal)',
    ],
    flashcardPrompt: 'Trace the C-K-A-R-N-D-Q Gandhian chronology with exact years and name the key Assembly speakers on Separate Electorates, Strong Centre, and Language.',
  },
];
