import { BoardPyqQuestion } from '../../commerceSciencePapers';

export const PHYSICS_EXTRA_PYQS: BoardPyqQuestion[] = [
  // 12 Additional Section A MCQs (Q14..Q25)
  {
    id: 'phy-q14',
    number: 14,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2023',
    chapter: 'Electric Charges & Fields',
    prompt:
      'Two point charges +4q and +q are separated by distance r. A third charge Q placed on the line joining them is in equilibrium at a distance from +4q equal to:',
    options: ['r / 3', '2r / 3', 'r / 2', '3r / 4'],
    correctOptionIndex: 1,
    explanation:
      'For zero net force, 4q / x^2 = q / (r - x)^2 => 2 / x = 1 / (r - x) => 2r - 2x = x => x = 2r / 3.',
  },
  {
    id: 'phy-q15',
    number: 15,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2025',
    chapter: 'Electrostatic Potential & Capacitance',
    prompt:
      'The electric potential at any point on the equatorial plane of a short electric dipole is:',
    options: ['Maximum', 'Zero', 'Proportional to 1/r^2', 'Proportional to 1/r'],
    correctOptionIndex: 1,
    explanation:
      'Every point on the equatorial plane is equidistant from +q and -q, so V = kq/r + k(-q)/r = 0.',
  },
  {
    id: 'phy-q16',
    number: 16,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2024',
    chapter: 'Current Electricity',
    prompt:
      'Kirchhoff’s junction rule and loop rule are direct consequences of conservation of ________ and ________ respectively.',
    options: [
      'Energy; Charge',
      'Charge; Energy',
      'Momentum; Charge',
      'Charge; Momentum',
    ],
    correctOptionIndex: 1,
    explanation:
      'Junction rule (ΣI = 0) expresses conservation of electric charge; loop rule (ΣΔV = 0) expresses conservation of electrostatic energy.',
  },
  {
    id: 'phy-q17',
    number: 17,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2022',
    chapter: 'Moving Charges & Magnetism',
    prompt:
      'Two long straight parallel wires carry equal currents I in the same direction separated by distance d. The magnetic force between them is:',
    options: [
      'Repulsive and proportional to 1/d^2',
      'Attractive and proportional to 1/d',
      'Zero',
      'Repulsive and proportional to 1/d',
    ],
    correctOptionIndex: 1,
    explanation:
      'Parallel currents attract with force per unit length F/l = (μ0 I^2) / (2π d), which is inversely proportional to d.',
  },
  {
    id: 'phy-q18',
    number: 18,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2025',
    chapter: 'Magnetism & Matter',
    prompt:
      'A diamagnetic substance placed in a non-uniform magnetic field tends to move:',
    options: [
      'From weaker to stronger field region',
      'From stronger to weaker field region',
      'Perpendicular to the field lines',
      'It experiences no force at all',
    ],
    correctOptionIndex: 1,
    explanation:
      'Diamagnetic materials are weakly repelled by magnetic fields and therefore move from stronger to weaker field regions.',
  },
  {
    id: 'phy-q19',
    number: 19,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2024',
    chapter: 'Electromagnetic Induction',
    prompt:
      'Lenz’s law is a direct consequence of the law of conservation of:',
    options: ['Charge', 'Angular momentum', 'Energy', 'Magnetic flux'],
    correctOptionIndex: 2,
    explanation:
      'Induced emf opposes the change producing it; mechanical work done against this opposing force converts into electrical energy.',
  },
  {
    id: 'phy-q20',
    number: 20,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2023',
    chapter: 'Electromagnetic Waves',
    prompt:
      'Which electromagnetic waves are used in LASIK eye surgery and water purification due to their high photon energy and germicidal action?',
    options: ['Microwaves', 'Infrared waves', 'Ultraviolet (UV) rays', 'Radio waves'],
    correctOptionIndex: 2,
    explanation:
      'UV rays can be focused into very narrow beams for high-precision LASIK surgery and kill germs in water purifiers.',
  },
  {
    id: 'phy-q21',
    number: 21,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2025',
    chapter: 'Ray Optics & Optical Instruments',
    prompt:
      'Total Internal Reflection (TIR) occurs only when light travels from:',
    options: [
      'Rarer to denser medium with i < ic',
      'Denser to rarer medium with i > ic',
      'Denser to rarer medium with i < ic',
      'Rarer to denser medium with i = 90°',
    ],
    correctOptionIndex: 1,
    explanation:
      'TIR requires propagation from optically denser to optically rarer medium at an angle of incidence exceeding the critical angle ic.',
  },
  {
    id: 'phy-q22',
    number: 22,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2024',
    chapter: 'Wave Optics',
    prompt:
      'In single-slit Fraunhofer diffraction of width a using light of wavelength λ, the angular width of the central maximum is:',
    options: ['λ / a', '2λ / a', 'λ / (2a)', 'a / λ'],
    correctOptionIndex: 1,
    explanation:
      'First minima lie at θ = ±λ/a on either side of the central peak, giving total angular width 2θ = 2λ/a.',
  },
  {
    id: 'phy-q23',
    number: 23,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2023',
    chapter: 'Dual Nature of Radiation & Matter',
    prompt:
      'In photoelectric emission, doubling the intensity of incident monochromatic light (above threshold frequency) causes:',
    options: [
      'Stopping potential to double',
      'Maximum kinetic energy to double',
      'Photoelectric saturation current to double',
      'Threshold frequency to halve',
    ],
    correctOptionIndex: 2,
    explanation:
      'Higher intensity delivers proportionally more photons per second, doubling photoelectron emission rate (saturation current) without changing maximum KE.',
  },
  {
    id: 'phy-q24',
    number: 24,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2025',
    chapter: 'Atoms & Nuclei',
    prompt:
      'The ratio of nuclear density of a Carbon-12 nucleus to that of a Gold-197 nucleus is approximately:',
    options: ['12 : 197', '1 : 1', '197 : 12', '(12/197)^(1/3)'],
    correctOptionIndex: 1,
    explanation:
      'Since R = R0 A^(1/3), nuclear volume ∝ A and mass ∝ A, making nuclear density virtually independent of mass number A (ratio 1 : 1).',
  },
  {
    id: 'phy-q25',
    number: 25,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE SQP 2026',
    chapter: 'Semiconductor Electronics',
    prompt:
      'In a full-wave rectifier fed with a 50 Hz AC mains supply, the fundamental ripple frequency of the pulsating DC output is:',
    options: ['25 Hz', '50 Hz', '100 Hz', '200 Hz'],
    correctOptionIndex: 2,
    explanation:
      'Both positive and negative half-cycles are rectified into unidirectional pulses, doubling the fundamental output frequency to 2 × 50 = 100 Hz.',
  },
  // 9 Additional Subjective / Numerical / Derivation / Case-Study PYQs (Q26..Q34)
  {
    id: 'phy-q26',
    number: 26,
    section: 'B',
    type: 'subjective',
    marks: 2,
    pyqYear: 'CBSE 2023',
    chapter: 'Electrostatic Potential & Capacitance',
    prompt:
      'A 12 pF capacitor is connected to a 50 V battery. How much electrostatic energy is stored in the capacitor? If it is disconnected and connected across an identical uncharged 12 pF capacitor, find the energy lost.',
    explanation:
      'Compute initial energy U1 = ½ C V^2; sharing charge halves voltage to V/2 across total 2C, halving total stored energy.',
    markingScheme: [
      'Initial energy U1 = ½ × 12×10^-12 × 50^2 = 1.5 × 10^-8 J (1 mark)',
      'Common potential Vc = 25 V; Final energy U2 = ½ (24×10^-12)(25^2) = 0.75 × 10^-8 J; Energy lost = 0.75 × 10^-8 J (1 mark)',
    ],
    modelAnswer:
      'Initial stored energy U1 = ½ C V^2 = ½ × 12×10^-12 × 2500 = 1.5 × 10^-8 J. When connected to an identical uncharged capacitor, charge divides equally so common potential Vc = 25 V and C_eq = 24 pF. Final energy U2 = ½ × 24×10^-12 × 625 = 0.75 × 10^-8 J. Energy lost (as heat/sparking) = U1 - U2 = 0.75 × 10^-8 J.',
  },
  {
    id: 'phy-q27',
    number: 27,
    section: 'B',
    type: 'subjective',
    marks: 2,
    pyqYear: 'CBSE 2024',
    chapter: 'Electromagnetic Waves',
    prompt:
      'An electromagnetic wave travels in vacuum along the +x direction with electric field E_y = 60 sin(0.5×10^3 x - 1.5×10^11 t) V/m. Find (a) wavelength λ and (b) amplitude and direction of the associated magnetic field B.',
    explanation:
      'Match with E = E0 sin(kx - ωt), use λ = 2π/k, B0 = E0/c, and E × B along propagation (+x).',
    markingScheme: [
      '(a) k = 500 m^-1 => λ = 2π / 500 = 1.256 × 10^-2 m = 1.26 cm (1 mark)',
      '(b) B0 = E0 / c = 60 / (3×10^8) = 2 × 10^-7 T directed along +z axis (1 mark)',
    ],
    modelAnswer:
      '(a) Comparing with E_y = E0 sin(kx - ωt), propagation constant k = 0.5 × 10^3 = 500 m^-1. Wavelength λ = 2π / k = 6.28 / 500 = 1.26 × 10^-2 m. (b) Magnetic field amplitude B0 = E0 / c = 60 / (3 × 10^8) = 2 × 10^-7 T. Since propagation is along +x and E along +y, B oscillates along +z direction.',
  },
  {
    id: 'phy-q28',
    number: 28,
    section: 'C',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2025',
    chapter: 'Moving Charges & Magnetism',
    prompt:
      'State Biot-Savart Law in vector form. Using it, derive the magnetic field at the centre of a circular loop of radius R carrying steady current I.',
    explanation:
      'Integrate dB = (μ0/4π) (I dl × r̂)/r^2 around the full circumference 2πR where dl ⊥ r.',
    markingScheme: [
      'Vector form: dB = (μ0 / 4π) · [I (dl × r) / r^3] (1 mark)',
      'For circular loop, angle between dl and r is 90°, so dB = (μ0 I dl) / (4π R^2) (1 mark)',
      'Integrate around 2πR: B = (μ0 I / 4π R^2)(2πR) = μ0 I / (2R) (1 mark)',
    ],
    modelAnswer:
      'Biot-Savart Law: dB = (μ0 / 4π) · [I (dl × r̂) / r^2]. For every current element dl on a circular loop of radius R, dl is perpendicular to radius vector r (sin 90° = 1), and every element produces dB along the same axial direction. Integrating over the entire loop: B = ∫ (μ0 I dl)/(4π R^2) = (μ0 I / 4π R^2) × (2πR) = μ0 I / (2R).',
  },
  {
    id: 'phy-q29',
    number: 29,
    section: 'C',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2023',
    chapter: 'Alternating Current',
    prompt:
      'A series LCR circuit with R = 20 Ω, L = 1.5 H, and C = 35 μF is connected to a variable-frequency 200 V AC supply. Calculate (a) the resonant angular frequency ω0 and (b) the RMS current and average power dissipated at resonance.',
    explanation:
      'Use ω0 = 1/√(LC), at resonance Z = R so I_rms = V/R and P = V I_rms.',
    markingScheme: [
      '(a) ω0 = 1 / √(1.5 × 35 × 10^-6) = 138 rad/s (1 mark)',
      '(b) At resonance Z = R = 20 Ω => I_rms = 200 / 20 = 10 A (1 mark)',
      'Average power P = I_rms^2 R = 10^2 × 20 = 2000 W (1 mark)',
    ],
    modelAnswer:
      '(a) Resonant angular frequency ω0 = 1 / √(LC) = 1 / √(1.5 × 35 × 10^-6) = 1 / √(52.5 × 10^-6) ≈ 138 rad/s. (b) At resonance XL = XC, hence impedance Z = R = 20 Ω. RMS current I_rms = V_rms / R = 200 / 20 = 10 A. Average power transferred P = V_rms I_rms cos 0° = 200 × 10 = 2000 W.',
  },
  {
    id: 'phy-q30',
    number: 30,
    section: 'C',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2024',
    chapter: 'Dual Nature of Radiation & Matter',
    prompt:
      'Write Einstein’s photoelectric equation. Explain two experimental features of the photoelectric effect that cannot be explained by the classical wave theory of light.',
    explanation:
      'State K_max = hν - φ0 and explain threshold frequency and instantaneous emission.',
    markingScheme: [
      'Einstein’s equation: K_max = e V0 = hν - φ0 (1 mark)',
      'Feature 1: Existence of threshold frequency ν0 below which no emission occurs regardless of intensity (1 mark)',
      'Feature 2: Instantaneous emission (~10^-9 s) and dependence of K_max solely on frequency, not intensity (1 mark)',
    ],
    modelAnswer:
      'Einstein’s photoelectric equation: K_max = hν - φ0, where φ0 = hν0 is the work function. Classical wave theory fails to explain: (1) Threshold Frequency — wave theory predicts any frequency should eject electrons if intensity is high enough, yet below ν0 zero electrons are emitted; (2) Instantaneous Emission — wave energy spread over a wavefront would take hours to accumulate on one electron, whereas photon-electron collisions transfer energy instantaneously.',
  },
  {
    id: 'phy-q31',
    number: 31,
    section: 'D',
    type: 'subjective',
    marks: 4,
    pyqYear: 'CBSE 2024',
    chapter: 'Semiconductor Electronics',
    passage:
      'A p-n junction diode is the building block of modern power supplies. When connected across an AC transformer with a centre-tap and a second diode, it converts bidirectional AC into pulsating DC.',
    prompt:
      '(a) Draw/describe the circuit working of a full-wave rectifier during both half-cycles of AC. (b) State the role of a capacitor filter connected parallel to the load resistor.',
    explanation:
      'Explain alternate forward biasing of D1 and D2 in positive/negative half-cycles and capacitor charging/discharging smoothing.',
    markingScheme: [
      '(a) Positive half-cycle: D1 forward biased (conducts), D2 reverse biased; Negative half-cycle: D2 forward biased (conducts), D1 reverse biased (2 marks)',
      'Current flows through load resistor RL in the same direction during both half-cycles (1 mark)',
      '(b) Capacitor charges to peak voltage and discharges slowly through RL during dips, smoothing AC ripples into steady DC (1 mark)',
    ],
    modelAnswer:
      '(a) In a centre-tap full-wave rectifier, during the positive half-cycle end A is positive and B is negative: diode D1 is forward biased and conducts through RL while D2 is reverse biased. During the negative half-cycle polarity reverses: D2 conducts while D1 blocks, driving current through RL in the exact same direction. (b) A shunt capacitor filter charges rapidly to peak voltage and discharges slowly across RL when input falls, drastically suppressing AC ripples.',
  },
  {
    id: 'phy-q32',
    number: 32,
    section: 'E',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2025',
    chapter: 'Wave Optics',
    prompt:
      '(a) Using Huygens’ wave theory, verify Snell’s Law of refraction when a plane wavefront travels from a rarer medium (speed v1) into a denser medium (speed v2). (b) What happens to the frequency and wavelength of light during refraction?',
    explanation:
      'Construct incident wavefront AB and refracted wavefront EC in time τ = BC/v1 = AE/v2.',
    markingScheme: [
      'Neat wavefront geometry diagram with angles i and r marked (1.5 marks)',
      'sin i = BC / AC = v1 τ / AC and sin r = AE / AC = v2 τ / AC (1.5 marks)',
      'Divide to get sin i / sin r = v1 / v2 = n2 / n1 (Snell’s Law) (1 mark)',
      '(b) Frequency remains unchanged; wavelength decreases in the denser medium (λ2 = λ1 / n) (1 mark)',
    ],
    modelAnswer:
      '(a) Let plane wavefront AB strike interface PP′ at angle i. While edge B travels distance BC = v1 τ in medium 1 to reach C, secondary wavelet from A expands to radius AE = v2 τ in medium 2. Tangent CE is the refracted wavefront making angle r with PP′. From right triangles ABC and AEC: sin i = v1 τ / AC and sin r = v2 τ / AC. Dividing gives sin i / sin r = v1 / v2 = n2 / n1, verifying Snell’s Law. (b) Frequency depends only on the source and stays constant; speed and wavelength both decrease by factor n.',
  },
  {
    id: 'phy-q33',
    number: 33,
    section: 'E',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2023',
    chapter: 'Ray Optics & Optical Instruments',
    prompt:
      '(a) Derive the prism formula relating refractive index μ, prism angle A, and angle of minimum deviation δ_m. (b) A glass prism (A = 60°) produces minimum deviation of 30°. Calculate the refractive index of the prism glass.',
    explanation:
      'At minimum deviation i = e and r1 = r2 = A/2; substitute into μ = sin((A + δ_m)/2) / sin(A/2).',
    markingScheme: [
      'Relations A = r1 + r2 and δ = i + e - A (1.5 marks)',
      'Condition at minimum deviation: i = e, r1 = r2 = A/2, i = (A + δ_m)/2 (1.5 marks)',
      'Apply Snell’s Law: μ = sin((A + δ_m)/2) / sin(A/2) (1 mark)',
      '(b) μ = sin(45°) / sin(30°) = (1/√2) / (1/2) = √2 ≈ 1.414 (1 mark)',
    ],
    modelAnswer:
      '(a) For a ray passing through a prism of angle A, A = r1 + r2 and deviation δ = (i + e) - A. At minimum deviation δ = δ_m, the ray traverses symmetrically so i = e and r1 = r2 = r. Hence r = A/2 and i = (A + δ_m)/2. By Snell’s Law, μ = sin i / sin r = sin[(A + δ_m)/2] / sin(A/2). (b) Given A = 60°, δ_m = 30°: μ = sin(45°) / sin(30°) = (1/√2) / 0.5 = √2 ≈ 1.414.',
  },
  {
    id: 'phy-q34',
    number: 34,
    section: 'E',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE SQP 2026',
    chapter: 'Moving Charges & Magnetism',
    prompt:
      '(a) Explain the principle and working of a Moving Coil Galvanometer and define its current sensitivity. (b) A galvanometer of resistance 15 Ω shows full-scale deflection for 4 mA. How will you convert it into an ammeter of range 0–6 A?',
    explanation:
      'Deflecting torque NIBA balances restoring torque kφ; connect a low-resistance shunt S = (Ig G)/(I - Ig) in parallel.',
    markingScheme: [
      '(a) Principle: Current-carrying coil in uniform radial magnetic field experiences torque τ = NIBA; equilibrium NIBA = kφ => I ∝ φ (2 marks)',
      'Current sensitivity Is = φ / I = NBA / k (1 mark)',
      '(b) Shunt S = (Ig × G) / (I - Ig) = (0.004 × 15) / (6 - 0.004) = 0.06 / 5.996 ≈ 0.010 Ω connected in parallel (2 marks)',
    ],
    modelAnswer:
      '(a) A Moving Coil Galvanometer works on the principle that a current-carrying coil suspended in a uniform radial magnetic field experiences torque τ = NIBA. At equilibrium, restoring torque kφ balances deflecting torque, giving φ = (NBA/k) I. Current sensitivity is deflection per unit current: Is = φ/I = NBA/k. (b) To convert into a 0–6 A ammeter, connect shunt resistance S in parallel: S = (Ig G)/(I - Ig) = (4×10^-3 × 15)/(6 - 0.004) ≈ 0.010 Ω (10 mΩ).',
  },
];
