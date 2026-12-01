// Milestone 2 enrichment loader. The educational audit found lessons with only one practice
// item, very short explanations, and answer feedback such as "Result." or "হ্যাঁ।" that told
// the learner nothing about WHY. This module adds content to lessons at load time, without
// changing any existing question (so learners' review history stays valid).
import type { Bi, ExamplePair, Lesson, Question } from '../types'
import { ENRICH_A } from './enrichA'
import { ENRICH_B } from './enrichB'
import { ENRICH_C } from './enrichC'

export interface Enrich { explain?: Bi[]; examples?: ExamplePair[]; mistakes?: ExamplePair[]; guided?: Question[]; test?: Question[] }

/** Clearer feedback for terse explanations, keyed by lesson id + the start of the question prompt. */
const EXPLAIN_FIX: Record<string, Bi> = {
  'm1-l01|Choose the natural sentence.': { en: 'English statements follow subject → verb → object: Bangladesh (subject) produces (verb) rice (object). Bangla puts the verb last, so learners often copy that order.', bn: 'ইংরেজিতে subject → verb → object ক্রম: Bangladesh (কর্তা) produces (ক্রিয়া) rice (কর্ম)। বাংলায় ক্রিয়া শেষে বসে, তাই অনেকে সেই ক্রম অনুসরণ করে ভুল করেন।' },
  'm1-l03|How many independent clauses does a simp': { en: 'Exactly one. A simple sentence has one subject–verb unit that can stand alone, though it may contain many phrases.', bn: 'ঠিক একটি। সরল বাক্যে একটিই স্বাধীন subject–verb অংশ থাকে, যদিও তাতে অনেক phrase থাকতে পারে।' },
  'm1-l06|How many independent clauses are in a co': { en: 'At least two independent clauses (joined by and/but/so) plus at least one dependent clause (beginning with because/although/when…).', bn: 'অন্তত দুটি স্বাধীন clause (and/but/so দিয়ে যুক্ত) এবং অন্তত একটি অধীন clause (because/although/when দিয়ে শুরু)।' },
  'm1-l14|Which is parallel?': { en: 'All three items use the same form (-ing): swimming, running, cycling. Mixing forms ("swimming, to run and cycle") breaks parallel structure.', bn: 'তিনটি অংশই একই রূপে (-ing)। রূপ মেশালে ("swimming, to run and cycle") parallel structure ভাঙে।' },
  'm1-l22|Combine into one sentence with a noun cl': { en: 'A "What" noun clause works as the subject: [What the country needs] is [more vocational training]. The clause is singular, so the verb is "is".', bn: '"What" দিয়ে শুরু noun clause এখানে subject: [What the country needs] is …। clause-টি একবচন, তাই verb "is"।' },
  'm2-l01|Choose: "Look! The price of onions ___ a': { en: '"Look!" shows the action is happening now, so use the present continuous: "is rising". The present simple ("rises") is for habits and general truths.', bn: '"Look!" বোঝায় কাজটি এখন ঘটছে, তাই present continuous: "is rising"। present simple অভ্যাস ও সাধারণ সত্যের জন্য।' },
  'm2-l02|Choose: "It is ___ European custom."': { en: 'Choose a/an by the first SOUND, not the letter. "European" begins with a "you" sound (a consonant sound), so "a European custom".', bn: 'a/an নির্ভর করে প্রথম ধ্বনির ওপর, অক্ষরের ওপর নয়। "European" "ইউ" ধ্বনিতে শুরু (ব্যঞ্জনধ্বনি), তাই "a"।' },
  'm2-l02|Choose: "___ United Nations was founded ': { en: 'Names of organisations and countries that contain words like "United", "Union", "Republic" or "Nations" take "the": the United Nations, the European Union.', bn: '"United", "Union", "Republic" বা "Nations" যুক্ত প্রতিষ্ঠান ও দেশের নামের আগে "the" বসে: the United Nations।' },
  'm2-l03|Choose: "She is aware ___ the risks."': { en: '"Aware" is always followed by "of": aware of the risks, aware of the problem. Learn adjective + preposition pairs together.', bn: '"aware"-এর পরে সবসময় "of"। adjective + preposition জোড়া একসঙ্গে শিখুন।' },
  'm2-l05|Correct the sentence.': { en: '"Evidence" is uncountable: no plural -s and no "a/many". Use "a great deal of evidence" or "a piece of evidence".', bn: '"evidence" অগণনীয়: বহুবচনে -s বা "a/many" বসে না। "a great deal of evidence" বা "a piece of evidence" লিখুন।' },
  'm2-l08|Correct the closing line of the letter.': { en: 'In "look forward to", "to" is a preposition, so it is followed by the -ing form: "I look forward to meeting you", not "to meet".', bn: '"look forward to"-এর "to" একটি preposition, তাই পরে -ing: "to meeting you", "to meet" নয়।' },
  'm2-l08|Correct the sentence.': { en: '"Be used to" (= be accustomed to) uses "to" as a preposition, so it takes -ing: "She is used to working late." Compare "used to + verb" for past habits: "She used to work late."', bn: '"be used to" (অভ্যস্ত) এর "to" preposition, তাই -ing। তুলনা: অতীত অভ্যাস বোঝাতে "used to + verb"।' },
  'm2-l10|Correct the sentence.': { en: 'Modal verbs (should, must, can, will) are followed directly by the base form, with no "to": "should read", not "should to read". Exceptions: ought to, have to.', bn: 'modal verb-এর পরে সরাসরি base form, "to" বসে না: "should read"। ব্যতিক্রম: ought to, have to।' },
  'm2-l12|Correct the sentence.': { en: '"Information" is uncountable in English (unlike many languages): no "informations", no "an information". Use "some information" or "a piece of information".', bn: 'ইংরেজিতে "information" অগণনীয়: "informations" বা "an information" ভুল। "some information" লিখুন।' },
  'm2-l13|Rewrite as a cleft sentence starting "Wh': { en: 'A "What" cleft moves the focus to the end: [What + subject + verb] + is + [focus]. "What Bangladesh needs is better infrastructure."', bn: '"What" cleft বাক্য জোর দেওয়া অংশকে শেষে নিয়ে যায়: What + subject + verb + is + মূল অংশ।' },
  'm3-l03|Formal equivalent of "find out":': { en: '"Find out" is an informal phrasal verb. In formal writing use "discover", "determine" or "establish" ("The inquiry will determine the cause").', bn: '"find out" অনানুষ্ঠানিক phrasal verb। আনুষ্ঠানিক লেখায় "discover", "determine" বা "establish"।' },
  'm4-l02|In PEEL, the second E stands for…': { en: 'PEEL = Point, Explain, Example, Link. The first E explains why the point is true; the second E gives a specific example that proves it.', bn: 'PEEL = Point, Explain, Example, Link। প্রথম E ব্যাখ্যা করে কেন সত্য; দ্বিতীয় E নির্দিষ্ট উদাহরণ দিয়ে প্রমাণ করে।' },
  'm4-l04|Which order suits a paragraph on the cau': { en: 'The topic is causes AND effects, so a cause → effect order fits: first why load-shedding happens, then what it leads to.', bn: 'বিষয় কারণ ও ফল, তাই কারণ → ফল ক্রম: আগে কেন লোডশেডিং হয়, তারপর এর ফল।' },
  'm4-l05|Can a paragraph have many linking words ': { en: 'Yes. Linking words (cohesion) only signal connections; if the ideas themselves do not follow logically, the paragraph is still incoherent.', bn: 'হ্যাঁ। linking word কেবল সংযোগের সংকেত দেয়; ভাবগুলো যৌক্তিকভাবে না মিললে অনুচ্ছেদ তবুও অসংলগ্ন।' },
  'm4-l09|Choose: "Fuel prices rose. ___, transpor': { en: 'Higher fares are a RESULT of higher fuel prices, so use a result linker: "As a result" (or "Consequently").', bn: 'ভাড়া বৃদ্ধি জ্বালানির দাম বাড়ার ফল, তাই ফলবাচক linker: "As a result"।' },
  'm4-l09|Choose: "Cities have good hospitals. ___': { en: 'The second sentence states the opposite situation, so a contrast linker fits: "In contrast" (or "However").', bn: 'দ্বিতীয় বাক্য বিপরীত অবস্থা জানায়, তাই বৈপরীত্যের linker: "In contrast"।' },
  'm4-l10|A cause-effect paragraph is organised ar': { en: 'A cause–effect paragraph follows a chain: what happened first (the cause) and what it led to (the results), step by step.', bn: 'কারণ-ফল অনুচ্ছেদ শৃঙ্খল অনুসরণ করে: কী প্রথমে ঘটল (কারণ) এবং তা ধাপে ধাপে কী ফল আনল।' },
  'm5-l01|"Evaluate" requires you to…': { en: '"Evaluate" asks for a judgement: weigh strengths and weaknesses (or benefits and costs) and state a clear conclusion about value or effect.', bn: '"evaluate" বিচার চায়: শক্তি-দুর্বলতা বা লাভ-ক্ষতি তুলনা করে মূল্য বা প্রভাব সম্পর্কে স্পষ্ট সিদ্ধান্ত।' },
  'm5-l02|Which PESTLE angle fits "fewer women in ': { en: 'Expectations about suitable careers for women and family responsibilities are social factors, so the Social angle fits best.', bn: 'নারীর উপযুক্ত পেশা নিয়ে প্রত্যাশা ও পারিবারিক দায়িত্ব সামাজিক উপাদান, তাই Social।' },
  'm5-l02|What does PESTLE help you do?': { en: 'PESTLE is a checklist of angles (Political, Economic, Social, Technological, Legal, Environmental) that helps you generate ideas quickly instead of going blank.', bn: 'PESTLE বিভিন্ন দিকের একটি চেকলিস্ট, যা দ্রুত ধারণা তৈরি করতে সাহায্য করে, যাতে মাথা ফাঁকা না হয়।' },
  'm5-l04|Why outline before writing?': { en: 'An outline fixes the order and the main point of each paragraph before you write, which prevents repetition, missing points and running out of time.', bn: 'outline লেখার আগে ক্রম ও প্রতিটি অনুচ্ছেদের মূল কথা ঠিক করে, ফলে পুনরাবৃত্তি, বাদ পড়া ও সময় সংকট এড়ানো যায়।' },
  'm5-l05|The last sentence of an introduction is ': { en: 'The introduction usually ends with the thesis, so the reader knows your position and plan just before the body begins.', bn: 'ভূমিকা সাধারণত থিসিস দিয়ে শেষ হয়, যাতে বডি শুরুর আগেই পাঠক আপনার অবস্থান ও পরিকল্পনা জানেন।' },
  'm5-l06|How many main points should one body par': { en: 'One. Each body paragraph develops one reason fully; two or three reasons in one paragraph leaves each undeveloped.', bn: 'একটি। প্রতিটি বডি অনুচ্ছেদ একটি কারণ পূর্ণভাবে বিকশিত করে; একাধিক কারণ রাখলে কোনোটিই বিকশিত হয় না।' },
  'm5-l12|Rewrite to avoid repetition.': { en: 'Combine the facts about the same subject into one sentence (adjectives before the noun, or "it"), so "the bridge" is not repeated three times.', bn: 'একই subject-এর তথ্য এক বাক্যে একত্র করুন (noun-এর আগে adjective বা "it"), যাতে "the bridge" তিনবার না আসে।' },
  'm6-l01|How long should your one-sentence centra': { en: 'Aim for under about 20 words. If you need more, you are probably including supporting details rather than the central idea.', bn: 'প্রায় ২০ শব্দের কম রাখুন। বেশি লাগলে সম্ভবত সহায়ক বিবরণ ঢুকে পড়ছে, কেন্দ্রীয় ভাব নয়।' },
  'm6-l05|Concise form of "has the ability to":': { en: '"Has the ability to" means exactly "can", so the single word is clearer and saves three words.', bn: '"has the ability to" এর অর্থ হুবহু "can"; এক শব্দেই স্পষ্ট এবং তিনটি শব্দ বাঁচে।' },
  'm6-l06|Why draft from your notes instead of the': { en: 'Writing from your own notes, with the passage closed, forces you to use your own words and structure, which prevents copying.', bn: 'অনুচ্ছেদ বন্ধ রেখে নিজের নোট থেকে লিখলে নিজের ভাষা ও কাঠামো ব্যবহার করতে হয়, ফলে কপি এড়ানো যায়।' },
  'm8-l05|Which section states specific actions?': { en: 'Recommendations state what should be done, by whom and when. Findings report facts and conclusions interpret them.', bn: 'Recommendations অংশে কী করতে হবে, কে ও কবে তা বলা হয়। Findings তথ্য জানায়, Conclusions তার ব্যাখ্যা দেয়।' },
  'm8-l05|Findings should be written…': { en: 'Findings report what was observed — facts and figures — objectively, without opinion; interpretation belongs in the conclusions.', bn: 'Findings-এ পর্যবেক্ষিত তথ্য ও সংখ্যা নিরপেক্ষভাবে লেখা হয়; ব্যাখ্যা থাকে Conclusions-এ।' },
  'm8-l06|Ideal executive-summary length for a sho': { en: 'About 100–200 words: long enough for the key findings and recommendations, short enough for a busy reader to read in a minute.', bn: 'প্রায় ১০০–২০০ শব্দ: মূল ফলাফল ও সুপারিশের জন্য যথেষ্ট, আবার ব্যস্ত পাঠক এক মিনিটে পড়তে পারেন।' },
  'm8-l07|Who signs a notice?': { en: 'The issuing authority signs, with name and designation (e.g. Registrar, Branch Manager), so readers know the notice is official and whom to contact.', bn: 'জারি করা কর্তৃপক্ষ নাম ও পদবিসহ স্বাক্ষর করেন, যাতে পাঠক জানেন নোটিশটি সরকারি এবং কার সঙ্গে যোগাযোগ করতে হবে।' },
  'm8-l08|A memo is used for…': { en: 'A memo is for communication inside an organisation (between departments or staff). Letters and emails are used for people outside it.', bn: 'memo প্রতিষ্ঠানের ভেতরের যোগাযোগের জন্য; বাইরের মানুষের জন্য চিঠি বা ইমেইল।' },
  'm8-l09|Plain alternative to "enclosed herewith ': { en: '"Enclosed herewith please find" is an outdated formula. Plain English says it directly: "I have attached…" or "I enclose…".', bn: '"enclosed herewith please find" পুরোনো বাক্যাংশ। সহজ ইংরেজিতে সরাসরি: "I have attached…"।' },
  'm9-l03|Which closing suits a letter to "The Edi': { en: 'When the recipient is addressed by title, not by name (The Editor, Dear Sir/Madam), close with "Yours faithfully".', bn: 'প্রাপককে নামে নয়, পদবিতে সম্বোধন করলে (The Editor, Dear Sir/Madam) "Yours faithfully" দিয়ে শেষ করুন।' },
  'm9-l04|How many marks is the BCS essay?': { en: 'In the official BCS English syllabus, the Part B essay carries 50 marks (Part B also has 50 marks of translation).', bn: 'বিসিএস ইংরেজির সরকারি সিলেবাসে Part B-র রচনা ৫০ নম্বরের (Part B-তে অনুবাদেও ৫০ নম্বর)।' },
  'm9-l05|Total marks for translation in BCS Engli': { en: 'Translation carries 50 marks in Part B: 25 for Bangla → English and 25 for English → Bangla.', bn: 'Part B-তে অনুবাদ ৫০ নম্বর: বাংলা → ইংরেজি ২৫ এবং ইংরেজি → বাংলা ২৫।' },
  'm10-l03|Choose: "Unemployment fell ___ 5% to 4%.': { en: '"Fall from X to Y" gives the starting and ending levels; "fall by" gives the size of the change (here, by one percentage point).', bn: '"fall from X to Y" শুরু ও শেষের মান বোঝায়; "fall by" পরিবর্তনের পরিমাণ বোঝায় (এখানে এক শতাংশ পয়েন্ট)।' },
  'm10-l07|"Provided that" introduces…': { en: '"Provided that" introduces a condition, like "only if": "The reform will work provided that funding continues."', bn: '"provided that" শর্ত বোঝায়, "only if"-এর মতো: সংস্কার কাজ করবে যদি অর্থায়ন চলতে থাকে।' },
  'm10-l09|A call to action should be…': { en: 'A call to action must be specific — what to do, and ideally by when — so the reader knows exactly how to respond.', bn: 'call to action নির্দিষ্ট হতে হবে — কী করতে হবে ও সম্ভব হলে কবে — যাতে পাঠক জানেন কীভাবে সাড়া দেবেন।' },
  'm10-l11|A plan should be written in…': { en: 'Write the plan in keywords, not full sentences: it takes a fraction of the time and you will expand the ideas while writing.', bn: 'পরিকল্পনা মূল শব্দে লিখুন, পূর্ণ বাক্যে নয়: সময় কম লাগে, আর লেখার সময় ভাবগুলো বিস্তারিত করবেন।' },
  'm8-l03|Where should the purpose of an email app': { en: 'Put the purpose in the first line. Busy readers often read only the opening, so they must know at once what you want.', bn: 'উদ্দেশ্য প্রথম লাইনে লিখুন। ব্যস্ত পাঠক প্রায়ই শুধু শুরুটা পড়েন, তাই আপনি কী চান তা সঙ্গে সঙ্গে বুঝতে হবে।' },
  'm10-l09|The main objection should be…': { en: 'Address the reader\'s main objection briefly and directly; ignoring it makes the reader doubt you, but dwelling on it weakens your case.', bn: 'পাঠকের প্রধান আপত্তির সংক্ষিপ্ত ও সরাসরি জবাব দিন; উপেক্ষা করলে পাঠক সন্দেহ করেন, আবার বেশি সময় দিলে আপনার যুক্তি দুর্বল হয়।' },
  'm10-l10|How much exam time should be kept for pr': { en: 'Plan 3–5 minutes per answer for proofreading, and decide this before the exam starts, so it is not squeezed out at the end.', bn: 'প্রতিটি উত্তরের জন্য ৩–৫ মিনিট প্রুফরিডিংয়ে রাখুন, এবং পরীক্ষার আগেই তা ঠিক করুন, যাতে শেষে সময় না ফুরিয়ে যায়।' },
  'm10-l11|Why include a counterargument in the pla': { en: 'Planning a counterargument shows critical thinking and gives the essay balance; examiners reward answers that consider and answer the other side.', bn: 'পরিকল্পনায় বিপক্ষ যুক্তি রাখলে বিশ্লেষণী চিন্তা ও ভারসাম্য দেখা যায়; পরীক্ষক বিপক্ষ যুক্তি বিবেচনা ও জবাবকে মূল্য দেন।' },
  'm10-l12|Focus writing rewards…': { en: 'Focus writing rewards depth on one issue: a clear position and specific reasons or examples, not a general survey of many topics.', bn: 'ফোকাস রাইটিংয়ে একটি বিষয়ে গভীরতা মূল্য পায়: স্পষ্ট অবস্থান এবং নির্দিষ্ট কারণ বা উদাহরণ, অনেক বিষয়ের সাধারণ আলোচনা নয়।' },
}

export const ENRICH: Record<string, Enrich> = { ...ENRICH_A, ...ENRICH_B, ...ENRICH_C }

let applied = false
/** Adds the enrichment to lessons in place (idempotent). */
export function applyEnrichment(lessons: Lesson[]) {
  if (applied) return
  applied = true
  for (const l of lessons) {
    const e = ENRICH[l.id]
    if (e) {
      if (e.explain) l.explain.push(...e.explain)
      if (e.examples) l.examples.push(...e.examples)
      if (e.mistakes) l.mistakes.push(...e.mistakes)
      if (e.guided) l.guided.push(...e.guided)
      if (e.test) l.test.push(...e.test)
    }
    for (const q of [...l.guided, ...l.test]) {
      const fixd = EXPLAIN_FIX[`${l.id}|${q.prompt.slice(0, 40)}`]
      if (fixd && ((q.explain.bn ?? '').length < 30 || q.explain.en.length < 15)) q.explain = fixd
    }
  }
}

export const ENRICH_KEYS = Object.keys(EXPLAIN_FIX)
