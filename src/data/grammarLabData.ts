export type GrammarLabTopicId =
  | 'tenses'
  | 'clauses'
  | 'transformation'
  | 'modals'
  | 'editing'
  | 'gapfilling';

export interface GrammarLabTopic {
  id: GrammarLabTopicId;
  title: string;
  shortTitle: string;
  subtitle: string;
}

export interface GrammarContrastPair {
  incorrect: string;
  correct: string;
}

export interface GrammarLearnCard {
  id: string;
  topicId: GrammarLabTopicId;
  title: string;
  formula: string;
  summary: string;
  comparisons: GrammarContrastPair[];
  examTrap: string;
}

export interface GrammarQuizQuestion {
  id: string;
  topicId: GrammarLabTopicId;
  tag: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export const GRAMMAR_LAB_TOPICS: GrammarLabTopic[] = [
  {
    id: 'tenses',
    title: 'Tenses & Sequence of Tenses',
    shortTitle: 'Tenses',
    subtitle: 'Time-line alignment, past perfect pairs, future perfect & conditionals',
  },
  {
    id: 'clauses',
    title: 'Clauses (Noun, Adjective, Adverb)',
    shortTitle: 'Clauses',
    subtitle: 'Subordinate clause identification, relative pronouns & clause synthesis',
  },
  {
    id: 'transformation',
    title: 'Transformation of Sentences',
    shortTitle: 'Transformation',
    subtitle: 'Simple/Compound/Complex, Active/Passive Voice & Direct/Indirect Speech',
  },
  {
    id: 'modals',
    title: 'Modals & Determiners',
    shortTitle: 'Modals & Det.',
    subtitle: 'Obligation, possibility, articles, quantifiers (few/little/some/any)',
  },
  {
    id: 'editing',
    title: 'Error Correction & Editing',
    shortTitle: 'Editing',
    subtitle: 'Subject-verb agreement, misplaced modifiers, prepositions & parallelism',
  },
  {
    id: 'gapfilling',
    title: 'Gap Filling & Sentence Reordering',
    shortTitle: 'Gap Fill & Order',
    subtitle: 'Contextual cloze passages, connectors & syntactic sentence arrangement',
  },
];

export const GRAMMAR_LEARN_CARDS: GrammarLearnCard[] = [
  // 1. Tenses & Sequence of Tenses
  {
    id: 'gl-tenses-1',
    topicId: 'tenses',
    title: 'Past Perfect vs. Simple Past (Two Sequential Past Actions)',
    formula: 'Earlier Past Action: had + V3  |  Later Past Action: Simple Past (V2)',
    summary:
      'Whenever two actions occurred in the past, assign Past Perfect to the earlier completed action and Simple Past to the subsequent one.',
    comparisons: [
      {
        incorrect: 'The bell rang before I completed the final numerical.',
        correct: 'The bell rang before I had completed the final numerical.',
      },
      {
        incorrect: 'She had visited the science museum yesterday evening.',
        correct: 'She visited the science museum yesterday evening.',
      },
      {
        incorrect: 'After the supervisor had checked the seals, the packet had been opened.',
        correct: 'After the supervisor had checked the seals, the packet was opened.',
      },
    ],
    examTrap:
      'Do not use Past Perfect for a single past event with a specific time word ("yesterday", "in 2022") unless another later past event anchors it.',
  },
  {
    id: 'gl-tenses-2',
    topicId: 'tenses',
    title: 'Sequence of Tenses & Perfect Continuous Duration',
    formula: 'Past Main Verb -> Past Subordinate Verb | have/has/had + been + V-ing + since/for',
    summary:
      'A past reporting verb pulls the subordinate clause into the past (except universal truths). Ongoing actions with a starting point/duration require Perfect Continuous.',
    comparisons: [
      {
        incorrect: 'He is revising Accountancy ratios since 5:00 AM.',
        correct: 'He has been revising Accountancy ratios since 5:00 AM.',
      },
      {
        incorrect: 'The teacher explained that water boiled at 100°C.',
        correct: 'The teacher explained that water boils at 100°C.',
      },
      {
        incorrect: 'By next Friday, we will finish all five Pre-Board exams.',
        correct: 'By next Friday, we will have finished all five Pre-Board exams.',
      },
    ],
    examTrap:
      'Watch for "by the time" or "by + future time": they trigger Future Perfect ("will have + V3"), never plain Simple Future.',
  },

  // 2. Clauses (Noun, Adjective, Adverb)
  {
    id: 'gl-clauses-1',
    topicId: 'clauses',
    title: 'Noun Clauses vs. Adjective (Relative) Clauses',
    formula: 'Noun Clause = answers "What?" (Subject/Object) | Adjective Clause = modifies a Noun (who/which/that/whose)',
    summary:
      'Noun clauses act as a subject, object, or complement; Adjective clauses immediately follow and qualify a noun or pronoun.',
    comparisons: [
      {
        incorrect: 'The student which topped the Physics mock is my classmate.',
        correct: 'The student who topped the Physics mock is my classmate.',
      },
      {
        incorrect: 'I do not know that where the geography atlas is kept.',
        correct: 'I do not know where the geography atlas is kept.',
      },
      {
        incorrect: 'This is the reason because he skipped the revision slot.',
        correct: 'This is the reason why he skipped the revision slot.',
      },
    ],
    examTrap:
      'Never pair "the reason" with "because" — CBSE marking schemes penalize redundancy; always use "the reason why" or "the reason that".',
  },
  {
    id: 'gl-clauses-2',
    topicId: 'clauses',
    title: 'Adverb Clauses of Condition, Contrast & Time',
    formula: 'Although/Though ... (no "but") | Unless = If ... not (never double negative)',
    summary:
      'Adverb clauses modify verbs or adjectives by stating time, cause, condition, purpose, or concession.',
    comparisons: [
      {
        incorrect: 'Although the paper was lengthy, but she finished ten minutes early.',
        correct: 'Although the paper was lengthy, she finished ten minutes early.',
      },
      {
        incorrect: 'Unless you do not practice derivations, you will lose marks.',
        correct: 'Unless you practice derivations, you will lose marks.',
      },
      {
        incorrect: 'When the exam will begin, keep your admit card on the desk.',
        correct: 'When the exam begins, keep your admit card on the desk.',
      },
    ],
    examTrap:
      'Never use "will" inside an adverb clause of time or condition ("when", "if", "until", "before", "as soon as"). Use Simple Present instead.',
  },

  // 3. Transformation of Sentences
  {
    id: 'gl-trans-1',
    topicId: 'transformation',
    title: 'Simple, Compound & Complex Synthesis',
    formula: 'Simple (1 finite verb) <-> Compound (FANBOYS) <-> Complex (Subordinator: though/because/so...that)',
    summary:
      'Transform sentence structure without altering original meaning or tense. Watch auxiliary inversion with "No sooner...than" and "Hardly...when".',
    comparisons: [
      {
        incorrect: 'No sooner did the bell ring when the invigilator collected the sheets.',
        correct: 'No sooner did the bell ring than the invigilator collected the sheets.',
      },
      {
        incorrect: 'The question was too tricky that nobody could solve it.',
        correct: 'The question was so tricky that nobody could solve it.',
      },
      {
        incorrect: 'In spite of he worked hard, he missed the merit list.',
        correct: 'In spite of working hard, he missed the merit list.',
      },
    ],
    examTrap:
      '"In spite of" / "Despite" take a noun or gerund (V-ing) — never a full clause, and never write "Despite of".',
  },
  {
    id: 'gl-trans-2',
    topicId: 'transformation',
    title: 'Active/Passive Voice & Direct/Indirect Speech',
    formula: 'Passive: be-form + V3 | Reported Questions: asked + if/wh-word + Subject + Verb (assertive order)',
    summary:
      'In Passive Voice, preserve exact tense using the right form of "be" + V3. In Reported Speech, shift tenses back and convert questions into assertive word order.',
    comparisons: [
      {
        incorrect: 'The new syllabus is been followed by all CBSE schools.',
        correct: 'The new syllabus is being followed by all CBSE schools.',
      },
      {
        incorrect: 'She asked me where had I placed the chemistry practical file.',
        correct: 'She asked me where I had placed the chemistry practical file.',
      },
      {
        incorrect: 'The principal ordered that maintain silence in the corridor.',
        correct: 'The principal ordered us to maintain silence in the corridor.',
      },
    ],
    examTrap:
      'In indirect questions, NEVER keep the inverted auxiliary ("where had I") and NEVER put a question mark at the end.',
  },

  // 4. Modals & Determiners
  {
    id: 'gl-modals-1',
    topicId: 'modals',
    title: 'Modal Nuances & Fixed Pairs (Lest...Should, Ought To)',
    formula: 'lest + should (no "not") | must (rule) vs. need not (no compulsion) | ought + to + V1',
    summary:
      'Modals express obligation, permission, probability, or advice. Always follow a modal directly with bare infinitive (V1), except "ought to" and "used to".',
    comparisons: [
      {
        incorrect: 'Revise your formulas carefully lest you should not forget them.',
        correct: 'Revise your formulas carefully lest you should forget them.',
      },
      {
        incorrect: 'Students must to carry a transparent pouch into the exam hall.',
        correct: 'Students must carry a transparent pouch into the exam hall.',
      },
      {
        incorrect: 'If he would have studied earlier, he could pass easily.',
        correct: 'If he had studied earlier, he would have passed easily.',
      },
    ],
    examTrap:
      '"Lest" already carries negative meaning ("for fear that ... not"), so adding "not" after "should" is an instant board deduction.',
  },
  {
    id: 'gl-modals-2',
    topicId: 'modals',
    title: 'Determiners: Few/A Few, Little/A Little, Some/Any & Articles',
    formula: 'Countable Plural: few / a few / fewer | Uncountable: little / a little / less',
    summary:
      '"Few" and "little" imply negative scarcity (hardly any); "a few" and "a little" imply a positive small quantity; "the few" / "the little" refer to the specific remainder.',
    comparisons: [
      {
        incorrect: 'There were less mistakes in your second Accountancy mock.',
        correct: 'There were fewer mistakes in your second Accountancy mock.',
      },
      {
        incorrect: 'He is an university scholar researching Indian constitutional history.',
        correct: 'He is a university scholar researching Indian constitutional history.',
      },
      {
        incorrect: 'Little knowledge he possessed helped him clear the viva.',
        correct: 'The little knowledge he possessed helped him clear the viva.',
      },
    ],
    examTrap:
      'Choose "a" vs "an" strictly by vowel SOUND, not vowel letter: "a university" (/juː/), "an honest officer" (/ɒ/), "an M.A. degree" (/em/).',
  },

  // 5. Error Correction & Editing
  {
    id: 'gl-editing-1',
    topicId: 'editing',
    title: 'Subject-Verb Agreement with Intervening Phrases',
    formula: 'Each/Every/One of + Plural Noun + Singular Verb | A + as well as / along with + B -> Verb matches A',
    summary:
      'Locate the true grammatical subject before choosing singular/plural verbs. With "neither...nor" / "either...or", match the verb to the nearer subject.',
    comparisons: [
      {
        incorrect: 'One of the most scoring chapters in Biology are Biotechnology.',
        correct: 'One of the most scoring chapters in Biology is Biotechnology.',
      },
      {
        incorrect: 'The captain, along with his teammates, were felicitated today.',
        correct: 'The captain, along with his teammates, was felicitated today.',
      },
      {
        incorrect: 'Neither the teacher nor the students was aware of the new timetable.',
        correct: 'Neither the teacher nor the students were aware of the new timetable.',
      },
    ],
    examTrap:
      'Uncountable nouns like "information", "furniture", "equipment", "luggage", and "advice" never take plural "-s" and always take a singular verb.',
  },
  {
    id: 'gl-editing-2',
    topicId: 'editing',
    title: 'Preposition Precision & Parallelism',
    formula: 'prefer A to B | senior/junior/superior + to | consist of / comprise (no "of")',
    summary:
      'Board editing passages heavily test fixed verb-preposition pairs and matching grammatical forms in lists.',
    comparisons: [
      {
        incorrect: 'She prefers solving Physics numericals than memorizing theory.',
        correct: 'She prefers solving Physics numericals to memorizing theory.',
      },
      {
        incorrect: 'The question paper comprises of five compulsory sections.',
        correct: 'The question paper comprises five compulsory sections.',
      },
      {
        incorrect: 'He discussed about the economic reforms during the seminar.',
        correct: 'He discussed the economic reforms during the seminar.',
      },
    ],
    examTrap:
      'Never add "about" after "discuss", "describe", or "emphasize", and never write "comprise of" in active voice.',
  },

  // 6. Gap Filling & Sentence Reordering
  {
    id: 'gl-gap-1',
    topicId: 'gapfilling',
    title: 'Logical Connectors & Cloze Context Clues',
    formula: 'Contrast: However / Whereas / Yet | Cause-Effect: Therefore / Consequently | Addition: Moreover',
    summary:
      'Read the sentence BEFORE and AFTER the blank to determine whether the relationship is contrast, cause, time sequence, or concession.',
    comparisons: [
      {
        incorrect: 'He revised every chapter; therefore, he forgot to attempt the map question.',
        correct: 'He revised every chapter; however, he forgot to attempt the map question.',
      },
      {
        incorrect: 'Scarcely had the lecture started than the projector flickered.',
        correct: 'Scarcely had the lecture started when the projector flickered.',
      },
      {
        incorrect: 'Not only she topped History, she also won the debate trophy.',
        correct: 'Not only did she top History, but she also won the debate trophy.',
      },
    ],
    examTrap:
      'When "Not only" opens a sentence, invert the auxiliary verb immediately after it ("Not only did she...").',
  },
  {
    id: 'gl-gap-2',
    topicId: 'gapfilling',
    title: 'Sentence Reordering Blueprint (SVO-MPT Formula)',
    formula: 'Subject + (Aux) + Verb + Object + Manner + Place + Time',
    summary:
      'In jumbled-word questions, identify the Subject noun phrase and Finite Verb first, then attach Objects and trailing Manner -> Place -> Time adverbials.',
    comparisons: [
      {
        incorrect: 'Every morning / solves / in the library / quietly / Riya / two PYQs.',
        correct: 'Riya solves two PYQs quietly in the library every morning.',
      },
      {
        incorrect: 'To succeed / is / discipline / in board exams / essential / daily.',
        correct: 'Daily discipline is essential to succeed in board exams.',
      },
      {
        incorrect: 'Because / late / missed / was / the bus / he / he.',
        correct: 'He missed the bus because he was late.',
      },
    ],
    examTrap:
      'Always recount every single word from the jumbled prompt after reordering — dropping even one article ("the", "a") forfeits the entire mark.',
  },
];

// 6 CBSE-style practice questions per topic = 36 total questions
export const GRAMMAR_QUIZ_QUESTIONS: GrammarQuizQuestion[] = [
  // ---- TOPIC 1: TENSES (6 Qs) ----
  {
    id: 'gq-t1',
    topicId: 'tenses',
    tag: 'Gap Fill · Future Perfect',
    prompt: 'By the time the Pre-Board 2 exams commence on January 5, Aarav _____ over twenty sample papers.',
    options: ['will solve', 'will have solved', 'has solved', 'solved'],
    correctIndex: 1,
    explanation: '"By the time + Present Simple" expresses completion prior to a future deadline -> Future Perfect ("will have solved").',
  },
  {
    id: 'gq-t2',
    topicId: 'tenses',
    tag: 'Past Perfect Sequence',
    prompt: 'The chemistry teacher noticed that the students _____ the titration readings before the bell rang.',
    options: ['record', 'have recorded', 'had recorded', 'were record'],
    correctIndex: 2,
    explanation: 'Recording happened earlier than "the bell rang" (past), requiring Past Perfect ("had recorded").',
  },
  {
    id: 'gq-t3',
    topicId: 'tenses',
    tag: 'Duration · Since/For',
    prompt: 'Meera _____ for the CBSE Class 12 Geography map practicum since early morning.',
    options: ['is preparing', 'has been preparing', 'prepares', 'was prepare'],
    correctIndex: 1,
    explanation: 'An action that started in the past ("since early morning") and continues now requires Present Perfect Continuous.',
  },
  {
    id: 'gq-t4',
    topicId: 'tenses',
    tag: 'Sequence of Tenses',
    prompt: 'Our Economics mentor reminded us that scarcity of resources _____ the central problem of every economy.',
    options: ['was', 'had been', 'is', 'would be'],
    correctIndex: 2,
    explanation: 'Universal principles and economic laws remain in Simple Present even after a past reporting verb ("reminded").',
  },
  {
    id: 'gq-t5',
    topicId: 'tenses',
    tag: 'Unreal Past Wish',
    prompt: 'I wish I _____ the NCERT diagrams more neatly during yesterday’s Biology mock.',
    options: ['labelled', 'had labelled', 'have labelled', 'would label'],
    correctIndex: 1,
    explanation: 'Past regrets following "I wish" always take Past Perfect ("had + V3").',
  },
  {
    id: 'gq-t6',
    topicId: 'tenses',
    tag: 'Time Clause',
    prompt: 'As soon as the invigilator _____ the question booklets, read the general instructions calmly.',
    options: ['will distribute', 'distributes', 'distributed', 'would distribute'],
    correctIndex: 1,
    explanation: 'Adverbial clauses of time referring to the future ("As soon as") use Simple Present, never "will".',
  },

  // ---- TOPIC 2: CLAUSES (6 Qs) ----
  {
    id: 'gq-c1',
    topicId: 'clauses',
    tag: 'Clause Identification',
    prompt: 'Identify the underlined subordinate clause: "Whatever you revise consistently stays sharp during the exam."',
    options: [
      'Adjective Clause',
      'Noun Clause (Subject of the verb)',
      'Adverb Clause of Manner',
      'Principal Clause',
    ],
    correctIndex: 1,
    explanation: '"Whatever you revise consistently" acts as the subject of the main verb "stays", making it a Noun Clause.',
  },
  {
    id: 'gq-c2',
    topicId: 'clauses',
    tag: 'Relative Clause',
    prompt: 'Choose the correct relative pronoun: "The historian _____ research transformed our view of Hampi visited Delhi."',
    options: ['who', 'whom', 'whose', 'which'],
    correctIndex: 2,
    explanation: 'Possession before a noun ("research") requires the possessive relative pronoun "whose".',
  },
  {
    id: 'gq-c3',
    topicId: 'clauses',
    tag: 'Adverb Clause · Concession',
    prompt: 'Select the grammatically correct complex sentence:',
    options: [
      'Although the Physics derivation was long, yet he derived it cleanly.',
      'Although the Physics derivation was long, but he derived it cleanly.',
      'Although the Physics derivation was long, he derived it cleanly.',
      'Though the Physics derivation was long, so he derived it cleanly.',
    ],
    correctIndex: 2,
    explanation: '"Although" should never be paired with "but" or "so"; a clean comma separates the subordinate and main clauses.',
  },
  {
    id: 'gq-c4',
    topicId: 'clauses',
    tag: 'Adverb Clause · Condition',
    prompt: 'Complete the sentence accurately: "_____ you double-check the balance sheet totals, small errors may slip through."',
    options: ['Unless', 'Unless not', 'If', 'Until not'],
    correctIndex: 0,
    explanation: '"Unless" means "if ... not" and expresses the negative condition cleanly without a double negative.',
  },
  {
    id: 'gq-c5',
    topicId: 'clauses',
    tag: 'Noun Clause',
    prompt: 'Choose the correct clause completion: "Can you tell me _____?"',
    options: [
      'when does the Political Science paper start',
      'that when the Political Science paper starts',
      'when the Political Science paper starts',
      'when starts the Political Science paper',
    ],
    correctIndex: 2,
    explanation: 'An embedded noun clause inside a question uses normal assertive Subject + Verb order ("the Political Science paper starts").',
  },
  {
    id: 'gq-c6',
    topicId: 'clauses',
    tag: 'Adjective Clause',
    prompt: 'Identify the function of the clause "that I borrowed from the library" in "The atlas that I borrowed from the library has crisp Indian maps."',
    options: [
      'Adverb Clause of Place',
      'Noun Clause in Apposition',
      'Adjective (Relative) Clause modifying "atlas"',
      'Coordinate Clause',
    ],
    correctIndex: 2,
    explanation: 'It immediately follows and defines the noun "atlas", functioning as a defining Adjective/Relative Clause.',
  },

  // ---- TOPIC 3: TRANSFORMATION OF SENTENCES (6 Qs) ----
  {
    id: 'gq-tr1',
    topicId: 'transformation',
    tag: 'No Sooner ... Than',
    prompt: 'Transform using "No sooner": "As soon as the result portal opened, students checked their scores."',
    options: [
      'No sooner did the result portal opened than students checked their scores.',
      'No sooner had the result portal opened than students checked their scores.',
      'No sooner the result portal opened when students checked their scores.',
      'No sooner did the result portal open when students checked their scores.',
    ],
    correctIndex: 1,
    explanation: '"No sooner" takes inverted auxiliary ("had + Subject + V3" or "did + Subject + V1") and pairs strictly with "than".',
  },
  {
    id: 'gq-tr2',
    topicId: 'transformation',
    tag: 'Active to Passive',
    prompt: 'Change into Passive Voice: "Who designed the cash flow worksheet for the Commerce batch?"',
    options: [
      'By whom was the cash flow worksheet designed for the Commerce batch?',
      'By whom the cash flow worksheet was designed for the Commerce batch?',
      'By whom is the cash flow worksheet designed for the Commerce batch?',
      'Who was designed the cash flow worksheet for the Commerce batch?',
    ],
    correctIndex: 0,
    explanation: 'Past Simple "Who" question converts to "By whom + was/were + subject + V3?".',
  },
  {
    id: 'gq-tr3',
    topicId: 'transformation',
    tag: 'Direct to Indirect Speech',
    prompt: 'Convert to Indirect Speech: Rohan asked Priya, "Have you revised the organic conversions today?"',
    options: [
      'Rohan asked Priya that if she had revised the organic conversions that day.',
      'Rohan asked Priya whether she had revised the organic conversions that day.',
      'Rohan asked Priya whether had she revised the organic conversions today.',
      'Rohan told Priya if she revised the organic conversions that day.',
    ],
    correctIndex: 1,
    explanation: 'Yes/No question -> "whether/if" (no "that"), Present Perfect -> Past Perfect, assertive order, and "today" -> "that day".',
  },
  {
    id: 'gq-tr4',
    topicId: 'transformation',
    tag: 'Remove "Too ... To"',
    prompt: 'Rewrite without "too": "The Harappan script was too enigmatic to be deciphered easily."',
    options: [
      'The Harappan script was so enigmatic that it cannot be deciphered easily.',
      'The Harappan script was so enigmatic that it could not be deciphered easily.',
      'The Harappan script was very enigmatic that it could not be deciphered easily.',
      'The Harappan script was so enigmatic to be deciphered easily.',
    ],
    correctIndex: 1,
    explanation: 'Past tense main verb ("was") requires "so ... that + pronoun + could not".',
  },
  {
    id: 'gq-tr5',
    topicId: 'transformation',
    tag: 'Complex to Simple',
    prompt: 'Convert into a Simple Sentence: "Although he faced severe fatigue, he completed the 3-hour mock."',
    options: [
      'Despite of severe fatigue, he completed the 3-hour mock.',
      'In spite of facing severe fatigue, he completed the 3-hour mock.',
      'He faced severe fatigue, yet he completed the 3-hour mock.',
      'Because he faced severe fatigue, he completed the 3-hour mock.',
    ],
    correctIndex: 1,
    explanation: 'A Simple Sentence has only one finite verb ("completed"); "In spite of + gerund" replaces the concession clause cleanly.',
  },
  {
    id: 'gq-tr6',
    topicId: 'transformation',
    tag: 'Passive of Imperative',
    prompt: 'Change into Passive Voice: "Verify every map label before handing over the booklet."',
    options: [
      'Let every map label be verified before handing over the booklet.',
      'Every map label is verified before handing over the booklet.',
      'Let every map label verified before handing over the booklet.',
      'You are verifying every map label before handing over the booklet.',
    ],
    correctIndex: 0,
    explanation: 'Imperative commands convert to "Let + object + be + V3".',
  },

  // ---- TOPIC 4: MODALS & DETERMINERS (6 Qs) ----
  {
    id: 'gq-m1',
    topicId: 'modals',
    tag: 'Fixed Modal Pair',
    prompt: 'Keep a steady pace in Section E lest you _____ run out of time for the final 6-mark answer.',
    options: ['would', 'should', 'should not', 'might not'],
    correctIndex: 1,
    explanation: '"Lest" is strictly paired with "should" and never takes a negative word.',
  },
  {
    id: 'gq-m2',
    topicId: 'modals',
    tag: 'Modal Distinction',
    prompt: 'You _____ rewrite the entire question in your answer sheet; writing the question number clearly is enough.',
    options: ['must not', 'need not', 'dare not', 'ought not'],
    correctIndex: 1,
    explanation: '"Need not" signals absence of obligation/necessity, whereas "must not" indicates strict prohibition.',
  },
  {
    id: 'gq-m3',
    topicId: 'modals',
    tag: 'Determiners · Quantifiers',
    prompt: 'After reviewing the marking scheme, Kabir made far _____ calculation errors in his second mock.',
    options: ['less', 'fewer', 'little', 'much'],
    correctIndex: 1,
    explanation: '"Errors" is a countable plural noun, so it takes "fewer" (never "less").',
  },
  {
    id: 'gq-m4',
    topicId: 'modals',
    tag: 'Determiners · Little/A Little',
    prompt: 'Do not panic; there is still _____ time left to revise the key constitutional articles.',
    options: ['little', 'a little', 'few', 'a few'],
    correctIndex: 1,
    explanation: '"Time" is uncountable and the tone is reassuring/positive -> "a little".',
  },
  {
    id: 'gq-m5',
    topicId: 'modals',
    tag: 'Articles · Sound Rule',
    prompt: 'She aspires to pursue _____ honours degree in Political Science from _____ central university.',
    options: ['a / an', 'an / a', 'an / an', 'a / a'],
    correctIndex: 1,
    explanation: '"Honours" starts with a silent "h" (vowel sound -> "an"); "central" starts with a consonant sound -> "a".',
  },
  {
    id: 'gq-m6',
    topicId: 'modals',
    tag: 'Past Modal Deduction',
    prompt: 'The lab lights are still on at midnight; the senior batch _____ still be finishing their viva charts.',
    options: ['must', 'used to', 'need', 'shall'],
    correctIndex: 0,
    explanation: '"Must" expresses strong logical deduction based on visible evidence.',
  },

  // ---- TOPIC 5: ERROR CORRECTION & EDITING (6 Qs) ----
  {
    id: 'gq-e1',
    topicId: 'editing',
    tag: 'Subject-Verb Agreement',
    prompt: 'Spot the grammatically CORRECT sentence:',
    options: [
      'Each of the five Pre-Board question papers carry 33% internal choice.',
      'Each of the five Pre-Board question papers carries 33% internal choice.',
      'Each of the five Pre-Board question paper carries 33% internal choice.',
      'Each of the five Pre-Board question papers are carrying 33% internal choice.',
    ],
    correctIndex: 1,
    explanation: '"Each of + plural noun (papers)" always governs a singular verb ("carries").',
  },
  {
    id: 'gq-e2',
    topicId: 'editing',
    tag: 'Preposition Error',
    prompt: 'Choose the corrected version of: "Our Business Studies paper comprises of four graded sections."',
    options: [
      'Our Business Studies paper comprises with four graded sections.',
      'Our Business Studies paper comprises four graded sections.',
      'Our Business Studies paper is comprise of four graded sections.',
      'Our Business Studies paper comprise of four graded sections.',
    ],
    correctIndex: 1,
    explanation: 'Active "comprises" means "consists of" and never takes the preposition "of".',
  },
  {
    id: 'gq-e3',
    topicId: 'editing',
    tag: 'Uncountable Nouns',
    prompt: 'Identify the error-free sentence:',
    options: [
      'The librarian gave us many useful advices on reference books.',
      'The librarian gave us useful pieces of advice on reference books.',
      'The librarian gave us an useful advice on reference books.',
      'The librarian gave us much advices on reference books.',
    ],
    correctIndex: 1,
    explanation: '"Advice" is uncountable (no plural "-s" and no "a/an"); quantify it with "pieces of advice".',
  },
  {
    id: 'gq-e4',
    topicId: 'editing',
    tag: 'Comparative Preposition',
    prompt: 'Correct the error: "Most toppers prefer structured bullet points than long unbroken paragraphs."',
    options: [
      'Most toppers prefer structured bullet points over than long unbroken paragraphs.',
      'Most toppers prefer structured bullet points to long unbroken paragraphs.',
      'Most toppers prefer structured bullet points from long unbroken paragraphs.',
      'Most toppers prefer structured bullet points than to long unbroken paragraphs.',
    ],
    correctIndex: 1,
    explanation: 'The verb "prefer" always takes the preposition "to" when comparing two nouns/gerunds.',
  },
  {
    id: 'gq-e5',
    topicId: 'editing',
    tag: 'Correlative Agreement',
    prompt: 'Select the error-free sentence:',
    options: [
      'Neither the principal nor the coordinators was informed late.',
      'Neither the coordinators nor the principal were informed late.',
      'Neither the principal nor the coordinators were informed late.',
      'Neither the principal or the coordinators were informed late.',
    ],
    correctIndex: 2,
    explanation: 'With "neither ... nor", the verb agrees with the nearest subject ("coordinators" -> plural "were").',
  },
  {
    id: 'gq-e6',
    topicId: 'editing',
    tag: 'Redundancy Editing',
    prompt: 'Pick the sentence with ZERO grammatical redundancy:',
    options: [
      'We discussed about the Cold War aftermath in class yesterday.',
      'Please return back the reference atlas before 4 PM.',
      'We discussed the Cold War aftermath in class yesterday.',
      'He repeated the same formula again twice.',
    ],
    correctIndex: 2,
    explanation: '"Discuss" is transitive (no "about"); "return back" and "repeat again twice" are redundant.',
  },

  // ---- TOPIC 6: GAP FILLING & SENTENCE REORDERING (6 Qs) ----
  {
    id: 'gq-g1',
    topicId: 'gapfilling',
    tag: 'Sentence Reordering',
    prompt: 'Reorder into a meaningful sentence: (1) disciplined revision / (2) turns / (3) into / (4) daily / (5) exam confidence / (6) anxious syllabi',
    options: [
      'Daily disciplined revision turns anxious syllabi into exam confidence.',
      'Disciplined daily turns revision anxious syllabi into exam confidence.',
      'Anxious syllabi daily disciplined revision turns into exam confidence.',
      'Daily revision disciplined turns into anxious syllabi exam confidence.',
    ],
    correctIndex: 0,
    explanation: 'Subject ("Daily disciplined revision") + Verb ("turns") + Object ("anxious syllabi") + Complement ("into exam confidence").',
  },
  {
    id: 'gq-g2',
    topicId: 'gapfilling',
    tag: 'Cloze Connector',
    prompt: 'The Geography case study looked unfamiliar at first; _____, careful reading revealed direct clues from NCERT.',
    options: ['therefore', 'however', 'moreover', 'similarly'],
    correctIndex: 1,
    explanation: 'The second clause contrasts with the initial difficulty, requiring the contrast connector "however".',
  },
  {
    id: 'gq-g3',
    topicId: 'gapfilling',
    tag: 'Correlative Inversion',
    prompt: 'Not only _____ all twelve History themes, but she also practiced every map location twice.',
    options: [
      'she revised',
      'did she revise',
      'did she revised',
      'she did revise',
    ],
    correctIndex: 1,
    explanation: 'Opening with negative/restrictive "Not only" triggers auxiliary inversion: "did + Subject + V1 (revise)".',
  },
  {
    id: 'gq-g4',
    topicId: 'gapfilling',
    tag: 'Prepositional Gap Fill',
    prompt: 'Consistent mistake analysis is the surest key _____ achieving above 95% in CBSE Boards.',
    options: ['for', 'of', 'to', 'with'],
    correctIndex: 2,
    explanation: 'The fixed collocation is "key to + noun/gerund" ("key to achieving").',
  },
  {
    id: 'gq-g5',
    topicId: 'gapfilling',
    tag: 'Sentence Reordering',
    prompt: 'Reorder cleanly: (1) before attempting / (2) spend / (3) the reading time / (4) mapping out / (5) internal choices / (6) Section A',
    options: [
      'Spend the reading time mapping out internal choices before attempting Section A.',
      'Mapping out internal choices spend the reading time before attempting Section A.',
      'Before attempting internal choices spend the reading time mapping out Section A.',
      'Spend before attempting Section A the reading time mapping out internal choices.',
    ],
    correctIndex: 0,
    explanation: 'Imperative Verb ("Spend") + Object ("the reading time") + Participle phrase ("mapping out internal choices") + Time clause ("before attempting Section A").',
  },
  {
    id: 'gq-g6',
    topicId: 'gapfilling',
    tag: 'Hardly ... When',
    prompt: 'Hardly had the students entered the examination centre _____ the morning drizzle stopped.',
    options: ['than', 'then', 'when', 'while'],
    correctIndex: 2,
    explanation: '"Hardly / Scarcely ... had" always pairs with "when" (whereas "No sooner" pairs with "than").',
  },
];
