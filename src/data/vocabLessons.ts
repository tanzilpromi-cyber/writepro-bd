// Post-M10: six vocabulary-for-writing lessons that close the high-priority gaps found in the
// resource coverage report (docs/resources/RESOURCE_COVERAGE_REPORT.md). All explanations,
// examples, exercises and answers are original. `sources` cites where the same concept is taught
// in the reference textbook (unit and pages only); nothing from the book is reproduced.
import type { Lesson, SourceRef } from '../types'
import { bi, ex, fix, mcq, task } from './helpers'

const L3 = (n: number, l: Omit<Lesson, 'id' | 'moduleId'>): Lesson => ({ id: `m3-l${String(n).padStart(2, '0')}`, moduleId: 'm3', ...l })
const EVU = 'English Vocabulary in Use: Upper-intermediate, 4th ed. (McCarthy & O\'Dell, Cambridge University Press, 2017)'
const ref = (unit: number, relation: SourceRef['relation'], note?: string): SourceRef => ({ source: EVU, unit: `Unit ${unit}`, pages: `${6 + 2 * unit}–${7 + 2 * unit}`, relation, note })

export const VOCAB_LESSONS: Lesson[] = [
  L3(4, {
    title: 'Word Formation: Suffixes and Word Classes', titleBn: 'শব্দ গঠন: প্রত্যয় ও শব্দশ্রেণি', level: 2, minutes: 18,
    objectives: ['Use the right word class (noun, verb, adjective, adverb) in each position.', 'Form nouns, adjectives and adverbs with common suffixes.', 'Avoid word-form errors such as "a complain" or "economical growth".'],
    explain: [
      bi('Many English words belong to a family: decide (verb) → decision (noun) → decisive (adjective) → decisively (adverb). The ending (suffix) usually shows the word class. Noun suffixes: -tion/-sion (decision), -ment (development), -ness (awareness), -ity (ability), -ance/-ence (importance), -er/-or (employer). Adjective suffixes: -al (national), -ive (effective), -ful/-less (useful, useless), -ous (dangerous), -able/-ible (affordable). Adverbs usually add -ly (effectively).',
        'অনেক ইংরেজি শব্দ একটি পরিবারের অংশ: decide (verb) → decision (noun) → decisive (adjective) → decisively (adverb)। শেষের অংশ (suffix) দেখে সাধারণত শব্দশ্রেণি বোঝা যায়।'),
      bi('Choose the form by its position. After an article or a possessive you need a noun ("a complaint", "their decision"); before a noun, an adjective ("economic growth"); after a verb, to describe how, an adverb ("worked effectively"). Bangla often uses one form for several jobs, so learners write "a complain" or "take decide". Check the position, then the ending.',
        'অবস্থান দেখে রূপ বাছুন: article বা possessive-এর পরে noun ("a complaint"), noun-এর আগে adjective ("economic growth"), verb-এর পরে "কীভাবে" বোঝাতে adverb ("worked effectively")।'),
      bi('Some pairs differ in meaning, not only in class: economic (about the economy: economic growth) vs economical (saving money: an economical car); historic (important in history: a historic agreement) vs historical (about the past: historical records); sensible (wise) vs sensitive (easily affected).',
        'কিছু জোড়ার অর্থই আলাদা: economic (অর্থনীতি সম্পর্কিত) বনাম economical (মিতব্যয়ী); historic (ঐতিহাসিকভাবে গুরুত্বপূর্ণ) বনাম historical (অতীত সম্পর্কিত)।'),
    ],
    examples: [
      ex('We have received your complain.', 'We have received your complaint.', 'After "your" a noun is needed: complaint.', '"your"-এর পরে noun: complaint।'),
      ex('The government took a quick decide.', 'The government took a quick decision.', 'After an adjective, a noun: decision. ("Made a quick decision" is also common.)', 'adjective-এর পরে noun: decision।'),
      ex('Bangladesh has achieved economical growth.', 'Bangladesh has achieved economic growth.', '"Economic" = relating to the economy.', '"economic" মানে অর্থনীতি সম্পর্কিত।'),
    ],
    mistakes: [
      ex('The project was success.', 'The project was a success. / The project was successful.', 'Either a noun with an article or the adjective.', 'article সহ noun অথবা adjective।'),
      ex('He spoke very confident.', 'He spoke very confidently.', 'Describing how he spoke needs an adverb.', '"কীভাবে" বোঝাতে adverb।'),
    ],
    guided: [
      mcq('Choose: "Public ___ of dengue prevention has increased."', ['aware', 'awareness', 'awarely', 'awared'], 1, 'After the adjective "public", a noun: awareness.', 'adjective-এর পরে noun।', 'word-form'),
      mcq('Choose: "Solar panels are an ___ way to cut electricity bills."', ['economic', 'economical', 'economy', 'economically'], 1, 'Saving money = economical.', 'খরচ বাঁচানো = economical।', 'word-form'),
      mcq('Choose: "The new law was ___ enforced."', ['strict', 'strictness', 'strictly', 'stricter'], 2, 'Describing how it was enforced: adverb.', 'কীভাবে প্রয়োগ হলো, তাই adverb।', 'word-form'),
      fix('Correct the word form.', 'The develop of rural roads is essential.', 'The development of rural roads is essential.', 'After "The", a noun: development.', '"The"-এর পরে noun।', 'word-form'),
    ],
    independent: [task('Write one sentence with each form: decide / decision / decisive; effect / effective / effectively; able / ability / enable.', 'Bangladesh Bank decided to raise the policy rate. The decision surprised investors. It was a decisive step against inflation.\nThe campaign had a clear effect on attendance. Effective teaching needs small classes. The funds were used effectively.\nFew farmers are able to store their crops. Their ability to bargain is limited. Cold storage would enable them to sell later.', 'Check the position of each word: after "the/a", before a noun, or after a verb.', 'প্রতিটি শব্দের অবস্থান দেখুন।')],
    test: [
      mcq('Which sentence is correct?', ['The minister gave an explain.', 'The minister gave an explanation.', 'The minister gave an explaining.', 'The minister gave an explained.'], 1, 'Noun after "an": explanation.', '"an"-এর পরে noun: explanation।', 'word-form'),
      mcq('Choose: "This was a ___ day for the country: the bridge opened."', ['historical', 'historic', 'history', 'historian'], 1, 'Important in history = historic.', 'ঐতিহাসিকভাবে গুরুত্বপূর্ণ = historic।', 'word-form'),
      fix('Correct the error.', 'Corruption reduces the efficient of public services.', 'Corruption reduces the efficiency of public services.', 'Noun after "the": efficiency.', 'noun: efficiency।', 'word-form'),
    ],
    sources: [ref(70, 'consistent', 'Suffixes'), ref(73, 'consistent', 'Abstract nouns')],
  }),
  L3(5, {
    title: 'Word Formation: Prefixes, Opposites and Roots', titleBn: 'শব্দ গঠন: উপসর্গ, বিপরীত শব্দ ও মূল', level: 3, minutes: 16,
    objectives: ['Form opposites with un-, in-/im-/il-/ir-, dis- and mis-.', 'Use prefixes such as over-, under-, re-, pre-, post-, inter-, anti- and co-.', 'Use word parts to work out the meaning of unfamiliar words, for example in IBA vocabulary items.'],
    explain: [
      bi('Negative prefixes make opposites: un- (unemployment, unfair), in- (inadequate), im- before m/p (impossible, immature), il- before l (illegal), ir- before r (irregular), dis- (disagree, dishonest), mis- = wrongly (misuse, misunderstand). There is no rule for every word, so learn the common ones as a group: unequal, inaccurate, irresponsible, illegal, disadvantage.',
        'নেতিবাচক উপসর্গ বিপরীত অর্থ তৈরি করে: un-, in-, im- (m/p-এর আগে), il- (l-এর আগে), ir- (r-এর আগে), dis-, mis- (ভুলভাবে)।'),
      bi('Other prefixes add a precise meaning: over- (too much: overcrowded), under- (too little: underfunded), re- (again: rebuild), pre- (before: pre-monsoon), post- (after: post-war), inter- (between: international), anti- (against: anti-corruption), co- (together: cooperate), multi- (many: multinational), sub- (below: subsidy, substandard).',
        'অন্য উপসর্গ নির্দিষ্ট অর্থ যোগ করে: over- (অতিরিক্ত), under- (কম), re- (আবার), pre- (আগে), post- (পরে), inter- (মধ্যে), anti- (বিরুদ্ধে)।'),
      bi('Roots help with unknown words. "Bene" = good (benefit, beneficial); "mal" = bad (malnutrition, malfunction); "scrib/script" = write (prescribe, manuscript); "port" = carry (export, transport); "dict" = say (predict, contradict); "chron" = time (chronic). In a test, break the word into parts and check the meaning against the sentence.',
        'মূল শব্দাংশ অজানা শব্দ বুঝতে সাহায্য করে: bene = ভালো, mal = খারাপ, port = বহন করা, dict = বলা, chron = সময়।'),
    ],
    examples: [
      ex('Many schools are under budget and over students.', 'Many schools are underfunded and overcrowded.', 'Prefixed adjectives say it precisely.', 'উপসর্গযুক্ত adjective নির্দিষ্ট অর্থ দেয়।'),
      ex('Child labour is unlegal.', 'Child labour is illegal.', 'Before "l", the negative prefix is il-.', '"l"-এর আগে il-।'),
    ],
    mistakes: [ex('The data were unaccurate.', 'The data were inaccurate.', '"Accurate" takes in-.', '"accurate"-এর বিপরীত inaccurate।')],
    guided: [
      mcq('Opposite of "responsible":', ['unresponsible', 'irresponsible', 'disresponsible', 'inresponsible'], 1, 'Before r: ir-.', '"r"-এর আগে ir-।', 'word-form'),
      mcq('"Chronic" poverty is poverty that…', ['lasts a long time', 'is sudden', 'affects children', 'is hidden'], 0, '"Chron" = time: long-lasting.', '"chron" = সময়: দীর্ঘস্থায়ী।', 'word-choice'),
      mcq('Choose: "Rural clinics are ___: they lack staff, medicine and equipment."', ['overfunded', 'underfunded', 'refunded', 'prefunded'], 1, 'Under- = too little.', 'under- = কম।', 'word-form'),
      fix('Correct the prefix.', 'Many readers disunderstood the report.', 'Many readers misunderstood the report.', 'Mis- = wrongly.', 'mis- = ভুলভাবে।', 'word-form'),
    ],
    independent: [task('Write four sentences about education in Bangladesh using: underpaid, overcrowded, inadequate, reform.', 'Many primary teachers are underpaid, so talented graduates avoid the profession. Classrooms in urban schools are often overcrowded. Rural schools have inadequate science equipment. The government plans to reform the examination system.', 'Each prefix should add real meaning.', 'প্রতিটি উপসর্গ যেন অর্থ যোগ করে।')],
    test: [
      mcq('Opposite of "legal":', ['unlegal', 'illegal', 'inlegal', 'dislegal'], 1, 'il- before l.', '"l"-এর আগে il- বসে।', 'word-form'),
      mcq('"Malnutrition" means…', ['poor nutrition', 'good nutrition', 'too much food', 'food prices'], 0, '"Mal" = bad.', '"mal" = খারাপ।', 'word-choice'),
      mcq('Choose: "The two countries signed an ___ agreement on river water."', ['international', 'intranational', 'internal', 'interior'], 0, 'Between nations: international.', 'দেশগুলোর মধ্যে।', 'word-form'),
    ],
    sources: [ref(71, 'consistent', 'Prefixes'), ref(72, 'consistent', 'Roots')],
  }),
  L3(6, {
    title: 'Conceding and Contrasting in an Argument', titleBn: 'যুক্তিতে স্বীকার করা ও বৈপরীত্য দেখানো', level: 4, minutes: 18,
    objectives: ['Concede a point before answering it (acknowledge, admittedly, it is true that).', 'Distinguish "on the other hand" from "on the contrary".', 'Use contrast markers correctly in essays and letters.'],
    explain: [
      bi('Strong arguments admit what is true on the other side, then answer it. This is called concession. Useful forms: "It is true that…, but…"; "Admittedly, …; however, …"; "Although…, …"; "While some argue that…, …"; and verbs such as acknowledge, accept, admit and concede ("Critics concede that the bridge has cut travel times, but they question its cost.").',
        'শক্তিশালী যুক্তি প্রতিপক্ষের সত্য কথা স্বীকার করে, তারপর জবাব দেয়। একে concession বলে: "It is true that…, but…", "Admittedly…", "Although…"।'),
      bi('"On the other hand" adds a different view that is ALSO true: "Online classes are flexible. On the other hand, they demand self-discipline." "On the contrary" says the previous idea is WRONG: "The policy did not reduce prices; on the contrary, prices rose." Do not use "on the contrary" just to introduce a second point.',
        '"On the other hand" আরেকটি সত্য দিক যোগ করে; "on the contrary" বলে আগের কথাটি ভুল, আসলে উল্টো সত্য।'),
      bi('Other markers: "however" and "nevertheless" (contrast with what came before), "in contrast" and "whereas" (compare two different things), "despite/in spite of" + noun or -ing ("despite the rain"), "although" + clause. Never combine "although" with "but" in one sentence.',
        'অন্যান্য: however, nevertheless, in contrast, whereas, despite + noun, although + clause। একই বাক্যে although ও but একসঙ্গে নয়।'),
    ],
    examples: [
      ex('Tourism creates jobs. On the contrary, it damages beaches.', 'Tourism creates jobs. On the other hand, it damages beaches.', 'Both points are true: "on the other hand".', 'দুটিই সত্য: on the other hand।'),
      ex(null, 'Admittedly, mega projects are expensive; however, they can raise growth for decades.', 'A concession followed by the writer\'s answer.', 'আগে স্বীকার, তারপর জবাব।'),
    ],
    mistakes: [ex('Despite of the cost, the project continued.', 'Despite the cost, the project continued. / In spite of the cost, the project continued.', '"Despite" takes no "of".', '"despite"-এর পরে "of" নয়।')],
    guided: [
      mcq('Choose: "The scheme did not help small farmers; ___, it mainly benefited large landowners."', ['on the other hand', 'on the contrary', 'in addition', 'for example'], 1, 'The first idea is denied and the opposite stated.', 'আগের কথা অস্বীকার করে উল্টোটা বলা।', 'transitions'),
      mcq('Choose: "City life offers more jobs. ___, it is expensive and crowded."', ['On the contrary', 'On the other hand', 'As a result', 'For instance'], 1, 'A second, also-true view.', 'আরেকটি সত্য দিক।', 'transitions'),
      mcq('Which sentence concedes a point?', ['Admittedly, the policy is costly, but it saves lives.', 'The policy is costly and useless.', 'The policy saves lives.', 'Therefore, the policy saves lives.'], 0, '"Admittedly" accepts a point before answering it.', '"admittedly" স্বীকার করে।', 'transitions'),
      fix('Correct the error.', 'Although the rain was heavy, but the exam was held.', 'Although the rain was heavy, the exam was held.', 'Not "although… but".', '"although… but" নয়।', 'conjunction'),
    ],
    independent: [task('Write a short paragraph (about 80 words) on "Should private cars be banned in central Dhaka?" that concedes one point to the other side and then answers it.', 'Admittedly, a ban would hurt people who depend on cars, such as patients and the elderly, and some businesses would lose customers at first. However, central Dhaka cannot absorb more vehicles: private cars carry a small share of passengers but take most of the road space. A ban, introduced gradually and combined with better buses and safe footpaths, would move far more people. Exemptions for emergency and disability vehicles would answer the strongest objection.', 'Use one concession marker and one contrast marker.', 'একটি concession ও একটি contrast marker ব্যবহার করুন।', 70)],
    test: [
      mcq('"On the contrary" is correct in which sentence?', ['Rice is cheap. On the contrary, fish is expensive.', 'The test was not easy; on the contrary, it was the hardest yet.', 'Phones help students. On the contrary, they distract them.', 'Banks lend money. On the contrary, they take deposits.'], 1, 'It denies "easy" and states the opposite.', 'আগের কথার বিপরীত সত্য।', 'transitions'),
      mcq('Choose: "___ the delays, the bridge was completed."', ['Although', 'Despite', 'However', 'Whereas'], 1, '"Despite" + noun phrase.', 'despite + noun।', 'transitions'),
      mcq('Which verb concedes a point formally?', ['concede', 'conceive', 'conceal', 'concern'], 0, '"Concede" = accept that something is true.', 'concede = স্বীকার করা।', 'word-choice'),
    ],
    sources: [ref(64, 'consistent', 'Concession and contrast; the book\'s distinction between "on the other hand" and "on the contrary" is taught here and refines lesson m4-l09, which lists "on the other hand" only under contrast.')],
  }),
  L3(7, {
    title: 'Stating and Qualifying Your Opinion', titleBn: 'মতামত প্রকাশ ও সংযত করা', level: 3, minutes: 15,
    objectives: ['State a position clearly without "In my opinion, I think".', 'Show how certain you are (strong, moderate, cautious).', 'Attribute views to others accurately (argue, claim, suggest).'],
    explain: [
      bi('State your view once and clearly. Formal options: "I would argue that…", "It seems clear that…", "There is strong evidence that…", "I am not convinced that…". Avoid stacking ("In my opinion, I think that…") and avoid "I strongly feel" in exam essays; your reasons, not your feelings, persuade the examiner.',
        'আপনার মত একবার স্পষ্টভাবে বলুন: "I would argue that…", "It seems clear that…"। "In my opinion, I think" একসঙ্গে নয়।'),
      bi('Match the strength of your words to your evidence. Strong: "clearly", "undoubtedly", "there is little doubt that". Moderate: "probably", "it is likely that". Cautious: "may", "could", "it seems that", "the evidence suggests". Overclaiming ("This will definitely end poverty") weakens an argument.',
        'প্রমাণ অনুযায়ী জোর দিন: শক্তিশালী (clearly), মাঝারি (probably), সতর্ক (may, suggests)। অতিরঞ্জন যুক্তি দুর্বল করে।'),
      bi('Report other people\'s views with a reporting verb that fits: argue (gives reasons), claim (may not be true), suggest (tentative), maintain (keeps saying), point out (states a fact), acknowledge (accepts). "Critics claim that…" signals that you may disagree.',
        'অন্যের মত জানাতে উপযুক্ত reporting verb: argue, claim, suggest, maintain, point out, acknowledge।'),
    ],
    examples: [
      ex('In my opinion, I think that the tax is unfair.', 'I would argue that the tax is unfair, because it falls most heavily on poor families.', 'One opinion marker, followed by a reason.', 'একটি opinion marker, তারপর কারণ।'),
      ex('This policy will definitely solve unemployment.', 'This policy is likely to reduce unemployment among young graduates.', 'A claim that matches the evidence.', 'প্রমাণ অনুযায়ী দাবি।'),
    ],
    mistakes: [ex('According to me, the plan is good.', 'In my view, the plan is sound. / I believe the plan is sound.', '"According to" is used for other people or sources, not "me".', '"according to me" নয়।')],
    guided: [
      mcq('Most suitable for an exam essay:', ['In my opinion I think phones are bad.', 'I strongly feel phones are bad.', 'I would argue that unlimited phone use harms young children\'s sleep.', 'Phones are 100% bad.'], 2, 'A clear position with a specific claim.', 'স্পষ্ট ও নির্দিষ্ট অবস্থান।', 'formality'),
      mcq('Which reporting verb suggests the writer doubts the claim?', ['point out', 'claim', 'acknowledge', 'show'], 1, '"Claim" signals the statement may not be true.', '"claim" সন্দেহ বোঝাতে পারে।', 'word-choice'),
      mcq('Choose the cautious version:', ['Remittances are the only cause of rural growth.', 'Remittances appear to be one cause of rural growth.', 'Remittances definitely cause rural growth.', 'Remittances always cause growth.'], 1, '"Appear to be one cause" is cautious.', 'এটি সতর্ক ও সংযত দাবি।', 'hedge'),
      fix('Rewrite in formal English.', 'According to me, online classes are not effective.', ['In my view, online classes are not effective.', 'I believe online classes are not effective.', 'I would argue that online classes are not effective.'], 'Avoid "according to me".', '"according to me" এড়িয়ে চলুন।', 'formality'),
    ],
    independent: [task('Write three sentences on "Should Bangla be the medium of instruction in universities?": one stating your view, one reporting an opposing view with a suitable verb, one cautious claim.', 'I would argue that universities should teach mainly in Bangla, with strong English support. Some educators maintain that English-medium teaching is essential for access to international research. The evidence suggests that students understand complex ideas better in their first language.', 'Use one opinion phrase, one reporting verb and one hedge.', 'একটি opinion phrase, একটি reporting verb, একটি hedge।')],
    test: [
      mcq('Which phrase states an opinion formally?', ['I would argue that', 'According to me', 'In my opinion I think', 'I personally myself believe'], 0, 'Formal and not repetitive.', 'আনুষ্ঠানিক এবং পুনরাবৃত্তিহীন।', 'formality'),
      mcq('"The minister ___ that the project was on schedule, but the report shows delays." (the writer doubts it)', ['proved', 'claimed', 'showed', 'demonstrated'], 1, '"Claimed" signals doubt.', '"claimed" সন্দেহ বোঝায়।', 'word-choice'),
      mcq('Which is an overclaim?', ['This reform will completely eliminate corruption.', 'This reform may reduce some forms of corruption.', 'This reform is likely to make bribery harder.', 'Evidence suggests the reform helps.'], 0, '"Completely eliminate" cannot be supported.', 'অতিরঞ্জিত দাবি।', 'hedge'),
    ],
    sources: [ref(42, 'consistent', 'Belief and opinion'), ref(45, 'consistent', 'Speaking (reporting verbs)')],
  }),
  L3(8, {
    title: 'Working Out Meaning from Context', titleBn: 'প্রসঙ্গ থেকে শব্দের অর্থ অনুমান', level: 3, minutes: 15,
    objectives: ['Use definition, example, contrast and cause clues to guess the meaning of an unknown word.', 'Check a guess against the whole sentence.', 'Answer "word in context" questions in BCS and Bank comprehension.'],
    explain: [
      bi('You rarely need a dictionary to answer a comprehension question. Look for clues near the word. Definition: "…remittances, or money sent home by workers abroad…". Example: "perishable goods such as fish, milk and vegetables" (things that spoil). Contrast: "Unlike his frugal brother, he spent freely" (frugal = careful with money). Cause or result: "The roads were impassable, so the ambulance could not reach the village" (impassable = impossible to travel on).',
        'অজানা শব্দের আশপাশে সূত্র খুঁজুন: সংজ্ঞা (or, that is), উদাহরণ (such as), বৈপরীত্য (unlike, but), কারণ-ফল (so, because)।'),
      bi('Then use word parts (see the prefixes lesson) and the word\'s position: is it a noun, verb or adjective? Finally, replace the word with your guess and read the sentence again. If the sentence still makes sense, your guess is probably right.',
        'তারপর শব্দাংশ ও অবস্থান দেখুন। অনুমিত অর্থ বসিয়ে বাক্যটি আবার পড়ুন; অর্থ ঠিক থাকলে অনুমান সম্ভবত সঠিক।'),
      bi('In a "meaning in context" question, the answer is the meaning in THIS sentence, not the most common meaning. "The bank of the river" and "a state bank" use the same word differently.',
        'প্রশ্নে এই বাক্যে শব্দটির অর্থ চাওয়া হয়, সবচেয়ে প্রচলিত অর্থ নয়।'),
    ],
    examples: [
      ex(null, 'The drought left the soil arid; nothing would grow without irrigation.', '"Nothing would grow" and "drought" show that arid = very dry.', '"arid" = শুষ্ক।'),
      ex(null, 'Unlike the transparent tender process of the past, this year\'s contracts were awarded in secret.', 'The contrast with "in secret" shows that transparent = open.', '"transparent" = স্বচ্ছ, প্রকাশ্য।'),
    ],
    mistakes: [ex('"Bank" in "erosion along the bank of the Jamuna" means a financial institution.', '"Bank" here means the side of a river.', 'Use the context, not the most common meaning.', 'প্রসঙ্গ দেখুন।')],
    guided: [
      mcq('"The scheme was lucrative: investors doubled their money in a year." Lucrative means…', ['risky', 'profitable', 'illegal', 'slow'], 1, 'Doubling money = profitable.', 'টাকা দ্বিগুণ হওয়া = লাভজনক।', 'reading'),
      mcq('"Unlike rural areas, which are sparsely populated, Dhaka is extremely crowded." Sparsely means…', ['thinly', 'heavily', 'recently', 'poorly'], 0, 'The contrast with "crowded".', 'বৈপরীত্য: কম ঘনবসতি।', 'reading'),
      mcq('"Perishable goods, such as fish and vegetables, need cold storage." Perishable means…', ['expensive', 'likely to go bad quickly', 'imported', 'heavy'], 1, 'The examples and "cold storage".', 'দ্রুত নষ্ট হয় এমন।', 'reading'),
      mcq('"The minister\'s remarks exacerbated the crisis; protests grew the next day." Exacerbated means…', ['ended', 'made worse', 'explained', 'reported'], 1, 'The result: protests grew.', 'আরও খারাপ করা।', 'reading'),
    ],
    independent: [task('Write two sentences for each word so that a reader could guess its meaning from context: scarce, resilient.', 'Clean water is scarce in the coastal belt; families walk for hours to collect it.\nBecause skilled nurses are scarce, many clinics cannot open at night.\nResilient communities recover quickly after floods because they plan ahead.\nThe garment sector proved resilient: orders returned within months of the crisis.', 'Use a definition, example, contrast or result clue.', 'সংজ্ঞা, উদাহরণ, বৈপরীত্য বা ফলাফল সূত্র ব্যবহার করুন।')],
    test: [
      mcq('"The evidence was inconclusive, so the court ordered a new investigation." Inconclusive means…', ['not settling the question', 'very strong', 'false', 'secret'], 0, 'A new investigation was needed.', 'সিদ্ধান্তে পৌঁছানো যায় না।', 'reading'),
      mcq('"Unlike his verbose colleague, the secretary spoke in short, clear sentences." Verbose means…', ['using too many words', 'quiet', 'rude', 'honest'], 0, 'Contrast with "short, clear".', 'অতিরিক্ত শব্দবহুল।', 'reading'),
      mcq('"The loan was used to augment the family\'s income, which had fallen." Augment means…', ['increase', 'record', 'replace', 'tax'], 0, 'Income had fallen; the loan added to it.', 'আয় কমেছিল, ঋণ তা বাড়িয়েছে: বৃদ্ধি করা।', 'reading'),
    ],
    sources: [ref(4, 'consistent', 'Guessing and explaining meaning')],
  }),
  L3(9, {
    title: 'Verb Collocations: do, make, take, give, have', titleBn: 'ক্রিয়া-সংযোগ: do, make, take, give, have', level: 2, minutes: 15,
    objectives: ['Use do, make, take, give and have with the right nouns.', 'Replace Bangla-influenced combinations ("do a decision", "give importance on").', 'Choose formal verb + noun phrases for exam writing.'],
    explain: [
      bi('Make often means create or produce: make a decision, make progress, make a mistake, make an effort, make a profit, make a contribution. Do is used for work, tasks and general activity: do research, do business, do your duty, do damage, do homework.',
        'make সাধারণত সৃষ্টি বোঝায়: make a decision, make progress; do কাজ বা কর্তব্য বোঝায়: do research, do business।'),
      bi('Take: take measures/steps/action, take responsibility, take place, take part in, take into account, take advantage of. Give: give priority to, give an example, give permission, give rise to (= cause). Have: have an effect on, have access to, have an impact on.',
        'take steps, take responsibility, take place; give priority to, give rise to; have an effect on, have access to।'),
      bi('In formal writing, a precise single verb can be better than a long phrase: "make a decision" → "decide"; "give consideration to" → "consider". Use the phrase when the noun carries meaning ("a difficult decision"), and the single verb otherwise.',
        'আনুষ্ঠানিক লেখায় অনেক সময় একক verb ভালো: "make a decision" → "decide"।'),
    ],
    examples: [
      ex('The government should do quick steps.', 'The government should take quick steps.', '"Take steps".', '"take steps"।'),
      ex('We should give importance on vocational training.', 'We should give priority to vocational training.', '"Give priority to" (or "attach importance to").', '"give priority to"।'),
      ex('Students did a lot of progress.', 'Students made a lot of progress.', '"Make progress".', '"make progress"।'),
    ],
    mistakes: [ex('The meeting will take part tomorrow.', 'The meeting will take place tomorrow.', '"Take place" = happen; "take part in" = participate.', '"take place" = ঘটা।')],
    guided: [
      mcq('Choose: "Researchers ___ a survey of 2,000 households."', ['made', 'did', 'conducted', 'gave'], 2, '"Conduct a survey" (formal); "do a survey" is informal.', '"conduct a survey"।', 'collocation'),
      mcq('Choose: "Rising prices have ___ an effect on savings."', ['made', 'had', 'done', 'taken'], 1, '"Have an effect on".', '"have an effect on"।', 'collocation'),
      mcq('Choose: "Poor drainage ___ rise to waterlogging."', ['makes', 'takes', 'gives', 'does'], 2, '"Give rise to" = cause.', '"give rise to" = কারণ হওয়া।', 'collocation'),
      fix('Correct the collocation.', 'Many students did mistakes in the summary.', 'Many students made mistakes in the summary.', '"Make mistakes".', '"make mistakes"।', 'collocation'),
    ],
    independent: [task('Write five sentences about road safety using: take measures, make an effort, give priority to, have an impact on, take responsibility.', 'The authorities must take measures to stop unfit buses from running. Drivers should make an effort to respect speed limits. City planners should give priority to safe footpaths. Strict enforcement would have an impact on accident rates. Bus owners must take responsibility for training their drivers.', 'Check each verb with its noun.', 'প্রতিটি verb-noun জোড়া যাচাই করুন।')],
    test: [
      mcq('Which is correct?', ['do a decision', 'make a decision', 'take a decide', 'give a decision on'], 1, '"Make a decision" (also "take a decision" in British English).', '"make a decision"।', 'collocation'),
      mcq('Choose: "The election will ___ in January."', ['take part', 'take place', 'make place', 'do place'], 1, '"Take place" = happen.', '"take place"।', 'collocation'),
      fix('Correct the collocation.', 'Banks should do more efforts to reach rural customers.', 'Banks should make more effort to reach rural customers.', '"Make an effort / more effort".', '"make an effort"।', 'collocation'),
    ],
    sources: [ref(89, 'consistent', 'Expressions with do and make'), ref(94, 'consistent', 'Expressions with other common verbs')],
  }),
]
