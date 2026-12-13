import { Question } from '../../../types';

export const engExtraPyqs: Question[] = [
  // 1. Unseen Literary Passage (+2)
  {
    id: 'eng-40',
    number: 40,
    subjectId: 'eng',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2023',
    chapter: 'Unseen Literary Passage',
    prompt:
      'In a reflective literary essay, when an author contrasts "the feverish clamour of the marketplace" with "the hush of cedar woods", which stylistic device is predominantly employed?',
    options: ['Antithesis / Contrast', 'Oxymoron', 'Onomatopoeia', 'Euphemism'],
    correctOptionIndex: 0,
    explanation:
      'Juxtaposing opposing acoustic and spatial images ("feverish clamour" vs. "hush") creates Antithesis / Contrast.',
  },
  {
    id: 'eng-41',
    number: 41,
    subjectId: 'eng',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2022',
    chapter: 'Unseen Literary Passage',
    prompt:
      'In unseen literary prose comprehension, the word "ephemeral" in the phrase "ephemeral triumphs of youth" most closely means:',
    options: ['Short-lived and fleeting', 'Monumental and permanent', 'Bitter and regrettable', 'Secretive and hidden'],
    correctOptionIndex: 0,
    explanation:
      '"Ephemeral" means lasting for a very short time, frequently tested in CBSE English Elective Reading vocabulary.',
  },

  // 2. Unseen Poem (+2)
  {
    id: 'eng-42',
    number: 42,
    subjectId: 'eng',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2023',
    chapter: 'Unseen Poem',
    prompt:
      'In poetic appreciation, when a line continues its syntactic thought onto the next line without terminal punctuation, the technique is called:',
    options: ['Enjambment', 'Caesura', 'Refrain', 'Allusion'],
    correctOptionIndex: 0,
    explanation:
      'Enjambment carries a clause smoothly across a line break without a pause, heightening rhythmic momentum.',
  },
  {
    id: 'eng-43',
    number: 43,
    subjectId: 'eng',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2021',
    chapter: 'Unseen Poem',
    prompt:
      'Read the poetic line: "Autumn lays its amber hand upon the weary bough." The dominant figure of speech used here is:',
    options: ['Personification', 'Hyperbole', 'Pun', 'Irony'],
    correctOptionIndex: 0,
    explanation:
      'Giving the season Autumn a human action ("lays its amber hand") and the bough a human emotion ("weary") is Personification.',
  },

  // 3. Case-Based Factual Passage (+2)
  {
    id: 'eng-44',
    number: 44,
    subjectId: 'eng',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2023',
    chapter: 'Case-Based Factual Passage',
    prompt:
      'In a CBSE Case-Based data passage showing youth library visits falling 28% while audiobook subscriptions rose 64%, which inference is best supported?',
    options: [
      'Reading habits are shifting toward digital audio formats rather than disappearing entirely',
      'Young adults have completely stopped consuming literary content',
      'Printed books have been banned in urban schools',
      'Audiobooks are exclusively preferred by senior citizens',
    ],
    correctOptionIndex: 0,
    explanation:
      'Balanced data interpretation infers a format migration toward audio rather than total abandonment of reading.',
  },
  {
    id: 'eng-45',
    number: 45,
    subjectId: 'eng',
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2022',
    chapter: 'Case-Based Factual Passage',
    prompt:
      'In a factual survey report, which phrase signals objective statistical evidence rather than personal opinion?',
    options: [
      '"According to the 2022 longitudinal cohort survey of 4,200 respondents..."',
      '"Everyone intuitively knows that modern cities are stressful..."',
      '"It is undeniably tragic that traditions fade..."',
      '"Clearly, no sensible person could disagree..."',
    ],
    correctOptionIndex: 0,
    explanation:
      'Citing a specific sample size and longitudinal methodology represents empirical evidence rather than rhetorical opinion.',
  },

  // 4. Applied Grammar & Sentence Transformations (+3)
  {
    id: 'eng-46',
    number: 46,
    subjectId: 'eng',
    section: 'B',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2023',
    chapter: 'Applied Grammar & Sentence Transformations',
    prompt:
      'Transform the sentence beginning with "Scarcely": "As soon as the curtain rose, the audience burst into applause."',
    options: [
      'Scarcely had the curtain risen when the audience burst into applause.',
      'Scarcely did the curtain rose than the audience burst into applause.',
      'Scarcely had the curtain risen than the audience burst into applause.',
      'Scarcely the curtain had risen when the audience burst into applause.',
    ],
    correctOptionIndex: 0,
    explanation:
      '"Scarcely / Hardly" requires auxiliary inversion ("had + subject + past participle") and pairs strictly with "when" (never "than").',
  },
  {
    id: 'eng-47',
    number: 47,
    subjectId: 'eng',
    section: 'B',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2022',
    chapter: 'Applied Grammar & Sentence Transformations',
    prompt:
      'Rewrite in Indirect Speech: Meera said to Rohan, "Have you submitted your research paper today?"',
    options: [
      'Meera asked Rohan if he had submitted his research paper that day.',
      'Meera asked Rohan whether he submitted his research paper today.',
      'Meera told Rohan if he has submitted his research paper that day.',
      'Meera asked Rohan that had he submitted his research paper that day.',
    ],
    correctOptionIndex: 0,
    explanation:
      'Yes/No interrogative reporting uses "asked ... if/whether", shifts present perfect ("have submitted") to past perfect ("had submitted"), and changes "today" to "that day".',
  },
  {
    id: 'eng-48',
    number: 48,
    subjectId: 'eng',
    section: 'B',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2020',
    chapter: 'Applied Grammar & Sentence Transformations',
    prompt:
      'Transform into a Simple Sentence without changing meaning: "Although he was exhausted, he completed the marathon."',
    options: [
      'In spite of his exhaustion, he completed the marathon.',
      'He was exhausted, yet he completed the marathon.',
      'Even though he was exhausted, he completed the marathon.',
      'He completed the marathon because he was exhausted.',
    ],
    correctOptionIndex: 0,
    explanation:
      'Replacing the subordinate clause with the prepositional phrase "In spite of his exhaustion" leaves a single finite verb, forming a true Simple Sentence.',
  },

  // 5. Creative Writing (Essay, Report & Speech) (+3)
  {
    id: 'eng-49',
    number: 49,
    subjectId: 'eng',
    section: 'B',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2023',
    chapter: 'Creative Writing (Essay, Report & Speech)',
    prompt:
      'Write a discursive essay in 120–150 words on: "Should Artificial Intelligence tutors supplement human teachers in Indian classrooms?" Present balanced arguments before reaching a reasoned conclusion.',
    wordLimit: '120–150 words',
    explanation:
      'CBSE 5-mark Discursive Writing rubric: Format/Structure (1m), Balanced Content & Arguments (2.5m), Expression & Coherence (1.5m).',
    markingScheme: [
      'Engaging title & clear thesis framing the debate (1 mark).',
      'Arguments in favour: Personalised pacing, multilingual doubt-solving, bridging rural teacher shortages (1.5 marks).',
      'Counter-arguments: Lack of emotional mentorship, ethical/screen-fatigue risks, digital divide (1.5 marks).',
      'Balanced conclusion advocating human-led hybrid classrooms (1 mark).',
    ],
    modelAnswer:
      'AI Tutors and Human Teachers: Partners, Not Rivals\nArtificial Intelligence tools are rapidly transforming Indian classrooms, sparking debate over their role alongside educators. Proponents rightly highlight that AI tutors offer personalised practice, instant multilingual feedback, and 24/7 academic support—especially valuable in understaffed schools.\nHowever, education extends far beyond information delivery. Algorithms cannot replicate a teacher’s empathy, moral mentorship, or ability to spark curiosity in a hesitant learner. Over-reliance on screens also risks widening the digital divide and weakening independent critical thinking.\nTherefore, AI should function strictly as a pedagogical assistant—automating routine drills and freeing human teachers to focus on mentorship, creative dialogue, and character building.',
  },
  {
    id: 'eng-50',
    number: 50,
    subjectId: 'eng',
    section: 'B',
    type: 'subjective',
    marks: 5,
    pyqYear: 'CBSE 2022',
    chapter: 'Creative Writing (Essay, Report & Speech)',
    prompt:
      'As the Cultural Secretary of your school, write a report in 120–150 words for the school magazine on the "Inter-School Heritage & Literary Festival 2022" hosted by your institution.',
    wordLimit: '120–150 words',
    explanation:
      'CBSE Report Writing format: Headline, Byline, Date/Place, formal past-tense objective narration.',
    markingScheme: [
      'Headline + Byline + Date/Venue (1 mark).',
      'Event overview: Participating schools, chief guest, inauguration (1.5 marks).',
      'Highlights: Debates, poetry slam, heritage exhibition, prize distribution (1.5 marks).',
      'Formal journalistic tone & grammatical accuracy (1 mark).',
    ],
    modelAnswer:
      'Inter-School Heritage & Literary Festival Celebrates Creative Voices\n— By Cultural Secretary\nNew Delhi, 14 November: Our school hosted the annual Inter-School Heritage & Literary Festival on 12 November in the main auditorium, welcoming over 240 delegates from 18 city schools.\nEminent author Prof. Meenakshi Rao inaugurated the festival with a keynote urging young readers to preserve regional oral traditions. The day featured fiery Parliamentary Debates, a multilingual Poetry Recitation, and an exhibition of rare archival manuscripts curated by History students.\nSt. Xavier’s Academy lifted the overall rolling trophy, while our host team won first place in Dramatic Monologue. The Principal delivered the vote of thanks, commending students for celebrating literary heritage with grace and rigour.',
  },
  {
    id: 'eng-51',
    number: 51,
    subjectId: 'eng',
    section: 'B',
    type: 'subjective',
    marks: 10,
    pyqYear: 'CBSE 2020',
    chapter: 'Creative Writing (Essay, Report & Speech)',
    prompt:
      'Write an analytical long essay in 200–250 words on: "Sustainable Urban Living: Balancing Rapid Infrastructure Growth with Green Spaces in 21st-Century India."',
    wordLimit: '200–250 words',
    explanation:
      'CBSE 10-mark Long Composition rubric: Title & Organisation (2m), Depth of Ideas & Examples (4m), Coherence & Vocabulary (4m).',
    markingScheme: [
      'Compelling title & contextual introduction defining urban ecological tension (2 marks).',
      'Analysis of rapid urbanisation challenges: urban heat islands, air pollution, wetland encroachment (3 marks).',
      'Actionable sustainable solutions: urban forests, public transit, sponge-city drainage, green building codes (3 marks).',
      'Persuasive conclusion & polished academic register (2 marks).',
    ],
    modelAnswer:
      'Sustainable Urban Living: Reconciling Concrete with Canopy\nIndia’s cities are engines of economic opportunity, yet unchecked concrete expansion has exacted a steep ecological price. Rising urban heat islands, recurring monsoon floods, and hazardous winter air quality demonstrate that infrastructure without green buffers is fundamentally fragile.\nOver the past two decades, wetlands and neighbourhood parks have frequently yielded to expressways and high-rises. While rapid transit and housing are essential for a growing population, viewing green spaces as expendable luxuries is shortsighted. Urban trees lower ambient temperatures by up to 4°C, recharge depleted aquifers, and safeguard citizens’ mental well-being.\nRebalancing growth requires "sponge-city" planning: restoring urban lakes, mandating rooftop solar and rainwater harvesting, creating Miyawaki micro-forests, and prioritising walkable pedestrian corridors linked to metro networks. Cities like Indore and Chandigarh show that civic discipline and green zoning can coexist with economic dynamism.\nUltimately, a truly smart Indian city will not be measured merely by the height of its skyline, but by the breathability of its air and the shade of its streets.',
  },

  // 6. Kaleidoscope Poetry — A Lecture Upon the Shadow (+2)
  {
    id: 'eng-52',
    number: 52,
    subjectId: 'eng',
    section: 'C',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2023',
    chapter: 'Kaleidoscope Poetry — A Lecture Upon the Shadow',
    prompt:
      'In John Donne’s "A Lecture Upon the Shadow", what does the "high noon" position of the sun symbolically represent?',
    options: [
      'The peak of mature, transparent love completely free of disguise or deceit',
      'The sudden end of a romantic relationship',
      'The jealousy of external observers',
      'The lovers’ regret over past quarrels',
    ],
    correctOptionIndex: 0,
    explanation:
      'At high noon, shadows vanish directly beneath the lovers’ feet—symbolising absolute mutual honesty and perfection of love.',
  },
  {
    id: 'eng-53',
    number: 53,
    subjectId: 'eng',
    section: 'C',
    type: 'subjective',
    marks: 4,
    pyqYear: 'CBSE 2021',
    chapter: 'Kaleidoscope Poetry — A Lecture Upon the Shadow',
    prompt:
      'Explain the metaphysical conceit comparing "morning shadows" and "afternoon shadows" in John Donne’s "A Lecture Upon the Shadow".',
    wordLimit: '80–100 words',
    explanation:
      'Core CBSE Kaleidoscope Poetry 4-mark question on Donne’s central extended metaphor.',
    markingScheme: [
      'Morning shadows (1.5 marks): Cast behind/around the lovers when love was infant; disguises meant to hide their affection from others.',
      'Afternoon shadows (1.5 marks): Cast ahead if love declines; far more dangerous because lovers now deceive each other.',
      'Conclusion (1 mark): True love must remain at constant noon, for "Love is a growing, or full constant light".',
    ],
    modelAnswer:
      'John Donne constructs a striking metaphysical conceit contrasting morning and afternoon shadows during a three-hour walk. Morning shadows symbolise the innocent disguises new lovers adopt to shield their budding romance from prying outsiders. At noon, mature love treads all shadows underfoot in total clarity.\nHowever, if love declines into "afternoon", lengthening shadows fall before them—signifying internal deceit where the lovers begin blinding and betraying one another, ending in love’s "first minute, after noon, is night."',
  },

  // 7. Kaleidoscope Short Story — Eveline (+3)
  {
    id: 'eng-54',
    number: 54,
    subjectId: 'eng',
    section: 'C',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2024',
    chapter: 'Kaleidoscope Short Story — Eveline',
    prompt:
      'In James Joyce’s "Eveline", why does Eveline suddenly freeze at the North Wall quay instead of boarding the ship to Buenos Aires with Frank?',
    options: [
      'Paralysing fear of the unknown combined with guilt over her promise to her dying mother',
      'Frank forgets to buy her passage ticket',
      'Her father physically drags her away from the port',
      'She receives a promotion at the Stores',
    ],
    correctOptionIndex: 0,
    explanation:
      'Eveline embodies Joyce’s theme of Dublin paralysis—trapped by filial duty, guilt, and terror of an unfamiliar life.',
  },
  {
    id: 'eng-55',
    number: 55,
    subjectId: 'eng',
    section: 'C',
    type: 'subjective',
    marks: 4,
    pyqYear: 'CBSE 2022',
    chapter: 'Kaleidoscope Short Story — Eveline',
    prompt:
      'How does James Joyce use the recurring motif of "dust" and "familiar objects" to convey Eveline’s psychological dilemma?',
    wordLimit: '80–100 words',
    explanation:
      '4-mark Kaleidoscope Short Story question focusing on symbolism and mood.',
    markingScheme: [
      'Dust as symbol of stagnation, suffocating domestic drudgery, and decaying Dublin life (2 marks).',
      'Familiar objects (yellowing priest’s photograph, broken harmonium) reveal her emotional attachment and reluctance to sever ties (2 marks).',
    ],
    modelAnswer:
      'Throughout "Eveline", the smell of "dusty cretonne" symbolises the suffocating monotony and stagnation of Eveline’s domestic routine—no matter how faithfully she dusts, decay returns. Yet, as she glances around the familiar room at the yellowing photograph of her father’s priest friend and the broken harmonium, these shabby relics evoke nostalgic security. Joyce uses this tension between suffocation and familiarity to explain why she ultimately cannot escape.',
  },
  {
    id: 'eng-56',
    number: 56,
    subjectId: 'eng',
    section: 'C',
    type: 'subjective',
    marks: 8,
    pyqYear: 'CBSE 2020',
    chapter: 'Kaleidoscope Short Story — Eveline',
    prompt:
      'Discuss "Eveline" as a poignant portrayal of emotional paralysis and the conflict between personal happiness and familial obligation.',
    wordLimit: '180–220 words',
    explanation:
      '8-mark CBSE Long Answer analysing character psychology, epiphany, and Joyce’s thematic vision.',
    markingScheme: [
      'Oppressive home environment: Abusive, stingy father, hard work at Stores, dead mother’s cautionary fate (2.5 marks).',
      'Promise of liberation: Frank offers affection, respect, and a new home in Buenos Aires (2 marks).',
      'Climax at North Wall: Sensory panic ("All the seas of the world tumbled about her heart") and helpless animal imagery (2 marks).',
      'Thematic synthesis on Joyce’s concept of paralysis (1.5 marks).',
    ],
    modelAnswer:
      'James Joyce’s "Eveline" captures the devastating grip of psychological paralysis on a young Dublin woman torn between escape and obligation. At nineteen, Eveline endures a joyless life—exploited at the Stores, denied her wages by an increasingly violent father, and haunted by the memory of her mother’s "life of commonplace sacrifices closing in final craziness."\nFrank, an open-hearted sailor, represents dignity, affection, and freedom in Buenos Aires. Sitting by the window, Eveline resolves that she has a right to happiness. Yet the sound of a street organ revives her dying mother’s plea to "keep the home together as long as she could."\nAt the North Wall station, the decisive moment arrives—and overwhelms her. Instead of salvation, the sea seems poised to drown her. Clinging desperately to the iron railing, she turns to Frank "passive, like a helpless animal," her eyes giving no sign of love or recognition. Joyce leaves us with an unforgettable portrait of how duty, fear, and conditioning can imprison the human spirit even when the cage door stands wide open.',
  },

  // 8. Kaleidoscope Non-Fiction — Freedom (+2)
  {
    id: 'eng-57',
    number: 57,
    subjectId: 'eng',
    section: 'C',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2023',
    chapter: 'Kaleidoscope Non-Fiction — Freedom',
    prompt:
      'In George Bernard Shaw’s essay "Freedom", why does he argue that "there is no such thing as absolute personal freedom"?',
    options: [
      'Because humans are inherently bound by biological necessities like eating, sleeping, and breathing',
      'Because modern technology has eliminated leisure time',
      'Because every citizen is legally imprisoned at birth',
      'Because philosophers banned the word freedom',
    ],
    correctOptionIndex: 0,
    explanation:
      'Shaw humorously reminds readers that Nature itself enslaves us to sleep, hunger, and bodily needs—so real freedom is maximising leisure beyond natural necessity.',
  },
  {
    id: 'eng-58',
    number: 58,
    subjectId: 'eng',
    section: 'C',
    type: 'subjective',
    marks: 4,
    pyqYear: 'CBSE 2021',
    chapter: 'Kaleidoscope Non-Fiction — Freedom',
    passage:
      '"What is a perfectly free person? Evidently a person who can do what he likes, when he likes, and where he likes, or do nothing at all if he prefers it. Well, there is no such person, and there never can be any such person."',
    prompt:
      'Based on the extract from G.B. Shaw’s "Freedom":\n(a) How does Shaw distinguish between "natural slavery" and "unnatural slavery"? (2)\n(b) What witty warning does Shaw give regarding the vote and political liberty? (2)',
    wordLimit: '80–100 words',
    explanation:
      '4-mark CBSE Extract-Based question from Kaleidoscope Non-Fiction.',
    markingScheme: [
      '(a) Natural slavery = unavoidable biological needs (sleep, food); Unnatural slavery = man-made economic/class domination of one person by another (2 marks).',
      '(b) Voting alone does not guarantee freedom if workers lack economic leisure and remain manipulated by press/elites (2 marks).',
    ],
    modelAnswer:
      '(a) Shaw distinguishes between "natural slavery" to Nature (necessity of eating, sleeping, and earning basic sustenance) and "unnatural slavery" of man to man (when one class exploits another’s labour to live in idleness).\n(b) Shaw warns that constitutional slogans and the ballot box mean little unless citizens gain real economic security and leisure rather than merely choosing which masters rule them.',
  },

  // 9. Kaleidoscope Poetry — Kubla Khan / Time and Time Again (+2)
  {
    id: 'eng-59',
    number: 59,
    subjectId: 'eng',
    section: 'C',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2022',
    chapter: 'Kaleidoscope Poetry — Kubla Khan / Time and Time Again',
    prompt:
      'In Samuel Taylor Coleridge’s "Kubla Khan", the "sunny pleasure-dome with caves of ice" is celebrated as a "miracle of rare device" because it:',
    options: [
      'Harmonises opposites—sunlight and ice, human artifice and untamed nature',
      'Was constructed entirely out of solid gold in one night',
      'Survived an ancient volcanic eruption in Persia',
      'Served as a military fortress against Mongol invaders',
    ],
    correctOptionIndex: 0,
    explanation:
      'Coleridge’s Romantic imagination reconciles paradoxical elements ("sunny" warmth and "caves of ice") into unified aesthetic wonder.',
  },
  {
    id: 'eng-60',
    number: 60,
    subjectId: 'eng',
    section: 'C',
    type: 'subjective',
    marks: 4,
    pyqYear: 'CBSE 2020',
    chapter: 'Kaleidoscope Poetry — Kubla Khan / Time and Time Again',
    passage:
      '"Or listen to the clocktowers / of any old well-managed city / beating their brass wings together / in a sudden frenzy of strokes..." — A.K. Ramanujan, "Time and Time Again"',
    prompt:
      'Based on the extract from "Time and Time Again":\n(a) What do the competing chimes of clocktowers symbolise in the poem? (2)\n(b) How does the poem end on a note of sudden urban tension? (2)',
    wordLimit: '80–100 words',
    explanation:
      '4-mark Kaleidoscope Poetry extract PYQ on A.K. Ramanujan’s urban imagery.',
    markingScheme: [
      '(a) Competing religious/communal identities and cultural histories coexisting noisily yet slightly out of sync in Indian cities (2 marks).',
      '(b) A sudden "zigzag sky" / communal riot or sudden crisis shatters the fragile harmony ("beating their brass wings") (2 marks).',
    ],
    modelAnswer:
      '(a) The slightly asynchronous clocktowers—donated by diverse communities—symbolise the pluralistic yet uneasy coexistence of varied faiths and histories inside modern cities.\n(b) Beneath the surface order of a "well-managed city" lurks volatile communal tension that can erupt unexpectedly like a lightning-split sky, fracturing everyday peace.',
  },

  // 10. Kaleidoscope Drama — Chandalika (+2)
  {
    id: 'eng-61',
    number: 61,
    subjectId: 'eng',
    section: 'C',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2023',
    chapter: 'Kaleidoscope Drama — Chandalika',
    prompt:
      'In Rabindranath Tagore’s play "Chandalika", what single request by the Buddhist monk Ananda triggers Prakriti’s spiritual awakening?',
    options: [
      '"Give me water" — treating her as an equal human being despite her outcaste birth',
      '"Teach me your mother’s spells"',
      '"Follow me to the royal palace"',
      '"Sell your flowers at the temple gate"',
    ],
    correctOptionIndex: 0,
    explanation:
      'Ananda’s simple words "Give me water" shatter Prakriti’s internalised caste humiliation, declaring that the same God made them both.',
  },
  {
    id: 'eng-62',
    number: 62,
    subjectId: 'eng',
    section: 'C',
    type: 'subjective',
    marks: 8,
    pyqYear: 'CBSE 2021',
    chapter: 'Kaleidoscope Drama — Chandalika',
    prompt:
      'Trace Prakriti’s emotional and spiritual transformation in Tagore’s "Chandalika"—from humiliated outcaste to proud self-assertion, possessive infatuation, and final remorse.',
    wordLimit: '180–220 words',
    explanation:
      '8-mark CBSE Kaleidoscope Drama essay on Prakriti’s dramatic arc.',
    markingScheme: [
      'Initial stage: Social ostracism as a Chandal girl internalising shame and bitterness (2 marks).',
      'Awakening: Ananda’s plea for water grants her a "new birth" of human dignity (2 marks).',
      'Possessive pride: Misreading spiritual compassion as personal desire, forcing her mother to cast the primeval spell (2 marks).',
      'Climax & Remorse: Seeing Ananda’s radiant calm degraded by the spell, Prakriti begs her mother to undo it and seeks forgiveness (2 marks).',
    ],
    modelAnswer:
      'Rabindranath Tagore’s "Chandalika" charts a deeply psychological arc through its protagonist, Prakriti. At the play’s opening, Prakriti is embittered by rigid caste exclusion, viewing herself as cursed and unworthy.\nHer transformation begins when Ananda, a disciple of the Buddha, asks her for water at the well, affirming their shared humanity. Overwhelmed by this "new birth", Prakriti sheds centuries of humiliation—yet her newfound self-worth soon tips into fierce, possessive egoism. Mistaking Ananda’s universal compassion for personal attachment, she compels her reluctant mother to wield dark primeval magic to drag the monk to her door.\nWhen Ananda finally appears—his spiritual radiance dimmed by exhaustion and anguish—Prakriti is horrified by the violence of her own desire. Realising that coercive love destroys the very purity she worshipped, she pleads with her mother to break the spell even as her mother dies from the exertion. Falling at Ananda’s feet for forgiveness, Prakriti completes her journey from humiliated victim to humbled, awakened soul.',
  },

  // 11. Fiction — The Financial Expert / A Tiger for Malgudi (+3)
  {
    id: 'eng-63',
    number: 63,
    subjectId: 'eng',
    section: 'C',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2024',
    chapter: 'Fiction — The Financial Expert / A Tiger for Malgudi',
    prompt:
      'In R.K. Narayan’s "A Tiger for Malgudi", what is the name of the tiger who narrates his own life journey from the jungle to the circus and finally to spiritual serenity?',
    options: ['Raja', 'Sher Khan', 'Sultan', 'Moti'],
    correctOptionIndex: 0,
    explanation:
      'Raja the tiger is the first-person narrator of R.K. Narayan’s philosophical novel "A Tiger for Malgudi".',
  },
  {
    id: 'eng-64',
    number: 64,
    subjectId: 'eng',
    section: 'C',
    type: 'subjective',
    marks: 4,
    pyqYear: 'CBSE 2022',
    chapter: 'Fiction — The Financial Expert / A Tiger for Malgudi',
    prompt:
      'In R.K. Narayan’s "The Financial Expert", how does Margayya’s obsession with wealth affect his relationship with his son Balu?',
    wordLimit: '80–100 words',
    explanation:
      '4-mark CBSE Fiction question on Margayya and Balu.',
    markingScheme: [
      'Excessive pampering and over-ambition: Margayya tries to buy Balu’s academic success and social prestige (2 marks).',
      'Emotional estrangement: Balu rebels, tears up Margayya’s ledger/runs away, and grows idle despite Margayya’s fortune (2 marks).',
    ],
    modelAnswer:
      'Margayya equates money with total respectability and projects his ambitions onto his son Balu. Obsessed with accumulating wealth through Dr. Pal’s manuscript and high-interest lending, Margayya alternates between indulgent spoiling and harsh academic pressure. Starved of genuine guidance, Balu destroys Margayya’s precious account book, fails his exams, runs away to Madras, and falls under Dr. Pal’s corrupting influence—proving that Margayya’s fortune cannot buy familial harmony.',
  },
  {
    id: 'eng-65',
    number: 65,
    subjectId: 'eng',
    section: 'C',
    type: 'subjective',
    marks: 8,
    pyqYear: 'CBSE 2020',
    chapter: 'Fiction — The Financial Expert / A Tiger for Malgudi',
    prompt:
      'Compare Captain’s treatment of Raja with that of the Master (Swami) in R.K. Narayan’s "A Tiger for Malgudi". How does Narayan satirise human arrogance?',
    wordLimit: '180–220 words',
    explanation:
      '8-mark CBSE Fiction Long Answer contrasting exploitation vs. spiritual compassion.',
    markingScheme: [
      'Captain’s approach (2.5 marks): Starvation, whip, electric gadget, and circus humiliation driven by ego and commercial greed.',
      'Master’s approach (2.5 marks): Non-violence, calm inner stillness, addressing Raja as an equal soul rather than a "beast".',
      'Satire on human arrogance (2 marks): Humorous critique of panicked townspeople, pompous hunters, and film directors.',
      'Philosophical resolution (1 mark): Raja’s peaceful surrender to old age at the zoo under the Master’s blessing.',
    ],
    modelAnswer:
      'R.K. Narayan uses the contrasting figures of Captain and the Master to explore power, ego, and spiritual liberation in "A Tiger for Malgudi".\nCaptain, owner of the Grand Malgudi Circus, represents aggressive human domination. He breaks Raja’s spirit through starvation, whips, and cages, reducing a majestic creature to a commercial spectacle. His hubris peaks when he uses a metallic prod during a film shoot, provoking the fatal swipe that ends his own life.\nIn stark contrast, the Master—a serene ascetic—approaches the terrified tiger without weapons or fear. Speaking gently to Raja’s inner consciousness, he rejects the word "brute" and frees Raja from anger and vengeance. Together they live in meditative harmony in the hills until Raja grows old and willingly enters a zoo to bring joy to children.\nThrough Raja’s observant eyes, Narayan gently satirises human vanity—from trigger-happy officials to pompous schoolteachers—revealing that true mastery comes not from the whip, but from compassion and self-restraint.',
  },
];
