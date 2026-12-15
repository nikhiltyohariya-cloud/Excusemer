import { BoardPyqQuestion } from '../../commerceSciencePapers';

export const ECONOMICS_EXTRA_PYQS: BoardPyqQuestion[] = [
  // 12 Additional Section A MCQs (Q13..Q24)
  {
    id: 'eco-q13',
    number: 13,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2023',
    chapter: 'National Income & Related Aggregates',
    prompt:
      'Which of the following is a STOCK variable in macroeconomics?',
    options: [
      'Gross Domestic Product (GDP)',
      'Capital formation during a year',
      'Money supply in an economy as on 31st March 2026',
      'Exports during a financial year',
    ],
    correctOptionIndex: 2,
    explanation:
      'Money supply is measured at a specific point of time (stock), whereas GDP, capital formation, and exports are measured over a period of time (flow).',
  },
  {
    id: 'eco-q14',
    number: 14,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2025',
    chapter: 'National Income & Related Aggregates',
    prompt:
      'If Nominal GDP is ₹1,500 crore and GDP Deflator (Price Index) is 125, the Real GDP is:',
    options: ['₹1,200 crore', '₹1,875 crore', '₹1,375 crore', '₹1,000 crore'],
    correctOptionIndex: 0,
    explanation:
      'Real GDP = (Nominal GDP / GDP Deflator) × 100 = (1,500 / 125) × 100 = ₹1,200 crore.',
  },
  {
    id: 'eco-q15',
    number: 15,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2024',
    chapter: 'Money & Banking',
    prompt:
      'In India, the M1 measure of money supply consists of:',
    options: [
      'Currency with public + Time deposits with banks',
      'Currency with public + Net demand deposits with commercial banks + Other deposits with RBI',
      'Currency with RBI + Post Office savings',
      'Coins + Foreign exchange reserves only',
    ],
    correctOptionIndex: 1,
    explanation:
      'M1 = C + DD + OD (Currency & coins held by public + Net demand deposits of commercial banks + Other deposits with RBI).',
  },
  {
    id: 'eco-q16',
    number: 16,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2023',
    chapter: 'Determination of Income & Employment',
    prompt:
      'At the Break-Even point on a linear Consumption Curve (where C = Y), the value of Average Propensity to Save (APS) is:',
    options: ['1', 'Zero', 'Negative', 'Infinity'],
    correctOptionIndex: 1,
    explanation:
      'When C = Y, Saving S = Y - C = 0, hence APS = S / Y = 0 and APC = 1.',
  },
  {
    id: 'eco-q17',
    number: 17,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2025',
    chapter: 'Government Budget & the Economy',
    prompt:
      'Disinvestment proceeds received by the government from selling shares of a Public Sector Enterprise are classified as:',
    options: [
      'Tax Revenue Receipts',
      'Non-Tax Revenue Receipts',
      'Non-Debt Creating Capital Receipts',
      'Revenue Expenditure',
    ],
    correctOptionIndex: 2,
    explanation:
      'Disinvestment reduces government assets without creating any debt liability -> Non-Debt Creating Capital Receipt.',
  },
  {
    id: 'eco-q18',
    number: 18,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2024',
    chapter: 'Balance of Payments & Foreign Exchange',
    prompt:
      'When the exchange rate of the US Dollar rises from ₹82/$ to ₹86/$ due to free market forces of demand and supply, the Indian Rupee has undergone:',
    options: ['Appreciation', 'Depreciation', 'Revaluation', 'Devaluation'],
    correctOptionIndex: 1,
    explanation:
      'A market-driven fall in the external value of domestic currency (more rupees needed per dollar) is Currency Depreciation (whereas government-directed fall is Devaluation).',
  },
  {
    id: 'eco-q19',
    number: 19,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2023',
    chapter: 'Indian Economy on the Eve of Independence',
    prompt:
      'The year 1921 is famously known in Indian demographic history as the "Year of Great Divide" because:',
    options: [
      'The first official Census of India was conducted in 1921',
      'India transitioned from the first stage (stagnant/fluctuating population) to the second stage of demographic transition',
      'The Suez Canal was opened in 1921',
      'TISCO was established in 1921',
    ],
    correctOptionIndex: 1,
    explanation:
      'Prior to 1921, India’s population growth fluctuated sharply; after 1921, India entered the second stage of demographic transition with steadily rising population.',
  },
  {
    id: 'eco-q20',
    number: 20,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2025',
    chapter: 'Indian Economy 1950–1990',
    prompt:
      'Under the Industrial Policy Resolution (IPR) 1956, industries were classified into how many schedules?',
    options: ['Two schedules', 'Three schedules', 'Four schedules', 'Five schedules'],
    correctOptionIndex: 1,
    explanation:
      'IPR 1956 classified industries into 3 schedules: Schedule A (exclusively state-owned), Schedule B (state-led with private supplement), and Schedule C (private sector under licensing).',
  },
  {
    id: 'eco-q21',
    number: 21,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2024',
    chapter: 'Human Capital Formation',
    prompt:
      'The Tapas Majumdar Committee (1998) appointed by the Government of India estimated the expenditure needed to:',
    options: [
      'Build national highways across India',
      'Bring all Indian children in the age group 6–14 years under the purview of school education',
      'Establish NABARD in rural areas',
      'Privatize higher education universities',
    ],
    correctOptionIndex: 1,
    explanation:
      'The Tapas Majumdar Committee estimated ₹1.37 lakh crore over 10 years to achieve universal elementary education for ages 6–14.',
  },
  {
    id: 'eco-q22',
    number: 22,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2025',
    chapter: 'Rural Development',
    prompt:
      'Which apex institution was set up in 1982 to coordinate the activities of all institutions involved in the rural financing system in India?',
    options: ['SEBI', 'NABARD', 'SIDBI', 'EXIM Bank'],
    correctOptionIndex: 1,
    explanation:
      'NABARD (National Bank for Agriculture and Rural Development) was established in 1982 as the apex rural credit body.',
  },
  {
    id: 'eco-q23',
    number: 23,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2023',
    chapter: 'Employment',
    prompt:
      'A situation where a growing economy produces higher GDP without generating a proportional increase in formal employment opportunities is called:',
    options: [
      'Disguised unemployment',
      'Jobless growth',
      'Casualisation of workforce',
      'Frictional unemployment',
    ],
    correctOptionIndex: 1,
    explanation:
      'Jobless growth refers to economic expansion driven by capital/technology with sluggish employment generation.',
  },
  {
    id: 'eco-q24',
    number: 24,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE SQP 2026',
    chapter: 'Environment & Sustainable Development',
    prompt:
      'The Herman Daly condition for sustainable development requires that:',
    options: [
      'Extraction of renewable resources should exceed their rate of regeneration',
      'Waste generation should stay within the absorptive capacity of the environment',
      'All industrial activity must halt immediately',
      'Only non-renewable resources should be used',
    ],
    correctOptionIndex: 1,
    explanation:
      'Herman Daly emphasized keeping waste generation within environmental absorptive capacity and harvesting renewables within regeneration rates.',
  },
  // 10 Additional Subjective / Macro Numerical / Indian Economy Case-Study PYQs (Q25..Q34)
  {
    id: 'eco-q25',
    number: 25,
    section: 'B',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2024',
    chapter: 'Balance of Payments',
    prompt:
      'Distinguish between Autonomous items and Accommodating items in the Balance of Payments (BoP) account.',
    explanation:
      'Compare motive (profit vs BoP equilibrium), "above/below the line" placement, and Current/Capital account scope.',
    markingScheme: [
      'Motive: Autonomous items are profit-driven independent of BoP state; Accommodating items restore BoP equilibrium (1 mark)',
      'Line position: Autonomous = "Above the line"; Accommodating = "Below the line" (1 mark)',
      'Account scope: Autonomous occur in both Current & Capital accounts; Accommodating occur only in Capital Account (official reserve changes) (1 mark)',
    ],
    modelAnswer:
      '1. Basis of Motive: Autonomous transactions are undertaken for economic gain (profit) independent of the country’s BoP position, whereas Accommodating transactions are undertaken by the central bank specifically to cover a BoP deficit or absorb a surplus. 2. Nomenclature: Autonomous items are called "above the line" items; Accommodating items are called "below the line" items. 3. Scope: Autonomous items appear in both Current and Capital accounts (e.g., exports, FDI), whereas Accommodating items occur solely in the Capital Account (e.g., RBI foreign exchange reserve movements).',
  },
  {
    id: 'eco-q26',
    number: 26,
    section: 'B',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2025',
    chapter: 'Government Budget & the Economy',
    prompt:
      'Explain the "Redistribution of Income" objective of a Government Budget with suitable fiscal tools.',
    explanation:
      'Explain progressive direct taxation on high earners + subsidies/free public services for low-income groups.',
    markingScheme: [
      'Goal: Reduce income and wealth inequality in society (1 mark)',
      'Tax tool: Progressive income tax and higher taxes on luxury goods curb disposable income of the wealthy (1 mark)',
      'Expenditure tool: Public distribution system (food subsidies), free healthcare, education & direct transfers boost welfare of the poor (1 mark)',
    ],
    modelAnswer:
      'Through its budgetary policy, the government reduces economic inequalities using taxation and public spending. It imposes progressive income taxes and higher GST rates on luxury goods to curb disposable income at the top, while directing public expenditure toward food subsidies (PDS), free education, healthcare, and direct benefit transfers to raise the real standard of living of lower-income households.',
  },
  {
    id: 'eco-q27',
    number: 27,
    section: 'C',
    type: 'subjective',
    marks: 4,
    pyqYear: 'CBSE 2025',
    chapter: 'Determination of Income & Employment',
    prompt:
      'In an economy, an increase in investment by ₹500 crore leads to a total increase in National Income by ₹2,500 crore. Calculate: (a) Investment Multiplier (k), (b) Marginal Propensity to Consume (MPC), and (c) Total increase in Consumption Expenditure (ΔC).',
    explanation:
      'Find k = ΔY/ΔI = 5, then MPS = 1/k = 0.2, MPC = 0.8, and ΔC = MPC × ΔY = ₹2,000 crore.',
    markingScheme: [
      '(a) k = ΔY / ΔI = 2,500 / 500 = 5 (1 mark)',
      '(b) k = 1 / (1 - MPC) => 5 = 1 / (1 - MPC) => MPC = 0.8 (1.5 marks)',
      '(c) ΔC = MPC × ΔY = 0.8 × 2,500 = ₹2,000 crore (1.5 marks)',
    ],
    modelAnswer:
      '(a) Investment Multiplier k = ΔY / ΔI = ₹2,500 / ₹500 = 5. (b) Since k = 1 / (1 - MPC), 1 - MPC = 1/5 = 0.2 => MPC = 0.8. (c) Total increase in Consumption Expenditure ΔC = MPC × ΔY = 0.8 × ₹2,500 crore = ₹2,000 crore.',
  },
  {
    id: 'eco-q28',
    number: 28,
    section: 'C',
    type: 'subjective',
    marks: 4,
    pyqYear: 'CBSE 2024',
    chapter: 'Money & Banking',
    prompt:
      'Explain the process of Credit Creation by commercial banks using a numerical example assuming an initial primary deposit of ₹1,000 and Legal Reserve Ratio (LRR) of 20%.',
    explanation:
      'Show Round 1, Round 2, Round 3 deposit-reserve-loan cycle converging to ₹5,000 total deposits.',
    markingScheme: [
      'Explain assumptions (all transactions routed through banks; banks keep LRR = 20% and lend remaining 80%) (1 mark)',
      'Numerical table: Round 1 (Dep ₹1,000, Res ₹200, Loan ₹800) -> Round 2 (Dep ₹800, Res ₹160, Loan ₹640) -> Round 3 (Dep ₹640...) (2 marks)',
      'Total Deposits = Initial Deposit × (1 / LRR) = 1,000 × 5 = ₹5,000 (Total Credit Created = ₹4,000) (1 mark)',
    ],
    modelAnswer:
      'Commercial banks create credit by lending excess reserves repeatedly across the banking system. With initial deposit ₹1,000 and LRR = 20%: Round 1 keeps ₹200 reserve and lends ₹800; borrowers spend ₹800 which returns to banks as Round 2 deposit -> keeps ₹160 and lends ₹640; Round 3 receives ₹640 -> keeps ₹128 and lends ₹512. This geometric series continues until Total Reserves equal ₹1,000. Money Multiplier = 1 / 0.20 = 5. Total Deposits = ₹1,000 × 5 = ₹5,000 (of which ₹4,000 is secondary derivative credit).',
  },
  {
    id: 'eco-q29',
    number: 29,
    section: 'C',
    type: 'subjective',
    marks: 4,
    pyqYear: 'CBSE 2023',
    chapter: 'National Income & Related Aggregates',
    prompt:
      'Explain any four limitations of using GDP (Gross Domestic Product) as an index of economic welfare of a nation.',
    explanation:
      'Cover Distribution of GDP, Non-monetary exchanges, Externalities (pollution), and Composition of GDP (war/harmful goods).',
    markingScheme: [
      '1. Distribution of GDP: Rising GDP may concentrate in few hands, worsening inequality (1 mark)',
      '2. Non-monetary exchanges: Domestic/homemaker services and leisure are excluded, understating welfare (1 mark)',
      '3. Externalities: Negative externalities like factory pollution reduce health/welfare without being deducted from GDP (1 mark)',
      '4. Composition of GDP: Higher spending on weapons, tobacco, or disaster repairs inflates GDP without boosting true welfare (1 mark)',
    ],
    modelAnswer:
      '1. Distribution of Income: If GDP growth accrues mainly to the wealthiest minority, welfare of the majority does not improve. 2. Non-Monetary Exchanges: Unpaid domestic work by homemakers and community volunteering add real welfare but are omitted from GDP. 3. Externalities: Industrial pollution and traffic congestion harm public well-being (negative externalities) yet are not subtracted from GDP. 4. Composition of Output: Increased production of defense goods or harmful substances raises GDP figures without raising citizens’ quality of life.',
  },
  {
    id: 'eco-q30',
    number: 30,
    section: 'C',
    type: 'subjective',
    marks: 4,
    pyqYear: 'CBSE 2025',
    chapter: 'Economic Reforms Since 1991',
    prompt:
      'Why was the Indian agriculture sector adversely affected during the post-1991 LPG reform period? Give four NCERT-based points.',
    explanation:
      'Mention decline in public investment in rural infrastructure, fertilizer subsidy cuts, import competition after removing QRs, and shift to cash crops.',
    markingScheme: [
      'Decline in public investment in irrigation, rural roads, power & research (1 mark)',
      'Partial removal of fertilizer subsidy raised input costs for small/marginal farmers (1 mark)',
      'Reduction in import duties & removal of Quantitative Restrictions exposed farmers to cheaper foreign imports (1 mark)',
      'Shift from food grains toward export-oriented cash crops drove up domestic food prices (1 mark)',
    ],
    modelAnswer:
      '1. Falling Public Investment: Government expenditure on rural irrigation, power, and agricultural infrastructure declined sharply post-1991. 2. Subsidy Reduction: Cuts in fertilizer subsidies escalated production costs, hitting small and marginal farmers hardest. 3. Global Competition: Lower import tariffs and removal of quantitative restrictions exposed Indian farmers to subsidized foreign agricultural produce. 4. Shift to Cash Crops: Export-oriented policy encouraged switching land from staple food crops to cash crops, pushing up domestic food prices.',
  },
  {
    id: 'eco-q31',
    number: 31,
    section: 'D',
    type: 'subjective',
    marks: 4,
    pyqYear: 'CBSE 2024',
    chapter: 'India, China & Pakistan',
    passage:
      'India, China, and Pakistan started their developmental paths around the late 1940s with similar socio-economic indicators, yet China surged ahead in GDP growth, literacy, and poverty reduction after 1978.',
    prompt:
      '(a) State two key economic reforms introduced by China in 1978 that accelerated its growth. (b) Mention one demographic consequence of China’s One-Child Policy (1979). (c) Identify one area where India currently performs better than Pakistan.',
    explanation:
      'Cite Commune land reforms & Dual Pricing / SEZs, aging population/lower dependency initially, and higher HDI/skilled workforce in India.',
    markingScheme: [
      '(a) Agricultural de-collectivization (Commune land divided into small household plots) + Dual Pricing system + Special Economic Zones (SEZs) attracting FDI (2 marks)',
      '(b) Sharp decline in population growth rate leading to a rapidly aging population and shrinking working-age cohort (1 mark)',
      '(c) Higher HDI score, lower infant/maternal mortality, and far stronger IT/skilled service sector compared to Pakistan (1 mark)',
    ],
    modelAnswer:
      '(a) China’s 1978 reforms began with agricultural de-collectivization (dividing commune lands into household plots where farmers kept surplus income after tax) and industrial Dual Pricing alongside Special Economic Zones (SEZs) that drew massive foreign investment. (b) China’s One-Child Policy (1979) sharply arrested population growth but eventually created a skewed demographic pyramid with a rapidly aging elderly population. (c) India outperforms Pakistan in Human Development Index (HDI), adult literacy, skilled technical workforce, and lower maternal/infant mortality rates.',
  },
  {
    id: 'eco-q32',
    number: 32,
    section: 'E',
    type: 'subjective',
    marks: 6,
    pyqYear: 'CBSE 2025',
    chapter: 'National Income — Expenditure Method',
    prompt:
      'Calculate Gross National Product at Market Price (GNP_MP) by Expenditure Method from the following data (₹ in crore): Private Final Consumption Expenditure = 1,800; Government Final Consumption Expenditure = 600; Net Domestic Fixed Capital Formation = 450; Change in Stock = 50; Consumption of Fixed Capital = 100; Net Exports = (-) 40; Net Factor Income from Abroad (NFIA) = 30.',
    explanation:
      'First compute Gross Domestic Capital Formation = NDFCF + Dep + Change in Stock = 600; then GDP_MP = 1800+600+600-40 = 2960; then GNP_MP = 2990.',
    markingScheme: [
      'Gross Domestic Capital Formation = NDFCF (450) + Depreciation (100) + Change in Stock (50) = ₹600 crore (2 marks)',
      'GDP_MP = PFCE (1,800) + GFCE (600) + GDCF (600) + Net Exports (-40) = ₹2,960 crore (2.5 marks)',
      'GNP_MP = GDP_MP + NFIA = 2,960 + 30 = ₹2,990 crore (1.5 marks)',
    ],
    modelAnswer:
      'Step 1: Gross Domestic Capital Formation (GDCF) = Net Domestic Fixed Capital Formation + Consumption of Fixed Capital + Change in Stock = 450 + 100 + 50 = ₹600 crore. Step 2: GDP_MP = Private Final Consumption Expenditure + Government Final Consumption Expenditure + GDCF + Net Exports = 1,800 + 600 + 600 + (-40) = ₹2,960 crore. Step 3: GNP_MP = GDP_MP + NFIA = 2,960 + 30 = ₹2,990 crore.',
  },
  {
    id: 'eco-q33',
    number: 33,
    section: 'E',
    type: 'subjective',
    marks: 6,
    pyqYear: 'CBSE 2024',
    chapter: 'Human Capital Formation',
    prompt:
      '(a) Differentiate between Human Capital and Human Development. (b) Explain three major sources of Human Capital Formation in India.',
    explanation:
      'Contrast productivity/means view vs intrinsic well-being/ends view, and explain Education, Health, and On-the-Job Training / Migration.',
    markingScheme: [
      '(a) Human Capital treats education & health as means to raise labour productivity; Human Development treats them as integral ends of human well-being even without monetary return (2 marks)',
      '(b) Three sources: (1) Expenditure on Education (skills & innovation); (2) Expenditure on Health (preventive/curative medicine boosting healthy labour supply); (3) On-the-Job Training & Migration (4 marks)',
    ],
    modelAnswer:
      '(a) Human Capital views education and health as a means to increase worker productivity and economic output; investments are deemed unproductive if they do not raise output. Human Development views education and health as fundamental human rights and ends in themselves—every individual deserves to read, write, and lead a healthy life regardless of economic contribution. (b) Three sources of Human Capital Formation: (1) Education — builds technical skills, earnings potential, and innovation; (2) Health — preventive vaccination, curative care, and clean drinking water directly increase workforce stamina and longevity; (3) On-the-Job Training & Migration — firm-led training sharpens practical productivity while migration enables workers to match higher-paying opportunities.',
  },
  {
    id: 'eco-q34',
    number: 34,
    section: 'E',
    type: 'subjective',
    marks: 6,
    pyqYear: 'CBSE SQP 2026',
    chapter: 'Environment & Sustainable Development',
    prompt:
      'Explain six practical strategies for achieving Sustainable Development in India as outlined in NCERT Indian Economic Development.',
    explanation:
      'Cover Non-conventional energy (solar/wind), LPG/Gobar gas in rural areas, CNG in urban transport, Mini-hydel plants, Traditional knowledge (AYUSH), and Bio-composting/Bio-pest control.',
    markingScheme: [
      '1. Use of Non-Conventional Energy (Wind & Solar power replacing thermal coal) (1 mark)',
      '2. LPG & Gobar Gas in rural households to curb deforestation & indoor smoke (1 mark)',
      '3. CNG in urban public transport to slash particulate air pollution (1 mark)',
      '4. Mini-hydel plants in mountainous streams (eco-friendly local electricity) (1 mark)',
      '5. Traditional knowledge & practices (AYUSH, organic methods) (1 mark)',
      '6. Bio-composting & bio-pest control (neem-based pesticides, earthworms) replacing chemical fertilizers (1 mark)',
    ],
    modelAnswer:
      'Six NCERT strategies for Sustainable Development in India: (1) Non-Conventional Energy: Scaling solar and wind power to reduce reliance on coal-fired thermal plants. (2) Rural Clean Fuel (LPG & Gobar Gas): Subsidizing LPG and biogas plants curbs wood-cutting and household air pollution. (3) CNG in Urban Transport: Switching buses and autos to CNG drastically lowers urban emissions. (4) Mini-Hydel Plants: Small-scale mountain stream turbines supply local power without massive ecological displacement. (5) Traditional Knowledge & Practices: Revitalizing eco-friendly heritage systems like AYUSH. (6) Bio-Composting & Bio-Pest Control: Using organic compost and neem-based natural pest control restores soil fertility and protects groundwater.',
  },
];
