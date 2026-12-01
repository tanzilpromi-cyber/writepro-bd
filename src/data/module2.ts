import type { Lesson, Module } from '../types'
import { bi, ex, fix, mcq, task } from './helpers'

const M = 'm2'
const L = (n: number, l: Omit<Lesson, 'id' | 'moduleId'>): Lesson => ({ id: `${M}-l${String(n).padStart(2, '0')}`, moduleId: M, ...l })

export const module2: Module = {
  id: M, num: 2, title: 'Grammar for Advanced Writing', titleBn: 'উন্নত লেখার জন্য ব্যাকরণ', skill: 'grammar',
  summary: bi('Practical grammar for writing, with priority on the mistakes Bangladeshi learners make most often.', 'লেখার জন্য ব্যবহারিক ব্যাকরণ; বাংলাদেশি শিক্ষার্থীদের সবচেয়ে সাধারণ ভুলগুলোকে অগ্রাধিকার দিয়ে।'),
  lessons: [
    L(1, {
      title: 'Essential Tenses for Writing', titleBn: 'লেখার জন্য প্রয়োজনীয় কাল', level: 1, minutes: 25,
      objectives: ['Use present simple, present perfect, past simple and future forms accurately.', 'Choose tense by time and meaning, not by Bangla translation.', 'Use the right verb form after auxiliaries.'],
      explain: [
        bi('Six tenses cover most writing. Present simple: facts and habits ("Bangladesh exports garments"). Present continuous: actions happening now or trends ("Prices are rising"). Present perfect: past actions connected to now ("The economy has grown"). Past simple: finished past actions with a time ("In 2022, exports rose"). Past perfect: the earlier of two past actions. Future (will / be going to): predictions and plans.',
          'লেখার বেশিরভাগ কাজ ছয়টি tense দিয়ে হয়। Present simple: সত্য ও অভ্যাস। Present continuous: চলমান প্রবণতা। Present perfect: অতীতের কাজ যার প্রভাব এখনও আছে। Past simple: নির্দিষ্ট সময়ের অতীত কাজ। Past perfect: অতীতের দুটি কাজের আগেরটি। Future: ভবিষ্যদ্বাণী ও পরিকল্পনা।'),
        bi('After do/does/did and modals (can, should, will), always use the base form: "He did not go" (not "went"). Never use present perfect with a finished time: "I have visited Sylhet last year" is wrong; write "I visited Sylhet last year".',
          'do/does/did ও modal-এর পরে সবসময় verb-এর মূল রূপ বসে। নির্দিষ্ট অতীত সময়ের সঙ্গে present perfect বসে না।'),
      ],
      examples: [
        ex('I have completed my graduation in 2021.', 'I completed my graduation in 2021.', '"In 2021" is a finished time, so use past simple.', '"in 2021" নির্দিষ্ট অতীত সময়, তাই past simple।'),
        ex('He did not went to the office.', 'He did not go to the office.', 'After "did", the base form.', '"did"-এর পরে মূল রূপ।'),
        ex(null, 'Unemployment has fallen since the programme began.', 'Present perfect links a past start to the present.', 'অতীত থেকে বর্তমান পর্যন্ত সংযোগ।'),
      ],
      mistakes: [
        ex('I am knowing the answer.', 'I know the answer.', 'State verbs (know, believe, belong, own) are rarely continuous.', 'know, believe-এর মতো অবস্থাবাচক verb সাধারণত continuous হয় না।'),
        ex('She is agree with me.', 'She agrees with me.', '"Agree" is a verb; no "is".', '"agree" নিজেই verb।'),
      ],
      guided: [
        mcq('Choose: "Bangladesh ___ independence in 1971."', ['has achieved', 'achieved', 'achieves', 'had achieve'], 1, 'Finished event with a date.', 'নির্দিষ্ট সালের অতীত ঘটনা।', 'tense'),
        mcq('Choose: "Look! The price of onions ___ again."', ['rises', 'is rising', 'rose', 'has rise'], 1, 'Happening now: present continuous.', 'এখন ঘটছে।', 'tense'),
        fix('Correct the verb.', 'Does he knows the rules?', 'Does he know the rules?', 'After "does", the base form.', '"does"-এর পরে মূল রূপ।', 'verbform'),
      ],
      independent: [task('Write five sentences about Bangladesh\'s economy using five different tenses. Label each tense.', 'Present simple: Bangladesh exports mainly garments. Present continuous: Exports are diversifying slowly. Present perfect: Per-capita income has tripled since 2009. Past simple: Growth slowed during the pandemic. Future: The country will graduate from LDC status.')],
      test: [
        fix('Correct the tense.', 'I have met the director yesterday.', 'I met the director yesterday.', '"Yesterday" requires past simple.', '"yesterday" → past simple।', 'tense'),
        mcq('Choose: "When we reached the hall, the seminar ___."', ['already started', 'had already started', 'has already started', 'already starts'], 1, 'Earlier past action: past perfect.', 'আগের অতীত কাজ: past perfect।', 'tense'),
        fix('Correct the verb.', 'They did not came on time.', 'They did not come on time.', 'Base form after "did not".', '"did not"-এর পরে মূল রূপ।', 'verbform'),
        mcq('Which is correct?', ['I am believing you.', 'I believe you.', 'I am believe you.', 'I believes you.'], 1, '"Believe" is a state verb.', 'অবস্থাবাচক verb।', 'verbform'),
      ],
    }),
    L(2, {
      title: 'Articles: a, an, the', titleBn: 'আর্টিকেল', level: 1, minutes: 25,
      objectives: ['Choose a/an by sound.', 'Use "the" for specific and known things.', 'Leave out articles with general plural/uncountable nouns and most proper names.'],
      explain: [
        bi('"A/an" introduces one non-specific countable thing. Choose by sound, not spelling: "a university" (you-), "an hour" (silent h), "an MBA" (em-), "a one-time payment" (wun-).',
          '"a/an" নির্দিষ্ট নয় এমন একটি গণনাযোগ্য বস্তু বোঝায়। বানান নয়, উচ্চারণ দেখে বেছে নিন: a university, an hour, an MBA।'),
        bi('"The" refers to something specific or already known: "the report I mentioned", "the Padma Bridge", "the government" (of the country). Bangla has no articles, so learners either drop them ("I bought book") or overuse "the" with general ideas ("The education is important"). Use NO article for general plural or uncountable nouns: "Education is important." "Banks lend money." Most country and city names take no article: "Bangladesh", "Dhaka". Exceptions: the United States, the United Kingdom, the Netherlands, the Maldives.',
          'বাংলায় article নেই বলে শিক্ষার্থীরা হয় article বাদ দেন, নয়তো সাধারণ বিষয়ে "the" ব্যবহার করেন। সাধারণ অর্থে বহুবচন বা অগণনীয় noun-এর আগে article বসে না: "Education is important."। বেশিরভাগ দেশ ও শহরের নামের আগেও "the" বসে না।'),
      ],
      examples: [
        ex('He is an university teacher.', 'He is a university teacher.', '"University" begins with a "you" sound.', '"university" উচ্চারণে "ইউ" দিয়ে শুরু।'),
        ex('The honesty is the best policy.', 'Honesty is the best policy.', 'Abstract idea in general: no article.', 'সাধারণ বিমূর্ত ধারণা: article নেই।'),
        ex('I want to go abroad for higher study in the USA, I am applying to university there.', 'I want to go abroad for higher studies in the USA, so I am applying to a university there.', '"A university" is one non-specific university.', 'অনির্দিষ্ট একটি university: "a"।'),
      ],
      mistakes: [
        ex('The Bangladesh is a riverine country.', 'Bangladesh is a riverine country.', 'No article before most country names.', 'দেশের নামের আগে সাধারণত "the" বসে না।'),
        ex('She is best student in the class.', 'She is the best student in the class.', 'Superlatives take "the".', 'Superlative-এর আগে "the"।'),
        ex('I bought book yesterday.', 'I bought a book yesterday.', 'A singular countable noun needs an article (or my, this, etc.).', 'একবচন গণনাযোগ্য noun-এর আগে article লাগে।'),
      ],
      guided: [
        mcq('Choose: "She waited for ___ hour."', ['a', 'an', 'the', 'no article'], 1, 'Silent "h": "an hour".', '"h" উচ্চারিত নয়।', 'article'),
        mcq('Choose: "___ poverty is a major obstacle to development."', ['A', 'An', 'The', 'No article'], 3, 'General abstract noun.', 'সাধারণ বিমূর্ত noun।', 'article'),
        mcq('Choose: "___ Jamuna is one of the major rivers."', ['A', 'The', 'An', 'No article'], 1, 'Rivers take "the".', 'নদীর নামের আগে "the"।', 'article'),
        fix('Correct the articles.', 'He is a honest man and a MBA graduate.', 'He is an honest man and an MBA graduate.', 'Both start with vowel sounds.', 'দুটিই স্বরধ্বনি দিয়ে শুরু।', 'article'),
      ],
      independent: [task('Write six sentences about your education using a, an, the and no article correctly. Include: university, hour, MBA, English, the best.', 'I studied at a public university in Rajshahi. The university has a beautiful campus. I spent an hour in the library every day. English was my weakest subject. My aim is to complete an MBA. My mother was the best teacher I ever had.')],
      test: [
        mcq('Choose: "It is ___ European custom."', ['an', 'a', 'the', 'no article'], 1, '"European" starts with a "you" sound.', '"ইউ" ধ্বনি।', 'article'),
        fix('Correct the sentence.', 'The knowledge is power.', 'Knowledge is power.', 'General uncountable noun: no article.', 'সাধারণ অগণনীয় noun।', 'article'),
        mcq('Which is correct?', ['The Dhaka is a mega city.', 'Dhaka is the mega city.', 'Dhaka is a megacity.', 'A Dhaka is megacity.'], 2, 'No article before Dhaka; "a" before one megacity among many.', 'Dhaka-র আগে article নেই।', 'article'),
        mcq('Choose: "___ United Nations was founded in 1945."', ['A', 'The', 'An', 'No article'], 1, 'Organisation names with "United/Union" take "the".', '"the" বসবে।', 'article'),
      ],
    }),
    L(3, {
      title: 'Prepositions and Verb Patterns', titleBn: 'প্রিপজিশন ও ক্রিয়ার গঠন', level: 2, minutes: 25,
      objectives: ['Use common fixed prepositions (interested in, depend on, capable of).', 'Know verbs that take no preposition (discuss, mention, emphasize, lack, reach, enter).', 'Use time and place prepositions accurately.'],
      explain: [
        bi('Many prepositions are fixed partners of particular words and must be learnt together: depend on, interested in, capable of, responsible for, aware of, consist of, comply with, invest in, result in (cause), result from (be caused by).',
          'অনেক preposition নির্দিষ্ট শব্দের সঙ্গে স্থায়ীভাবে বসে; একসঙ্গে শিখুন।'),
        bi('Some verbs take a direct object with NO preposition, though Bangla suggests one: discuss the issue (not discuss about), mention the problem, emphasize the need, lack skills, reach Dhaka, enter the room, request a meeting, answer the question, attend a meeting.',
          'কিছু verb-এর পরে সরাসরি object বসে, যদিও বাংলায় "নিয়ে/সম্পর্কে" বলা হয়: discuss the issue, mention, emphasize, lack, reach, enter, attend।'),
      ],
      examples: [
        ex('We discussed about the budget.', 'We discussed the budget.', '"Discuss" takes a direct object.', '"discuss"-এর পরে "about" বসে না।'),
        ex('He is good in English.', 'He is good at English.', '"Good at" a skill.', 'দক্ষতা বোঝাতে "good at"।'),
        ex('I will meet you in Monday at 5 pm.', 'I will meet you on Monday at 5 pm.', 'on + day; at + clock time; in + month/year.', 'দিনের আগে on, সময়ের আগে at, মাস/সালের আগে in।'),
      ],
      mistakes: [
        ex('The committee consists with five members.', 'The committee consists of five members.', '"Consist of".', '"consist of"।'),
        ex('She is married with an engineer.', 'She is married to an engineer.', '"Married to".', '"married to"।'),
        ex('We reached at the station.', 'We reached the station.', '"Reach" takes a direct object. ("Arrive at" does take "at".)', '"reach"-এর পরে "at" বসে না।'),
      ],
      guided: [
        mcq('Choose: "Success depends ___ consistent effort."', ['of', 'on', 'in', 'at'], 1, '"Depend on".', '"depend on"।', 'preposition'),
        mcq('Choose: "The new law will come ___ effect next month."', ['in', 'into', 'on', 'at'], 1, '"Come into effect".', '"come into effect"।', 'preposition'),
        fix('Correct the preposition error.', 'The report mentioned about the corruption.', 'The report mentioned the corruption.', 'No "about" after "mention".', '"mention"-এর পরে "about" নয়।', 'preposition'),
      ],
      independent: [task('Write five sentences using: depend on, responsible for, discuss (no preposition), result in, capable of.', 'Many families depend on remittances. Local governments are responsible for maintaining rural roads. The board discussed the proposal for two hours. Unplanned urbanisation can result in severe waterlogging. Young Bangladeshis are capable of competing in global markets.')],
      test: [
        mcq('Choose: "She is aware ___ the risks."', ['about', 'of', 'on', 'with'], 1, '"Aware of".', '"aware of"।', 'preposition'),
        fix('Correct the sentence.', 'We should emphasize on quality education.', 'We should emphasize quality education.', '"Emphasize" takes a direct object.', 'direct object।', 'preposition'),
        mcq('Choose: "The accident resulted ___ three deaths."', ['from', 'in', 'of', 'to'], 1, '"Result in" = cause.', '"result in" = কারণ হওয়া।', 'preposition'),
        mcq('Choose: "Bangladesh became independent ___ 1971."', ['on', 'at', 'in', 'by'], 2, '"In" + year.', 'সালের আগে "in"।', 'preposition'),
      ],
    }),
    L(4, {
      title: 'Conjunctions and Linking Words', titleBn: 'সংযোজক অব্যয় ও লিংকিং শব্দ', level: 2, minutes: 20,
      objectives: ['Distinguish conjunctions (because, although) from linking adverbs (however, therefore).', 'Punctuate each type correctly.', 'Avoid doubled conjunctions.'],
      explain: [
        bi('Coordinating conjunctions (and, but, so, or, yet) join equal clauses with a comma. Subordinating conjunctions (because, although, while, unless, since) start a dependent clause. Linking adverbs (however, therefore, moreover, consequently) are NOT conjunctions; they need a full stop or semicolon before them.',
          'Coordinating conjunction comma দিয়ে সমান clause যুক্ত করে। Subordinating conjunction অধীন clause শুরু করে। However, therefore ইত্যাদি conjunction নয়; এদের আগে দাঁড়ি বা semicolon লাগে।'),
        bi('Use one connector per relationship. "Although… but" and "Because… so" are double-marking errors that come from Bangla patterns (যদিও… কিন্তু, যেহেতু… সেহেতু).',
          'একটি সম্পর্কের জন্য একটি connector। "Although… but" বা "Because… so" বাংলা কাঠামোর প্রভাবে হওয়া ভুল।'),
      ],
      examples: [
        ex('Because the rain was heavy, so the match was cancelled.', 'Because the rain was heavy, the match was cancelled.', 'Use "because" or "so", not both.', '"because" অথবা "so"।'),
        ex('The plan was costly, however it was approved.', 'The plan was costly; however, it was approved.', '"However" needs a semicolon or full stop.', '"however"-এর আগে semicolon।'),
      ],
      mistakes: [ex('Despite he was sick, he came.', 'Although he was sick, he came. / Despite being sick, he came.', '"Despite" takes a noun or -ing form, not a clause.', '"despite"-এর পরে noun বা -ing।')],
      guided: [
        mcq('Choose: "___ the cost was high, the project was completed."', ['Despite', 'Although', 'However', 'Because of'], 1, 'Clause follows, so a subordinating conjunction.', 'পরে clause, তাই "although"।', 'conjunction'),
        mcq('Choose: "Production rose. ___, profits fell."', ['Although', 'But', 'However', 'Despite'], 2, 'Linking adverb at the start of a new sentence.', 'নতুন বাক্যের শুরুতে "However"।', 'conjunction'),
        fix('Correct the sentence.', 'Since the deadline was near, so we worked overnight.', 'Since the deadline was near, we worked overnight.', 'Remove "so".', '"so" বাদ দিন।', 'conjunction'),
      ],
      independent: [task('Write four sentences about online education: one each with although, despite, however and whereas.', 'Although online classes expanded access, many rural students lacked devices. Despite these challenges, enrolment in digital courses grew. Online learning is flexible; however, it requires self-discipline. Urban students adapted quickly, whereas rural students struggled with connectivity.')],
      test: [
        fix('Correct the sentence.', 'Despite of the rain, the rally continued.', ['Despite the rain, the rally continued.', 'In spite of the rain, the rally continued.'], '"Despite" or "in spite of".', '"despite" বা "in spite of"।', 'preposition'),
        mcq('Which is correct?', ['Although it was late but we continued.', 'Although it was late, we continued.', 'Although it was late, but we continued.', 'It was late although, we continued.'], 1, 'One contrast word.', 'একটি বৈপরীত্যসূচক শব্দ।', 'conjunction'),
      ],
    }),
    L(5, {
      title: 'Determiners, Countable and Uncountable Nouns', titleBn: 'নির্ধারক এবং গণনাযোগ্য ও অগণনীয় বিশেষ্য', level: 2, minutes: 20,
      objectives: ['Identify uncountable nouns that Bangla treats as countable.', 'Use many/much, few/little, fewer/less correctly.', 'Use each/every/either/neither with singular nouns.'],
      explain: [
        bi('Uncountable nouns have no plural and do not take "a/an": information, advice, equipment, furniture, knowledge, news, evidence, research, progress, luggage, feedback. To count them, use "a piece of", "an item of", or a countable word: "two pieces of advice", "several research studies".',
          'অগণনীয় noun-এর বহুবচন হয় না এবং "a/an" বসে না: information, advice, equipment, knowledge, news, evidence। গুনতে "a piece of" ব্যবহার করুন।'),
        bi('Countable plural → many, few, fewer, a number of. Uncountable → much, little, less, an amount of. "A few/a little" = some (positive); "few/little" = almost none (negative).',
          'গণনাযোগ্য → many, few, fewer। অগণনীয় → much, little, less। "a few" = কিছু; "few" = প্রায় নেই।'),
      ],
      examples: [
        ex('He gave me many informations.', 'He gave me a lot of information. / He gave me much useful information.', '"Information" is uncountable.', '"information" অগণনীয়।'),
        ex('There are less jobs this year.', 'There are fewer jobs this year.', '"Jobs" is countable → fewer.', 'গণনাযোগ্য → fewer।'),
      ],
      mistakes: [
        ex('Every students must attend.', 'Every student must attend.', '"Every" + singular noun.', '"every"-এর পরে একবচন।'),
        ex('The news are shocking.', 'The news is shocking.', '"News" is singular uncountable.', '"news" একবচন।'),
      ],
      guided: [
        mcq('Choose: "We need ___ equipment for the lab."', ['many', 'a few', 'more', 'several'], 2, '"More" works with uncountable nouns.', '"more" অগণনীয়ের সঙ্গে বসে।', 'countable'),
        fix('Correct the sentence.', 'She gave me some good advices.', 'She gave me some good advice.', '"Advice" has no plural.', '"advice"-এর বহুবচন নেই।', 'countable'),
        mcq('Choose: "___ students passed, so the results were disappointing."', ['A few', 'Few', 'A little', 'Little'], 1, '"Few" = almost none (negative meaning).', '"few" = প্রায় কেউ নয়।', 'countable'),
      ],
      independent: [task('Write five sentences using: information, research, evidence, fewer, a little.', 'The ministry published new information on school enrolment. Recent research shows that early-childhood education boosts later earnings. There is strong evidence that mobile banking reduces poverty. Fewer girls drop out of school today than a decade ago. With a little support, small businesses can grow quickly.')],
      test: [
        fix('Correct the sentence.', 'The researchers collected many evidences.', ['The researchers collected a great deal of evidence.', 'The researchers collected much evidence.', 'The researchers collected a lot of evidence.', 'The researchers collected many pieces of evidence.'], '"Evidence" is uncountable.', 'অগণনীয়।', 'countable'),
        mcq('Choose: "There is ___ water in the reservoir; we must save it."', ['few', 'little', 'many', 'a few'], 1, 'Uncountable + negative meaning.', 'অগণনীয় + নেতিবাচক।', 'countable'),
      ],
    }),
    L(6, {
      title: 'Pronoun Usage', titleBn: 'সর্বনামের ব্যবহার', level: 2, minutes: 15,
      objectives: ['Make pronouns agree with their nouns.', 'Avoid unclear pronoun reference.', 'Use object pronouns and reflexives correctly.'],
      explain: [
        bi('A pronoun must agree with the noun it replaces: "The company announced its results" (company = singular → its). Each pronoun must point clearly to one noun; if "it" or "they" could mean two things, repeat the noun.',
          'Pronoun তার noun-এর সঙ্গে মিল রাখবে। "it/they" দুটি জিনিস বোঝাতে পারলে noun-টি আবার লিখুন।'),
        bi('Use object pronouns after prepositions and verbs: "between you and me" (not "I"). Reflexives (myself, themselves) are for actions that return to the subject; do not use "myself" as a polite "me": "Please contact me" (not "contact myself").',
          'Preposition-এর পরে object pronoun বসে: between you and me। "myself" ভদ্রতার জন্য "me"-এর বদলে ব্যবহার করবেন না।'),
      ],
      examples: [
        ex('Every employee must submit their form.', 'All employees must submit their forms. / Every employee must submit his or her form.', 'Singular "their" is accepted in modern English, but in formal exams pluralising is safest.', 'আধুনিক ইংরেজিতে "their" গ্রহণযোগ্য, তবে পরীক্ষায় বহুবচনে লেখা নিরাপদ।'),
        ex('Please send the documents to myself.', 'Please send the documents to me.', '"Myself" only when the subject is also "I".', 'subject "I" হলে তবেই "myself"।'),
      ],
      mistakes: [ex('The minister met the officials, and they criticised them.', 'The minister met the officials, who criticised his plan.', 'Unclear: who criticised whom? Rewrite.', 'কে কাকে সমালোচনা করল তা অস্পষ্ট।')],
      guided: [
        mcq('Choose: "The bank revised ___ policy."', ['their', 'its', 'it\'s', 'his'], 1, '"Bank" is singular → its.', '"bank" একবচন → its।', 'pronoun'),
        fix('Correct the pronoun.', 'This is between you and I.', 'This is between you and me.', 'Object pronoun after a preposition.', 'preposition-এর পরে object pronoun।', 'pronoun'),
      ],
      independent: [task('Write three sentences about a government ministry and its officers, keeping every pronoun clear.', 'The Ministry of Education published its annual report. The report praised teachers for their dedication. However, it also criticised the ministry for delays in distributing textbooks.')],
      test: [mcq('Choose: "Neither of the candidates submitted ___ CV on time."', ['their', 'his or her', 'they', 'them'], 1, '"Neither" is singular (formal).', '"Neither" একবচন।', 'pronoun')],
    }),
    L(7, {
      title: 'Modifiers and Comparatives', titleBn: 'বিশেষণ, ক্রিয়াবিশেষণ ও তুলনা', level: 2, minutes: 18,
      objectives: ['Place adjectives and adverbs correctly.', 'Form comparatives and superlatives without doubling.', 'Use intensifiers precisely.'],
      explain: [
        bi('Adjectives describe nouns (a rapid change); adverbs describe verbs, adjectives or sentences (it changed rapidly). Put "only", "just", "almost" right before the word they limit: "He only paid half" vs "He paid only half".',
          'Adjective noun-কে, adverb verb বা adjective-কে বর্ণনা করে। "only", "almost" যে শব্দকে সীমিত করে ঠিক তার আগে বসান।'),
        bi('Short adjectives: -er/-est (higher, highest). Longer ones: more/most (more efficient). Never both: "more better" is wrong. Irregular: good–better–best, bad–worse–worst. Use "than" after comparatives, not "from" or "to": "higher than last year".',
          'ছোট adjective: -er/-est; বড়: more/most। দুটি একসঙ্গে নয়। তুলনায় "than" বসে, "from" নয়।'),
      ],
      examples: [
        ex('This plan is more better than the last.', 'This plan is better than the last.', '"Better" is already comparative.', '"better" নিজেই তুলনাবাচক।'),
        ex('Inflation is higher from last year.', 'Inflation is higher than last year.', 'Comparatives take "than".', 'তুলনায় "than"।'),
        ex('He drives very careful.', 'He drives very carefully.', 'Describe a verb with an adverb.', 'verb-কে adverb বর্ণনা করে।'),
      ],
      mistakes: [ex('She is senior than me.', 'She is senior to me.', 'Latin comparatives (senior, junior, superior, inferior, prefer) take "to".', 'senior, junior, superior, prefer-এর পরে "to"।')],
      guided: [
        mcq('Choose: "Dhaka is ___ than Chattogram."', ['more crowded', 'most crowded', 'more crowdeder', 'crowded'], 0, 'Long adjective + more.', 'more + adjective।', 'comparative'),
        fix('Correct the comparison.', 'This road is more wider than that one.', 'This road is wider than that one.', 'Remove "more".', '"more" বাদ দিন।', 'comparative'),
        mcq('Choose: "I prefer tea ___ coffee."', ['than', 'to', 'from', 'over than'], 1, '"Prefer A to B".', '"prefer … to"।', 'comparative'),
      ],
      independent: [task('Compare public and private universities in Bangladesh in four sentences using comparatives and one superlative.', 'Public universities are more affordable than private universities. Private universities usually have smaller classes. However, admission to public universities is more competitive. Dhaka University remains the most prestigious public university in the country.')],
      test: [
        mcq('Choose: "This is the ___ decision we have made."', ['most good', 'best', 'more best', 'better'], 1, 'Superlative of "good".', '"good"-এর superlative।', 'comparative'),
        fix('Correct the sentence.', 'Our results are superior than theirs.', 'Our results are superior to theirs.', '"Superior to".', '"superior to"।', 'comparative'),
      ],
    }),
    L(8, {
      title: 'Gerunds and Infinitives', titleBn: 'জেরান্ড ও ইনফিনিটিভ', level: 3, minutes: 20,
      objectives: ['Know verbs followed by -ing and by "to".', 'Use -ing after prepositions (including "to" in look forward to).', 'Understand meaning changes (stop doing / stop to do).'],
      explain: [
        bi('Some verbs take -ing (gerund): enjoy, avoid, consider, suggest, mind, finish, recommend, admit. Some take "to" + base (infinitive): want, decide, plan, hope, refuse, manage, afford, agree.',
          'কিছু verb-এর পরে -ing বসে (enjoy, avoid, suggest)। কিছুর পরে to + base (want, decide, plan, hope)।'),
        bi('After a preposition, always use -ing: "interested in working", "capable of leading". Watch "to" as a preposition: look forward to meeting, be used to working, object to paying, with a view to improving.',
          'Preposition-এর পরে সবসময় -ing। কিছু ক্ষেত্রে "to" preposition: look forward to meeting, be used to working।'),
      ],
      examples: [
        ex('I look forward to hear from you.', 'I look forward to hearing from you.', '"To" here is a preposition, so -ing follows. This is common in application letters.', 'এখানে "to" preposition, তাই -ing। আবেদনপত্রে এই ভুল খুব সাধারণ।'),
        ex('He suggested to postpone the meeting.', 'He suggested postponing the meeting.', '"Suggest" + -ing (or "suggest that we postpone").', '"suggest"-এর পরে -ing।'),
      ],
      mistakes: [ex('I am interested to work in a bank.', 'I am interested in working in a bank.', '"Interested in" + -ing.', '"interested in" + -ing।')],
      guided: [
        mcq('Choose: "The company decided ___ a new branch."', ['opening', 'to open', 'open', 'opened'], 1, '"Decide" + to-infinitive.', '"decide" + to।', 'gerund'),
        mcq('Choose: "Please avoid ___ personal devices during the exam."', ['to use', 'using', 'use', 'used'], 1, '"Avoid" + -ing.', '"avoid" + -ing।', 'gerund'),
        fix('Correct the closing line of the letter.', 'I am looking forward to meet you.', 'I am looking forward to meeting you.', '"Look forward to" + -ing.', '-ing।', 'gerund'),
      ],
      independent: [task('Write the last two lines of a job application using: look forward to, be capable of, and would welcome the opportunity to.', 'I am capable of managing customer accounts efficiently and would welcome the opportunity to contribute to your branch. I look forward to hearing from you.')],
      test: [
        mcq('"He stopped to smoke" means…', ['He quit smoking.', 'He paused in order to smoke.', 'He never smoked.', 'He smoked continuously.'], 1, '"Stop to do" = stop one thing in order to do another.', 'অন্য কাজ করার জন্য থামা।', 'gerund'),
        fix('Correct the sentence.', 'She is used to work late.', ['She is used to working late.'], '"Be used to" + -ing.', '-ing।', 'gerund'),
      ],
    }),
    L(9, {
      title: 'Agreement with Complex Subjects', titleBn: 'জটিল কর্তার সঙ্গে ক্রিয়ার মিল', level: 3, minutes: 15,
      objectives: ['Find the head noun in long subjects.', 'Handle collective nouns, "either/neither…or", "along with".', 'Handle clauses and gerunds as subjects.'],
      explain: [
        bi('In long subjects, find the head noun: "The impact of rising prices on low-income families is severe" (head = impact). "Along with", "as well as" and "together with" do not make a subject plural: "The minister, along with his advisers, was present."',
          'দীর্ঘ subject-এ মূল noun খুঁজুন। "along with", "as well as" subject-কে বহুবচন করে না।'),
        bi('A gerund or clause as subject is singular: "Learning languages takes time." "What we need is better planning." Collective nouns (committee, government, team) are usually singular in formal writing.',
          'Gerund বা clause subject হলে একবচন। committee, government সাধারণত একবচন।'),
      ],
      examples: [
        ex('The use of plastic bags have been banned.', 'The use of plastic bags has been banned.', 'Head noun = "use".', 'মূল noun "use"।'),
        ex('The teacher as well as the students were happy.', 'The teacher, as well as the students, was happy.', '"As well as" does not add to the subject.', '"as well as" subject যোগ করে না।'),
      ],
      mistakes: [ex('Reading newspapers improve vocabulary.', 'Reading newspapers improves vocabulary.', 'Gerund subject = singular.', 'gerund subject একবচন।')],
      guided: [
        mcq('Choose: "The list of approved candidates ___ been published."', ['have', 'has', 'are', 'were'], 1, 'Head = list.', 'মূল noun "list"।', 'sva'),
        mcq('Choose: "Either the director or the managers ___ the decision."', ['makes', 'make', 'is making', 'has made'], 1, 'Nearest subject (managers) is plural.', 'কাছের subject বহুবচন।', 'sva'),
      ],
      independent: [task('Write three sentences with long subjects about corruption, making each verb agree with the head noun.', 'The lack of accountability in public procurement encourages corruption. The cost of delays in large projects is borne by taxpayers. Strengthening independent institutions is essential.')],
      test: [fix('Correct the agreement.', 'The quality of services provided by government hospitals are improving.', 'The quality of services provided by government hospitals is improving.', 'Head noun "quality".', 'মূল noun "quality"।', 'sva')],
    }),
    L(10, {
      title: 'Modal Verbs', titleBn: 'মোডাল ক্রিয়া', level: 2, minutes: 18,
      objectives: ['Express ability, possibility, obligation and advice precisely.', 'Use modal + base form.', 'Use modals to hedge claims in academic writing.'],
      explain: [
        bi('Modals: can/could (ability, possibility), may/might (possibility, permission), must/have to (obligation), should/ought to (advice), would (hypothesis, politeness). They are followed by the base form, never "to" (except ought to / have to) and never -s.',
          'Modal-এর পরে verb-এর মূল রূপ বসে; "to" বা "s" বসে না।'),
        bi('In analytical writing, modals help you avoid overstatement: "This policy may reduce poverty" is more defensible than "This policy will end poverty." Examiners value this precision.',
          'বিশ্লেষণমূলক লেখায় modal দিয়ে অতিরঞ্জন এড়ানো যায়: "may reduce" বেশি গ্রহণযোগ্য।'),
      ],
      examples: [
        ex('He can able to speak French.', 'He can speak French. / He is able to speak French.', '"Can" already means "able to".', '"can" মানেই "able to"।'),
        ex('You must to submit the form.', 'You must submit the form.', 'No "to" after "must".', '"must"-এর পরে "to" নয়।'),
        ex(null, 'Automation could displace low-skilled workers unless retraining programmes expand.', '"Could" signals a possibility, not a certainty.', '"could" সম্ভাবনা বোঝায়।'),
      ],
      mistakes: [ex('She cans drive.', 'She can drive.', 'Modals never take -s.', 'modal-এ "s" বসে না।')],
      guided: [
        mcq('Choose the most cautious claim.', ['Digital banking will eliminate poverty.', 'Digital banking eliminates poverty.', 'Digital banking may help reduce poverty.', 'Digital banking must eliminate poverty.'], 2, 'Hedged with "may".', '"may" দিয়ে সতর্ক দাবি।', 'modal'),
        fix('Correct the sentence.', 'Students should to read newspapers daily.', 'Students should read newspapers daily.', 'No "to".', '"to" নয়।', 'modal'),
      ],
      independent: [task('Write four sentences of advice to the government on road safety using should, must, could and might.', 'The government should enforce speed limits strictly. Drivers must hold valid licences. Better street lighting could reduce night-time accidents. Public awareness campaigns might change risky behaviour over time.')],
      test: [mcq('Choose: "You ___ wear a seat belt. It is the law."', ['might', 'must', 'could', 'would'], 1, 'Legal obligation.', 'আইনি বাধ্যবাধকতা।', 'modal')],
    }),
    L(11, {
      title: 'Punctuation for Formal Writing', titleBn: 'আনুষ্ঠানিক লেখার যতিচিহ্ন', level: 2, minutes: 20,
      objectives: ['Use commas after introductory elements, in lists and around extra information.', 'Use semicolons, colons and apostrophes correctly.', 'Capitalise correctly.'],
      explain: [
        bi('Comma rules that matter most: (1) after an introductory word, phrase or clause ("However, …", "In 2023, …", "Although…, …"); (2) between items in a list; (3) before FANBOYS joining two sentences; (4) around non-essential information ("Dhaka, the capital, …").',
          'Comma-র প্রধান নিয়ম: শুরুর শব্দ/phrase/clause-এর পরে; তালিকায়; দুটি বাক্য FANBOYS দিয়ে যুক্ত হলে; অতিরিক্ত তথ্যের দুই পাশে।'),
        bi('Semicolon: joins two closely related sentences, or comes before however/therefore. Colon: introduces a list or explanation after a complete sentence. Apostrophe: possession (the country\'s economy, the workers\' rights) and contractions; never for plurals ("1990s", not "1990\'s"; "MPs", not "MP\'s").',
          'Semicolon: সম্পর্কিত দুটি বাক্য যুক্ত করে। Colon: পূর্ণ বাক্যের পরে তালিকা বা ব্যাখ্যা। Apostrophe: অধিকার বোঝায়; বহুবচনে নয়।'),
      ],
      examples: [
        ex('Nowadays people use mobile phones for banking.', 'Nowadays, people use mobile phones for banking.', 'Comma after an introductory word.', 'শুরুর শব্দের পরে comma।'),
        ex('The countrys economy depends on three sectors; agriculture, garments and remittances.', 'The country\'s economy depends on three sectors: agriculture, garments and remittances.', 'Apostrophe for possession; colon before a list.', 'অধিকারে apostrophe; তালিকার আগে colon।'),
      ],
      mistakes: [ex('i think the policy is good .', 'I think the policy is good.', 'Capital "I"; no space before the full stop.', '"I" বড় হাতের; দাঁড়ির আগে space নয়।')],
      guided: [
        fix('Add the missing punctuation.', 'However the results were disappointing', 'However, the results were disappointing.', 'Comma after "However"; full stop at the end.', '"However"-এর পরে comma; শেষে দাঁড়ি।', 'punctuation'),
        mcq('Which is correct?', ['The companys profits rose.', 'The company\'s profits rose.', 'The companies\' profits rose (one company).', 'The company profit\'s rose.'], 1, 'Singular possessive: company\'s.', 'একবচন অধিকার: company\'s।', 'punctuation'),
        fix('Correct the punctuation.', 'Bangladesh exports garments, it also exports leather.', ['Bangladesh exports garments; it also exports leather.', 'Bangladesh exports garments, and it also exports leather.', 'Bangladesh exports garments. It also exports leather.'], 'Comma splice: use a semicolon, conjunction or full stop.', 'comma splice ঠিক করুন।', 'runon'),
      ],
      independent: [task('Punctuate: "in my opinion the main problems are poverty corruption and lack of education however the governments recent reforms are encouraging"', 'In my opinion, the main problems are poverty, corruption and lack of education. However, the government\'s recent reforms are encouraging.')],
      test: [
        mcq('Where does the colon go? "The report recommends three steps ___ reform, invest, monitor."', ['before "three"', 'after "steps"', 'after "reform"', 'nowhere'], 1, 'Colon after a complete sentence, before the list.', 'পূর্ণ বাক্যের পরে, তালিকার আগে।', 'punctuation'),
        mcq('Which is correct?', ['In the 1990\'s', 'In the 1990s', 'In the 1990s\'', 'In the 1990\'s\''], 1, 'No apostrophe for plurals.', 'বহুবচনে apostrophe নয়।', 'punctuation'),
      ],
    }),
    L(12, {
      title: 'Common Errors of Bangladeshi Learners', titleBn: 'বাংলাদেশি শিক্ষার্থীদের সাধারণ ভুল', level: 2, minutes: 25,
      objectives: ['Recognise the 20 most frequent Bangla-influenced errors.', 'Correct them automatically in your own writing.'],
      explain: [
        bi('Most errors made by Bangladeshi writers come from direct translation. They fall into patterns: missing or extra articles, wrong prepositions with verbs, "is + verb" (is agree), plural uncountables (informations), double connectors (although…but), present continuous for duration (I am living here since…), and word order (I every day go…).',
          'বাংলাদেশি লেখকদের বেশিরভাগ ভুল সরাসরি অনুবাদ থেকে আসে। এগুলো কয়েকটি নির্দিষ্ট ধরনে পড়ে; ধরনগুলো চিনলে নিজের লেখায় সহজে ধরতে পারবেন।'),
        bi('Also note local expressions that are not standard: "pass out" (means faint, not graduate) → "graduated"; "out of station" → "out of town"; "prepone" → "bring forward"; "cousin brother/sister" → "cousin"; "revert back" → "reply"; "do the needful" → state what you need; "higher study" → "higher studies"; "co-brother" → "brother-in-law".',
          'কিছু স্থানীয় অভিব্যক্তি আন্তর্জাতিক মানের নয়: "pass out" (মানে অজ্ঞান হওয়া) → graduated; "prepone" → bring forward; "cousin brother" → cousin।'),
      ],
      examples: [
        ex('I passed out from Dhaka University in 2020.', 'I graduated from Dhaka University in 2020.', '"Pass out" means to faint in international English.', 'আন্তর্জাতিক ইংরেজিতে "pass out" মানে অজ্ঞান হওয়া।'),
        ex('Kindly do the needful at the earliest.', 'Please approve my leave application by 15 March.', 'State exactly what you want and when.', 'ঠিক কী চান এবং কবে, তা লিখুন।'),
        ex('My cousin brother is a doctor.', 'My cousin is a doctor.', '"Cousin" covers both genders.', '"cousin" ছেলে-মেয়ে উভয়কে বোঝায়।'),
        ex('Off course I will attend.', 'Of course I will attend.', 'Spelling: "of course".', 'বানান: "of course"।'),
      ],
      mistakes: [
        ex('He told that he is busy.', 'He said that he was busy.', '"Say that"; "tell somebody that".', '"say that"; "tell somebody that"।'),
        ex('I have a doubt about this rule.', 'I have a question about this rule.', 'In Bangladeshi/Indian English "doubt" often means "question"; internationally it means "uncertainty".', 'আন্তর্জাতিক ইংরেজিতে প্রশ্ন বোঝাতে "question"।'),
      ],
      guided: [
        fix('Correct the sentence.', 'The meeting has been preponed to Monday.', ['The meeting has been brought forward to Monday.', 'The meeting has been moved forward to Monday.', 'The meeting has been rescheduled to Monday.'], '"Prepone" is not standard international English.', '"prepone" আন্তর্জাতিক মানের নয়।', 'word-choice'),
        fix('Correct the sentence.', 'He gave me many informations about the job.', ['He gave me a lot of information about the job.', 'He gave me much information about the job.', 'He gave me plenty of information about the job.'], '"Information" is uncountable.', 'অগণনীয়।', 'countable'),
        fix('Correct the sentence.', 'I am agree with your proposal.', 'I agree with your proposal.', 'Remove "am".', '"am" বাদ দিন।', 'verbform'),
      ],
      independent: [task('Find and correct five errors: "I am living in Dhaka since 2018. I passed out from a public university. Although I had many informations, but I failed in viva. Now I am preparing for higher study."', 'I have been living in Dhaka since 2018. I graduated from a public university. Although I had a lot of information, I failed the viva. Now I am preparing for higher studies.')],
      test: [
        fix('Correct the sentence.', 'Please revert back at the earliest.', ['Please reply at your earliest convenience.', 'Please reply as soon as possible.', 'Please reply at the earliest.'], 'Use "reply".', '"reply" ব্যবহার করুন।', 'redundancy'),
        mcq('Which is standard?', ['He is out of station.', 'He is out of town.', 'He is outstation.', 'He is out station.'], 1, '"Out of town".', '"out of town"।', 'word-choice'),
        fix('Correct the sentence.', 'Although the work was hard but we finished it.', 'Although the work was hard, we finished it.', 'Remove "but".', '"but" বাদ দিন।', 'conjunction'),
      ],
    }),
    L(13, {
      title: 'Advanced Sentence Patterns', titleBn: 'উন্নত বাক্য কাঠামো', level: 4, minutes: 20,
      objectives: ['Use cleft sentences for emphasis.', 'Use inversion after negative adverbials.', 'Use nominalisation and "not only… but also" for formal density.'],
      explain: [
        bi('Cleft sentences highlight one element: "It is weak governance that undermines development." "What Bangladesh needs is skilled labour." Inversion after a negative adverb adds formal emphasis: "Not only did exports rise, but imports also fell." "Rarely has a policy been so popular." "Only after the collapse did the authorities act."',
          'Cleft sentence একটি অংশে জোর দেয়। Negative adverb-এর পরে inversion আনুষ্ঠানিক জোর তৈরি করে।'),
        bi('Nominalisation turns verbs into nouns to create compact academic sentences: "Because the government invested heavily, …" → "Heavy government investment led to …". Use these patterns sparingly, one or two per essay; overuse sounds artificial.',
          'Nominalisation verb-কে noun-এ রূপ দিয়ে বাক্য সংক্ষিপ্ত করে। এসব কাঠামো রচনায় এক-দুবার ব্যবহার করুন; বেশি হলে কৃত্রিম শোনায়।'),
      ],
      ladder: { basic: 'The government acted late. Many people suffered.', improved: 'Because the government acted late, many people suffered.', advanced: 'Only after thousands had suffered did the government act.', why: bi('The inverted structure moves the emphasis onto the delay and its cost. It is powerful because it is rare; use it once to make a key point land.', 'Inversion দেরির বিষয়টিতে জোর দেয়। বিরল বলেই এটি শক্তিশালী।') },
      examples: [
        ex('Not only exports increased but also imports.', 'Not only did exports increase, but imports also rose.', 'After "Not only" at the start, invert (did + subject + verb).', 'শুরুতে "Not only" থাকলে inversion।'),
        ex(null, 'The rapid expansion of mobile banking has transformed rural finance.', 'Nominalisation: "expansion" packs an action into a noun phrase.', '"expansion" একটি কাজকে noun-এ রূপ দেয়।'),
      ],
      mistakes: [ex('Never I have seen such traffic.', 'Never have I seen such traffic.', 'Inversion after "never" at the start.', 'শুরুতে "never" থাকলে inversion।')],
      guided: [
        fix('Rewrite with inversion beginning "Seldom".', 'We seldom see such dedication.', 'Seldom do we see such dedication.', 'Seldom + do + subject + verb.', 'seldom + do + subject।', 'advanced'),
        fix('Rewrite as a cleft sentence starting "What".', 'Bangladesh needs better infrastructure.', 'What Bangladesh needs is better infrastructure.', 'What + clause + is + focus.', 'What … is …', 'advanced'),
      ],
      independent: [task('Write one cleft sentence, one inverted sentence and one nominalised sentence about education reform.', 'It is the quality of teaching, not the number of schools, that determines learning outcomes. Rarely has an education policy received such broad support. The introduction of competency-based assessment marks a significant shift in our education system.')],
      test: [mcq('Which is correct?', ['Only then the committee realised its mistake.', 'Only then did the committee realise its mistake.', 'Only then realised the committee its mistake.', 'Only then the committee did realise its mistake.'], 1, '"Only then" + inversion.', '"only then" + inversion।', 'advanced')],
    }),
  ],
}
