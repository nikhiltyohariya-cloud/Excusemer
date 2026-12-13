import { Question } from '../../../types';

export const peExtraPyqs: Question[] = [
  // 1. Management of Sporting Events (+3)
  {
    id: 'pe-40',
    number: 40,
    subjectId: 'pe',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2023',
    chapter: 'Management of Sporting Events',
    prompt:
      'Assertion (A): In a Knock-Out tournament, teams once defeated are eliminated immediately.\nReason (R): Knock-Out tournaments require fewer matches and less time compared to League tournaments.',
    options: [
      'Both (A) and (R) are true and (R) is the correct explanation of (A)',
      'Both (A) and (R) are true, but (R) is not the correct explanation of (A)',
      '(A) is true, but (R) is false',
      '(A) is false, but (R) is true',
    ],
    correctOptionIndex: 1,
    explanation:
      'Both statements are true facts about knock-out tournaments, though elimination is the definition of knock-out rather than caused by fewer matches.',
  },
  {
    id: 'pe-41',
    number: 41,
    subjectId: 'pe',
    section: 'C',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2022',
    chapter: 'Management of Sporting Events',
    prompt:
      'Explain the responsibilities of any three committees formed during a major sports tournament (Pre-, During-, and Post-tournament).',
    wordLimit: '80–100 words',
    explanation:
      'CBSE awards 1 mark each for clearly describing three distinct tournament committees and their operational duties.',
    markingScheme: [
      'Finance Committee (1 mark): Budget preparation, sponsorship allocation, and auditing post-event accounts.',
      'Technical Committee (1 mark): Ensuring officiating standards, equipment checks, ground markings, and match sheets.',
      'First-Aid / Medical Committee (1 mark): Providing immediate on-field injury care and ambulance readiness.',
    ],
    modelAnswer:
      '1. Finance Committee: Prepares the tournament budget, manages funds/sponsorships, and audits income-expenditure statements after the event.\n2. Technical Committee: Verifies ground measurements, appoints certified referees, and maintains official scoreboards and protest records.\n3. First-Aid Committee: Stationed with qualified doctors and medical kits to treat sports injuries promptly during matches.',
  },
  {
    id: 'pe-42',
    number: 42,
    subjectId: 'pe',
    section: 'E',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2020',
    chapter: 'Management of Sporting Events',
    prompt:
      'Draw a fixture of 11 teams on a Knock-Out basis showing complete calculations for number of matches, teams in upper and lower halves, total byes, and number of rounds.',
    wordLimit: '150–200 words',
    explanation:
      'Exact CBSE fixture formulas: N=11, Matches=N-1=10, Upper=(N+1)/2=6, Lower=(N-1)/2=5, Byes=16-11=5, Rounds=4.',
    markingScheme: [
      'Matches = N - 1 = 10; Rounds = 4 (next power of 2 is 2^4 = 16) (1.5 marks).',
      'Upper Half = (11+1)/2 = 6 teams; Lower Half = (11-1)/2 = 5 teams (1 mark).',
      'Total Byes = 16 - 11 = 5 (Upper Half = 2 byes; Lower Half = 3 byes) (1.5 marks).',
      'Correct seeding/bye placement order (Bottom of LH, Top of UH, Top of LH, Bottom of UH, second-last of LH) and round progression (1 mark).',
    ],
    modelAnswer:
      'Calculations for N = 11:\n• Total Matches = N - 1 = 10\n• Teams in Upper Half = (11+1)/2 = 6; Lower Half = (11-1)/2 = 5\n• Next power of 2 = 16 → Total Byes = 16 - 11 = 5 (UH = 2, LH = 3)\n• Number of Rounds = 4 (2^4 = 16)\n• Bye Allocation: Bye 1 → Team 11, Bye 2 → Team 1, Bye 3 → Team 7, Bye 4 → Team 6, Bye 5 → Team 10.\nRound 1 matches: (2 vs 3), (4 vs 5), (8 vs 9). Winners join bye teams in Round 2 (Quarter-finals), followed by Semi-finals (Round 3) and Final (Round 4).',
  },

  // 2. Children and Women in Sports (+3)
  {
    id: 'pe-43',
    number: 43,
    subjectId: 'pe',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2022',
    chapter: 'Children and Women in Sports',
    prompt: 'Which postural deformity is characterised by an abnormal lateral (sideways) curvature of the spine?',
    options: ['Scoliosis', 'Kyphosis', 'Lordosis', 'Bow Legs'],
    correctOptionIndex: 0,
    explanation:
      'Scoliosis is a sideways C- or S-shaped curvature of the vertebral column, unlike Kyphosis (hunchback) or Lordosis (hollow back).',
  },
  {
    id: 'pe-44',
    number: 44,
    subjectId: 'pe',
    section: 'B',
    type: 'subjective',
    marks: 2,
    pyqYear: 'CBSE 2020',
    chapter: 'Children and Women in Sports',
    prompt: 'State any two corrective exercises each for Flat Foot and Knock Knees.',
    wordLimit: '40–60 words',
    explanation:
      'CBSE awards 1 mark each for accurate corrective exercises for Flat Foot and Knock Knees.',
    markingScheme: [
      'Flat Foot (1 mark): Walking on heels/toes, picking up marbles with toes, rope skipping.',
      'Knock Knees (1 mark): Horse riding, Padmasana, keeping a pillow between knees while standing.',
    ],
    modelAnswer:
      '• Flat Foot: (i) Walking on toes and heels alternately; (ii) Picking up marbles or scrunching a towel with toes.\n• Knock Knees: (i) Horse-riding exercise; (ii) Performing Padmasana and Gomukhasana regularly.',
  },
  {
    id: 'pe-45',
    number: 45,
    subjectId: 'pe',
    section: 'E',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2024',
    chapter: 'Children and Women in Sports',
    prompt:
      'Explain the Female Athlete Triad in detail. Discuss its three interrelated components and suggest preventive measures.',
    wordLimit: '150–200 words',
    explanation:
      'High-frequency 5-mark PYQ testing Low Energy Availability/Disordered Eating, Amenorrhoea, and Osteoporosis.',
    markingScheme: [
      'Definition of Female Athlete Triad as an energy-deficiency syndrome (1 mark).',
      'Low Energy Availability / Eating Disorders (Anorexia & Bulimia) (1 mark).',
      'Amenorrhoea (absence of menstruation for 3+ consecutive cycles) (1 mark).',
      'Osteoporosis (low bone mineral density and stress fracture risk) (1 mark).',
      'Preventive measures: Balanced caloric intake, calcium/Vitamin D, medical counselling (1 mark).',
    ],
    modelAnswer:
      'The Female Athlete Triad is a serious medical condition seen in physically active females caused by an imbalance between energy intake and energy expenditure:\n1. Low Energy Availability (with/without disordered eating): Restrictive dieting, Anorexia Nervosa, or Bulimia Nervosa deprives the body of essential fuel.\n2. Amenorrhoea: Hormonal disruption (low oestrogen) causes primary or secondary absence of menstruation for 3 or more consecutive months.\n3. Osteoporosis: Reduced oestrogen and calcium weaken bone mineral density, raising the risk of stress fractures.\nPrevention: Maintain a nutrient-dense diet matching training load, supplement Calcium and Vitamin D, monitor menstrual regularity, and educate coaches against body-weight shaming.',
  },

  // 3. Yoga as Preventive Measure for Lifestyle Disease (+3)
  {
    id: 'pe-46',
    number: 46,
    subjectId: 'pe',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2023',
    chapter: 'Yoga as Preventive Measure for Lifestyle Disease',
    prompt:
      'Assertion (A): Bhujangasana is contraindicated for individuals who have recently undergone abdominal surgery or suffer from hernia.\nReason (R): Bhujangasana creates intense stretch and intra-abdominal pressure in the anterior abdominal wall.',
    options: [
      'Both (A) and (R) are true and (R) is the correct explanation of (A)',
      'Both (A) and (R) are true, but (R) is not the correct explanation of (A)',
      '(A) is true, but (R) is false',
      '(A) is false, but (R) is true',
    ],
    correctOptionIndex: 0,
    explanation:
      'Because Bhujangasana stretches and pressures the anterior abdominal region, it is strictly contraindicated in hernia and recent abdominal surgery.',
  },
  {
    id: 'pe-47',
    number: 47,
    subjectId: 'pe',
    section: 'C',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2021',
    chapter: 'Yoga as Preventive Measure for Lifestyle Disease',
    prompt:
      'Explain the procedure, benefits, and contraindications of Mandukasana for managing Diabetes.',
    wordLimit: '80–100 words',
    explanation:
      '1 mark each for step-by-step procedure, physiological benefits for diabetes, and key contraindications.',
    markingScheme: [
      'Procedure (1 mark): Sit in Vajrasana, make fists with thumbs inside, place beside navel, exhale and bend forward.',
      'Benefits (1 mark): Massages pancreas to stimulate insulin secretion, improves digestion, reduces belly fat.',
      'Contraindications (1 mark): Avoid in knee injury, severe back pain, peptic ulcer, or pregnancy.',
    ],
    modelAnswer:
      '• Procedure: Sit in Vajrasana. Close fists with thumbs tucked inside and press them gently on either side of the navel. Exhale completely and bend forward from the waist while looking straight ahead; hold for 15–30 seconds.\n• Benefits: Compresses the abdomen to stimulate pancreatic beta cells for better insulin secretion and controls blood glucose.\n• Contraindications: Avoided by people with severe knee/ankle pain, peptic ulcers, hernia, or recent abdominal surgery.',
  },
  {
    id: 'pe-48',
    number: 48,
    subjectId: 'pe',
    section: 'E',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2025',
    chapter: 'Yoga as Preventive Measure for Lifestyle Disease',
    prompt:
      'Discuss Asthma and its symptoms. Explain the procedure and benefits of any two asanas recommended for preventing and managing Asthma.',
    wordLimit: '150–200 words',
    explanation:
      '1 mark for Asthma overview + 2 marks each for two NCERT asthma-preventive asanas (e.g., Gomukhasana and Chakrasana/Matsyasana).',
    markingScheme: [
      'Asthma definition & symptoms: Chronic airway inflammation, wheezing, chest tightness, shortness of breath (1 mark).',
      'Asana 1 — Gomukhasana: Procedure + chest-opening respiratory benefit (2 marks).',
      'Asana 2 — Matsyasana or Dhanurasana: Procedure + lung capacity expansion (2 marks).',
    ],
    modelAnswer:
      'Asthma is a chronic respiratory disorder involving inflammation and narrowing of bronchial airways, causing wheezing, coughing, and breathlessness.\n1. Gomukhasana (Cow-Face Pose): Sit with knees stacked over each other, bring one arm over the shoulder and the other behind the back to clasp fingers. Benefits: Expands the ribcage, improves lung ventilation, and relieves bronchial congestion.\n2. Matsyasana (Fish Pose): Lie supine in Padmasana (or straight legs), arch the chest upward, and rest the crown of the head lightly on the mat. Benefits: Stretches intercostal muscles, deepens respiration, and eases asthmatic spasms.',
  },

  // 4. Physical Education and Sports for CWSN (+3)
  {
    id: 'pe-49',
    number: 49,
    subjectId: 'pe',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2020',
    chapter: 'Physical Education and Sports for CWSN',
    prompt: 'Who is widely recognised as the founder of the Special Olympics movement (1968)?',
    options: [
      'Eunice Kennedy Shriver',
      'Sir Ludwig Guttmann',
      'Baron Pierre de Coubertin',
      'Dr. James Naismith',
    ],
    correctOptionIndex: 0,
    explanation:
      'Eunice Kennedy Shriver founded the Special Olympics in 1968 in Chicago for athletes with intellectual disabilities (Sir Ludwig Guttmann founded the Paralympics).',
  },
  {
    id: 'pe-50',
    number: 50,
    subjectId: 'pe',
    section: 'C',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2022',
    chapter: 'Physical Education and Sports for CWSN',
    prompt:
      'Explain the concept of Inclusion in physical education and list any three strategies to make physical activities accessible for Children With Special Needs (CWSN).',
    wordLimit: '80–100 words',
    explanation:
      '1 mark for inclusion meaning + 2 marks for three concrete adaptive strategies.',
    markingScheme: [
      'Inclusion meaning: Educating CWSN alongside neurotypical peers in regular classes with adaptive support (1 mark).',
      'Three strategies (2 marks): Medical check-up, modified equipment/rules (e.g., sound balls), sensory-friendly environment and buddy system.',
    ],
    modelAnswer:
      'Inclusion means integrating CWSN into mainstream physical education classes with appropriate modifications so every child participates meaningfully.\nKey Strategies:\n1. Medical Assessment: Screen individual abilities and limitations before designing exercises.\n2. Modified Equipment & Rules: Use lighter balls, auditory bells for visually impaired learners, wider goals, or extra bounces.\n3. Positive Environment & Simple Instructions: Use visual demonstrations, peer buddies, and accessible ramps/flat surfaces.',
  },
  {
    id: 'pe-51',
    number: 51,
    subjectId: 'pe',
    section: 'D',
    type: 'subjective',
    marks: 4,
    pyqYear: 'CBSE 2024',
    chapter: 'Physical Education and Sports for CWSN',
    passage:
      'At the Paris 2024 Paralympic Games, Indian para-athletes won a historic haul of medals across archery, javelin throw, shooting, and badminton. Meanwhile, a local school organised an inclusive sports day incorporating Deaflympics and Special Olympics principles.',
    prompt:
      'Based on the passage, answer:\n(a) Name the governing body of the Paralympic Games. (1)\n(b) What is the official motto of the Paralympic Games? (1)\n(c) How are athletes classified in Paralympics (Divisioning vs. Classification)? (1)\n(d) State one unique feature of Deaflympics compared to Paralympics. (1)',
    wordLimit: '80–100 words',
    explanation:
      'Standard 4-mark CBSE Case Study testing IPC, Paralympic motto, Classification, and Deaflympics rules.',
    markingScheme: [
      '(a) International Paralympic Committee (IPC) (1 mark).',
      '(b) "Spirit in Motion" (1 mark).',
      '(c) Classification groups athletes by degree of impairment for fair competition (Special Olympics uses Divisioning by ability) (1 mark).',
      '(d) Deaflympics requires at least 55 dB hearing loss in the better ear, uses visual start signals (flashing lights/flags), and prohibits hearing aids during competition (1 mark).',
    ],
    modelAnswer:
      '(a) International Paralympic Committee (IPC).\n(b) "Spirit in Motion".\n(c) Paralympics uses medical/functional Classification to group athletes with similar impairment levels for fair competition.\n(d) Deaflympics athletes must have ≥55 dB hearing loss in their better ear; competitions use visual signals (flags/lights) instead of starting pistols, and hearing aids are not permitted.',
  },

  // 5. Sports and Nutrition (+3)
  {
    id: 'pe-52',
    number: 52,
    subjectId: 'pe',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2020',
    chapter: 'Sports and Nutrition',
    prompt: 'Which of the following is a non-nutritive component of diet that aids bowel movement and prevents constipation?',
    options: ['Roughage (Dietary Fibre)', 'Proteins', 'Calcium', 'Vitamin B12'],
    correctOptionIndex: 0,
    explanation:
      'Roughage (dietary fibre) adds bulk to food and aids peristalsis without supplying calories, making it a vital non-nutritive component.',
  },
  {
    id: 'pe-53',
    number: 53,
    subjectId: 'pe',
    section: 'B',
    type: 'subjective',
    marks: 2,
    pyqYear: 'CBSE 2022',
    chapter: 'Sports and Nutrition',
    prompt: 'Differentiate between Food Intolerance and Food Myth with one example of each.',
    wordLimit: '40–60 words',
    explanation:
      '1 mark each for clear distinction + relevant example.',
    markingScheme: [
      'Food Intolerance (1 mark): Digestive difficulty processing certain foods (e.g., lactose intolerance causing bloating).',
      'Food Myth (1 mark): Unscientific dietary belief (e.g., "potatoes make you fat" or "drinking water during meals slows digestion").',
    ],
    modelAnswer:
      '• Food Intolerance: A physiological inability of the digestive system to break down specific components—for example, lactose intolerance due to lactase deficiency.\n• Food Myth: A popular but scientifically baseless belief about food—for example, the myth that eating carbohydrates alone causes obesity.',
  },
  {
    id: 'pe-54',
    number: 54,
    subjectId: 'pe',
    section: 'E',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2023',
    chapter: 'Sports and Nutrition',
    prompt:
      'Explain the role of nutrition before, during, and after an endurance competition. Mention any two pitfalls of crash dieting.',
    wordLimit: '150–200 words',
    explanation:
      '3 marks for Pre/During/Post competition nutrition protocol + 2 marks for pitfalls of dieting.',
    markingScheme: [
      'Pre-competition (1 mark): High complex carbohydrates (3–4 hrs prior), low fat/fibre, proper hydration.',
      'During competition (1 mark): Electrolyte-carbohydrate sports drinks/small sips of water every 15–20 mins.',
      'Post-competition (1 mark): Glycogen replenishment (carbs) + muscle repair (proteins) within 30–60 mins + rehydration.',
      'Two pitfalls of dieting (2 marks): Extreme calorie restriction causing nutrient deficiency, metabolic slowdown, fatigue, or rebound weight gain.',
    ],
    modelAnswer:
      '1. Pre-Competition Meal: Consumed 3–4 hours before the event; rich in complex carbohydrates (oats, pasta, bananas) to maximise muscle glycogen, low in fat/fibre to avoid GI distress, with ample fluids.\n2. During Competition: Sip water or 6–8% carbohydrate-electrolyte solution every 15–20 minutes to prevent dehydration and maintain blood glucose.\n3. Post-Competition Recovery: Consume carbohydrates + lean protein (e.g., milk, eggs, fruit) within 45 minutes to restore glycogen and repair muscle micro-tears, plus fluids to replace sweat loss.\nPitfalls of Dieting: (i) Severe calorie restriction leads to vitamin/mineral deficiencies and fatigue; (ii) Starvation lowers Basal Metabolic Rate (BMR) and triggers muscle loss.',
  },

  // 6. Test and Measurement in Sports (+3)
  {
    id: 'pe-55',
    number: 55,
    subjectId: 'pe',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2022',
    chapter: 'Test and Measurement in Sports',
    prompt: 'In the Rikli and Jones Senior Citizen Fitness Test, the "Back Scratch Test" specifically measures:',
    options: [
      'Upper body (shoulder) flexibility',
      'Lower body strength',
      'Aerobic endurance',
      'Dynamic balance and agility',
    ],
    correctOptionIndex: 0,
    explanation:
      'The Back Scratch Test measures shoulder range of motion/upper body flexibility by measuring overlap or gap between middle fingers behind the back.',
  },
  {
    id: 'pe-56',
    number: 56,
    subjectId: 'pe',
    section: 'C',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2021',
    chapter: 'Test and Measurement in Sports',
    prompt:
      'Calculate the Basal Metabolic Rate (BMR) using the Mifflin-St Jeor equation formula and explain why BMR assessment is useful for athletes.',
    wordLimit: '80–100 words',
    explanation:
      '1.5 marks for exact male/female Mifflin-St Jeor equations + 1.5 marks for practical significance.',
    markingScheme: [
      'Men: BMR = (10 × weight in kg) + (6.25 × height in cm) − (5 × age in years) + 5 (1 mark).',
      'Women: BMR = (10 × weight in kg) + (6.25 × height in cm) − (5 × age in years) − 161 (1 mark).',
      'Utility (1 mark): Helps determine daily baseline caloric needs for weight management and sports nutrition planning.',
    ],
    modelAnswer:
      'Mifflin-St Jeor BMR Equations:\n• Men: (10 × weight in kg) + (6.25 × height in cm) − (5 × age in years) + 5\n• Women: (10 × weight in kg) + (6.25 × height in cm) − (5 × age in years) − 161\nUsefulness: BMR represents the minimum energy required at complete rest for vital organ functions. Athletes and coaches multiply BMR by an activity factor to design exact calorie targets for muscle gain, fat loss, or weight-category sports.',
  },
  {
    id: 'pe-57',
    number: 57,
    subjectId: 'pe',
    section: 'D',
    type: 'subjective',
    marks: 4,
    pyqYear: 'CBSE 2024',
    chapter: 'Test and Measurement in Sports',
    passage:
      'A physical education teacher administers the SAI Khelo India Fitness Test battery to Class 11–12 students (age 9–18 years). Students complete BMI measurement, 50m Speed Run, 600m Run/Walk, Sit & Reach Test, Partial Curl-Up, and Push-Ups (boys) / Modified Push-Ups (girls).',
    prompt:
      'Answer the following based on the SAI Khelo India Fitness Test:\n(a) Which test measures abdominal muscular strength and endurance? (1)\n(b) What fitness component is assessed by the Sit and Reach Test? (1)\n(c) Which test measures cardiovascular endurance in this battery? (1)\n(d) Name the two tests included exclusively for the 5–8 years age group. (1)',
    wordLimit: '80–100 words',
    explanation:
      'Direct NCERT/CBSE Case Study on SAI Khelo India Fitness Assessment battery.',
    markingScheme: [
      '(a) Partial Curl-Up (1 mark).',
      '(b) Lower back and hamstring flexibility (1 mark).',
      '(c) 600m Run/Walk (1 mark).',
      '(d) Flamingo Balance Test and Plate Tapping Test (along with BMI) (1 mark).',
    ],
    modelAnswer:
      '(a) Partial Curl-Up measures abdominal strength and endurance.\n(b) Lower back and hamstring flexibility.\n(c) 600m Run/Walk assesses cardiovascular endurance.\n(d) Flamingo Balance Test (static balance) and Plate Tapping Test (limb coordination speed).',
  },

  // 7. Physiology and Injuries in Sports (+3)
  {
    id: 'pe-58',
    number: 58,
    subjectId: 'pe',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2025',
    chapter: 'Physiology and Injuries in Sports',
    prompt:
      'Assertion (A): Regular aerobic endurance training decreases an athlete’s resting heart rate (bradycardia).\nReason (R): Hypertrophy of the left ventricle increases stroke volume, allowing the heart to pump the same blood with fewer beats.',
    options: [
      'Both (A) and (R) are true and (R) is the correct explanation of (A)',
      'Both (A) and (R) are true, but (R) is not the correct explanation of (A)',
      '(A) is true, but (R) is false',
      '(A) is false, but (R) is true',
    ],
    correctOptionIndex: 0,
    explanation:
      'Increased stroke volume from stronger cardiac muscle allows resting cardiac output to be maintained at a lower resting heart rate.',
  },
  {
    id: 'pe-59',
    number: 59,
    subjectId: 'pe',
    section: 'B',
    type: 'subjective',
    marks: 2,
    pyqYear: 'CBSE 2020',
    chapter: 'Physiology and Injuries in Sports',
    prompt: 'Differentiate between a Greenstick fracture and a Comminuted fracture.',
    wordLimit: '40–60 words',
    explanation:
      '1 mark for each bone fracture type as defined in NCERT.',
    markingScheme: [
      'Greenstick fracture (1 mark): Incomplete bend/crack common in young children whose bones are still soft and flexible.',
      'Comminuted fracture (1 mark): Bone shatters into three or more fragments due to high-impact trauma.',
    ],
    modelAnswer:
      '• Greenstick Fracture: An incomplete fracture where the bone bends and cracks on one side without breaking completely; common in children.\n• Comminuted Fracture: A severe fracture in which the bone breaks or shatters into three or more pieces, usually from high-impact sports collisions.',
  },
  {
    id: 'pe-60',
    number: 60,
    subjectId: 'pe',
    section: 'E',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2023',
    chapter: 'Physiology and Injuries in Sports',
    prompt:
      'Explain any five physiological effects of regular exercise on the Respiratory and Muscular systems.',
    wordLimit: '150–200 words',
    explanation:
      '1 mark each for five clear, physiologically accurate long-term adaptations.',
    markingScheme: [
      'Increased Vital Capacity & Tidal Volume (1 mark).',
      'Stronger respiratory muscles (diaphragm & intercostals) and decreased resting respiratory rate (1 mark).',
      'Muscle hypertrophy (increase in cross-sectional area of muscle fibres) (1 mark).',
      'Increased capillary density and mitochondrial count improving oxygen utilisation (1 mark).',
      'Greater myoglobin & glycogen storage delaying lactic acid fatigue (1 mark).',
    ],
    modelAnswer:
      '1. Increased Vital Capacity: Regular endurance training expands lung alveoli efficiency and raises maximum air exhaled after deep inspiration.\n2. Stronger Respiratory Muscles: Diaphragm and intercostal muscles gain endurance, lowering resting breathing rate.\n3. Muscle Hypertrophy: Resistance training thickens myofibrils and increases muscle cross-sectional size and force output.\n4. Higher Mitochondrial & Capillary Density: Improves aerobic ATP production and speeds oxygen delivery to working muscles.\n5. Enhanced Glycogen & Myoglobin Storage: Delays fatigue by storing more intramuscular fuel and oxygen.',
  },

  // 8. Biomechanics and Sports (+3)
  {
    id: 'pe-61',
    number: 61,
    subjectId: 'pe',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2020',
    chapter: 'Biomechanics and Sports',
    prompt: 'Which class of lever has the Effort located between the Fulcrum and the Load (e.g., bicep curl at the elbow)?',
    options: ['Third-class lever', 'First-class lever', 'Second-class lever', 'Zero-order lever'],
    correctOptionIndex: 0,
    explanation:
      'Most human limb joints (like the elbow during a bicep curl) act as third-class levers (Fulcrum–Effort–Load), favouring speed and range of motion.',
  },
  {
    id: 'pe-62',
    number: 62,
    subjectId: 'pe',
    section: 'C',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2022',
    chapter: 'Biomechanics and Sports',
    prompt:
      'State any three factors affecting the trajectory of a projectile in sports (such as javelin throw or shot put).',
    wordLimit: '80–100 words',
    explanation:
      '1 mark each for three biomechanical projectile factors with sporting examples.',
    markingScheme: [
      'Angle of Release (1 mark): ~45° optimal when release & landing heights are equal; ~40–42° in shot put due to release height.',
      'Initial Velocity (1 mark): Greater release speed increases horizontal range exponentially.',
      'Height of Release / Air Resistance & Gravity (1 mark): Higher release height increases flight time; gravity pulls projectile downward.',
    ],
    modelAnswer:
      '1. Angle of Release: Determines trajectory shape; theoretically 45° gives maximum horizontal range, though slightly lower (~41°–42°) is optimal in shot put because release is above ground level.\n2. Initial Velocity: Higher release speed imparted by muscular force directly extends horizontal distance.\n3. Height of Release & Air Resistance: Greater release height extends flight time, while aerodynamic drag and spin (Magnus effect) alter flight path.',
  },
  {
    id: 'pe-63',
    number: 63,
    subjectId: 'pe',
    section: 'D',
    type: 'subjective',
    marks: 4,
    pyqYear: 'CBSE 2024',
    chapter: 'Biomechanics and Sports',
    passage:
      'A wrestling coach teaches athletes to widen their stance, flex their knees to lower their hips, and keep their torso centred over their feet so opponents cannot topple them easily. Meanwhile, a sprinter leans sharply forward in the starting blocks.',
    prompt:
      'Using biomechanical principles of Equilibrium and Centre of Gravity, answer:\n(a) Why does widening the stance increase a wrestler’s stability? (1)\n(b) How does bending the knees affect the Centre of Gravity (CoG)? (1)\n(c) Differentiate between Static and Dynamic Equilibrium. (1)\n(d) Why does a sprinter shift the CoG close to the front edge of the base of support at the start? (1)',
    wordLimit: '80–100 words',
    explanation:
      'Direct application of CBSE equilibrium principles: base of support, CoG height, and dynamic stability.',
    markingScheme: [
      '(a) Increases the area of the Base of Support (BoS), making stability greater (1 mark).',
      '(b) Lowers the height of the Centre of Gravity closer to the ground, increasing stability (1 mark).',
      '(c) Static equilibrium = body at rest with zero net force; Dynamic equilibrium = maintaining balance during motion (1 mark).',
      '(d) Shifting CoG near the front edge intentionally reduces stability to accelerate forward explosively on the gun (1 mark).',
    ],
    modelAnswer:
      '(a) A wider stance enlarges the Base of Support, directly enhancing stability.\n(b) Bending the knees lowers the Centre of Gravity closer to the base, making it harder to tip the body.\n(c) Static equilibrium is balance while stationary (e.g., handstand); Dynamic equilibrium is balance while moving (e.g., cartwheel or sprinting).\n(d) Moving the CoG near the leading edge of support allows instant forward acceleration once the starting signal sounds.',
  },

  // 9. Psychology and Sports (+3)
  {
    id: 'pe-64',
    number: 64,
    subjectId: 'pe',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2021',
    chapter: 'Psychology and Sports',
    prompt: 'According to the Big Five (OCEAN) personality model, which trait reflects organisation, discipline, and goal-directed persistence?',
    options: ['Conscientiousness', 'Openness', 'Agreeableness', 'Neuroticism'],
    correctOptionIndex: 0,
    explanation:
      'Conscientiousness measures self-discipline, reliability, and achievement striving—crucial for consistent athletic training.',
  },
  {
    id: 'pe-65',
    number: 65,
    subjectId: 'pe',
    section: 'B',
    type: 'subjective',
    marks: 2,
    pyqYear: 'CBSE 2023',
    chapter: 'Psychology and Sports',
    prompt: 'Differentiate between Hostile Aggression and Instrumental Aggression in sports with examples.',
    wordLimit: '40–60 words',
    explanation:
      '1 mark each for accurate distinction and sporting example.',
    markingScheme: [
      'Hostile Aggression (1 mark): Driven by anger with the primary intent to injure an opponent (e.g., deliberately punching a rival).',
      'Instrumental Aggression (1 mark): Forceful behaviour aimed at achieving a competitive goal/win without malice (e.g., a hard rugby tackle).',
    ],
    modelAnswer:
      '• Hostile Aggression: Reactive, anger-driven action whose main intent is to inflict physical or psychological harm (e.g., striking an opponent off the ball).\n• Instrumental Aggression: Calculated, forceful play used as a means to win or gain tactical advantage within the sport (e.g., a firm body check in ice hockey).',
  },
  {
    id: 'pe-66',
    number: 66,
    subjectId: 'pe',
    section: 'E',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2024',
    chapter: 'Psychology and Sports',
    prompt:
      'Explain the psychological attributes—Self-Esteem, Mental Imagery, Self-Talk, and Goal Setting—and how they enhance sports performance.',
    wordLimit: '150–200 words',
    explanation:
      'NCERT Unit 9 core 5-mark question covering the 4 key psychological tools.',
    markingScheme: [
      'Self-Esteem (1.25 marks): Belief in self-worth builds resilience under competitive pressure.',
      'Mental Imagery (1.25 marks): Multi-sensory visualisation rehearses motor skills and reduces pre-match anxiety.',
      'Self-Talk (1.25 marks): Positive instructional/motivational inner dialogue maintains focus and confidence.',
      'Goal Setting (1.25 marks): SMART outcome, performance, and process goals direct training effort.',
    ],
    modelAnswer:
      '1. Self-Esteem: High self-esteem fosters emotional stability, helping athletes bounce back from mistakes without losing composure.\n2. Mental Imagery: Creating vivid mental rehearsals of perfect execution activates neuromuscular pathways and lowers competitive anxiety.\n3. Self-Talk: Replacing negative doubts with positive instructional cues ("watch the ball", "stay relaxed") sharpens concentration.\n4. Goal Setting: Setting SMART (Specific, Measurable, Achievable, Relevant, Time-bound) process and performance goals sustains long-term motivation and measurable progress.',
  },

  // 10. Training in Sports (+3)
  {
    id: 'pe-67',
    number: 67,
    subjectId: 'pe',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2022',
    chapter: 'Training in Sports',
    prompt:
      'Assertion (A): Fartlek training is also known as "Speed Play".\nReason (R): Developed by Gösta Holmér, Fartlek blends continuous running with unstructured bursts of fast and slow speeds over varied natural terrain.',
    options: [
      'Both (A) and (R) are true and (R) is the correct explanation of (A)',
      'Both (A) and (R) are true, but (R) is not the correct explanation of (A)',
      '(A) is true, but (R) is false',
      '(A) is false, but (R) is true',
    ],
    correctOptionIndex: 0,
    explanation:
      'Fartlek literally translates from Swedish as "Speed Play" because the athlete varies pace freely across hills, woods, and tracks.',
  },
  {
    id: 'pe-68',
    number: 68,
    subjectId: 'pe',
    section: 'C',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2020',
    chapter: 'Training in Sports',
    prompt:
      'Explain the three types of strength training exercises: Isometric, Isotonic, and Isokinetic, giving one example of each.',
    wordLimit: '80–100 words',
    explanation:
      '1 mark each for definition + sports example.',
    markingScheme: [
      'Isometric (1 mark): Muscle contracts without visible change in length/joint angle (e.g., wall sit, plank).',
      'Isotonic (1 mark): Muscle shortens/lengthens under constant load with visible movement (e.g., bicep curls, squats).',
      'Isokinetic (1 mark): Contraction at constant speed using specialised machines (e.g., Cybex dynamometer, treadmill/rowing).',
    ],
    modelAnswer:
      '1. Isometric Exercises: Muscle generates tension with no visible movement or length change—e.g., pushing against a fixed wall or holding a plank.\n2. Isotonic Exercises: Muscle changes length (concentric/eccentric) with visible joint motion—e.g., lifting dumbbells or performing push-ups.\n3. Isokinetic Exercises: Performed on specialised machines that regulate speed of movement while applying maximal resistance throughout the range of motion—e.g., Cybex leg extension machine.',
  },
  {
    id: 'pe-69',
    number: 69,
    subjectId: 'pe',
    section: 'E',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2025',
    chapter: 'Training in Sports',
    prompt:
      'What is Circuit Training? Design a 6-station Circuit Training programme and explain any three advantages of Circuit Training.',
    wordLimit: '150–200 words',
    explanation:
      '1 mark for definition + 2 marks for 6 balanced stations + 2 marks for advantages.',
    markingScheme: [
      'Definition (1 mark): Series of 6–10 exercise stations performed sequentially with minimal rest, developed by Morgan & Adamson (1957).',
      '6-Station Design (2 marks): Alternating upper body, lower body, and core stations (e.g., Push-ups, Squats, Sit-ups, Shuttle run, Burpees, Skipping).',
      'Advantages (2 marks): Time-efficient, builds strength & cardiovascular endurance simultaneously, easily adaptable to large groups.',
    ],
    modelAnswer:
      'Circuit Training (developed by Morgan & Adamson, 1957) is a scientific conditioning method where an athlete moves sequentially through 6–10 exercise stations targeting different muscle groups with brief recovery intervals.\nSample 6-Station Circuit (30s work / 15s rest):\n1. Push-ups (upper body) → 2. Jump Squats (lower body) → 3. Plank / Crunches (core) → 4. Shuttle Run (agility) → 5. Dumbbell Bicep Curls (arms) → 6. Rope Skipping (cardio).\nAdvantages:\n• Trains muscular strength and aerobic endurance simultaneously in minimal time.\n• Prevents local muscular fatigue by alternating muscle groups.\n• Easily scalable for large school groups with minimal equipment.',
  },
];
