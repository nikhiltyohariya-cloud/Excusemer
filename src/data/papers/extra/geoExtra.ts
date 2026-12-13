import { Question } from '../../../types';

export const geoExtraPyqs: Question[] = [
  // 1. Human Geography: Nature and Scope (+2)
  {
    id: 'geo-33',
    number: 33,
    subjectId: 'geo',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2020',
    chapter: 'Human Geography: Nature and Scope',
    prompt: 'Who introduced the concept of "Neo-Determinism" (Stop-and-Go Determinism) in Human Geography?',
    options: ['Griffith Taylor', 'Ellen C. Semple', 'Paul Vidal de la Blache', 'Friedrich Ratzel'],
    correctOptionIndex: 0,
    explanation:
      'Australian geographer Griffith Taylor proposed Neo-Determinism as a middle path between Environmental Determinism and Possibilism.',
  },
  {
    id: 'geo-34',
    number: 34,
    subjectId: 'geo',
    section: 'C',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2022',
    chapter: 'Human Geography: Nature and Scope',
    prompt:
      'Distinguish between Environmental Determinism and Possibilism with suitable examples.',
    wordLimit: '80–100 words',
    explanation:
      '1.5 marks each for clearly contrasting the two schools of thought with NCERT examples.',
    markingScheme: [
      'Environmental Determinism (1.5 marks): Nature dominates human activity ("naturalisation of humans"); primitive societies adapt directly to climate/terrain.',
      'Possibilism (1.5 marks): Humans modify nature using technology ("humanisation of nature"); e.g., health resorts on highlands, satellite links, orchards in deserts.',
    ],
    modelAnswer:
      '• Environmental Determinism: Views nature as supreme and humans as passive agents shaped by physical forces (e.g., Benda in Abujhmad forest living in close harmony with nature).\n• Possibilism: Emphasises human agency and technology creating possibilities out of nature’s resources (e.g., heated glasshouses in Trondheim, artificial irrigation in arid lands).',
  },

  // 2. The World Population (+3)
  {
    id: 'geo-35',
    number: 35,
    subjectId: 'geo',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2020',
    chapter: 'The World Population',
    prompt: 'Which of the following is a "Pull Factor" of migration?',
    options: [
      'Better job opportunities and peace & stability',
      'Unemployment and political turmoil',
      'Unpleasant climate and natural disasters',
      'Epidemics and socio-economic backwardness',
    ],
    correctOptionIndex: 0,
    explanation:
      'Pull factors attract migrants to a destination (employment, better living conditions, safety), whereas Push factors force people to leave.',
  },
  {
    id: 'geo-36',
    number: 36,
    subjectId: 'geo',
    section: 'C',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2023',
    chapter: 'The World Population',
    prompt:
      'Explain the three components of population change.',
    wordLimit: '80–100 words',
    explanation:
      '1 mark each for Crude Birth Rate (CBR), Crude Death Rate (CDR), and Migration.',
    markingScheme: [
      'Births / CBR (1 mark): Live births per 1,000 population in a year.',
      'Deaths / CDR (1 mark): Deaths per 1,000 population in a year; medical advances reduce CDR.',
      'Migration (1 mark): Movement of people across regions (in-migration & out-migration).',
    ],
    modelAnswer:
      '1. Crude Birth Rate (CBR): Number of live births per thousand population in a year; higher fertility accelerates growth.\n2. Crude Death Rate (CDR): Number of deaths per thousand population; improvements in healthcare lower CDR.\n3. Migration: Permanent or temporary movement of people (immigration increases destination population; emigration reduces origin population).',
  },
  {
    id: 'geo-37',
    number: 37,
    subjectId: 'geo',
    section: 'D',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2025',
    chapter: 'The World Population',
    prompt:
      'Explain the three stages of the Demographic Transition Theory with a neat description of birth rates, death rates, and population growth in each stage.',
    wordLimit: '150–200 words',
    explanation:
      'Classic CBSE 5-mark PYQ on Demographic Transition Theory.',
    markingScheme: [
      'Overview (0.5 mark): Predicts shift from rural agrarian high-fertility/mortality to urban industrial low-fertility/mortality.',
      'Stage I — High Fluctuating (1.5 marks): High birth & high death rates due to epidemics/variable food; slow growth (e.g., primitive societies).',
      'Stage II — Expanding (1.5 marks): Death rate falls rapidly due to sanitation/medicine while birth rate stays high initially → population explosion (e.g., Peru, Kenya).',
      'Stage III — Low Fluctuating (1.5 marks): Both birth and death rates decline and stabilise; urbanised, literate population (e.g., Canada, Japan).',
    ],
    modelAnswer:
      'Demographic Transition Theory explains how populations evolve alongside economic development:\n• Stage I (High Fluctuating): Both fertility and mortality are very high due to poor healthcare and epidemics. Population growth is slow and mostly agrarian.\n• Stage II (Expanding): Improved sanitation and medical facilities sharply lower the death rate, while birth rates decline slowly, causing a large net natural increase (e.g., Kenya, Sri Lanka historically).\n• Stage III (Low Fluctuating): Urbanisation, education, and family planning bring both birth and death rates to low, stable levels (e.g., Japan, Canada, USA).',
  },

  // 3. Human Development (+2)
  {
    id: 'geo-38',
    number: 38,
    subjectId: 'geo',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2020',
    chapter: 'Human Development',
    prompt: 'Which country is the only nation in the world to officially proclaim Gross National Happiness (GNH) as the measure of its progress?',
    options: ['Bhutan', 'Norway', 'Switzerland', 'Costa Rica'],
    correctOptionIndex: 0,
    explanation:
      'Bhutan officially measures national progress through Gross National Happiness (GNH), balancing material growth with spiritual and ecological wellbeing.',
  },
  {
    id: 'geo-39',
    number: 39,
    subjectId: 'geo',
    section: 'B',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2022',
    chapter: 'Human Development',
    passage:
      'Both Growth and Development refer to changes over a period of time. Growth is quantitative and value-neutral—it may have a positive or negative sign. Development means a qualitative change which is always value-positive and occurs when positive growth brings an improvement in quality of life.',
    prompt:
      'Based on the passage, answer:\n(a) Why is Growth considered value-neutral? (1)\n(b) Who introduced the Human Development Index (HDI) in 1990? (1)\n(c) Name any two of the four pillars of Human Development. (1)',
    wordLimit: '60–80 words',
    explanation:
      '3-mark NCERT Source-Based PYQ from Fundamentals of Human Geography Ch. 3.',
    markingScheme: [
      '(a) Because quantitative change can be either positive (increase) or negative (decrease) without necessarily improving well-being (1 mark).',
      '(b) Dr. Mahbub-ul-Haq (with Prof. Amartya Sen’s capability framework) (1 mark).',
      '(c) Any two: Equity, Sustainability, Productivity, Empowerment (1 mark).',
    ],
    modelAnswer:
      '(a) Growth is purely quantitative and can be positive or negative without guaranteeing better quality of life.\n(b) Pakistani economist Dr. Mahbub-ul-Haq introduced the HDI in 1990.\n(c) Equity and Sustainability (others: Productivity, Empowerment).',
  },

  // 4. Primary Activities (+2)
  {
    id: 'geo-40',
    number: 40,
    subjectId: 'geo',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2021',
    chapter: 'Primary Activities',
    prompt:
      'Assertion (A): Mediterranean agriculture is renowned for viticulture (grape cultivation) and citrus fruits.\nReason (R): The Mediterranean region experiences hot, dry summers and mild, rainy winters ideal for olives, figs, and grapes.',
    options: [
      'Both (A) and (R) are true and (R) is the correct explanation of (A)',
      'Both (A) and (R) are true, but (R) is not the correct explanation of (A)',
      '(A) is true, but (R) is false',
      '(A) is false, but (R) is true',
    ],
    correctOptionIndex: 0,
    explanation:
      'Mediterranean climate’s winter rainfall and sunny dry summers create ideal ripening conditions for wine grapes and citrus orchards.',
  },
  {
    id: 'geo-41',
    number: 41,
    subjectId: 'geo',
    section: 'D',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2023',
    chapter: 'Primary Activities',
    prompt:
      'Compare Nomadic Herding and Commercial Livestock Rearing across five key characteristics.',
    wordLimit: '150–200 words',
    explanation:
      '1 mark per distinct comparative parameter (scale, mobility, capital, animal care, regions).',
    markingScheme: [
      'Nature: Primitive subsistence vs. organised capital-intensive commercial activity (1 mark).',
      'Mobility: Seasonal migration (transhumance) vs. permanent fenced ranches/parcels (1 mark).',
      'Animals: Variety of herds kept simultaneously vs. specialised single-animal rearing (1 mark).',
      'Science & Care: Minimal veterinary care vs. scientific breeding, disease control, and fodder cultivation (1 mark).',
      'Regions: Sahara, Central Asia, Tundra vs. New Zealand, Australia, Argentina, USA (1 mark).',
    ],
    modelAnswer:
      '1. Objective: Nomadic herding is a primitive subsistence activity for food and shelter; commercial ranching is capital-intensive and export-oriented.\n2. Mobility: Nomads move continuously with herds (transhumance); commercial ranches are permanent and divided into fenced grazing parcels.\n3. Livestock Diversity: Nomads rear mixed animals (camels, sheep, yaks); ranches specialise in one key species (cattle or sheep).\n4. Scientific Management: Commercial ranching emphasises genetic breeding, vaccination, and cultivated fodder, unlike traditional herding.\n5. Regions: Nomadic herding prevails in Sahara, Arabian desert, and Tundra; ranching thrives in New Zealand, Australia, Uruguay, and the USA.',
  },

  // 5. Secondary Activities (+2)
  {
    id: 'geo-42',
    number: 42,
    subjectId: 'geo',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2020',
    chapter: 'Secondary Activities',
    prompt: 'Which term describes industries that are not dependent on any specific raw material and can be located in a wide variety of places?',
    options: ['Footloose industries', 'Weight-losing industries', 'Basic industries', 'Cottage industries'],
    correctOptionIndex: 0,
    explanation:
      'Footloose industries rely on light component parts available anywhere, produce small quantities with high value, and depend largely on road accessibility.',
  },
  {
    id: 'geo-43',
    number: 43,
    subjectId: 'geo',
    section: 'C',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2024',
    chapter: 'Secondary Activities',
    prompt:
      'Explain any three characteristics of High-Technology (Technopolis) industries.',
    wordLimit: '80–100 words',
    explanation:
      '1 mark each for three NCERT features of high-tech manufacturing.',
    markingScheme: [
      'Intensive R&D and highly skilled white-collar professional workforce outnumbering blue-collar workers (1 mark).',
      'Robotics, CAD (Computer-Aided Design), and clean, low-rise modern business parks (1 mark).',
      'Regional clustering into planned Technopolies like Silicon Valley (San Francisco) and Silicon Forest (Seattle) (1 mark).',
    ],
    modelAnswer:
      '1. Knowledge-Intensive Workforce: White-collar scientists, engineers, and researchers significantly outnumber manual blue-collar workers.\n2. Advanced Automation: Relies heavily on robotics, CAD/CAM manufacturing, electronic smelting, and constant pharmaceutical/IT R&D.\n3. Planned Technopolies: Located in neat, spacious, pollution-free science parks rather than congested industrial chimneys (e.g., Silicon Valley near San Francisco).',
  },

  // 6. Tertiary and Quaternary Activities (+2)
  {
    id: 'geo-44',
    number: 44,
    subjectId: 'geo',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2021',
    chapter: 'Tertiary and Quaternary Activities',
    prompt: 'Decision-makers, senior company executives, government officials, and policy consultants belong to which category of workers?',
    options: ['Gold-collar (Quinary) workers', 'Blue-collar workers', 'Red-collar workers', 'Pink-collar workers'],
    correctOptionIndex: 0,
    explanation:
      'Quinary activities involve the highest level of decision-making and policy formulation, performed by "gold-collar" professionals.',
  },
  {
    id: 'geo-45',
    number: 45,
    subjectId: 'geo',
    section: 'D',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2023',
    chapter: 'Tertiary and Quaternary Activities',
    prompt:
      'Explain the significance of Tourism as a major tertiary service. Describe four geographical and cultural factors that attract tourists.',
    wordLimit: '150–200 words',
    explanation:
      '1 mark for economic importance + 1 mark each for 4 tourist attraction factors (Climate, Landscape, History/Art, Culture/Economy).',
    markingScheme: [
      'Significance (1 mark): World’s largest tertiary activity generating ~40% of global GDP/jobs across transport, hospitality, and retail.',
      'Climate (1 mark): Warm sunny Mediterranean beaches and cool alpine ski resorts attract seasonal travellers.',
      'Landscape (1 mark): Scenic mountains, lakes, waterfalls, and coastlines draw eco-tourists.',
      'History & Art (1 mark): Ancient monuments, forts, museums, and archaeological sites.',
      'Culture & Economy (1 mark): Local customs, cuisine, and affordable homestays (e.g., Goa, Coorg, Madikeri).',
    ],
    modelAnswer:
      'Tourism has emerged as the world’s single largest tertiary activity, supporting millions of jobs in accommodation, transport, catering, and local handicrafts.\nFour Key Attraction Factors:\n1. Climate: Tourists from cold northern latitudes flock to warm, sunny Mediterranean beaches, while winter sports enthusiasts visit snow-covered Alps.\n2. Landscape: Spectacular mountains, lakes, national parks, and pristine beaches attract nature lovers.\n3. History and Art: Heritage sites, palaces, ancient temples, and battlefields offer educational appeal.\n4. Culture and Economy: Authentic ethnic traditions, festivals, and economical homestays (such as Goa, Madikeri, and Coorg) sustain repeat tourism.',
  },

  // 7. Transport and Communication (+2)
  {
    id: 'geo-46',
    number: 46,
    subjectId: 'geo',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2020',
    chapter: 'Transport and Communication',
    prompt: 'The famous "Big Inch" pipeline transports petroleum from the Gulf of Mexico to the north-eastern states of which country?',
    options: ['United States of America', 'Russia', 'Canada', 'Germany'],
    correctOptionIndex: 0,
    explanation:
      'The Big Inch pipeline is an iconic US petroleum pipeline linking oil wells of the Gulf of Mexico to the industrial North-East USA.',
  },
  {
    id: 'geo-47',
    number: 47,
    subjectId: 'geo',
    section: 'B',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2022',
    chapter: 'Transport and Communication',
    passage:
      'The Rhine Waterway flows through Germany and the Netherlands. It is navigable for 700 km from Rotterdam at its mouth in the Netherlands to Basel in Switzerland. Ocean-going vessels can reach up to Cologne, and the Ruhr river joins it from the east, carrying heavy coal and industrial freight.',
    prompt:
      'Based on the passage, answer:\n(a) Name the two terminal ports of the navigable stretch of the Rhine Waterway. (1)\n(b) Why is the Rhine considered the world’s most heavily used waterway? (1)\n(c) Name one other major inland waterway of Europe. (1)',
    wordLimit: '60–80 words',
    explanation:
      'Direct NCERT source-based PYQ on the Rhine Inland Waterway.',
    markingScheme: [
      '(a) Rotterdam (Netherlands) and Basel (Switzerland) (1 mark).',
      '(b) Passes through the rich industrial Ruhr coalfield and connects prosperous regions of Switzerland, Germany, France, Belgium, and Netherlands to the North Atlantic (1 mark).',
      '(c) Danube Waterway or Volga Waterway (1 mark).',
    ],
    modelAnswer:
      '(a) Rotterdam (Netherlands) and Basel (Switzerland).\n(b) It serves the heavily industrialised Ruhr coal basin and links densely populated Western European industrial regions directly to the North Atlantic sea route.\n(c) The Danube Waterway (or the Volga Waterway).',
  },

  // 8. International Trade (+2)
  {
    id: 'geo-48',
    number: 48,
    subjectId: 'geo',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2021',
    chapter: 'International Trade',
    prompt:
      'Assertion (A): Singapore and Rotterdam are classic examples of Entrepot ports.\nReason (R): Entrepot ports serve as collection centres where goods are brought from different countries solely for re-export.',
    options: [
      'Both (A) and (R) are true and (R) is the correct explanation of (A)',
      'Both (A) and (R) are true, but (R) is not the correct explanation of (A)',
      '(A) is true, but (R) is false',
      '(A) is false, but (R) is true',
    ],
    correctOptionIndex: 0,
    explanation:
      'Entrepot ports (Singapore for Asia, Rotterdam for Europe, Copenhagen for the Baltic) collect imports for duty-free re-export.',
  },
  {
    id: 'geo-49',
    number: 49,
    subjectId: 'geo',
    section: 'C',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2024',
    chapter: 'International Trade',
    prompt:
      'Explain any three bases of International Trade.',
    wordLimit: '80–100 words',
    explanation:
      '1 mark each for any three NCERT bases of international trade.',
    markingScheme: [
      'Difference in National Resources (1 mark): Uneven geology, mineral deposits, and climate create regional specialisations.',
      'Population Factors (1 mark): Cultural products (Chinese porcelain, Indian carpets) and population size shape domestic vs. export surplus.',
      'Stage of Economic Development / Transport (1 mark): Industrial nations export machinery while agro-economies export primary goods; modern shipping enables global exchange.',
    ],
    modelAnswer:
      '1. Difference in National Resources: Unequal distribution of minerals, soil, and climate means countries specialise in products suited to their endowments.\n2. Population Factors: Cultural craftsmanship (e.g., Iranian carpets, Indian textiles) and population density influence trade composition.\n3. Stage of Economic Development & Transport: Industrialised economies trade manufactured goods for raw materials, enabled by refrigerated containers and fast ocean/air links.',
  },

  // 9. India: Population Distribution (+3)
  {
    id: 'geo-50',
    number: 50,
    subjectId: 'geo',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2020',
    chapter: 'India: Population Distribution',
    prompt: 'According to Census 2011, which Indian state recorded the highest population density (1,102 persons per sq. km)?',
    options: ['Bihar', 'West Bengal', 'Uttar Pradesh', 'Kerala'],
    correctOptionIndex: 0,
    explanation:
      'As per Census 2011, Bihar had the highest state population density (1,102 persons/sq km), followed by West Bengal (1,029) and Kerala (859).',
  },
  {
    id: 'geo-51',
    number: 51,
    subjectId: 'geo',
    section: 'C',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2023',
    chapter: 'India: Population Distribution',
    prompt:
      'Explain the four distinct phases of India’s population growth from 1901 to 2011.',
    wordLimit: '80–100 words',
    explanation:
      'Concise 3-mark summary of Phases I–IV from NCERT India: People and Economy Ch. 1.',
    markingScheme: [
      'Phase I (1901–1921): Stagnant/stationary phase with high birth & death rates (negative growth 1911–21) (0.75 mark).',
      'Phase II (1921–1951): Steady growth as health/sanitation cut mortality while births stayed high (0.75 mark).',
      'Phase III (1951–1981): Population explosion due to sharp mortality fall and rapid developmental gains (0.75 mark).',
      'Phase IV (Post-1981): Growth rate remains high but steadily slowing due to rising female literacy & marriage age (0.75 mark).',
    ],
    modelAnswer:
      '• Phase I (1901–1921): Stagnant phase with high birth and death rates caused by famines and epidemics.\n• Phase II (1921–1951): Steady growth due to improved sanitation, health care, and transport lowering mortality.\n• Phase III (1951–1981): Population explosion (avg 2.2% annual growth) as death rates plunged sharply while fertility stayed high.\n• Phase IV (1981–Present): Gradual decline in growth rate driven by family planning, higher female education, and delayed marriages.',
  },
  {
    id: 'geo-52',
    number: 52,
    subjectId: 'geo',
    section: 'D',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2024',
    chapter: 'India: Population Distribution',
    prompt:
      'Analyse the physical and socio-economic factors responsible for the uneven spatial distribution of population in India.',
    wordLimit: '150–200 words',
    explanation:
      '5-mark analytical PYQ contrasting dense river plains/coastal deltas with sparse Himalayan/desert zones.',
    markingScheme: [
      'Terrain & Relief (1 mark): Flat Northern Plains and coastal deltas support dense settlement vs. rugged Himalayas.',
      'Climate & Water Availability (1 mark): Moderate rainfall and perennial rivers attract density vs. arid Thar Desert.',
      'Soil Fertility & Agriculture (1 mark): Alluvial soils of Ganga-Brahmaputra plain sustain intensive farming.',
      'Industrialisation & Urbanisation (1 mark): Industrial belts (Mumbai-Pune, Delhi-NCR, Bengaluru) draw migrant workers.',
      'Transport & Historical Evolution (1 mark): Dense rail/road networks and early agricultural civilisation hubs.',
    ],
    modelAnswer:
      'India’s population distribution is sharply uneven due to intertwined physical and socio-economic factors:\n1. Relief & Terrain: Level alluvial plains of Uttar Pradesh, Bihar, and West Bengal favour agriculture and roads, whereas steep Himalayan terrains (Arunachal Pradesh, Sikkim) remain sparsely populated.\n2. Climate & Water: Regions with moderate climate and perennial water (coastal plains, river basins) are densely populated compared to extreme arid (western Rajasthan) or cold desert (Ladakh) belts.\n3. Fertile Soils: Deep alluvial and black soils sustain high crop yields and large rural densities.\n4. Industrialisation & Urbanisation: Manufacturing hubs like Maharashtra, Gujarat, Tamil Nadu, and Delhi-NCR attract millions for jobs.\n5. Historical & Transport Networks: Early river-valley settlements and dense railway/highway grids reinforce population concentration.',
  },

  // 10. Human Settlements (India) (+2)
  {
    id: 'geo-53',
    number: 53,
    subjectId: 'geo',
    section: 'C',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2021',
    chapter: 'Human Settlements (India)',
    prompt:
      'Differentiate between Clustered, Semi-Clustered, and Hamleted rural settlements in India with regional examples.',
    wordLimit: '80–100 words',
    explanation:
      '1 mark each for clear definition and NCERT regional example.',
    markingScheme: [
      'Clustered/Nucleated (1 mark): Compact built-up houses distinct from farms; found in fertile alluvial plains & Bundelkhand.',
      'Semi-Clustered (1 mark): Fragmentation of a large village where marginalised sections live on outskirts; common in Gujarat plains & Rajasthan.',
      'Hamleted (1 mark): Physically separated units bearing common village name (panna, para, palli, dhani); middle/lower Ganga plain & Chhattisgarh.',
    ],
    modelAnswer:
      '1. Clustered Settlements: Compact, closely built houses separated from surrounding agricultural fields, common in fertile Ganga plains and Nagaland.\n2. Semi-Clustered Settlements: Result from social segregation where dominant landowners occupy the village core and weaker sections live on the periphery (e.g., Gujarat plains, parts of Rajasthan).\n3. Hamleted Settlements: Fragmented into several physically separate hamlets locally called panna, para, palli, or dhani (e.g., Middle & Lower Ganga plain, Chhattisgarh).',
  },
  {
    id: 'geo-54',
    number: 54,
    subjectId: 'geo',
    section: 'D',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2023',
    chapter: 'Human Settlements (India)',
    prompt:
      'Classify Indian towns on the basis of their dominant specialised functions with two examples for each category.',
    wordLimit: '150–200 words',
    explanation:
      '1 mark each for any five functional classes with accurate NCERT Indian city examples.',
    markingScheme: [
      'Administrative Towns (1 mark): Chandigarh, New Delhi, Bhopal, Dispur.',
      'Industrial Towns (1 mark): Mumbai, Salem, Coimbatore, Jamshedpur, Bhilai.',
      'Transport Cities (1 mark): Kandla, Kochchi, Visakhapatnam (ports); Agra, Dhulia, Itarsi (inland hubs).',
      'Mining & Garrison Towns (1 mark): Raniganj, Jharia, Digboi (mining); Ambala, Jalandhar, Mhow (cantonment).',
      'Educational & Religious/Tourist Towns (1 mark): Roorkee, Varanasi, Aligarh; Nainital, Mussoorie, Shimla.',
    ],
    modelAnswer:
      'Indian towns are functionally classified as follows:\n1. Administrative Towns: Capitals housing central/state headquarters—New Delhi, Chandigarh, Jaipur.\n2. Industrial Towns: Driven by manufacturing—Jamshedpur, Bhilai, Coimbatore, Mumbai.\n3. Transport Towns: Export-import ports (Kandla, Kochchi) and rail junctions (Itarsi, Mughal Sarai).\n4. Mining & Garrison Towns: Mineral extraction hubs (Jharia, Raniganj, Digboi) and military cantonments (Ambala, Babina, Udhampur).\n5. Educational, Religious & Tourist Towns: Academic centres (Roorkee, Pilani), pilgrimage cities (Varanasi, Amritsar), and hill stations (Shimla, Ooty).',
  },

  // 11. Land Resources and Agriculture (+2)
  {
    id: 'geo-55',
    number: 55,
    subjectId: 'geo',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2020',
    chapter: 'Land Resources and Agriculture',
    prompt: 'In West Bengal, farmers grow three crops of rice in a single agricultural year locally called:',
    options: ['Aus, Aman, and Boro', 'Kharif, Rabi, and Zaid', 'Jhum, Podu, and Bewar', 'Khadar, Bangar, and Terai'],
    correctOptionIndex: 0,
    explanation:
      'Favourable climatic conditions allow West Bengal farmers to cultivate three rice crops annually: Aus, Aman, and Boro.',
  },
  {
    id: 'geo-56',
    number: 56,
    subjectId: 'geo',
    section: 'D',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2022',
    chapter: 'Land Resources and Agriculture',
    prompt:
      'Analyse five major problems faced by Indian agriculture today and suggest practical remedies.',
    wordLimit: '150–200 words',
    explanation:
      'High-frequency NCERT 5-mark PYQ from India: People and Economy Ch. 3.',
    markingScheme: [
      'Dependence on Erratic Monsoon (1 mark): Only ~33% area irrigated; droughts/floods disrupt yields.',
      'Small & Fragmented Landholdings (1 mark): Uneconomic plots hinder mechanisation.',
      'Low Productivity & Lack of Commercialisation (1 mark): Lower per-hectare yield than global averages.',
      'Financial Constraints & Indebtedness (1 mark): High input costs push small farmers into informal credit.',
      'Land Degradation (1 mark): Salinisation, alkalisation, and groundwater depletion in Green Revolution tracts.',
    ],
    modelAnswer:
      '1. Dependence on Erratic Monsoon: Over 60% of net sown area remains rain-fed, making harvests vulnerable to droughts and floods.\n2. Small & Fragmented Landholdings: Generational subdivision leaves >60% of farms below 1 hectare, limiting mechanisation.\n3. Low Productivity: Yields per hectare lag global peers due to low capital investment and soil exhaustion.\n4. Indebtedness & Lack of Institutional Credit: Smallholders face high input costs and crop failure risks.\n5. Land Degradation: Over-irrigation and imbalanced fertilisers cause waterlogging, salinity, and falling water tables in Punjab and Haryana.',
  },

  // 12. Water Resources (+2)
  {
    id: 'geo-57',
    number: 57,
    subjectId: 'geo',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2021',
    chapter: 'Water Resources',
    prompt:
      'Assertion (A): Over-extraction of groundwater in Punjab, Haryana, and western Uttar Pradesh has lowered water tables and raised fluoride/arsenic concentrations in several blocks.\nReason (R): Water-intensive Green Revolution crops like paddy and sugarcane rely heavily on subsidised tubewell irrigation.',
    options: [
      'Both (A) and (R) are true and (R) is the correct explanation of (A)',
      'Both (A) and (R) are true, but (R) is not the correct explanation of (A)',
      '(A) is true, but (R) is false',
      '(A) is false, but (R) is true',
    ],
    correctOptionIndex: 0,
    explanation:
      'Intensive tubewell irrigation for water-guzzling crops has severely depleted aquifers and increased toxic mineral concentrations.',
  },
  {
    id: 'geo-58',
    number: 58,
    subjectId: 'geo',
    section: 'B',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2024',
    chapter: 'Water Resources',
    passage:
      'Watershed management refers to efficient management and conservation of surface and groundwater resources. Programmes like Haryali (Central Government), Neeru-Meeru (Andhra Pradesh), and Arvary Pani Sansad (Alwar, Rajasthan) mobilise rural communities to build percolation tanks, check dams, and recharge wells.',
    prompt:
      'Based on the passage, answer:\n(a) What is the primary objective of the Haryali watershed project? (1)\n(b) Which Indian state made rooftop rainwater harvesting structures compulsory for all houses? (1)\n(c) Name one traditional rainwater harvesting structure used in Rajasthan. (1)',
    wordLimit: '60–80 words',
    explanation:
      '3-mark NCERT Source-Based PYQ on Watershed Management & Rainwater Harvesting.',
    markingScheme: [
      '(a) Enabling rural populations to conserve water for drinking, irrigation, fisheries, and afforestation via Gram Panchayats (1 mark).',
      '(b) Tamil Nadu (1 mark).',
      '(c) Kund or Tanka (or Johad) (1 mark).',
    ],
    modelAnswer:
      '(a) Haryali aims to enable rural communities (through Gram Panchayats) to conserve water for drinking, irrigation, fisheries, and afforestation.\n(b) Tamil Nadu is the first state to make rooftop rainwater harvesting mandatory for all buildings.\n(c) Kund or Tanka (underground storage tanks in Rajasthan).',
  },

  // 13. Mineral and Energy Resources (+2)
  {
    id: 'geo-59',
    number: 59,
    subjectId: 'geo',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2020',
    chapter: 'Mineral and Energy Resources',
    prompt: 'Which mineral belt of India covers Chhotanagpur (Jharkhand), Odisha Plateau, West Bengal, and parts of Chhattisgarh?',
    options: [
      'North-Eastern Plateau Region',
      'South-Western Plateau Region',
      'North-Western Region',
      'Himalayan Belt',
    ],
    correctOptionIndex: 0,
    explanation:
      'The North-Eastern Plateau Region is India’s richest mineral heartland (iron ore, coal, manganese, bauxite, mica).',
  },
  {
    id: 'geo-60',
    number: 60,
    subjectId: 'geo',
    section: 'D',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2023',
    chapter: 'Mineral and Energy Resources',
    prompt:
      'Why is there an urgent need to shift toward Non-Conventional Energy Resources in India? Describe any four non-conventional energy sources with Indian examples.',
    wordLimit: '150–200 words',
    explanation:
      '1 mark for rationale + 1 mark each for four renewable energy sources.',
    markingScheme: [
      'Rationale (1 mark): Fossil fuels are exhaustible, polluting, and import-dependent; renewables are inexhaustible and eco-friendly.',
      'Solar Energy (1 mark): High potential in Gujarat & Rajasthan (Photovoltaic & thermal).',
      'Wind Energy (1 mark): Pollution-free coastal/western corridors in Rajasthan, Gujarat, Maharashtra, Karnataka, Tamil Nadu.',
      'Geothermal / Tidal Energy (1 mark): Manikaran (HP) geothermal plant; Gulf of Kachchh/Khambhat tidal potential.',
      'Bio-energy (1 mark): Municipal & rural waste converted to biogas/electricity (e.g., Okhla plant, Delhi).',
    ],
    modelAnswer:
      'Conventional fossil fuels (coal, petroleum) are finite, cause severe carbon emissions, and strain India’s import bill. Non-conventional renewables offer sustainable, equitable energy:\n1. Solar Energy: Western states like Rajasthan and Gujarat enjoy abundant sunshine for solar parks and rooftop PV.\n2. Wind Energy: Clean wind farms operate across Tamil Nadu, Gujarat, Maharashtra, Karnataka, and Rajasthan.\n3. Geothermal Energy: Uses Earth’s internal heat—e.g., the geothermal plant at Manikaran (Himachal Pradesh).\n4. Bio-Energy: Converts agricultural residue and urban waste into electricity and cooking gas (e.g., Okhla waste-to-energy project, Delhi).',
  },

  // 14. Planning and Sustainable Development (+2)
  {
    id: 'geo-61',
    number: 61,
    subjectId: 'geo',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2021',
    chapter: 'Planning and Sustainable Development',
    prompt: 'The Integrated Tribal Development Project (ITDP) in Bharmaur region of Himachal Pradesh primarily benefits which scheduled tribe?',
    options: ['Gaddi', 'Santhal', 'Bhil', 'Gond'],
    correctOptionIndex: 0,
    explanation:
      'The Bharmaur tribal area in Chamba district (HP) is the traditional homeland of the transhumant Gaddi community.',
  },
  {
    id: 'geo-62',
    number: 62,
    subjectId: 'geo',
    section: 'C',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2024',
    chapter: 'Planning and Sustainable Development',
    prompt:
      'Suggest any three concrete measures to promote ecological and economic sustainability in the Indira Gandhi Canal Command Area.',
    wordLimit: '80–100 words',
    explanation:
      '1 mark each for three of the 7 NCERT sustainability measures for Indira Gandhi Canal.',
    markingScheme: [
      'Strict water management: Protective irrigation in Stage I and extensive irrigation in Stage II (1 mark).',
      'Discourage water-intensive crops (paddy/sugarcane) and promote citrus orchards & drought-resistant crops (1 mark).',
      'CAD lining of water courses, levelling, Warabandi equal distribution, and afforestation/shelterbelts (1 mark).',
    ],
    modelAnswer:
      '1. Rational Water Management: Implement protective irrigation in Stage I and crop-pasture extensive irrigation in Stage II.\n2. Cropping Pattern Shift: Avoid water-intensive crops like paddy; cultivate plantation crops such as citrus fruits.\n3. CAD & Eco-Development: Line water courses to curb seepage/waterlogging, enforce Warabandi (equitable water turns), and plant shelterbelts to arrest sand-dune shifting.',
  },

  // 15. Geographical Perspective on Selected Issues (+3)
  {
    id: 'geo-63',
    number: 63,
    subjectId: 'geo',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2020',
    chapter: 'Geographical Perspective on Selected Issues',
    prompt: 'The watershed-based ecological regeneration success story of Jhabua district (reversing land degradation via Bhil community participation) is located in:',
    options: ['Madhya Pradesh', 'Maharashtra', 'Odisha', 'Jharkhand'],
    correctOptionIndex: 0,
    explanation:
      'Jhabua district in western Madhya Pradesh is an NCERT case study of community-led watershed and forest regeneration.',
  },
  {
    id: 'geo-64',
    number: 64,
    subjectId: 'geo',
    section: 'C',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2023',
    chapter: 'Geographical Perspective on Selected Issues',
    prompt:
      'Explain any three major problems faced by residents of urban slums in India (with reference to Dharavi).',
    wordLimit: '80–100 words',
    explanation:
      '1 mark each for three NCERT urban slum challenges.',
    markingScheme: [
      'Dilapidated, overcrowded housing with poor ventilation and lack of clean drinking water/toilets (1 mark).',
      'Severe health hazards: water-borne diseases, open drains, and air pollution from informal workshops (1 mark).',
      'Low wages, informal job insecurity, and limited access to quality schooling (1 mark).',
    ],
    modelAnswer:
      '1. Substandard Infrastructure: Dilapidated, congested shanties with narrow lanes, poor ventilation, and inadequate sanitation or piped potable water.\n2. Health & Environmental Hazards: Open drains, uncollected solid waste, and toxic fumes from informal recycling units spread respiratory and water-borne diseases.\n3. Socio-Economic Vulnerability: Residents mostly work in low-paid unorganised jobs with low literacy and minimal social security.',
  },
  {
    id: 'geo-65',
    number: 65,
    subjectId: 'geo',
    section: 'D',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2025',
    chapter: 'Geographical Perspective on Selected Issues',
    prompt:
      'Describe the major sources and adverse impacts of Water Pollution in India. Mention the objectives of the Namami Gange Programme.',
    wordLimit: '150–200 words',
    explanation:
      '3 marks for sources & impacts + 2 marks for Namami Gange objectives.',
    markingScheme: [
      'Industrial Effluents (1 mark): Leather, pulp, chemical, and textile units discharge heavy metals into rivers (Ganga, Yamuna).',
      'Domestic Sewage & Agricultural Run-off (1 mark): Untreated municipal sewage + nitrate/pesticide leaching causing eutrophication.',
      'Health Impacts (1 mark): Diarrhoea, cholera, hepatitis, and intestinal worms.',
      'Namami Gange Objectives (2 marks): Sewerage treatment infrastructure, riverfront development, industrial effluent monitoring, biodiversity & Ganga Gram sanitation.',
    ],
    modelAnswer:
      'Sources & Impacts of Water Pollution:\n1. Industrial Effluents: Tanneries, chemical plants, and paper mills dump toxic metals and organic wastes directly into the Ganga and Yamuna.\n2. Urban Sewage & Farm Run-off: Untreated municipal wastewater and chemical fertiliser run-off trigger algal blooms and kill aquatic life.\n3. Human Health Burden: Polluted water causes diarrhoea, cholera, and hepatitis.\nNamami Gange Programme Objectives: Creating modern sewerage treatment plants (STPs), strict industrial effluent monitoring, developing clean riverfronts, restoring aquatic biodiversity, and building eco-friendly Ganga Grams along the basin.',
  },

  // 16. World Map Work (NCERT) (+2)
  {
    id: 'geo-66',
    number: 66,
    subjectId: 'geo',
    section: 'E',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2024',
    chapter: 'World Map Work (NCERT)',
    prompt:
      'On the political outline map of the World, identify the following five NCERT geographical features (1 mark each):\n(A) A major sea port on the North Sea in Germany\n(B) The easternmost terminal station of the Trans-Siberian Railway\n(C) An area of extensive commercial grain farming in Argentina\n(D) A major international airport in Australia\n(E) A famous canal connecting the Atlantic and Pacific Oceans',
    wordLimit: 'List 5 exact names',
    explanation:
      'Official CBSE 2024 World Map PYQ testing ports, railways, farming regions, airports, and canals.',
    markingScheme: [
      '(A) Hamburg (1 mark).',
      '(B) Vladivostok (1 mark).',
      '(C) Pampas (1 mark).',
      '(D) Sydney / Darwin / Perth (1 mark).',
      '(E) Panama Canal (1 mark).',
    ],
    modelAnswer:
      '(A) Hamburg\n(B) Vladivostok\n(C) Pampas\n(D) Sydney (or Perth / Darwin)\n(E) Panama Canal',
  },
  {
    id: 'geo-67',
    number: 67,
    subjectId: 'geo',
    section: 'E',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2022',
    chapter: 'World Map Work (NCERT)',
    prompt:
      'On the political outline map of the World, identify the following five NCERT geographical features (1 mark each):\n(A) A major sea port of Japan\n(B) An area of nomadic herding in North Africa\n(C) Western terminal station of the Trans-Canadian Railway\n(D) An area of commercial livestock rearing in New Zealand / Australia\n(E) A canal linking the Mediterranean Sea and the Red Sea',
    wordLimit: 'List 5 exact names',
    explanation:
      'Official CBSE 2022 World Map PYQ covering core NCERT syllabus locations.',
    markingScheme: [
      '(A) Yokohama (1 mark).',
      '(B) Sahara Desert (1 mark).',
      '(C) Vancouver (1 mark).',
      '(D) Canterbury Plains (New Zealand) / Downs (Australia) (1 mark).',
      '(E) Suez Canal (1 mark).',
    ],
    modelAnswer:
      '(A) Yokohama\n(B) Sahara Desert\n(C) Vancouver\n(D) Australia (Downs) / New Zealand\n(E) Suez Canal',
  },

  // 17. India Map Work (NCERT) (+2)
  {
    id: 'geo-68',
    number: 68,
    subjectId: 'geo',
    section: 'E',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2023',
    chapter: 'India Map Work (NCERT)',
    prompt:
      'Locate and label any five of the following on the political outline map of India (1 mark each):\n(i) Leading cotton-producing state\n(ii) Bailadila iron-ore mine\n(iii) Jamnagar oil refinery\n(iv) Paradip major sea port\n(v) Khetri copper mine',
    wordLimit: '5 exact locations with states',
    explanation:
      'Official CBSE 2023 India Map PYQ covering agriculture, mines, refineries, and ports.',
    markingScheme: [
      '(i) Gujarat (or Maharashtra) (1 mark).',
      '(ii) Bailadila — Southern Chhattisgarh (1 mark).',
      '(iii) Jamnagar — Coastal Gujarat (Saurashtra) (1 mark).',
      '(iv) Paradip — Odisha coast (1 mark).',
      '(v) Khetri — North-eastern Rajasthan (1 mark).',
    ],
    modelAnswer:
      '(i) Gujarat (leading cotton producer)\n(ii) Bailadila — Chhattisgarh\n(iii) Jamnagar — Gujarat\n(iv) Paradip — Odisha\n(v) Khetri — Rajasthan',
  },
  {
    id: 'geo-69',
    number: 69,
    subjectId: 'geo',
    section: 'E',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2024',
    chapter: 'India Map Work (NCERT)',
    prompt:
      'Locate and label the following five features on the political outline map of India (1 mark each):\n(i) State with the lowest population density (Census 2011)\n(ii) Neyveli lignite coal mine\n(iii) Barauni oil refinery\n(iv) Kochchi major sea port\n(v) Leading tea-producing state',
    wordLimit: '5 exact locations with states',
    explanation:
      'Official CBSE 2024 India Map PYQ.',
    markingScheme: [
      '(i) Arunachal Pradesh (17 persons/sq km) (1 mark).',
      '(ii) Neyveli — Tamil Nadu (1 mark).',
      '(iii) Barauni — Bihar (1 mark).',
      '(iv) Kochchi — Kerala coast (1 mark).',
      '(v) Assam (1 mark).',
    ],
    modelAnswer:
      '(i) Arunachal Pradesh\n(ii) Neyveli — Tamil Nadu\n(iii) Barauni — Bihar\n(iv) Kochchi — Kerala\n(v) Assam',
  },
];
