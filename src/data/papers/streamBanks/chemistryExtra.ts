import { BoardPyqQuestion } from '../../commerceSciencePapers';

export const CHEMISTRY_EXTRA_PYQS: BoardPyqQuestion[] = [
  // 12 Additional Section A MCQs (Q13..Q24)
  {
    id: 'che-q13',
    number: 13,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2023',
    chapter: 'Solutions',
    prompt:
      'Which binary liquid mixture exhibits a NEGATIVE deviation from Raoult’s Law and forms a maximum-boiling azeotrope?',
    options: [
      'Ethanol + Acetone',
      'Carbon disulphide + Acetone',
      'Chloroform + Acetone',
      'Benzene + Toluene',
    ],
    correctOptionIndex: 2,
    explanation:
      'Chloroform forms intermolecular H-bonds with acetone, making A-B interactions stronger than A-A and B-B, causing negative deviation.',
  },
  {
    id: 'che-q14',
    number: 14,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2025',
    chapter: 'Solutions',
    prompt:
      'The value of Henry’s Law constant KH for a gas in water:',
    options: [
      'Decreases with increase in temperature',
      'Increases with increase in temperature',
      'Remains constant at all temperatures',
      'Is identical for all gases',
    ],
    correctOptionIndex: 1,
    explanation:
      'Since gas solubility decreases on heating, KH increases with rise in temperature (p = KH · x).',
  },
  {
    id: 'che-q15',
    number: 15,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2024',
    chapter: 'Electrochemistry',
    prompt:
      'How many Faradays of electricity are required to reduce 1 mole of MnO4^- ions to Mn^2+ ions in acidic medium?',
    options: ['1 F', '3 F', '5 F', '7 F'],
    correctOptionIndex: 2,
    explanation:
      'Mn changes oxidation state from +7 in MnO4^- to +2 in Mn^2+, requiring 5 moles of electrons = 5 Faradays.',
  },
  {
    id: 'che-q16',
    number: 16,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2023',
    chapter: 'Chemical Kinetics',
    prompt:
      'In the Arrhenius equation k = A e^(-Ea / RT), the slope of the linear plot of ln k versus 1/T is:',
    options: ['-Ea / R', '+Ea / R', '-Ea / (2.303 R)', '-R / Ea'],
    correctOptionIndex: 0,
    explanation:
      'Taking natural log gives ln k = ln A - (Ea / R)(1/T), so slope = -Ea / R.',
  },
  {
    id: 'che-q17',
    number: 17,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2025',
    chapter: 'd- and f-Block Elements',
    prompt:
      'The spin-only magnetic moment of Fe^3+ ion (Atomic number of Fe = 26) in Bohr Magneton (BM) is:',
    options: ['1.73 BM', '3.87 BM', '4.90 BM', '5.92 BM'],
    correctOptionIndex: 3,
    explanation:
      'Fe^3+ has 3d^5 configuration with n = 5 unpaired electrons. μ = √(n(n+2)) = √35 ≈ 5.92 BM.',
  },
  {
    id: 'che-q18',
    number: 18,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2024',
    chapter: 'Coordination Compounds',
    prompt:
      'Which of the following coordination entities is diamagnetic and forms an inner-orbital octahedral complex (d^2sp^3)?',
    options: [
      '[CoF6]^3-',
      '[Co(NH3)6]^3+',
      '[FeF6]^3-',
      '[Ni(H2O)6]^2+',
    ],
    correctOptionIndex: 1,
    explanation:
      'In [Co(NH3)6]^3+, Co^3+ (3d^6) pairs up under strong-field NH3 ligands into t2g^6 eg^0 (0 unpaired electrons, d^2sp^3, diamagnetic).',
  },
  {
    id: 'che-q19',
    number: 19,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2025',
    chapter: 'Haloalkanes & Haloarenes',
    prompt:
      'The reaction of chlorobenzene with sodium metal in dry ether to yield diphenyl is known as:',
    options: [
      'Wurtz reaction',
      'Fittig reaction',
      'Wurtz-Fittig reaction',
      'Sandmeyer reaction',
    ],
    correctOptionIndex: 1,
    explanation:
      'Two aryl halides coupling with Na in dry ether to give diaryl (biphenyl) is the Fittig reaction.',
  },
  {
    id: 'che-q20',
    number: 20,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2024',
    chapter: 'Alcohols, Phenols & Ethers',
    prompt:
      'Anisole (C6H5-O-CH3) reacts with concentrated HI at 373 K to yield:',
    options: [
      'Iodobenzene + Methanol',
      'Phenol + Iodomethane',
      'Benzene + Methyl iodide',
      'Phenol + Methane',
    ],
    correctOptionIndex: 1,
    explanation:
      'The C(sp2)-O bond in anisole has partial double-bond character and resists cleavage; I^- attacks the methyl carbon via SN2 giving Phenol + CH3I.',
  },
  {
    id: 'che-q21',
    number: 21,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2023',
    chapter: 'Alcohols, Phenols & Ethers',
    prompt:
      'Which reagent distinguishes primary, secondary, and tertiary alcohols instantaneously by turbidity formation at room temperature?',
    options: [
      'Tollens reagent',
      'Fehling’s solution',
      'Lucas reagent (conc. HCl + anhydrous ZnCl2)',
      'Hinsberg reagent',
    ],
    correctOptionIndex: 2,
    explanation:
      'Lucas reagent gives immediate turbidity with 3° alcohols, turbidity in ~5 minutes with 2° alcohols, and no turbidity at room temp with 1° alcohols.',
  },
  {
    id: 'che-q22',
    number: 22,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2025',
    chapter: 'Aldehydes, Ketones & Carboxylic Acids',
    prompt:
      'Clemmensen reduction converts a carbonyl (>C=O) group into a methylene (-CH2-) group using:',
    options: [
      'NH2-NH2 / KOH in ethylene glycol',
      'Zn-Hg / conc. HCl',
      'LiAlH4 in dry ether',
      'NaBH4 in methanol',
    ],
    correctOptionIndex: 1,
    explanation:
      'Zinc amalgam with concentrated HCl (Clemmensen reagent) reduces aldehydes and ketones directly to alkanes.',
  },
  {
    id: 'che-q23',
    number: 23,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2024',
    chapter: 'Amines',
    prompt:
      'The Carbylamine test (isocyanide test with CHCl3 + alc. KOH) is given exclusively by:',
    options: [
      'Primary amines (aliphatic and aromatic)',
      'Secondary amines only',
      'Tertiary amines only',
      'Quaternary ammonium salts',
    ],
    correctOptionIndex: 0,
    explanation:
      'Only primary amines (R-NH2 or Ar-NH2) react with CHCl3 + alc. KOH to produce foul-smelling isocyanides (carbylamines).',
  },
  {
    id: 'che-q24',
    number: 24,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE SQP 2026',
    chapter: 'Biomolecules',
    prompt:
      'Which vitamin is water-soluble and must be supplied regularly in the diet because it is readily excreted in urine?',
    options: ['Vitamin A', 'Vitamin D', 'Vitamin C (Ascorbic acid)', 'Vitamin K'],
    correctOptionIndex: 2,
    explanation:
      'Vitamins B-complex and C are water-soluble and cannot be stored in body fat (except B12), unlike fat-soluble A, D, E, K.',
  },
  // 10 Additional Subjective / Numerical / Conversion / Case-Study PYQs (Q25..Q34)
  {
    id: 'che-q25',
    number: 25,
    section: 'B',
    type: 'subjective',
    marks: 2,
    pyqYear: 'CBSE 2024',
    chapter: 'd- and f-Block Elements',
    prompt:
      'What is Lanthanoid Contraction? State two important chemical consequences of Lanthanoid Contraction.',
    explanation:
      'Define steady decrease in atomic/ionic radii across La to Lu due to poor 4f shielding and give two consequences.',
    markingScheme: [
      'Definition: Steady decrease in atomic/ionic size with increasing atomic number from La to Lu due to imperfect shielding of 4f electrons (1 mark)',
      'Consequences: (1) Virtually identical radii of 4d and 5d pairs like Zr & Hf; (2) Decreasing basic strength of lanthanoid hydroxides from La(OH)3 to Lu(OH)3 (1 mark)',
    ],
    modelAnswer:
      'Lanthanoid contraction is the progressive decrease in atomic and ionic radii of lanthanoids (La to Lu) as nuclear charge increases while added electrons enter inner 4f orbitals with poor shielding power. Consequences: (1) 4d and 5d transition pairs (e.g., Zr and Hf) possess almost identical radii and chemical properties, making separation difficult; (2) Basic character of M(OH)3 decreases steadily from La(OH)3 to Lu(OH)3.',
  },
  {
    id: 'che-q26',
    number: 26,
    section: 'B',
    type: 'subjective',
    marks: 2,
    pyqYear: 'CBSE 2025',
    chapter: 'Haloalkanes & Haloarenes',
    prompt:
      'Why are haloarenes (such as chlorobenzene) much less reactive towards nucleophilic substitution reactions than haloalkanes? Give two reasons.',
    explanation:
      'Explain resonance (partial C-Cl double bond) and sp2 carbon hybridization.',
    markingScheme: [
      'Resonance effect: Lone pair on Cl delocalizes into benzene ring, giving C-Cl partial double-bond character that is harder to cleave (1 mark)',
      'sp2-hybridized carbon of C-Cl is more electronegative, holding the bond shorter and stronger (plus instability of phenyl cation) (1 mark)',
    ],
    modelAnswer:
      '1. Resonance Effect: Lone pairs on the halogen atom conjugate with the benzene π-system, imparting partial double-bond character to the C-X bond and making cleavage difficult. 2. Hybridization: The carbon bearing halogen in haloarenes is sp2 hybridized (greater s-character, higher electronegativity), making the C-X bond shorter and stronger than the sp3 C-X bond in haloalkanes.',
  },
  {
    id: 'che-q27',
    number: 27,
    section: 'C',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2025',
    chapter: 'Solutions',
    prompt:
      'Calculate the mass of ascorbic acid (Vitamin C, C6H8O6, molar mass = 176 g/mol) to be dissolved in 75 g of acetic acid to lower its melting point by 1.5°C. (Given Kf for acetic acid = 3.9 K kg mol^-1)',
    explanation:
      'Use ΔTf = Kf × (w2 / M2) × (1000 / w1) and solve for w2.',
    markingScheme: [
      'Formula: ΔTf = (Kf × w2 × 1000) / (M2 × w1) (1 mark)',
      'Rearrange: w2 = (ΔTf × M2 × w1) / (Kf × 1000) = (1.5 × 176 × 75) / (3.9 × 1000) (1 mark)',
      'Compute w2 = 19800 / 3900 = 5.08 g (1 mark)',
    ],
    modelAnswer:
      'Using depression in freezing point: ΔTf = (Kf × w2 × 1000) / (M2 × w1). Here ΔTf = 1.5 K, M2 = 176 g/mol, w1 = 75 g, Kf = 3.9 K kg mol^-1. Therefore w2 = (1.5 × 176 × 75) / (3.9 × 1000) = 19,800 / 3,900 = 5.08 g of ascorbic acid.',
  },
  {
    id: 'che-q28',
    number: 28,
    section: 'C',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2024',
    chapter: 'Coordination Compounds',
    prompt:
      'Using Crystal Field Theory (CFT), explain why [Ti(H2O)6]^3+ is purple in colour whereas [Sc(H2O)6]^3+ is colourless. Write the electronic configuration of d^4 ion when Δ0 < P and when Δ0 > P.',
    explanation:
      'Discuss d-d transition of single 3d^1 electron in Ti^3+ vs 3d^0 in Sc^3+, and high-spin vs low-spin configurations.',
    markingScheme: [
      '[Ti(H2O)6]^3+ has 3d^1 (t2g^1 eg^0); absorbing green-yellow light promotes electron to eg, transmitting complementary purple colour (1 mark)',
      '[Sc(H2O)6]^3+ has 3d^0 with no d-electrons for d-d transition, hence colourless (1 mark)',
      'd^4 configuration: Δ0 < P (weak field) => t2g^3 eg^1; Δ0 > P (strong field) => t2g^4 eg^0 (1 mark)',
    ],
    modelAnswer:
      'In [Ti(H2O)6]^3+, Ti^3+ has a 3d^1 electron in t2g. Upon absorbing yellow-green visible light, this electron excites to the higher-energy eg orbital (d-d transition), making the solution appear complementary purple. Sc^3+ has a 3d^0 configuration so no d-d transition occurs, leaving [Sc(H2O)6]^3+ colourless. For a d^4 ion: when Δ0 < P (weak ligand), electrons remain unpaired giving t2g^3 eg^1; when Δ0 > P (strong ligand), pairing is favoured giving t2g^4 eg^0.',
  },
  {
    id: 'che-q29',
    number: 29,
    section: 'C',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2023',
    chapter: 'Electrochemistry',
    prompt:
      'State Kohlrausch’s Law of Independent Migration of Ions. Calculate Λ°m for acetic acid (CH3COOH) given Λ°m(HCl) = 425.9, Λ°m(NaCl) = 126.4, and Λ°m(CH3COONa) = 91.0 S cm^2 mol^-1.',
    explanation:
      'Apply Λ°m(CH3COOH) = Λ°m(CH3COONa) + Λ°m(HCl) - Λ°m(NaCl).',
    markingScheme: [
      'Statement of Kohlrausch’s Law: Limiting molar conductivity of an electrolyte equals the sum of individual limiting ionic conductivities of its cations and anions (1 mark)',
      'Expression: Λ°m(CH3COOH) = Λ°m(CH3COONa) + Λ°m(HCl) - Λ°m(NaCl) (1 mark)',
      'Calculation: 91.0 + 425.9 - 126.4 = 390.5 S cm^2 mol^-1 (1 mark)',
    ],
    modelAnswer:
      'Kohlrausch’s Law states that at infinite dilution, each ion makes a definite contribution to the molar conductivity of an electrolyte irrespective of the co-ion. Thus Λ°m(CH3COOH) = Λ°m(CH3COONa) + Λ°m(HCl) - Λ°m(NaCl) = 91.0 + 425.9 - 126.4 = 390.5 S cm^2 mol^-1.',
  },
  {
    id: 'che-q30',
    number: 30,
    section: 'C',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2025',
    chapter: 'Alcohols, Phenols & Ethers',
    prompt:
      'Write the step-by-step mechanism for the acid-catalysed dehydration of ethanol to ethene at 443 K.',
    explanation:
      'Show protonation of ethanol, loss of water forming ethyl carbocation, and deprotonation to ethene.',
    markingScheme: [
      'Step 1: Fast protonation of ethanol by H+ to form protonated alcohol (CH3CH2-OH2+) (1 mark)',
      'Step 2: Slow rate-determining loss of H2O to form ethyl carbocation (CH3CH2+) (1 mark)',
      'Step 3: Rapid elimination of a β-proton (H+) to form ethene (CH2=CH2) and regenerate H+ catalyst (1 mark)',
    ],
    modelAnswer:
      'Step 1 (Protonation): CH3CH2OH + H+ ⇌ CH3CH2-OH2+. Step 2 (Carbocation Formation, slow/RDS): CH3CH2-OH2+ -> CH3CH2+ + H2O. Step 3 (Deprotonation): CH3CH2+ -> CH2=CH2 + H+. The regenerated H+ continues the catalytic cycle.',
  },
  {
    id: 'che-q31',
    number: 31,
    section: 'D',
    type: 'subjective',
    marks: 4,
    pyqYear: 'CBSE 2025',
    chapter: 'Biomolecules',
    passage:
      'Glucose (C6H12O6) is an aldohexose that exists predominantly in cyclic pyranose forms in aqueous solution and serves as the primary cellular energy currency.',
    prompt:
      '(a) Give chemical reactions showing that glucose contains (i) a straight chain of 6 carbons and (ii) 5 hydroxyl (-OH) groups. (b) Why does glucose fail to give Schiff’s test despite having an aldehyde group? (c) Distinguish between α-D-glucose and β-D-glucose.',
    explanation:
      'Cite HI/heat -> n-hexane, acetic anhydride -> pentaacetate, cyclic hemiacetal structure, and C1 anomeric configuration.',
    markingScheme: [
      '(a)(i) Prolonged heating with HI gives n-hexane (1 mark); (ii) Acetylation with acetic anhydride gives glucose pentaacetate (1 mark)',
      '(b) The -CHO group is locked in a cyclic hemiacetal ring with the C5 -OH group (1 mark)',
      '(c) They are anomers differing in the spatial orientation of -OH at the anomeric C1 carbon (1 mark)',
    ],
    modelAnswer:
      '(a)(i) Prolonged heating of glucose with HI produces n-hexane, confirming all 6 carbons are linked in a straight chain. (ii) Treatment with acetic anhydride forms glucose pentaacetate, confirming five -OH groups. (b) Glucose does not respond to Schiff’s reagent because its aldehyde group is engaged in a cyclic hemiacetal structure with the C5-OH group. (c) α-D-glucose and β-D-glucose are C1 anomers differing only in the orientation of the -OH group at C1.',
  },
  {
    id: 'che-q32',
    number: 32,
    section: 'E',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2024',
    chapter: 'Amines & Diazonium Salts',
    prompt:
      'How will you carry out the following organic conversions (in not more than two steps each)? (i) Aniline to Fluorobenzene, (ii) Ethanoic acid to Methanamine, (iii) Nitrobenzene to Phenol, (iv) Chlorobenzene to p-Chloroaniline, (v) Ethanamide to Ethanamine.',
    explanation:
      'Apply Diazotization/Balz-Schiemann, Hoffmann Bromamide degradation, Sn/HCl reduction, and LiAlH4 reduction.',
    markingScheme: [
      '(i) Aniline + NaNO2/HCl (0–5°C) -> Benzenediazonium chloride + HBF4/Δ -> Fluorobenzene (1 mark)',
      '(ii) CH3COOH + NH3/Δ -> CH3CONH2 + Br2/NaOH (Hoffmann Bromamide) -> CH3NH2 (1 mark)',
      '(iii) Nitrobenzene + Sn/HCl -> Aniline -> NaNO2/HCl (0–5°C) + warm H2O -> Phenol (1 mark)',
      '(iv) Chlorobenzene + conc. HNO3/H2SO4 -> p-Chloronitrobenzene + Sn/HCl -> p-Chloroaniline (1 mark)',
      '(v) CH3CONH2 + LiAlH4 / H2O -> CH3CH2NH2 (1 mark)',
    ],
    modelAnswer:
      '(i) Diazotize aniline with NaNO2/HCl at 273–278 K to form C6H5N2+Cl-, then heat with HBF4 (Balz-Schiemann) -> Fluorobenzene. (ii) Heat CH3COOH with NH3 to form CH3CONH2, then apply Hoffmann bromamide (Br2 + 4NaOH) -> CH3NH2. (iii) Reduce nitrobenzene with Sn/HCl to aniline, diazotize at 0–5°C, and warm with water -> Phenol. (iv) Nitrate chlorobenzene (conc. HNO3/H2SO4) to get p-chloronitrobenzene, then reduce with Sn/HCl -> p-chloroaniline. (v) Reduce CH3CONH2 with LiAlH4 followed by hydrolysis -> CH3CH2NH2.',
  },
  {
    id: 'che-q33',
    number: 33,
    section: 'E',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2023',
    chapter: 'd- and f-Block Elements',
    prompt:
      '(a) Complete and balance the following ionic equations: (i) Cr2O7^2- + 14H+ + 6Fe^2+ -> ?, (ii) 2MnO4^- + 5C2O4^2- + 16H+ -> ?. (b) Give reasons: (i) Transition metals act as good catalysts, (ii) Cu+ is unstable in aqueous solution, (iii) Zn, Cd, and Hg are not regarded as transition elements.',
    explanation:
      'Balance dichromate/permanganate redox equations and explain d-orbital properties, disproportionation of Cu+, and full d^10 shells.',
    markingScheme: [
      '(a)(i) 2Cr^3+ + 6Fe^3+ + 7H2O (1 mark); (ii) 2Mn^2+ + 10CO2 + 8H2O (1 mark)',
      '(b)(i) Variable oxidation states and large surface area for reactant adsorption (1 mark)',
      '(b)(ii) Cu+ disproportionates (2Cu+ -> Cu^2+ + Cu) due to much higher negative hydration enthalpy of Cu^2+ (1 mark)',
      '(b)(iii) Zn, Cd, Hg have completely filled d^10 orbitals in both ground state and common +2 oxidation state (1 mark)',
    ],
    modelAnswer:
      '(a)(i) Cr2O7^2- + 14H+ + 6Fe^2+ -> 2Cr^3+ + 6Fe^3+ + 7H2O. (ii) 2MnO4^- + 5C2O4^2- + 16H+ -> 2Mn^2+ + 10CO2 + 8H2O. (b)(i) Transition metals adopt multiple oxidation states and form reactive intermediates with low activation energy. (ii) Cu+ undergoes disproportionation in water (2Cu+ -> Cu^2+ + Cu) because the highly negative hydration enthalpy of Cu^2+ more than compensates for its second ionization enthalpy. (iii) Zn, Cd, and Hg have completely filled d^10 shells in both atomic and +2 ionic states.',
  },
  {
    id: 'che-q34',
    number: 34,
    section: 'E',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE SQP 2026',
    chapter: 'Aldehydes, Ketones & Carboxylic Acids',
    prompt:
      'An organic compound (A) with molecular formula C8H8O forms an orange-red precipitate with 2,4-DNP reagent and gives a yellow precipitate on heating with I2 and NaOH. It neither reduces Tollens reagent nor decolourises bromine water. On drastic oxidation with chromic acid it gives a carboxylic acid (B) of formula C7H6O2. Identify (A) and (B) and write all chemical reactions involved.',
    explanation:
      'Deduce Acetophenone (C6H5COCH3) from positive 2,4-DNP, positive iodoform (methyl ketone), negative Tollens, and oxidation to Benzoic acid.',
    markingScheme: [
      'Identify (A) as Acetophenone (C6H5COCH3) and (B) as Benzoic acid (C6H5COOH) (2 marks)',
      'Justify: 2,4-DNP confirms carbonyl; negative Tollens rules out aldehyde; positive iodoform confirms CH3-C=O group (1.5 marks)',
      'Write balanced equations for iodoform reaction (yielding CHI3 + C6H5COONa) and chromic acid oxidation to C6H5COOH (1.5 marks)',
    ],
    modelAnswer:
      'Positive 2,4-DNP confirms a carbonyl group, while negative Tollens test indicates a ketone. Positive iodoform test (yellow CHI3 ppt with I2/NaOH) confirms a methyl ketone (-COCH3) moiety. Drastic oxidation giving C7H6O2 (Benzoic acid, B) confirms a monosubstituted benzene ring. Thus (A) is Acetophenone (C6H5COCH3) and (B) is Benzoic acid (C6H5COOH). Reactions: C6H5COCH3 + 3I2 + 4NaOH -> CHI3↓ (yellow) + C6H5COONa + 3NaI + 3H2O; C6H5COCH3 + [O] (CrO3/H+) -> C6H5COOH.',
  },
];
