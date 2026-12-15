export type GrammarTopicId =
  | 'tenses'
  | 'modals'
  | 'voice'
  | 'speech'
  | 'clauses'
  | 'editing';

export interface GrammarRuleCard {
  id: string;
  topicId: GrammarTopicId;
  title: string;
  formula: string;
  explanation: string;
  correctExample: string;
  boardTrap: string;
}

export interface GrammarDrillQuestion {
  id: string;
  topicId: GrammarTopicId;
  questionType: string; // e.g., 'Fill in the blank' | 'Transformation' | 'Error Correction'
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  pyqTag: string;
}

export interface WritingFormatGuide {
  id: string;
  title: string;
  wordLimit: string;
  marks: string;
  structure: string[];
  highScoreTip: string;
}

export const GRAMMAR_TOPICS: { id: GrammarTopicId; label: string; shortLabel: string }[] = [
  { id: 'tenses', label: 'Tenses & Sequence', shortLabel: 'Tenses' },
  { id: 'modals', label: 'Modals & Conditionals', shortLabel: 'Modals' },
  { id: 'voice', label: 'Active & Passive Voice', shortLabel: 'Voice' },
  { id: 'speech', label: 'Reported Speech', shortLabel: 'Speech' },
  { id: 'clauses', label: 'Clauses & Transformation', shortLabel: 'Clauses' },
  { id: 'editing', label: 'Editing & Error Spotting', shortLabel: 'Editing' },
];

export const GRAMMAR_RULES: GrammarRuleCard[] = [
  {
    id: 'rule-tenses-1',
    topicId: 'tenses',
    title: 'Past Perfect vs Simple Past (Two Past Actions)',
    formula: 'Earlier Action: had + V3  |  Later Action: Simple Past (V2)',
    explanation:
      'When two actions occurred in the past, use Past Perfect for the action that finished first and Simple Past for the action that followed.',
    correctExample: 'The invigilator had sealed the packets before the bell rang.',
    boardTrap: 'Never use "had + V3" in both clauses or for a single isolated past event.',
  },
  {
    id: 'rule-tenses-2',
    topicId: 'tenses',
    title: 'Since vs For with Perfect Continuous',
    formula: 'have / has / had + been + V-ing + since (point) / for (duration)',
    explanation:
      'Use "since" with a fixed starting point (2021, Monday, morning) and "for" with a measurable duration (three hours, two weeks).',
    correctExample: 'She has been revising Political Science maps since 6:00 AM.',
    boardTrap: 'Do not use Present Continuous ("is revising since morning") when duration is given.',
  },
  {
    id: 'rule-modals-1',
    topicId: 'modals',
    title: 'Third Conditional (Unreal Past Regret)',
    formula: 'If + Subject + had + V3, Subject + would have + V3',
    explanation:
      'Used to express an imaginary past condition and its impossible past result.',
    correctExample: 'If he had checked the word limit, he would have scored full marks.',
    boardTrap: 'Never write "If he would have checked..." in the if-clause.',
  },
  {
    id: 'rule-modals-2',
    topicId: 'modals',
    title: 'Must vs Ought to vs Need not',
    formula: 'must (strong obligation) | ought to (moral duty) | need not (no compulsion)',
    explanation:
      'Choose "must" for strict rules/logical certainty, "ought to" for ethical duty, and "need not" to indicate absence of necessity.',
    correctExample: 'Candidates must carry their admit cards; they need not bring extra graph sheets.',
    boardTrap: '"Ought" always takes "to" before the base verb; "must" and "need not" never take "to".',
  },
  {
    id: 'rule-voice-1',
    topicId: 'voice',
    title: 'Passive Voice Across Key Tenses',
    formula: 'Simple: is/was + V3 | Continuous: is/was + being + V3 | Perfect: has/had + been + V3',
    explanation:
      'Move the active object into the subject position, insert the exact tense form of "be", and always keep the main verb in V3 (past participle).',
    correctExample: 'The Harappan seals were being examined by archaeologists.',
    boardTrap: 'Intransitive verbs (sleep, happen, arrive) cannot be converted into passive voice.',
  },
  {
    id: 'rule-voice-2',
    topicId: 'voice',
    title: 'Passive of Modals & Imperatives',
    formula: 'Modal: modal + be + V3  |  Command: Let + object + be + V3',
    explanation:
      'Keep the modal unchanged and add "be + V3". For polite requests, begin with "You are requested to...".',
    correctExample: 'Let the historical chronology be verified before submission.',
    boardTrap: 'Do not drop "be" after modals (avoid "must verified").',
  },
  {
    id: 'rule-speech-1',
    topicId: 'speech',
    title: 'Backshift Rule in Reported Speech',
    formula: 'Simple Present -> Simple Past | Simple Past -> Past Perfect | will -> would',
    explanation:
      'When the reporting verb is in the past tense (said, asked), shift the tense one step back unless stating a universal truth or scientific fact.',
    correctExample: 'The teacher said that the Constitution of India came into effect in 1950.',
    boardTrap: 'Universal truths and established historical dates remain unchanged in tense.',
  },
  {
    id: 'rule-speech-2',
    topicId: 'speech',
    title: 'Reporting Questions (No Inversion)',
    formula: 'asked + if/whether (Yes/No) OR wh-word + Subject + Verb',
    explanation:
      'Never use "that" before a wh-word or "if", and restore normal assertive word order (Subject before Verb) ending with a full stop.',
    correctExample: 'She asked me where I had kept my Geography atlas.',
    boardTrap: 'Avoid "She asked me that where had I kept..." — drop "that" and invert back.',
  },
  {
    id: 'rule-clauses-1',
    topicId: 'clauses',
    title: 'No Sooner ... Than & Hardly ... When',
    formula: 'No sooner + did/had + Subject + Verb + than ... | Hardly + had + Subject + V3 + when ...',
    explanation:
      'Both structures express immediate succession and trigger auxiliary inversion right after the opening adverbial.',
    correctExample: 'No sooner did the reading bell ring than students scanned Section A.',
    boardTrap: 'Never pair "No sooner" with "when" or "Hardly" with "than".',
  },
  {
    id: 'rule-clauses-2',
    topicId: 'clauses',
    title: 'Removing "Too ... To" with "So ... That"',
    formula: 'too + adj + to + V1  <=>  so + adj + that + pronoun + cannot/could not + V1',
    explanation:
      'Match the tense of the main verb: use "cannot" for present tense and "could not" for past tense.',
    correctExample: 'The primary source was so faded that historians could not decipher it.',
    boardTrap: 'Do not forget the negative ("cannot / could not") after "that".',
  },
  {
    id: 'rule-editing-1',
    topicId: 'editing',
    title: 'Subject-Verb Agreement with Compound & Collective Nouns',
    formula: 'Each/Every/Neither/One of + Plural Noun + Singular Verb',
    explanation:
      'Focus on the true grammatical head noun. Phrases starting with "as well as", "along with", or "together with" follow the FIRST subject.',
    correctExample: 'Neither the textbook nor the supplementary notes were missing.',
    boardTrap: 'With "neither...nor" / "either...or", the verb agrees with the nearest subject.',
  },
  {
    id: 'rule-editing-2',
    topicId: 'editing',
    title: 'Determiners: Few / A Few / Little / A Little',
    formula: 'Countable: few (hardly any), a few (some) | Uncountable: little, a little',
    explanation:
      'Check whether the noun is countable plural or uncountable singular, then check positive vs negative tone.',
    correctExample: 'There is still a little time left to verify our map pins.',
    boardTrap: 'Never use "less" with countable plural nouns ("fewer errors", not "less errors").',
  },
];

export const GRAMMAR_DRILLS: GrammarDrillQuestion[] = [
  {
    id: 'gd-1',
    topicId: 'tenses',
    questionType: 'Fill in the blank',
    prompt: 'By the time the Pre-Board results are declared, we _____ all five Arts sample papers.',
    options: [
      'will solve',
      'will have solved',
      'have solved',
      'had solved',
    ],
    correctIndex: 1,
    explanation:
      '"By the time + Present Simple" indicates an action that will be completed before a future point, requiring Future Perfect ("will have solved").',
    pyqTag: 'CBSE Board Pattern',
  },
  {
    id: 'gd-2',
    topicId: 'tenses',
    questionType: 'Fill in the blank',
    prompt: 'The archaeological team _____ at the Dholavira site for nearly six months before winter arrived.',
    options: [
      'excavates',
      'has been excavating',
      'had been excavating',
      'was excavate',
    ],
    correctIndex: 2,
    explanation:
      'An ongoing duration ("for nearly six months") continuing up to another past point ("before winter arrived") requires Past Perfect Continuous.',
    pyqTag: 'CBSE 2024 Style',
  },
  {
    id: 'gd-3',
    topicId: 'tenses',
    questionType: 'Tense Consistency',
    prompt: 'I wish I _____ more carefully for the case-study passage yesterday.',
    options: [
      'prepared',
      'had prepared',
      'would prepare',
      'have prepared',
    ],
    correctIndex: 1,
    explanation:
      'A past regret after "I wish" always uses Past Perfect ("had + V3").',
    pyqTag: 'CBSE SQP',
  },
  {
    id: 'gd-4',
    topicId: 'modals',
    questionType: 'Conditional Logic',
    prompt: 'If the delegates _____ the treaty earlier, the regional dispute would have ended peacefully.',
    options: [
      'signed',
      'would have signed',
      'had signed',
      'have signed',
    ],
    correctIndex: 2,
    explanation:
      'Third Conditional structure: "If + had + V3, ... would have + V3".',
    pyqTag: 'CBSE 2025 Style',
  },
  {
    id: 'gd-5',
    topicId: 'modals',
    questionType: 'Modal Nuance',
    prompt: 'Walk carefully along the narrow parapet lest you _____ slip and injure yourself.',
    options: [
      'should',
      'would',
      'might not',
      'could',
    ],
    correctIndex: 0,
    explanation:
      'The conjunction "lest" is always followed by "should" (never a negative word).',
    pyqTag: 'High-Frequency Rule',
  },
  {
    id: 'gd-6',
    topicId: 'modals',
    questionType: 'Modal Nuance',
    prompt: 'You _____ submit a printed photocopy; showing your digital school ID is sufficient.',
    options: [
      'must not',
      'need not',
      'ought not',
      'dare not',
    ],
    correctIndex: 1,
    explanation:
      '"Need not" expresses lack of necessity/compulsion, whereas "must not" expresses strict prohibition.',
    pyqTag: 'CBSE Board Pattern',
  },
  {
    id: 'gd-7',
    topicId: 'voice',
    questionType: 'Voice Transformation',
    prompt: 'Convert to Passive Voice: "Who drafted the Objective Resolution in the Constituent Assembly?"',
    options: [
      'By whom was the Objective Resolution drafted in the Constituent Assembly?',
      'By whom the Objective Resolution was drafted in the Constituent Assembly?',
      'Who was the Objective Resolution drafted by in the Constituent Assembly?',
      'By whom is the Objective Resolution drafted in the Constituent Assembly?',
    ],
    correctIndex: 0,
    explanation:
      'Past Simple interrogative with "Who" converts to "By whom + was/were + subject + V3?".',
    pyqTag: 'CBSE Elective Grammar',
  },
  {
    id: 'gd-8',
    topicId: 'voice',
    questionType: 'Voice Transformation',
    prompt: 'Convert to Passive Voice: "The committee is reviewing all previous year marking schemes."',
    options: [
      'All previous year marking schemes are reviewed by the committee.',
      'All previous year marking schemes were being reviewed by the committee.',
      'All previous year marking schemes are being reviewed by the committee.',
      'All previous year marking schemes have been reviewed by the committee.',
    ],
    correctIndex: 2,
    explanation:
      'Present Continuous passive uses "is/are + being + V3". Since "schemes" is plural, use "are being reviewed".',
    pyqTag: 'CBSE 2023 Style',
  },
  {
    id: 'gd-9',
    topicId: 'speech',
    questionType: 'Reported Speech',
    prompt: 'Convert to Indirect Speech: Riya asked Aarav, "Did you finish the Political Science map yesterday?"',
    options: [
      'Riya asked Aarav that if he finished the Political Science map yesterday.',
      'Riya asked Aarav whether he had finished the Political Science map the previous day.',
      'Riya asked Aarav whether had he finished the Political Science map the previous day.',
      'Riya asked Aarav if he finished the Political Science map the day before.',
    ],
    correctIndex: 1,
    explanation:
      'Yes/No question takes "if/whether" (no "that"), Simple Past shifts to Past Perfect ("had finished"), assertive order ("he had"), and "yesterday" becomes "the previous day".',
    pyqTag: 'CBSE 2025 PYQ',
  },
  {
    id: 'gd-10',
    topicId: 'speech',
    questionType: 'Reported Speech',
    prompt: 'Convert to Indirect Speech: The mentor said, "Consistency conquers every difficult syllabus."',
    options: [
      'The mentor said that consistency conquered every difficult syllabus.',
      'The mentor said that consistency had conquered every difficult syllabus.',
      'The mentor said that consistency conquers every difficult syllabus.',
      'The mentor told that consistency conquers every difficult syllabus.',
    ],
    correctIndex: 2,
    explanation:
      'General maxims and universal truths retain Present Simple tense in Indirect Speech; also "told" requires an object.',
    pyqTag: 'CBSE SQP',
  },
  {
    id: 'gd-11',
    topicId: 'clauses',
    questionType: 'Sentence Transformation',
    prompt: 'Rewrite using "No sooner": "As soon as the monsoon arrived, sowing began across the plains."',
    options: [
      'No sooner did the monsoon arrive when sowing began across the plains.',
      'No sooner had the monsoon arrived than sowing began across the plains.',
      'No sooner the monsoon arrived than sowing began across the plains.',
      'No sooner did the monsoon arrived than sowing began across the plains.',
    ],
    correctIndex: 1,
    explanation:
      '"No sooner" requires inverted auxiliary ("had + Subject + V3" or "did + Subject + V1") paired strictly with "than".',
    pyqTag: 'CBSE Transformation',
  },
  {
    id: 'gd-12',
    topicId: 'clauses',
    questionType: 'Synthesis of Sentences',
    prompt: 'Identify the correct complex transformation of: "The question paper was too lengthy to finish without planning."',
    options: [
      'The question paper was so lengthy that one could not finish it without planning.',
      'The question paper was so lengthy that one cannot finish it without planning.',
      'The question paper was very lengthy that one could not finish it without planning.',
      'The question paper was so lengthy to finish without planning.',
    ],
    correctIndex: 0,
    explanation:
      'Because the main verb ("was") is in Past Tense, "too...to" transforms to "so...that + pronoun + could not".',
    pyqTag: 'CBSE 2024 Style',
  },
  {
    id: 'gd-13',
    topicId: 'editing',
    questionType: 'Error Spotting',
    prompt: 'Select the grammatically CORRECT version of: "One of the most influential Mughal chronicles are the Ain-i-Akbari."',
    options: [
      'One of the most influential Mughal chronicle is the Ain-i-Akbari.',
      'One of the most influential Mughal chronicles is the Ain-i-Akbari.',
      'One of the most influential Mughal chronicles were the Ain-i-Akbari.',
      'One of most influential Mughal chronicles is the Ain-i-Akbari.',
    ],
    correctIndex: 1,
    explanation:
      'Structure: "One of + the + superlative + Plural Noun (chronicles) + Singular Verb (is)".',
    pyqTag: 'CBSE Editing PYQ',
  },
  {
    id: 'gd-14',
    topicId: 'editing',
    questionType: 'Error Correction',
    prompt: 'Choose the grammatically CORRECT sentence:',
    options: [
      'The historian, along with his three research assistants, have published the archive.',
      'Neither the students nor the class monitor were informed about the room change.',
      'Each of the twelve chapters in Themes in Indian History carries vital source extracts.',
      'There are less errors in your second draft than in your first.',
    ],
    correctIndex: 2,
    explanation:
      '"Each of + plural noun" always takes a singular verb ("carries"). Option A needs "has"; B needs "was" (nearest subject: monitor); D needs "fewer errors".',
    pyqTag: 'CBSE Board Pattern',
  },
];

export const WRITING_FORMATS: WritingFormatGuide[] = [
  {
    id: 'wf-notice',
    title: 'Notice Writing',
    wordLimit: '50 Words',
    marks: '4 Marks (Format 1 · Content 2 · Expression 1)',
    structure: [
      'Draw a crisp rectangular box enclosing the entire notice',
      'Issuing Organisation / School Name in Title/Caps centered at top',
      'Word "NOTICE" centered below, Date on the left (e.g., 15 December 2026)',
      'Concise Heading capturing the event',
      'Body covering What, When, Where, Who can participate & Contact',
      'Signature, Name & Designation of issuing authority at bottom-left',
    ],
    highScoreTip: 'Always use third-person passive tone and never exceed 50 words inside the body.',
  },
  {
    id: 'wf-letter',
    title: 'Letter to the Editor / Formal Letter',
    wordLimit: '120–150 Words',
    marks: '5 Marks (Format 1 · Content 2 · Organisation 1 · Accuracy 1)',
    structure: [
      'Sender Address (2–3 lines, no punctuation at line ends)',
      'Date (expanded form: 15 December 2026)',
      'Receiver Designation & Address (The Editor, Newspaper Name, City)',
      'Subject: Crisp 6–8 word issue statement (underlined)',
      'Salutation (Sir / Madam) + 3 focused paragraphs (Issue · Causes/Impact · Practical Remedies)',
      'Complimentary Close ("Yours truly") + Name',
    ],
    highScoreTip: 'Open with "Through the columns of your esteemed daily..." and propose 2 concrete policy solutions in Para 3.',
  },
  {
    id: 'wf-article',
    title: 'Article Writing',
    wordLimit: '120–150 Words',
    marks: '5 Marks',
    structure: [
      'Catchy, thematic Title (3–6 words) centered at top',
      'Byline right below title ("By Ananya Verma")',
      'Paragraph 1: Hook quote/stat + clear thesis statement',
      'Paragraph 2: Analytical body with causes, examples & data',
      'Paragraph 3: Forward-looking conclusion & call to action',
    ],
    highScoreTip: 'Use cohesive linkers (Furthermore, Conversely, Consequently) and avoid bullet lists inside an article.',
  },
  {
    id: 'wf-report',
    title: 'Newspaper / Magazine Report',
    wordLimit: '120–150 Words',
    marks: '5 Marks',
    structure: [
      'Headline in Present/Past Participle news style',
      'Byline ("By Staff Reporter / Cultural Secretary")',
      'Dateline for newspaper reports ("New Delhi, 15 December 2026:")',
      'Lead paragraph: What, When, Where, Chief Guest & Objective (Past Tense)',
      'Details paragraph: Key highlights, speeches & audience response',
      'Closing line: Vote of thanks & overall impact',
    ],
    highScoreTip: 'Write strictly in Past Tense and include 1 direct eyewitness or Chief Guest quote.',
  },
  {
    id: 'wf-essay',
    title: 'Discursive / Reflective Essay (Elective)',
    wordLimit: '150–200 Words',
    marks: '5–10 Marks',
    structure: [
      'Focused Title reflecting balanced argument',
      'Introduction: Context + clear central argument',
      'Body Para 1: Strongest supporting argument with historical/contemporary example',
      'Body Para 2: Counter-perspective acknowledged and evaluated',
      'Conclusion: Synthesised stance without introducing brand-new points',
    ],
    highScoreTip: 'Anchor abstract claims with one real Indian civic, literary, or historical example to stand out.',
  },
];
