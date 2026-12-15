import { StreamId } from './multiStreamData';
import {
  englishElectivePaper,
  geographyPaper,
  historyPaper,
  physicalEducationPaper,
  politicalSciencePaper,
} from './papers/artsAdapters';
import { PHYSICS_EXTRA_PYQS } from './papers/streamBanks/physicsExtra';
import { CHEMISTRY_EXTRA_PYQS } from './papers/streamBanks/chemistryExtra';
import { BIOLOGY_EXTRA_PYQS } from './papers/streamBanks/biologyExtra';
import { ACCOUNTANCY_EXTRA_PYQS } from './papers/streamBanks/accountancyExtra';
import { ECONOMICS_EXTRA_PYQS } from './papers/streamBanks/economicsExtra';
import { BUSINESS_STUDIES_EXTRA_PYQS } from './papers/streamBanks/businessStudiesExtra';
import { ENGLISH_CORE_EXTRA_PYQS } from './papers/streamBanks/englishCoreExtra';

export interface BoardPyqQuestion {
  id: string;
  number: number;
  section: string;
  type: 'mcq' | 'subjective';
  marks: number;
  pyqYear: string;
  chapter: string;
  passage?: string;
  prompt: string;
  options?: string[];
  correctOptionIndex?: number;
  explanation: string;
  markingScheme?: string[];
  modelAnswer?: string;
}

export interface BoardPyqPaper {
  id: string;
  subjectKey: string; // matches StreamSubjectDef.id
  streamId: StreamId;
  code: string;
  name: string;
  shortName: string;
  examDate: string;
  totalMarks: number;
  durationMinutes: number;
  yearSpan: string;
  generalInstructions: string[];
  questions: BoardPyqQuestion[];
}

export const PHYSICS_BOARD_PAPER: BoardPyqPaper = {
  id: 'board-sci-phy',
  subjectKey: 'phy',
  streamId: 'science',
  code: '042',
  name: 'Physics',
  shortName: 'Physics',
  examDate: '21 Feb 2027',
  totalMarks: 70,
  durationMinutes: 180,
  yearSpan: 'CBSE 2022–2026 & SQP',
  generalInstructions: [
    'All questions are compulsory across Sections A (1M MCQs), B (2M), C (3M), D (4M Case Study), and E (5M Derivations/Numericals).',
    'Use SI units in all numericals and draw clearly labelled ray/circuit diagrams wherever required.',
    'Constants: e = 1.6 × 10^-19 C, h = 6.63 × 10^-34 J·s, c = 3 × 10^8 m/s, ε0 = 8.85 × 10^-12 C^2 N^-1 m^-2.',
  ],
  questions: [
    {
      id: 'phy-q1',
      number: 1,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2025',
      chapter: 'Electric Charges & Fields',
      prompt:
        'An electric dipole of dipole moment p is placed in a uniform electric field E. The work done in rotating the dipole from its position of stable equilibrium (θ = 0°) to unstable equilibrium (θ = 180°) is:',
      options: ['pE', '2pE', 'Zero', '-2pE'],
      correctOptionIndex: 1,
      explanation:
        'Work done W = pE(cos θ1 - cos θ2) = pE(cos 0° - cos 180°) = pE(1 - (-1)) = 2pE.',
    },
    {
      id: 'phy-q2',
      number: 2,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2024',
      chapter: 'Electrostatic Potential & Capacitance',
      prompt:
        'A parallel plate air capacitor has capacitance C. If a dielectric slab of dielectric constant K and thickness d/2 is inserted between the plates (separation d), the new capacitance becomes:',
      options: ['2KC / (K + 1)', 'KC / (K + 1)', '(K + 1)C / 2', '2C / (K + 1)'],
      correctOptionIndex: 0,
      explanation:
        'C_new = ε0 A / (d - t + t/K). Putting t = d/2 gives ε0 A / (d/2 + d/(2K)) = 2KC / (K + 1).',
    },
    {
      id: 'phy-q3',
      number: 3,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2025',
      chapter: 'Current Electricity',
      prompt:
        'Two cells of emfs E1 and E2 and internal resistances r1 and r2 are connected in parallel. The equivalent emf of the combination is:',
      options: [
        '(E1r1 + E2r2) / (r1 + r2)',
        '(E1r2 + E2r1) / (r1 + r2)',
        '(E1 + E2) / 2',
        '(E1r2 - E2r1) / (r1 - r2)',
      ],
      correctOptionIndex: 1,
      explanation:
        'For cells in parallel aiding each other, E_eq / r_eq = E1/r1 + E2/r2, which simplifies to E_eq = (E1r2 + E2r1) / (r1 + r2).',
    },
    {
      id: 'phy-q4',
      number: 4,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2024',
      chapter: 'Moving Charges & Magnetism',
      prompt:
        'A charged particle enters a uniform magnetic field at an angle of 30° with the field direction. The path followed by the particle is:',
      options: ['A straight line', 'A circle', 'A parabola', 'A helix'],
      correctOptionIndex: 3,
      explanation:
        'The velocity component v cos 30° moves the charge linearly along B, while v sin 30° provides centripetal force, creating a helical trajectory.',
    },
    {
      id: 'phy-q5',
      number: 5,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2023',
      chapter: 'Alternating Current',
      prompt:
        'In a series LCR circuit at resonance, the phase difference between the applied voltage and the current is:',
      options: ['π / 2', 'π', 'Zero', 'π / 4'],
      correctOptionIndex: 2,
      explanation:
        'At resonance XL = XC, so impedance Z = R (purely resistive) and phase angle φ = tan^-1((XL - XC)/R) = 0.',
    },
    {
      id: 'phy-q6',
      number: 6,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2025',
      chapter: 'Wave Optics',
      prompt:
        'In Young’s double-slit experiment, if the entire apparatus is immersed in water (refractive index μ = 4/3), the fringe width β will:',
      options: [
        'Increase by a factor of 4/3',
        'Decrease by a factor of 3/4',
        'Remain unchanged',
        'Become zero',
      ],
      correctOptionIndex: 1,
      explanation:
        'Wavelength in water becomes λ′ = λ / μ, hence β′ = β / μ = (3/4)β.',
    },
    {
      id: 'phy-q7',
      number: 7,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2024',
      chapter: 'Dual Nature of Radiation & Matter',
      prompt:
        'An electron and a proton have the same kinetic energy. Which particle has the larger de Broglie wavelength?',
      options: [
        'Proton, because its mass is larger',
        'Electron, because its mass is smaller',
        'Both have identical de Broglie wavelengths',
        'Depends on the charge sign only',
      ],
      correctOptionIndex: 1,
      explanation:
        'λ = h / √(2mK). For identical kinetic energy K, λ ∝ 1/√m; since m_e < m_p, the electron has a larger de Broglie wavelength.',
    },
    {
      id: 'phy-q8',
      number: 8,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE SQP 2026',
      chapter: 'Semiconductor Electronics',
      prompt:
        'During the formation of a p-n junction diode, the width of the depletion layer increases when the junction is:',
      options: [
        'Forward biased',
        'Reverse biased',
        'Short-circuited',
        'Heavily doped on both sides',
      ],
      correctOptionIndex: 1,
      explanation:
        'Reverse bias pulls majority carriers away from the junction, increasing barrier potential and widening the depletion region.',
    },
    {
      id: 'phy-q9',
      number: 9,
      section: 'B',
      type: 'subjective',
      marks: 2,
      pyqYear: 'CBSE 2024',
      chapter: 'Current Electricity',
      prompt:
        'Derive the relation between current density J, conductivity σ, and electric field E inside a metallic conductor. State how relaxation time τ changes with rise in temperature.',
      explanation:
        'Combine I = n e A v_d with v_d = (e E τ) / m to obtain J = (n e^2 τ / m) E = σ E.',
      markingScheme: [
        'State drift velocity v_d = (e E τ) / m and I = n e A v_d (0.5 mark)',
        'Substitute to get J = I/A = (n e^2 τ / m) E = σ E (1 mark)',
        'State that as temperature increases, thermal agitation increases collision frequency, so relaxation time τ decreases (0.5 mark)',
      ],
      modelAnswer:
        'Current I = n e A v_d and v_d = (e E τ) / m. Therefore current density J = I / A = n e v_d = (n e^2 τ / m) E. Defining conductivity σ = n e^2 τ / m, we get the vector form J = σ E. On heating a metal, lattice ions vibrate with larger amplitude, increasing collision frequency and reducing average relaxation time τ.',
    },
    {
      id: 'phy-q10',
      number: 10,
      section: 'C',
      type: 'subjective',
      marks: 3,
      pyqYear: 'CBSE 2025',
      chapter: 'Ray Optics & Optical Instruments',
      prompt:
        'A biconvex lens of glass (μ = 1.5) has focal length 20 cm in air. Calculate its focal length when immersed in a liquid of refractive index 1.65. State whether it behaves as a converging or diverging lens in the liquid.',
      explanation:
        'Apply Lens Maker’s Formula in air and in the liquid medium and take the ratio.',
      markingScheme: [
        'Write Lens Maker’s Formula: 1/f = (μ_g/μ_m - 1)(1/R1 - 1/R2) (1 mark)',
        'Compute ratio f_l / f_a = (μ_g - 1) / (μ_g/μ_l - 1) = 0.5 / (1.5/1.65 - 1) = -5.5 (1 mark)',
        'Find f_l = -5.5 × 20 = -110 cm and conclude it behaves as a diverging (concave) lens (1 mark)',
      ],
      modelAnswer:
        'In air: 1/f_a = (1.5 - 1)(1/R1 - 1/R2) = 0.5(1/R1 - 1/R2). In liquid (μ_l = 1.65): 1/f_l = (1.5/1.65 - 1)(1/R1 - 1/R2) = (-0.15/1.65)(1/R1 - 1/R2) = (-1/11)(1/R1 - 1/R2). Dividing gives f_l / f_a = 0.5 / (-1/11) = -5.5. Hence f_l = -5.5 × 20 cm = -110 cm. Since f_l is negative, the lens acts as a diverging lens.',
    },
    {
      id: 'phy-q11',
      number: 11,
      section: 'C',
      type: 'subjective',
      marks: 3,
      pyqYear: 'CBSE 2024',
      chapter: 'Atoms & Nuclei',
      prompt:
        'Using Bohr’s postulates for the hydrogen atom, show that the radius of the nth stationary orbit is proportional to n^2 and compute the ratio of radii of the 2nd and 3rd orbits.',
      explanation:
        'Equate centripetal force to electrostatic force and apply angular momentum quantization mvr = nh / (2π).',
      markingScheme: [
        'Write mv^2/r = (1/4πε0)(e^2/r^2) and mvr = nh/(2π) (1 mark)',
        'Eliminate v to derive r_n = (ε0 h^2 n^2) / (π m e^2), proving r_n ∝ n^2 (1.5 marks)',
        'Compute r2 : r3 = 2^2 : 3^2 = 4 : 9 (0.5 mark)',
      ],
      modelAnswer:
        'From Coulomb attraction = centripetal force, mv^2/r = e^2/(4πε0 r^2). By Bohr’s quantization condition, v = nh/(2πmr). Substituting v yields m(n^2 h^2)/(4π^2 m^2 r^3) = e^2/(4πε0 r^2), giving r_n = (ε0 h^2 / π m e^2) n^2. Since all pre-factors are constants, r_n ∝ n^2. Thus r2 / r3 = 4 / 9.',
    },
    {
      id: 'phy-q12',
      number: 12,
      section: 'D',
      type: 'subjective',
      marks: 4,
      pyqYear: 'CBSE 2025',
      chapter: 'Electromagnetic Induction & AC',
      passage:
        'A step-up transformer used at a power station has 400 turns in its primary coil and 2000 turns in its secondary coil. The primary is connected to an AC source of 220 V, 50 Hz delivering 10 A.',
      prompt:
        '(a) Calculate the output voltage across the secondary coil (assuming 100% efficiency). (b) Find the secondary current. (c) Mention two major energy losses in practical transformers and how they are minimized.',
      explanation:
        'Apply transformer ratio Vs/Vp = Ns/Np = Ip/Is and state eddy current & hysteresis loss mitigation.',
      markingScheme: [
        '(a) Vs = Vp × (Ns/Np) = 220 × (2000/400) = 1100 V (1 mark)',
        '(b) Is = Ip × (Np/Ns) = 10 × (400/2000) = 2 A (1 mark)',
        '(c) Eddy current loss (minimized by laminated soft-iron core) and Hysteresis loss (minimized using soft iron with narrow hysteresis loop) (2 marks)',
      ],
      modelAnswer:
        '(a) Vs / Vp = Ns / Np => Vs = 220 × (2000/400) = 1100 V. (b) For an ideal transformer Vp Ip = Vs Is => Is = (220 × 10)/1100 = 2 A. (c) Two losses: (1) Eddy current loss — reduced by using insulated laminated iron core sheets; (2) Hysteresis loss — reduced by choosing soft iron having low retentivity and narrow hysteresis loop.',
    },
    {
      id: 'phy-q13',
      number: 13,
      section: 'E',
      type: 'subjective',
      marks: 5,
      pyqYear: 'CBSE 2025',
      chapter: 'Electric Charges & Fields',
      prompt:
        'State Gauss’s Law in electrostatics. Using Gauss’s Law, derive an expression for the electric field due to an infinitely long straight uniformly charged wire of linear charge density λ. Plot the variation of E with perpendicular distance r.',
      explanation:
        'Choose a coaxial cylindrical Gaussian surface of radius r and length l; flux only crosses the curved surface.',
      markingScheme: [
        'Statement of Gauss’s Law: ∮ E·dS = q_enclosed / ε0 (1 mark)',
        'Cylindrical Gaussian surface diagram showing E ⊥ end caps and E ∥ curved area vector (1 mark)',
        'Derivation: E(2πrl) = λl/ε0 => E = λ / (2πε0 r) (2 marks)',
        'Hyperbolic decreasing graph showing E ∝ 1/r (1 mark)',
      ],
      modelAnswer:
        'Gauss’s Law states that total electric flux through any closed surface equals 1/ε0 times the net charge enclosed. For an infinite line charge with linear density λ, construct a coaxial cylinder of radius r and length l. Flux through both flat circular ends is zero because E is perpendicular to dS. Through the curved surface, Φ = E × (2πrl). Enclosed charge q = λl. By Gauss’s Law, E(2πrl) = λl/ε0 => E = λ / (2πε0 r), directed radially outward for λ > 0. The E vs r curve is a rectangular hyperbola.',
    },
    ...PHYSICS_EXTRA_PYQS,
  ],
};

export const CHEMISTRY_BOARD_PAPER: BoardPyqPaper = {
  id: 'board-sci-che',
  subjectKey: 'che',
  streamId: 'science',
  code: '043',
  name: 'Chemistry',
  shortName: 'Chemistry',
  examDate: '27 Feb 2027',
  totalMarks: 70,
  durationMinutes: 180,
  yearSpan: 'CBSE 2022–2026 & SQP',
  generalInstructions: [
    'Covers Physical, Inorganic, and Organic Chemistry strictly per CBSE Class 12 Board 2027 syllabus.',
    'Write balanced chemical equations and IUPAC names wherever applicable.',
    'Gas constant R = 8.314 J K^-1 mol^-1, F = 96500 C mol^-1.',
  ],
  questions: [
    {
      id: 'che-q1',
      number: 1,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2025',
      chapter: 'Solutions',
      prompt:
        'Which of the following aqueous solutions will exhibit the highest boiling point elevation (assuming complete dissociation)?',
      options: ['0.1 M Glucose', '0.1 M NaCl', '0.1 M BaCl2', '0.1 M Urea'],
      correctOptionIndex: 2,
      explanation:
        'ΔTb = i Kb m. BaCl2 dissociates into 3 ions (i = 3), whereas NaCl gives i = 2 and glucose/urea give i = 1.',
    },
    {
      id: 'che-q2',
      number: 2,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2024',
      chapter: 'Electrochemistry',
      prompt:
        'On dilution of a strong electrolyte solution, its molar conductivity (Λm) increases primarily because:',
      options: [
        'Degree of dissociation rises sharply',
        'Inter-ionic attractions decrease and ionic mobility increases',
        'Number of ions per unit volume increases',
        'Specific conductivity κ increases',
      ],
      correctOptionIndex: 1,
      explanation:
        'Strong electrolytes are already completely ionized; dilution reduces inter-ionic attractions, increasing ion mobility and Λm.',
    },
    {
      id: 'che-q3',
      number: 3,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2025',
      chapter: 'Chemical Kinetics',
      prompt:
        'The unit of the rate constant k for a first-order reaction is:',
      options: ['mol L^-1 s^-1', 's^-1', 'L mol^-1 s^-1', 'L^2 mol^-2 s^-1'],
      correctOptionIndex: 1,
      explanation:
        'General unit is (mol L^-1)^(1-n) s^-1. For n = 1, the unit is simply s^-1.',
    },
    {
      id: 'che-q4',
      number: 4,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2024',
      chapter: 'd- and f-Block Elements',
      prompt:
        'Which of the following transition metal ions is colourless in aqueous solution?',
      options: ['Ti^3+ (3d^1)', 'Cu^2+ (3d^9)', 'Sc^3+ (3d^0)', 'Fe^2+ (3d^6)'],
      correctOptionIndex: 2,
      explanation:
        'Sc^3+ has an empty 3d^0 configuration, so no d-d electronic transitions can occur, making it colourless.',
    },
    {
      id: 'che-q5',
      number: 5,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2025',
      chapter: 'Coordination Compounds',
      prompt:
        'What is the IUPAC name of the coordination complex [Pt(NH3)2Cl(NO2)]?',
      options: [
        'Diamminechloridonitrito-N-platinum(II)',
        'Chloridodiamminenitroplatinum(IV)',
        'Diamminechloronitrito-O-platinate(II)',
        'Platinum(II) diamminechloronitrite',
      ],
      correctOptionIndex: 0,
      explanation:
        'Ligands are cited alphabetically: diammine, chlorido, nitrito-N. Pt oxidation state = +2 (neutral complex).',
    },
    {
      id: 'che-q6',
      number: 6,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2023',
      chapter: 'Haloalkanes & Haloarenes',
      prompt:
        'Which alkyl halide undergoes SN1 hydrolysis most rapidly in aqueous ethanol?',
      options: ['CH3-Cl', 'CH3CH2-Br', '(CH3)2CH-Br', '(CH3)3C-Br'],
      correctOptionIndex: 3,
      explanation:
        'SN1 rate depends on carbocation stability: 3° > 2° > 1°. (CH3)3C-Br forms a highly stable tertiary carbocation.',
    },
    {
      id: 'che-q7',
      number: 7,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2024',
      chapter: 'Aldehydes, Ketones & Carboxylic Acids',
      prompt:
        'Which of the following compounds does NOT undergo Aldol condensation?',
      options: ['Ethanal', 'Propanone', 'Methanal (Formaldehyde)', 'Propanal'],
      correctOptionIndex: 2,
      explanation:
        'Aldol condensation requires at least one α-hydrogen. Methanal (HCHO) lacks α-hydrogen and instead undergoes Cannizzaro reaction.',
    },
    {
      id: 'che-q8',
      number: 8,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE SQP 2026',
      chapter: 'Biomolecules',
      prompt:
        'During denaturation of a globular protein, which structural level remains intact?',
      options: ['Primary structure', 'Secondary structure', 'Tertiary structure', 'Quaternary structure'],
      correctOptionIndex: 0,
      explanation:
        'Denaturation breaks hydrogen bonds and disulphide linkages (destroying 2° and 3° structures) while peptide bonds (1° sequence) remain intact.',
    },
    {
      id: 'che-q9',
      number: 9,
      section: 'B',
      type: 'subjective',
      marks: 2,
      pyqYear: 'CBSE 2025',
      chapter: 'Amines',
      prompt:
        'Arrange the following in increasing order of basic strength in aqueous solution and justify briefly: (CH3)3N, CH3NH2, (CH3)2NH, NH3.',
      explanation:
        'In aqueous phase, basicity of methylamines balances +I inductive effect, solvation (H-bonding), and steric hindrance.',
      markingScheme: [
        'Correct increasing order: NH3 < (CH3)3N < CH3NH2 < (CH3)2NH (1 mark)',
        'Brief justification mentioning combined +I effect, hydration stability of conjugate ammonium ion, and steric hindrance in (CH3)3N (1 mark)',
      ],
      modelAnswer:
        'Increasing basicity in water: NH3 < (CH3)3N < CH3NH2 < (CH3)2NH. Although +I effect is greatest in (CH3)3N, its conjugate acid has only one N-H bond for hydrogen bonding with water and faces steric crowding. Secondary dimethylamine (CH3)2NH achieves the optimal balance of +I effect and hydration stabilization.',
    },
    {
      id: 'che-q10',
      number: 10,
      section: 'C',
      type: 'subjective',
      marks: 3,
      pyqYear: 'CBSE 2024',
      chapter: 'Electrochemistry',
      prompt:
        'Calculate the emf of the following cell at 298 K: Mg(s) | Mg^2+ (0.001 M) || Cu^2+ (0.0001 M) | Cu(s). Given E°(Mg^2+/Mg) = -2.36 V and E°(Cu^2+/Cu) = +0.34 V.',
      explanation:
        'Compute E°cell = E°cathode - E°anode and apply the Nernst equation with n = 2.',
      markingScheme: [
        'E°cell = 0.34 - (-2.36) = 2.70 V (1 mark)',
        'Write Nernst equation: Ecell = E°cell - (0.059/2) log([Mg^2+]/[Cu^2+]) (1 mark)',
        'Substitute log(0.001/0.0001) = log 10 = 1 => Ecell = 2.70 - 0.0295 = 2.6705 V (1 mark)',
      ],
      modelAnswer:
        'Cell reaction: Mg(s) + Cu^2+(aq) -> Mg^2+(aq) + Cu(s) (n = 2). E°cell = E°(Cu^2+/Cu) - E°(Mg^2+/Mg) = 0.34 - (-2.36) = 2.70 V. Using Nernst equation at 298 K: Ecell = 2.70 - (0.059/2) log(10^-3 / 10^-4) = 2.70 - 0.0295 × log(10) = 2.70 - 0.0295 = 2.67 V.',
    },
    {
      id: 'che-q11',
      number: 11,
      section: 'C',
      type: 'subjective',
      marks: 3,
      pyqYear: 'CBSE 2025',
      chapter: 'Chemical Kinetics',
      prompt:
        'A first-order reaction takes 40 minutes for 30% decomposition. Calculate its half-life (t1/2). (Given: log 10 = 1, log 7 = 0.8451)',
      explanation:
        'Use k = (2.303/t) log([R]0/[R]) with [R] = 70% of [R]0, then t1/2 = 0.693 / k.',
      markingScheme: [
        'k = (2.303 / 40) log(100 / 70) = (2.303 / 40) × 0.1549 (1.5 marks)',
        'k = 8.918 × 10^-3 min^-1 (0.5 mark)',
        't1/2 = 0.693 / (8.918 × 10^-3) = 77.7 minutes (1 mark)',
      ],
      modelAnswer:
        'For 30% decomposition, [R]0 = 100 and [R] = 70. k = (2.303 / 40) log(100/70) = (2.303 / 40)(1 - 0.8451) = (2.303 × 0.1549)/40 = 0.00892 min^-1. Half-life t1/2 = 0.693 / k = 0.693 / 0.00892 ≈ 77.7 minutes.',
    },
    {
      id: 'che-q12',
      number: 12,
      section: 'E',
      type: 'subjective',
      marks: 5,
      pyqYear: 'CBSE 2025',
      chapter: 'Aldehydes, Ketones & Alcohols',
      prompt:
        '(a) Give chemical tests to distinguish between: (i) Propanal and Propanone, (ii) Phenol and Benzoic acid. (b) Write chemical equations for: (i) Reimer-Tiemann reaction, (ii) Rosenmund reduction, (iii) Gabriel phthalimide synthesis.',
      explanation:
        'State observation-based distinguishing tests (Tollens / NaHCO3) and balanced organic named reactions.',
      markingScheme: [
        '(a)(i) Tollens reagent: Propanal forms silver mirror; Propanone gives no reaction (1 mark)',
        '(a)(ii) Aqueous NaHCO3: Benzoic acid gives brisk effervescence of CO2; Phenol does not (1 mark)',
        '(b)(i) Phenol + CHCl3 + aq. NaOH -> Salicylaldehyde (1 mark)',
        '(b)(ii) RCOCl + H2 (Pd/BaSO4) -> RCHO + HCl (1 mark)',
        '(b)(iii) Phthalimide + KOH + R-X -> N-alkylphthalimide -> Primary aliphatic amine R-NH2 (1 mark)',
      ],
      modelAnswer:
        '(a)(i) Warm with Tollens reagent ([Ag(NH3)2]+): Propanal gives a bright silver mirror; Propanone does not respond. (ii) Add saturated NaHCO3 solution: Benzoic acid liberates CO2 with brisk effervescence, whereas Phenol does not react. (b)(i) Reimer-Tiemann: Phenol + CHCl3 + aq. NaOH (340 K), followed by H+ gives Salicylaldehyde (2-hydroxybenzaldehyde). (ii) Rosenmund: Benzoyl chloride + H2 over Pd-BaSO4 gives Benzaldehyde + HCl. (iii) Gabriel phthalimide: Phthalimide + ethanolic KOH -> Potassium phthalimide + R-X -> N-alkylphthalimide; alkaline hydrolysis gives pure 1° aliphatic amine.',
    },
    ...CHEMISTRY_EXTRA_PYQS,
  ],
};

export const BIOLOGY_BOARD_PAPER: BoardPyqPaper = {
  id: 'board-sci-bio',
  subjectKey: 'bio',
  streamId: 'science',
  code: '044',
  name: 'Biology',
  shortName: 'Biology',
  examDate: '25 Mar 2027',
  totalMarks: 70,
  durationMinutes: 180,
  yearSpan: 'CBSE 2022–2026 & SQP',
  generalInstructions: [
    'Use crisp NCERT terminology and draw neat, labelled diagrams wherever applicable.',
    'Sections A (1M MCQs), B (2M), C (3M), D (4M Case Study), and E (5M Long Answer).',
  ],
  questions: [
    {
      id: 'bio-q1',
      number: 1,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2025',
      chapter: 'Sexual Reproduction in Flowering Plants',
      prompt:
        'In a typical angiosperm embryo sac at maturity, the cellular and nuclear organization is:',
      options: [
        '8-celled, 7-nucleate',
        '7-celled, 8-nucleate',
        '7-celled, 7-nucleate',
        '8-celled, 8-nucleate',
      ],
      correctOptionIndex: 1,
      explanation:
        'A mature angiosperm embryo sac has 3 antipodals, 2 synergids, 1 egg cell, and 1 large central cell containing 2 polar nuclei: 7-celled, 8-nucleate.',
    },
    {
      id: 'bio-q2',
      number: 2,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2024',
      chapter: 'Human Reproduction',
      prompt:
        'Which hormone exhibits a sharp mid-cycle surge (around Day 14) that directly induces ovulation from the Graafian follicle?',
      options: ['Progesterone', 'Luteinizing Hormone (LH)', 'Oxytocin', 'Prolactin'],
      correctOptionIndex: 1,
      explanation:
        'The LH surge reaches peak levels mid-cycle, causing rupture of the mature Graafian follicle and release of the secondary oocyte (ovulation).',
    },
    {
      id: 'bio-q3',
      number: 3,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2025',
      chapter: 'Molecular Basis of Inheritance',
      prompt:
        'In the Lac Operon of E. coli, which molecule acts as the inducer by binding to and inactivating the repressor protein?',
      options: ['Glucose', 'Allolactose / Lactose', 'RNA Polymerase', 'Tryptophan'],
      correctOptionIndex: 1,
      explanation:
        'Lactose (specifically allolactose) binds to the repressor protein encoded by the i-gene, preventing it from binding to the operator and switching transcription ON.',
    },
    {
      id: 'bio-q4',
      number: 4,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2024',
      chapter: 'Principles of Inheritance & Variation',
      prompt:
        'A colour-blind man marries a carrier woman (normal vision). What percentage of their daughters are expected to be colour-blind?',
      options: ['0%', '25%', '50%', '100%'],
      correctOptionIndex: 2,
      explanation:
        'Cross X^c Y × X X^c produces daughters X X^c (carrier, 50%) and X^c X^c (colour-blind, 50%).',
    },
    {
      id: 'bio-q5',
      number: 5,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2023',
      chapter: 'Biotechnology: Principles & Processes',
      prompt:
        'The thermostable DNA polymerase (Taq polymerase) used in PCR is isolated from:',
      options: [
        'Escherichia coli',
        'Thermus aquaticus',
        'Bacillus thuringiensis',
        'Agrobacterium tumefaciens',
      ],
      correctOptionIndex: 1,
      explanation:
        'Thermus aquaticus is a thermophilic bacterium whose Taq polymerase remains active at the 94°C denaturation step of PCR.',
    },
    {
      id: 'bio-q6',
      number: 6,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2025',
      chapter: 'Human Health & Disease',
      prompt:
        'Colostrum secreted by the mother during the initial days of lactation provides passive immunity to the newborn because it is rich in:',
      options: ['IgE antibodies', 'IgA antibodies', 'IgM antibodies', 'Interferons'],
      correctOptionIndex: 1,
      explanation:
        'Yellowish colostrum is abundant in IgA antibodies, conferring natural passive immunity to the infant.',
    },
    {
      id: 'bio-q7',
      number: 7,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2024',
      chapter: 'Biotechnology & its Applications',
      prompt:
        'In Bt cotton, the Cry protein protoxin kills bollworms only inside the insect gut because:',
      options: [
        'Acidic pH of the gut activates the toxin',
        'Alkaline pH of the insect midgut solubilizes and activates the protoxin',
        'High temperature denatures gut enzymes',
        'It blocks oxygen transport in insect blood',
      ],
      correctOptionIndex: 1,
      explanation:
        'The inactive crystalline protoxin is solubilized by the alkaline pH of the insect gut, binding to midgut epithelial cells and causing lysis.',
    },
    {
      id: 'bio-q8',
      number: 8,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE SQP 2026',
      chapter: 'Biodiversity & Conservation',
      prompt:
        'Which of the following is an example of ex-situ conservation of biodiversity?',
      options: ['Biosphere Reserve', 'Sacred Grove', 'National Park', 'Cryopreservation & Seed Bank'],
      correctOptionIndex: 3,
      explanation:
        'Cryopreservation and seed banks protect gametes/seeds outside their natural habitat (ex-situ).',
    },
    {
      id: 'bio-q9',
      number: 9,
      section: 'B',
      type: 'subjective',
      marks: 2,
      pyqYear: 'CBSE 2025',
      chapter: 'Molecular Basis of Inheritance',
      prompt:
        'State two reasons why DNA is a better genetic material than RNA for long-term storage of genetic information.',
      explanation:
        'Compare chemical stability (2′-OH absence & thymine vs uracil) and mutation rate.',
      markingScheme: [
        'DNA lacks the reactive 2′-OH group present in RNA ribose, making DNA chemically less reactive and structurally stable (1 mark)',
        'Presence of thymine instead of uracil confers extra stability and slows mutation rate compared to RNA (1 mark)',
      ],
      modelAnswer:
        '1. DNA contains deoxyribose sugar lacking the reactive 2′-OH group found in RNA, making DNA far more resistant to hydrolysis and enzymatic degradation. 2. DNA uses thymine instead of uracil, enhancing stability and lowering mutation rate so genetic information is faithfully stored across generations.',
    },
    {
      id: 'bio-q10',
      number: 10,
      section: 'C',
      type: 'subjective',
      marks: 3,
      pyqYear: 'CBSE 2024',
      chapter: 'Biotechnology: Principles & Processes',
      prompt:
        'Explain the three sequential steps of Polymerase Chain Reaction (PCR) and state the role of primers and Taq polymerase.',
      explanation:
        'Describe Denaturation (94°C), Annealing (50–60°C), and Extension (72°C).',
      markingScheme: [
        'Denaturation (~94°C): Heat separates double-stranded DNA into single templates (1 mark)',
        'Annealing (~50–60°C): Short oligonucleotide primers hybridize to complementary 3′ ends of template strands (1 mark)',
        'Extension (~72°C): Thermostable Taq polymerase synthesizes new complementary strands using dNTPs (1 mark)',
      ],
      modelAnswer:
        'PCR amplifies a target DNA segment exponentially in three cyclic steps: (1) Denaturation (~94°C) breaks H-bonds to separate dsDNA into two ssDNA templates. (2) Annealing (~55°C) allows two synthetic oligonucleotide primers to bind complementary sequences flanking the target region. (3) Extension (~72°C) uses thermostable Taq polymerase and dNTPs to extend primers in the 5′→3′ direction, doubling DNA copies each cycle.',
    },
    {
      id: 'bio-q11',
      number: 11,
      section: 'C',
      type: 'subjective',
      marks: 3,
      pyqYear: 'CBSE 2025',
      chapter: 'Organisms & Populations',
      prompt:
        'Write the Verhulst-Pearl Logistic Growth equation and define each term. Why is logistic growth considered more realistic than exponential growth in nature?',
      explanation:
        'Give dN/dt = rN((K - N)/K) and explain carrying capacity K and finite resources.',
      markingScheme: [
        'Equation: dN/dt = rN[(K - N)/K] (1 mark)',
        'Define N = population density at time t, r = intrinsic rate of natural increase, K = carrying capacity (1 mark)',
        'Explain that natural habitats have finite resources, creating competition that caps population at K (sigmoid curve) (1 mark)',
      ],
      modelAnswer:
        'Verhulst-Pearl Logistic Growth equation: dN/dt = rN[(K - N) / K], where N is population density at time t, r is intrinsic rate of natural increase, and K is carrying capacity of the habitat. It is more realistic than exponential growth because resources (food, space) in any natural ecosystem are finite, leading to competition and an S-shaped (sigmoid) asymptote at K.',
    },
    {
      id: 'bio-q12',
      number: 12,
      section: 'E',
      type: 'subjective',
      marks: 5,
      pyqYear: 'CBSE 2025',
      chapter: 'Molecular Basis of Inheritance',
      prompt:
        'Describe the Meselson and Stahl experiment (1958) that proved DNA replication is semi-conservative. How did CsCl density gradient centrifugation distinguish between heavy, hybrid, and light DNA?',
      explanation:
        'Trace 15N-labelled E. coli transferred to 14N medium across Generation I (20 min) and Generation II (40 min).',
      markingScheme: [
        'Growth of E. coli in 15NH4Cl medium for many generations until DNA was exclusively heavy (15N/15N) (1 mark)',
        'Transfer to normal 14NH4Cl medium and sampling after 20 min (Gen I) and 40 min (Gen II) (1 mark)',
        'CsCl density gradient separation: Gen I gave 100% intermediate hybrid band (15N/14N) (1.5 marks)',
        'Gen II gave 50% hybrid (15N/14N) and 50% light (14N/14N) DNA, proving semi-conservative replication (1.5 marks)',
      ],
      modelAnswer:
        'Meselson and Stahl grew E. coli in 15NH4Cl medium so all DNA became heavy (15N/15N). They then transferred cells into light 14NH4Cl medium and extracted DNA at 20-minute intervals, separating it by CsCl density-gradient centrifugation. After Generation I (20 min), DNA formed a single intermediate hybrid band (15N/14N), ruling out conservative replication. After Generation II (40 min), equal amounts of hybrid (15N/14N) and light (14N/14N) DNA appeared, conclusively proving each daughter DNA retains one parental strand (semi-conservative replication).',
    },
    ...BIOLOGY_EXTRA_PYQS,
  ],
};

export const ACCOUNTANCY_BOARD_PAPER: BoardPyqPaper = {
  id: 'board-com-acc',
  subjectKey: 'acc',
  streamId: 'commerce',
  code: '055',
  name: 'Accountancy',
  shortName: 'Accountancy',
  examDate: '23 Mar 2027',
  totalMarks: 80,
  durationMinutes: 180,
  yearSpan: 'CBSE 2022–2026 & SQP',
  generalInstructions: [
    'Part A: Accounting for Partnership Firms and Companies (60 Marks). Part B: Financial Statement Analysis (20 Marks).',
    'Show clear working notes for Goodwill, Sacrificing/Gaining Ratio, Share Forfeiture, and Cash Flow adjustments.',
  ],
  questions: [
    {
      id: 'acc-q1',
      number: 1,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2025',
      chapter: 'Partnership Fundamentals',
      prompt:
        'In the absence of a Partnership Deed, interest on a partner’s loan to the firm is allowed at the rate of:',
      options: ['6% per annum', '10% per annum', '12% per annum', 'No interest is allowed'],
      correctOptionIndex: 0,
      explanation:
        'Under the Indian Partnership Act, 1932, interest on partner’s loan is payable at 6% p.a. even in case of loss (charge against profit).',
    },
    {
      id: 'acc-q2',
      number: 2,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2024',
      chapter: 'Admission of a Partner',
      prompt:
        'A and B share profits in the ratio 3:2. C is admitted for 1/5th share which he acquires equally from A and B. The new profit-sharing ratio of A, B, and C is:',
      options: ['5 : 3 : 2', '3 : 2 : 1', '4 : 3 : 2', '6 : 4 : 2'],
      correctOptionIndex: 0,
      explanation:
        'Sacrifice by each = (1/5) × (1/2) = 1/10. A_new = 3/5 - 1/10 = 5/10; B_new = 2/5 - 1/10 = 3/10; C = 2/10 => 5 : 3 : 2.',
    },
    {
      id: 'acc-q3',
      number: 3,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2025',
      chapter: 'Dissolution of Partnership Firm',
      prompt:
        'At the time of dissolution of a partnership firm, Realisation expenses paid by a partner on behalf of the firm are credited to:',
      options: [
        'Realisation A/c',
        'Cash / Bank A/c',
        'Partner’s Capital A/c',
        'Profit & Loss A/c',
      ],
      correctOptionIndex: 2,
      explanation:
        'Entry: Realisation A/c Dr. To Partner’s Capital A/c (since the firm owes reimbursement to the partner).',
    },
    {
      id: 'acc-q4',
      number: 4,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2024',
      chapter: 'Accounting for Share Capital',
      prompt:
        'A company forfeited 500 shares of ₹10 each (₹8 called up) on which ₹5 per share was paid. What is the maximum permissible discount per share on re-issue?',
      options: ['₹2 per share', '₹3 per share', '₹5 per share', '₹8 per share'],
      correctOptionIndex: 2,
      explanation:
        'Maximum discount on reissue cannot exceed the amount forfeited (already paid towards share capital), which is ₹5 per share.',
    },
    {
      id: 'acc-q5',
      number: 5,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2025',
      chapter: 'Issue of Debentures',
      prompt:
        'When debentures are issued at a discount and are redeemable at a premium, the loss on issue of debentures is written off first from:',
      options: [
        'Capital Reserve',
        'Securities Premium (if available) and then Statement of Profit & Loss',
        'General Reserve only',
        'Debenture Redemption Reserve',
      ],
      correctOptionIndex: 1,
      explanation:
        'Per AS-16 / CBSE guidelines, Discount/Loss on Issue of Debentures is written off in the year of issue from Securities Premium first, and any balance from Statement of P&L.',
    },
    {
      id: 'acc-q6',
      number: 6,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2024',
      chapter: 'Accounting Ratios',
      prompt:
        'If Current Ratio of a firm is 2 : 1, which of the following transactions will IMPROVE (increase) the Current Ratio?',
      options: [
        'Purchase of goods on credit',
        'Payment to trade payables (creditors)',
        'Collection of cash from trade receivables',
        'Issue of short-term bills payable',
      ],
      correctOptionIndex: 1,
      explanation:
        'Paying creditors reduces both Current Assets and Current Liabilities by the same amount; when CR > 1, equal reduction increases the ratio.',
    },
    {
      id: 'acc-q7',
      number: 7,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2025',
      chapter: 'Cash Flow Statement',
      prompt:
        'Dividend paid by a manufacturing company is classified in the Cash Flow Statement (AS-3 Revised) under:',
      options: [
        'Operating Activities',
        'Investing Activities',
        'Financing Activities',
        'Cash & Cash Equivalents',
      ],
      correctOptionIndex: 2,
      explanation:
        'Dividend paid is always an outflow under Financing Activities for both financial and non-financial enterprises.',
    },
    {
      id: 'acc-q8',
      number: 8,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE SQP 2026',
      chapter: 'Financial Statements of a Company',
      prompt:
        'Under Schedule III of the Companies Act, 2013, "Calls-in-Advance" is shown in the Balance Sheet under the sub-head:',
      options: [
        'Share Capital',
        'Reserves & Surplus',
        'Other Current Liabilities',
        'Long-Term Borrowings',
      ],
      correctOptionIndex: 2,
      explanation:
        'Calls-in-Advance is shown under Current Liabilities -> Other Current Liabilities.',
    },
    {
      id: 'acc-q9',
      number: 9,
      section: 'B',
      type: 'subjective',
      marks: 3,
      pyqYear: 'CBSE 2025',
      chapter: 'Valuation of Goodwill',
      prompt:
        'A firm earned average profits of ₹3,00,000 during the last few years. The normal rate of return in a similar business is 10%. Goodwill of the firm is valued at ₹4,00,000 at 4 years’ purchase of super profit. Find the Capital Employed by the firm.',
      explanation:
        'Back-calculate Super Profit = Goodwill / 4, then Normal Profit = Average Profit - Super Profit, then Capital Employed.',
      markingScheme: [
        'Super Profit = Goodwill / 4 = ₹4,00,000 / 4 = ₹1,00,000 (1 mark)',
        'Normal Profit = Average Profit - Super Profit = ₹3,00,000 - ₹1,00,000 = ₹2,00,000 (1 mark)',
        'Capital Employed = (Normal Profit × 100) / NRR = (2,00,000 × 100) / 10 = ₹20,00,000 (1 mark)',
      ],
      modelAnswer:
        'Goodwill = Super Profit × 4 => ₹4,00,000 = Super Profit × 4 => Super Profit = ₹1,00,000. Normal Profit = Average Profit - Super Profit = ₹3,00,000 - ₹1,00,000 = ₹2,00,000. Since Normal Profit = 10% of Capital Employed, Capital Employed = ₹2,00,000 × (100/10) = ₹20,00,000.',
    },
    {
      id: 'acc-q10',
      number: 10,
      section: 'C',
      type: 'subjective',
      marks: 4,
      pyqYear: 'CBSE 2024',
      chapter: 'Accounting Ratios',
      prompt:
        'From the following data, calculate Inventory Turnover Ratio and Gross Profit Ratio: Revenue from Operations = ₹10,00,000; Gross Profit = 25% on Cost; Opening Inventory = ₹1,20,000; Closing Inventory = ₹2,00,000.',
      explanation:
        'Convert 25% on Cost into Cost of Revenue from Operations (COGS = Sales / 1.25), then compute Average Inventory.',
      markingScheme: [
        'Let COGS = x; x + 0.25x = 10,00,000 => COGS = ₹8,00,000 and Gross Profit = ₹2,00,000 (1.5 marks)',
        'Average Inventory = (1,20,000 + 2,00,000) / 2 = ₹1,60,000 (0.5 mark)',
        'Inventory Turnover Ratio = 8,00,000 / 1,60,000 = 5 times (1 mark)',
        'Gross Profit Ratio = (2,00,000 / 10,00,000) × 100 = 20% (1 mark)',
      ],
      modelAnswer:
        'Let Cost of Revenue from Operations (COGS) = x. Gross Profit = 0.25x. So 1.25x = ₹10,00,000 => COGS = ₹8,00,000 and Gross Profit = ₹2,00,000. Average Inventory = (1,20,000 + 2,00,000)/2 = ₹1,60,000. (1) Inventory Turnover Ratio = COGS / Average Inventory = 8,00,000 / 1,60,000 = 5 times. (2) Gross Profit Ratio = (2,00,000 / 10,00,000) × 100 = 20%.',
    },
    {
      id: 'acc-q11',
      number: 11,
      section: 'D',
      type: 'subjective',
      marks: 6,
      pyqYear: 'CBSE 2025',
      chapter: 'Accounting for Share Capital',
      prompt:
        'Zenith Ltd. forfeited 1,000 equity shares of ₹10 each issued at a premium of ₹2 per share (payable with allotment) for non-payment of allotment money of ₹5 per share (including premium) and first & final call of ₹3 per share. Out of these, 600 shares were re-issued at ₹8 per share as fully paid-up. Pass necessary journal entries for forfeiture, re-issue, and transfer to Capital Reserve.',
      explanation:
        'Debit Securities Premium on forfeiture because allotment (including premium) was unpaid; calculate Capital Reserve proportionately for 600 re-issued shares.',
      markingScheme: [
        'Forfeiture Entry: Share Capital Dr. ₹10,000; Securities Premium Dr. ₹2,000; To Share Forfeiture ₹4,000; To Calls-in-Arrears ₹8,000 (2 marks)',
        'Re-issue Entry: Bank A/c Dr. ₹4,800; Share Forfeiture A/c Dr. ₹1,200; To Share Capital A/c ₹6,000 (2 marks)',
        'Capital Reserve Working: Forfeited on 600 shares = 600 × ₹4 = ₹2,400; Less discount ₹1,200 = ₹1,200 (2 marks)',
      ],
      modelAnswer:
        '1. Share Capital A/c Dr. ₹10,000 | Securities Premium A/c Dr. ₹2,000 | To Share Forfeiture A/c ₹4,000 | To Calls-in-Arrears A/c ₹8,000 (Application paid = ₹12 - ₹5 - ₹3 = ₹4/share). 2. Bank A/c Dr. ₹4,800 | Share Forfeiture A/c Dr. ₹1,200 | To Share Capital A/c ₹6,000 (600 shares re-issued @ ₹8). 3. Share Forfeiture A/c Dr. ₹1,200 | To Capital Reserve A/c ₹1,200 [(₹4,000/1000 × 600) - ₹1,200 = ₹1,200].',
    },
    {
      id: 'acc-q12',
      number: 12,
      section: 'E',
      type: 'subjective',
      marks: 6,
      pyqYear: 'CBSE 2024',
      chapter: 'Cash Flow Statement',
      prompt:
        'Calculate Cash Flow from Investing Activities from the following information of Nova Ltd.: Plant & Machinery (Opening ₹8,00,000; Closing ₹10,50,000); Accumulated Depreciation (Opening ₹1,60,000; Closing ₹2,10,000). Additional Info: During the year, a machine costing ₹1,20,000 (accumulated depreciation ₹40,000) was sold for ₹65,000. Patents valued at ₹50,000 were sold at a profit of ₹10,000.',
      explanation:
        'Prepare Plant & Machinery A/c (at cost) to find Cash Purchase = ₹3,70,000, then sum investing inflows and outflows.',
      markingScheme: [
        'Plant & Machinery A/c (Cost basis): Opening ₹8,00,000 + Purchases (balancing figure ₹3,70,000) = Sale cost ₹1,20,000 + Closing ₹10,50,000 (3 marks)',
        'Inflows: Sale of Machinery +₹65,000; Sale of Patents +₹60,000 (1.5 marks)',
        'Outflow: Purchase of Machinery -₹3,70,000 => Net Cash Used in Investing Activities = (₹2,45,000) (1.5 marks)',
      ],
      modelAnswer:
        'Working Note — Plant & Machinery A/c (at Cost): Debit side: Opening Bal ₹8,00,000 + Bank (Purchases, bal. fig.) ₹3,70,000 = ₹11,70,000. Credit side: Accumulated Dep. ₹40,000 + Bank (Sale) ₹65,000 + Loss on Sale ₹15,000 + Closing Bal ₹10,50,000 = ₹11,70,000. Cash Flow from Investing Activities: Proceeds from Sale of Machinery (+₹65,000) + Proceeds from Sale of Patents (+₹60,000) - Purchase of Machinery (₹3,70,000) = Net Cash Used in Investing Activities = ₹(2,45,000).',
    },
    ...ACCOUNTANCY_EXTRA_PYQS,
  ],
};

export const ECONOMICS_BOARD_PAPER: BoardPyqPaper = {
  id: 'board-com-eco',
  subjectKey: 'eco',
  streamId: 'commerce',
  code: '030',
  name: 'Economics',
  shortName: 'Economics',
  examDate: '17 Mar 2027',
  totalMarks: 80,
  durationMinutes: 180,
  yearSpan: 'CBSE 2022–2026 & SQP',
  generalInstructions: [
    'Section A: Introductory Macroeconomics (40 Marks). Section B: Indian Economic Development (40 Marks).',
    'Support numericals with clear formulas and Indian Economy answers with NCERT milestones/years.',
  ],
  questions: [
    {
      id: 'eco-q1',
      number: 1,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2025',
      chapter: 'National Income & Related Aggregates',
      prompt:
        'Which of the following is NOT included in the estimation of National Income (NNP at FC)?',
      options: [
        'Imputed rent of owner-occupied houses',
        'Free medical facilities provided by employer',
        'Old-age pension paid by the government',
        'Brokerage paid on sale of second-hand goods',
      ],
      correctOptionIndex: 2,
      explanation:
        'Old-age pension is a unilateral transfer payment (no corresponding production of goods/services), hence excluded from National Income.',
    },
    {
      id: 'eco-q2',
      number: 2,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2024',
      chapter: 'Money & Banking',
      prompt:
        'If the Legal Reserve Ratio (LRR) is 20% and initial primary deposits are ₹1,000 crore, the total credit created by commercial banks is:',
      options: ['₹2,000 crore', '₹4,000 crore', '₹5,000 crore', '₹8,000 crore'],
      correctOptionIndex: 2,
      explanation:
        'Money Multiplier = 1 / LRR = 1 / 0.20 = 5. Total Deposits = 1,000 × 5 = ₹5,000 crore.',
    },
    {
      id: 'eco-q3',
      number: 3,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2025',
      chapter: 'Determination of Income & Employment',
      prompt:
        'If Marginal Propensity to Save (MPS) is 0.25, what is the value of the Investment Multiplier (k)?',
      options: ['2', '4', '5', '0.75'],
      correctOptionIndex: 1,
      explanation:
        'Investment Multiplier k = 1 / MPS = 1 / 0.25 = 4.',
    },
    {
      id: 'eco-q4',
      number: 4,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2024',
      chapter: 'Government Budget & the Economy',
      prompt:
        'Primary Deficit in a government budget is calculated as:',
      options: [
        'Revenue Deficit - Interest Payments',
        'Fiscal Deficit - Interest Payments',
        'Total Expenditure - Total Receipts',
        'Capital Expenditure - Borrowings',
      ],
      correctOptionIndex: 1,
      explanation:
        'Primary Deficit = Fiscal Deficit - Interest Payments, indicating borrowing requirements excluding interest obligations.',
    },
    {
      id: 'eco-q5',
      number: 5,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2023',
      chapter: 'Balance of Payments',
      prompt:
        'Foreign Direct Investment (FDI) received by India from a multinational corporation is recorded on the:',
      options: [
        'Debit side of Current Account',
        'Credit side of Current Account',
        'Credit side of Capital Account',
        'Debit side of Capital Account',
      ],
      correctOptionIndex: 2,
      explanation:
        'FDI creates a foreign liability (change in asset/liability status) and brings foreign exchange inflow, so it is credited to the Capital Account.',
    },
    {
      id: 'eco-q6',
      number: 6,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2025',
      chapter: 'Indian Economy 1950–1990',
      prompt:
        'The Karve Committee (1955) in India specifically emphasized the promotion of:',
      options: [
        'Heavy capital goods industries',
        'Village and Small-Scale Industries (SSI) for rural development',
        'Export-oriented IT parks',
        'Privatization of commercial banks',
      ],
      correctOptionIndex: 1,
      explanation:
        'The Village and Small-Scale Industries Committee (Karve Committee, 1955) highlighted the employment-generating role of SSIs.',
    },
    {
      id: 'eco-q7',
      number: 7,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2024',
      chapter: 'Economic Reforms Since 1991',
      prompt:
        'Which body replaced the General Agreement on Tariffs and Trade (GATT) in 1995 to administer multilateral trade agreements?',
      options: ['IMF', 'World Bank', 'World Trade Organization (WTO)', 'UNCTAD'],
      correctOptionIndex: 2,
      explanation:
        'The WTO was founded in 1995 as the successor organization to GATT.',
    },
    {
      id: 'eco-q8',
      number: 8,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE SQP 2026',
      chapter: 'India, China & Pakistan',
      prompt:
        'The Great Leap Forward (GLF) campaign initiated in China in 1958 primarily aimed at:',
      options: [
        'Massive industrialization on a large scale, including backyard steel furnaces and communes',
        'Introducing the One-Child Policy',
        'Establishing Special Economic Zones (SEZs)',
        'Joining the World Trade Organization',
      ],
      correctOptionIndex: 0,
      explanation:
        'China’s Great Leap Forward (1958) sought rapid industrialization and collective farming through the Commune system.',
    },
    {
      id: 'eco-q9',
      number: 9,
      section: 'B',
      type: 'subjective',
      marks: 3,
      pyqYear: 'CBSE 2025',
      chapter: 'Determination of Income & Employment',
      prompt:
        'In an economy, the Consumption Function is C = 200 + 0.75Y and Autonomous Investment I = ₹400 crore. Calculate: (a) Equilibrium level of income (Y), (b) Consumption expenditure at equilibrium.',
      explanation:
        'Use Y = C + I at equilibrium to solve for Y, then substitute back into C.',
      markingScheme: [
        'At equilibrium Y = C + I => Y = 200 + 0.75Y + 400 (1 mark)',
        '0.25Y = 600 => Y = ₹2,400 crore (1 mark)',
        'C = 200 + 0.75(2,400) = ₹2,000 crore (1 mark)',
      ],
      modelAnswer:
        '(a) At equilibrium, Y = C + I => Y = 200 + 0.75Y + 400 => 0.25Y = 600 => Y = ₹2,400 crore. (b) Equilibrium Consumption C = 200 + 0.75 × 2,400 = 200 + 1,800 = ₹2,000 crore (and Saving S = ₹400 crore = I).',
    },
    {
      id: 'eco-q10',
      number: 10,
      section: 'C',
      type: 'subjective',
      marks: 4,
      pyqYear: 'CBSE 2024',
      chapter: 'Money & Banking',
      prompt:
        'Explain how the Reserve Bank of India (RBI) uses (a) Repo Rate and (b) Open Market Operations to control Excess Demand (inflationary gap) in the economy.',
      explanation:
        'Show how raising Repo Rate and selling government securities contract money supply and aggregate demand.',
      markingScheme: [
        '(a) RBI raises Repo Rate -> borrowing becomes costlier for commercial banks -> lending rates rise -> credit creation & AD fall (2 marks)',
        '(b) RBI sells government securities in the open market -> absorbs excess liquidity from banks/public -> credit capacity & AD fall (2 marks)',
      ],
      modelAnswer:
        '(a) Repo Rate: To curb Excess Demand, the RBI increases the Repo Rate (rate at which commercial banks borrow short-term funds from RBI). This raises commercial banks’ cost of funds, prompting higher lending rates, discouraging borrowing, and reducing Aggregate Demand. (b) Open Market Operations: RBI sells government securities to commercial banks and the public, soaking up surplus cash reserves, lowering credit creation capacity, and cooling inflation.',
    },
    {
      id: 'eco-q11',
      number: 11,
      section: 'D',
      type: 'subjective',
      marks: 6,
      pyqYear: 'CBSE 2025',
      chapter: 'National Income & Related Aggregates',
      prompt:
        'Calculate National Income (NNP at FC) by the Income Method from the following data (₹ in crore): Compensation of Employees = 1,200; Operating Surplus = 800; Mixed Income of Self-Employed = 400; Net Factor Income from Abroad (NFIA) = (-) 50; Net Indirect Taxes = 150; Consumption of Fixed Capital = 100.',
      explanation:
        'NDP_FC = COE + OS + Mixed Income; then NNP_FC = NDP_FC + NFIA (NIT and Depreciation are distractors already adjusted in NDP_FC).',
      markingScheme: [
        'Formula: NDP_FC = Compensation of Employees + Operating Surplus + Mixed Income (2 marks)',
        'NDP_FC = 1,200 + 800 + 400 = ₹2,400 crore (2 marks)',
        'NNP_FC = NDP_FC + NFIA = 2,400 + (-50) = ₹2,350 crore (2 marks)',
      ],
      modelAnswer:
        'By Income Method: Domestic Income (NDP at FC) = Compensation of Employees + Operating Surplus + Mixed Income of Self-Employed = 1,200 + 800 + 400 = ₹2,400 crore. National Income (NNP at FC) = NDP at FC + NFIA = 2,400 + (-50) = ₹2,350 crore. (Depreciation and Net Indirect Taxes are not added because Income Method directly yields Net Factor Cost.)',
    },
    {
      id: 'eco-q12',
      number: 12,
      section: 'E',
      type: 'subjective',
      marks: 6,
      pyqYear: 'CBSE 2024',
      chapter: 'Rural Development & Sustainable Development',
      prompt:
        'Explain three key challenges of agricultural marketing in India and state three policy measures adopted by the government to improve it.',
      explanation:
        'Cover distress sales, middlemen/faulty weights, lack of storage; and MSP, Regulated Markets, Cooperative Marketing (e-NAM).',
      markingScheme: [
        'Three challenges: Manipulation by traders/middlemen, lack of storage facilities causing distress sale, lack of market price information (3 marks)',
        'Three measures: Regulated markets & e-NAM, Physical infrastructure (warehouses/cold storage), Assurance of Minimum Support Price (MSP) & Buffer Stocks (3 marks)',
      ],
      modelAnswer:
        'Challenges: (1) Prevalence of middlemen and faulty weighing in unregulated mandis; (2) Inadequate rural storage/cold-chain infrastructure forcing post-harvest distress sales; (3) Limited access to real-time price information. Government Measures: (1) Regulation of markets and digital integration via e-NAM for transparent pricing; (2) Creation of warehousing, rural roads, and cold storages; (3) Policy instruments like Minimum Support Price (MSP), FCI buffer stocks, and cooperative marketing (e.g., AMUL model).',
    },
    ...ECONOMICS_EXTRA_PYQS,
  ],
};

export const BUSINESS_STUDIES_BOARD_PAPER: BoardPyqPaper = {
  id: 'board-com-bst',
  subjectKey: 'bst',
  streamId: 'commerce',
  code: '054',
  name: 'Business Studies',
  shortName: 'Business St.',
  examDate: '29 Mar 2027',
  totalMarks: 80,
  durationMinutes: 180,
  yearSpan: 'CBSE 2022–2026 & SQP',
  generalInstructions: [
    'Part A: Principles and Functions of Management (50 Marks). Part B: Business Finance and Marketing (30 Marks).',
    'Quote lines from case studies accurately when identifying principles, dimensions, or concepts.',
  ],
  questions: [
    {
      id: 'bst-q1',
      number: 1,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2025',
      chapter: 'Principles of Management',
      prompt:
        'Which technique of Scientific Management by F.W. Taylor violates Henri Fayol’s principle of "Unity of Command"?',
      options: [
        'Differential Piece Wage System',
        'Functional Foremanship',
        'Standardisation and Simplification',
        'Motion Study',
      ],
      correctOptionIndex: 1,
      explanation:
        'In Functional Foremanship, each worker receives orders from 8 specialist bosses, directly contravening Fayol’s Unity of Command.',
    },
    {
      id: 'bst-q2',
      number: 2,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2024',
      chapter: 'Business Environment',
      prompt:
        'The mandatory statutory warning "Smoking is injurious to health" printed on cigarette packets illustrates which dimension of Business Environment?',
      options: ['Social Environment', 'Economic Environment', 'Legal Environment', 'Technological Environment'],
      correctOptionIndex: 2,
      explanation:
        'Statutory warnings mandated by parliamentary Acts and government court orders fall under Legal Environment.',
    },
    {
      id: 'bst-q3',
      number: 3,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2025',
      chapter: 'Organising',
      prompt:
        'Which of the following elements of delegation can NEVER be completely passed on by a manager to a subordinate?',
      options: ['Authority', 'Responsibility (operational task)', 'Accountability', 'Work allocation'],
      correctOptionIndex: 2,
      explanation:
        'Accountability (final answerability for outcomes) cannot be delegated; it flows upwards and remains with the delegating manager.',
    },
    {
      id: 'bst-q4',
      number: 4,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2024',
      chapter: 'Directing',
      prompt:
        'According to Maslow’s Need Hierarchy Theory, job security and pension plans satisfy an employee’s:',
      options: [
        'Basic Physiological Needs',
        'Safety / Security Needs',
        'Affiliation / Belonging Needs',
        'Self-Actualisation Needs',
      ],
      correctOptionIndex: 1,
      explanation:
        'Stability of income, job security, and pension plans provide protection against future physical and economic harm (Safety Needs).',
    },
    {
      id: 'bst-q5',
      number: 5,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2025',
      chapter: 'Controlling',
      prompt:
        'A 2% increase in labour cost is investigated immediately by management while a 5% rise in postal charges is ignored. Which controlling concept is being applied?',
      options: [
        'Management by Exception',
        'Critical Point Control',
        'Span of Management',
        'Unity of Direction',
      ],
      correctOptionIndex: 1,
      explanation:
        'Critical Point Control focuses managerial attention on Key Result Areas (KRAs) like production/labour cost that critically impact the entire enterprise.',
    },
    {
      id: 'bst-q6',
      number: 6,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2024',
      chapter: 'Financial Management',
      prompt:
        'Trading on Equity increases Earnings Per Share (EPS) for equity shareholders ONLY when:',
      options: [
        'Return on Investment (ROI) > Rate of Interest on Debt',
        'Return on Investment (ROI) < Rate of Interest on Debt',
        'Tax rate is zero',
        'Debt-to-Equity ratio is zero',
      ],
      correctOptionIndex: 0,
      explanation:
        'Favourable financial leverage works only when ROI exceeds the after-tax cost of debt (interest rate).',
    },
    {
      id: 'bst-q7',
      number: 7,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2025',
      chapter: 'Financial Markets',
      prompt:
        'Prohibiting insider trading and fraudulent practices in securities markets is a ________ function of SEBI.',
      options: ['Regulatory function', 'Developmental function', 'Protective function', 'Advisory function'],
      correctOptionIndex: 2,
      explanation:
        'Checking price rigging, banning insider trading, and protecting investors are Protective Functions of SEBI.',
    },
    {
      id: 'bst-q8',
      number: 8,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE SQP 2026',
      chapter: 'Consumer Protection',
      prompt:
        'Under the Consumer Protection Act, 2019, a consumer complaint where the value of goods/services paid as consideration is ₹1.5 crore shall be filed with the:',
      options: [
        'District Commission',
        'State Commission',
        'National Commission',
        'Supreme Court directly',
      ],
      correctOptionIndex: 1,
      explanation:
        'Under CPA 2019 (revised pecuniary jurisdiction): District up to ₹50 lakh (originally ₹1 cr), State above ₹50 lakh–₹2 cr (₹1–10 cr), so ₹1.5 crore goes to the State Commission.',
    },
    {
      id: 'bst-q9',
      number: 9,
      section: 'B',
      type: 'subjective',
      marks: 3,
      pyqYear: 'CBSE 2025',
      chapter: 'Staffing',
      prompt:
        'Explain any three benefits of Training to an organization.',
      explanation:
        'Mention systematic learning, higher productivity, and reduced absenteeism/employee turnover.',
      markingScheme: [
        'Systematic learning: avoids hit-and-trial waste of time and money (1 mark)',
        'Higher productivity and quality output leading to greater profitability (1 mark)',
        'Equips future managers and reduces absenteeism/employee turnover (1 mark)',
      ],
      modelAnswer:
        '1. Systematic Learning: Replaces costly hit-and-trial methods with structured skill acquisition. 2. Higher Productivity: Improves employee efficiency in both quantity and quality, raising organizational profits. 3. Reduces Turnover & Builds Future Managers: Boosts morale, lowers absenteeism, and prepares employees to step into emergency or higher-level roles.',
    },
    {
      id: 'bst-q10',
      number: 10,
      section: 'C',
      type: 'subjective',
      marks: 4,
      pyqYear: 'CBSE 2024',
      chapter: 'Financial Management',
      passage:
        'Apex Industries Ltd. requires ₹50 lakh to expand its plant. It has two options: Plan X — Issue 5,00,000 equity shares of ₹10 each; Plan Y — Issue 3,00,000 equity shares of ₹10 each and raise ₹20 lakh via 10% Debentures. Expected EBIT is ₹10,00,000 and Tax Rate is 30%.',
      prompt:
        'Calculate the Earnings Per Share (EPS) under both Plan X and Plan Y and advise which financing plan shareholders should prefer.',
      explanation:
        'Compute ROI = 10L / 50L = 20% (> 10% interest rate), confirming Plan Y yields higher EPS via Trading on Equity.',
      markingScheme: [
        'Plan X: EBT = ₹10,00,000; Tax (30%) = ₹3,00,000; EAT = ₹7,00,000; EPS = 7,00,000 / 5,00,000 = ₹1.40 (1.5 marks)',
        'Plan Y: EBIT ₹10,00,000 - Interest ₹2,00,000 = EBT ₹8,00,000; Tax ₹2,40,000; EAT ₹5,60,000; EPS = 5,60,000 / 3,00,000 = ₹1.87 (1.5 marks)',
        'Recommendation: Choose Plan Y because ROI (20%) > Cost of Debt (10%), yielding favourable Trading on Equity (1 mark)',
      ],
      modelAnswer:
        'Plan X (All Equity): EBIT = ₹10,00,000; Less Tax (30%) = ₹3,00,000; EAT = ₹7,00,000. EPS = ₹7,00,000 / 5,00,000 = ₹1.40. Plan Y (Equity + Debt): EBIT = ₹10,00,000; Less Interest (10% of ₹20L) = ₹2,00,000; EBT = ₹8,00,000; Less Tax (30%) = ₹2,40,000; EAT = ₹5,60,000. EPS = ₹5,60,000 / 3,00,000 = ₹1.87. Advice: Prefer Plan Y since ROI (20%) exceeds the 10% interest rate, boosting EPS through Trading on Equity.',
    },
    {
      id: 'bst-q11',
      number: 11,
      section: 'E',
      type: 'subjective',
      marks: 6,
      pyqYear: 'CBSE 2025',
      chapter: 'Marketing Management',
      prompt:
        'Explain any four factors affecting the determination of the price of a product or service in a competitive market.',
      explanation:
        'Cover Product Cost, Utility & Demand (elasticity), Extent of Competition, and Government/Legal Regulations.',
      markingScheme: [
        '1. Product Cost (Fixed, Variable & Semi-variable costs set the price floor) (1.5 marks)',
        '2. Utility and Demand (Price elasticity sets the upper ceiling buyers will pay) (1.5 marks)',
        '3. Extent of Competition in the Market (high competition limits pricing freedom) (1.5 marks)',
        '4. Government and Legal Regulations / Pricing Objectives (price caps on essential goods) (1.5 marks)',
      ],
      modelAnswer:
        '1. Product Cost: Total fixed, variable, and semi-variable costs determine the minimum floor price below which a firm cannot sustain operations. 2. Utility and Demand: Perceived buyer utility sets the price ceiling; inelastic demand allows higher pricing, whereas elastic demand requires competitive pricing. 3. Extent of Competition: Under intense competition, firms price close to rivals; lower competition permits pricing flexibility. 4. Government & Legal Regulations: To protect public interest, governments may regulate prices of essential commodities such as life-saving drugs.',
    },
    ...BUSINESS_STUDIES_EXTRA_PYQS,
  ],
};

export const ENGLISH_CORE_BOARD_PAPER: BoardPyqPaper = {
  id: 'board-eng-core',
  subjectKey: 'eng',
  streamId: 'science',
  code: '301',
  name: 'English Core',
  shortName: 'English Core',
  examDate: '05 Mar 2027',
  totalMarks: 80,
  durationMinutes: 180,
  yearSpan: 'CBSE 2022–2026 & SQP',
  generalInstructions: [
    'Section A: Reading Skills (22M). Section B: Creative Writing Skills (18M). Section C: Literature — Flamingo & Vistas (40M).',
    'Strictly observe CBSE word limits (50 words for Notice/Invitation, 120–150 words for Letters/Articles/Long Answers).',
  ],
  questions: [
    {
      id: 'engc-q1',
      number: 1,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2025',
      chapter: 'Flamingo — The Last Lesson',
      prompt:
        'Why did M. Hamel wear his special green coat, frilled shirt, and black silk cap on the day of the last lesson?',
      options: [
        'It was the annual school inspection day',
        'In honour of his final French lesson after forty years of faithful service',
        'To celebrate the Prussian victory',
        'Because Franz arrived early to school',
      ],
      correctOptionIndex: 1,
      explanation:
        'M. Hamel wore his ceremonial attire to honour his very last French lesson before German replaced French in Alsace schools.',
    },
    {
      id: 'engc-q2',
      number: 2,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2024',
      chapter: 'Flamingo — Keeping Quiet',
      prompt:
        'In Pablo Neruda’s poem "Keeping Quiet", the phrase "without rush, without engines" evokes:',
      options: [
        'Industrial bankruptcy and total inactivity',
        'A sudden, unified moment of calm introspection free from mechanical haste',
        'Permanent abandonment of technology',
        'Preparations for a green war',
      ],
      correctOptionIndex: 1,
      explanation:
        'Neruda calls for a brief pause from frantic mechanization so humanity can experience quiet togetherness and self-reflection.',
    },
    {
      id: 'engc-q3',
      number: 3,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2025',
      chapter: 'Flamingo — Indigo',
      prompt:
        'Why did Gandhiji agree to a 25% refund from the British planters in Champaran instead of insisting on 50%?',
      options: [
        'He wanted to close the inquiry hurriedly',
        'The amount of refund mattered less than breaking the planters’ prestige and empowering peasants to realize their rights',
        'The Lieutenant-Governor threatened arrest',
        'The lawyers refused to support him further',
      ],
      correctOptionIndex: 1,
      explanation:
        'Gandhiji explained that forcing planters to surrender part of their money and prestige taught sharecroppers courage and that they had rights and defenders.',
    },
    {
      id: 'engc-q4',
      number: 4,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2024',
      chapter: 'Vistas — The Third Level',
      prompt:
        'For Charley in "The Third Level", Galesburg of 1894 symbolizes:',
      options: [
        'A real subway tunnel built under Grand Central',
        'A nostalgic refuge from the insecurity, fear, and war-anxiety of modern life',
        'A lucrative stamp-collecting business opportunity',
        'Sam’s plan to leave psychiatry',
      ],
      correctOptionIndex: 1,
      explanation:
        'Galesburg (1894) represents pre-war peace, leisure, and psychological escape from modern urban stress.',
    },
    {
      id: 'engc-q5',
      number: 5,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE 2025',
      chapter: 'Vistas — On the Face of It',
      prompt:
        'How does Mr. Lamb transform Derry’s attitude toward his acid-scarred face?',
      options: [
        'By advising him to undergo plastic surgery immediately',
        'By treating him without pity and showing him that weeds and flowers both have life and worth',
        'By telling him to isolate himself in the garden permanently',
        'By scolding Derry’s mother',
      ],
      correctOptionIndex: 1,
      explanation:
        'Mr. Lamb accepts Derry naturally without sympathy or revulsion, teaching him to stop letting others’ stares define his identity.',
    },
    {
      id: 'engc-q6',
      number: 6,
      section: 'A',
      type: 'mcq',
      marks: 1,
      pyqYear: 'CBSE SQP 2026',
      chapter: 'Creative Writing — Notice & Letters',
      prompt:
        'Which of the following is MANDATORY in a CBSE Class 12 Formal Notice (4 Marks)?',
      options: [
        'Enclosing the entire notice inside a neat rectangular box within ~50 words',
        'Using first-person pronouns like "I" and "my"',
        'Writing a 150-word narrative introduction',
        'Omitting the issuing authority’s designation',
      ],
      correctOptionIndex: 0,
      explanation:
        'CBSE Notice Marking Scheme awards 1 full mark for Format: Name of Institution, NOTICE heading, Date, Catchy Title, Content (What/When/Where/Who), Name & Designation, all enclosed inside a box (~50 words).',
    },
    {
      id: 'engc-q7',
      number: 7,
      section: 'B',
      type: 'subjective',
      marks: 4,
      pyqYear: 'CBSE 2025',
      chapter: 'Creative Writing — Notice Writing',
      prompt:
        'You are Aarav/Ananya, Secretary of the Science & Commerce Club, Sunrise Public School, Pune. Draft a notice in about 50 words inviting Class 11 and 12 students to register for an Inter-School Innovation & Financial Literacy Symposium.',
      explanation:
        'Follow strict CBSE Notice format: Box, Organization Name, NOTICE, Date, Heading, 5Ws, Signature/Designation.',
      markingScheme: [
        'Format (Box + Institution Name + NOTICE + Date + Heading + Name & Designation) (1 mark)',
        'Content (Event name, target students, date/time/venue, registration deadline & contact) (2 marks)',
        'Accuracy of spelling, grammar & 50-word conciseness (1 mark)',
      ],
      modelAnswer:
        '[BOX]\nSUNRISE PUBLIC SCHOOL, PUNE\nNOTICE\n15 December 2026\nINTER-SCHOOL INNOVATION & FINANCIAL LITERACY SYMPOSIUM\nStudents of Classes XI and XII are informed that the Science & Commerce Club is hosting an Inter-School Symposium on 12 January 2027 from 9:30 a.m. to 1:30 p.m. in the School Auditorium. Interested participants must register their names with the undersigned by 22 December 2026.\nAnanya\nSecretary, Science & Commerce Club',
    },
    {
      id: 'engc-q8',
      number: 8,
      section: 'C',
      type: 'subjective',
      marks: 5,
      pyqYear: 'CBSE 2025',
      chapter: 'Flamingo — Deep Water & The Rattrap',
      prompt:
        'Both Douglas in "Deep Water" and the peddler in "The Rattrap" undergo profound inner transformation. Compare how persistent willpower transforms Douglas while unconditional compassion transforms the peddler. (120–150 words)',
      explanation:
        'Draw an explicit thematic parallel citing concrete textual evidence from both chapters.',
      markingScheme: [
        'Douglas: Childhood near-drowning trauma -> hired instructor -> systematic drill -> tested himself alone at Lake Wentworth -> conquered terror (2 marks)',
        'Peddler: Cynical view of world as a rattrap -> Edla Willmansson’s dignified kindness -> returned stolen 30 kronor and signed as Captain von Stahle (2 marks)',
        'Cohesive comparative synthesis & accurate language within 120–150 words (1 mark)',
      ],
      modelAnswer:
        'William Douglas and the rattrap peddler both overcome debilitating inner prisons, though through contrasting catalysts. Douglas is paralysed by an acute hydrophobia triggered at the YMCA pool. He defeats fear through disciplined self-effort: hiring an instructor, mastering breathing and strokes piece by piece, and finally swimming across Lake Wentworth until every residual vestige of terror dissolves. Conversely, the peddler is trapped in cynicism and petty theft until Edla Willmansson treats him with unconditional respect even after discovering his deception. Her humane empathy awakens his dormant conscience, prompting him to return the crofter’s thirty kronor and elevate himself to the dignity of "Captain von Stahle". Together, the texts reveal that while determination conquers fear, compassion redeems character.',
    },
    {
      id: 'engc-q9',
      number: 9,
      section: 'C',
      type: 'subjective',
      marks: 5,
      pyqYear: 'CBSE 2024',
      chapter: 'Vistas — The Enemy',
      prompt:
        'How does Dr. Sadao Hoki resolve the intense conflict between his patriotic duty as a Japanese citizen and his ethical duty as a physician in Pearl S. Buck’s "The Enemy"? (120–150 words)',
      explanation:
        'Trace Dr. Sadao’s medical decision, risk to his household, reporting to the General, and final humane escape plan.',
      markingScheme: [
        'Ethical conflict: Wounded American POW washed ashore during WWII vs. Hippocratic Oath to save life (1.5 marks)',
        'Action: Operates skilfully on Tom despite servants leaving, informs the General to remain loyal (1.5 marks)',
        'Resolution: When assassins fail to arrive, equips Tom with boat, food, and flashlight to escape safely—upholding humanity above hatred (2 marks)',
      ],
      modelAnswer:
        'Dr. Sadao faces an agonizing moral dilemma when a critically wounded American prisoner of war washes onto his doorstep during World War II. As a Japanese citizen, sheltering an enemy risks treason; yet as a trained surgeon, letting a dying man perish violates his deepest professional creed. Sadao honours his Hippocratic duty first—operating skilfully with Hana’s help even after their servants walk out in protest. To reconcile his civic loyalty, he candidly informs the ailing General, who promises private assassins. After three sleepless nights pass without them, Sadao chooses universal humanity over wartime hatred: he furnishes Tom with a boat, food, clothing, and a flashlight to reach a Korean vessel, saving both his conscience and his honour.',
    },
    ...ENGLISH_CORE_EXTRA_PYQS,
  ],
};

function getCommerceEnglishPaper(): BoardPyqPaper {
  return {
    ...ENGLISH_CORE_BOARD_PAPER,
    id: 'board-com-eng',
    streamId: 'commerce',
  };
}

function getStreamPePaper(streamId: StreamId): BoardPyqPaper {
  return {
    ...physicalEducationPaper,
    id: `board-${streamId}-pe`,
    subjectKey: 'pe',
    streamId,
  };
}

export const BOARD_PYQ_PAPERS_BY_STREAM: Record<StreamId, BoardPyqPaper[]> = {
  arts: [
    getStreamPePaper('arts'),
    geographyPaper,
    englishElectivePaper,
    politicalSciencePaper,
    historyPaper,
  ],
  commerce: [
    ACCOUNTANCY_BOARD_PAPER,
    ECONOMICS_BOARD_PAPER,
    BUSINESS_STUDIES_BOARD_PAPER,
    getCommerceEnglishPaper(),
    getStreamPePaper('commerce'),
  ],
  science: [
    PHYSICS_BOARD_PAPER,
    CHEMISTRY_BOARD_PAPER,
    BIOLOGY_BOARD_PAPER,
    ENGLISH_CORE_BOARD_PAPER,
    getStreamPePaper('science'),
  ],
};
