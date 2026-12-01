import type { Question, SkillScores } from '../types'
import { fix, mcq } from './helpers'

export interface AssessSection { key: keyof SkillScores; title: string; titleBn: string; intro: string; passage?: string; questions: Question[] }

const READING = `Bangladesh has made remarkable progress in reducing child mortality over the past three decades. Several factors explain this success. Vaccination campaigns reached even remote villages, and community health workers taught mothers how to treat diarrhoea with oral saline, a simple mixture of salt, sugar and clean water. At the same time, more girls stayed in school, and educated mothers were more likely to seek medical care for their children. However, new challenges have emerged. Rapid urbanisation has created crowded settlements where clean water and sanitation are scarce, and air pollution now causes serious respiratory illness among young children. Sustaining progress will therefore require a shift in focus from rural outreach to urban public health.`

export const ASSESSMENT: AssessSection[] = [
  {
    key: 'sentence', title: 'A. Sentence construction', titleBn: 'বাক্য গঠন', intro: 'Choose or write the correctly constructed sentence.',
    questions: [
      mcq('Choose the correct word order.', ['I every day newspaper read.', 'I read the newspaper every day.', 'Every day the newspaper I read.', 'I read every day the newspaper.'], 1, 'Subject + verb + object + time.', 'S + V + O + সময়।', 'svo'),
      mcq('Which is a complete sentence?', ['Because the roads were flooded.', 'Although many people.', 'Many offices closed because the roads were flooded.', 'Which was a serious problem.'], 2, 'It has an independent clause.', 'একটি স্বাধীন clause আছে।', 'fragment'),
      mcq('Best combination: "The bank was closed. I could not deposit the money."', ['The bank was closed, I could not deposit the money.', 'The bank was closed, so I could not deposit the money.', 'The bank was closed so, I could not deposit the money.', 'Because the bank was closed, so I could not deposit the money.'], 1, 'Comma + "so" joins cause and result.', 'comma + so।', 'runon'),
      mcq('Which sentence is punctuated correctly?', ['Prices rose, however demand stayed high.', 'Prices rose; however, demand stayed high.', 'Prices rose however, demand stayed high.', 'Prices rose, however, demand stayed high.'], 1, 'Semicolon before "however".', '"however"-এর আগে semicolon।', 'runon'),
      fix('Combine into one sentence using "although".', 'He was tired. He finished the report.', ['Although he was tired, he finished the report.', 'He finished the report although he was tired.', 'Although he was tired he finished the report.'], 'Although + clause, main clause.', '"although" দিয়ে একটি clause অধীন করুন।', 'conjunction'),
    ],
  },
  {
    key: 'grammar', title: 'B. Grammar', titleBn: 'ব্যাকরণ', intro: 'Choose the grammatically correct option.',
    questions: [
      mcq('People ___ more dependent on technology than ever.', ['is', 'are', 'was', 'has'], 1, '"People" is plural.', '"People" বহুবচন।', 'sva'),
      mcq('She ___ in this bank since 2020.', ['works', 'is working', 'has worked', 'worked'], 2, 'Since + present perfect.', 'since থাকলে present perfect।', 'tense'),
      mcq('He is ___ honest officer.', ['a', 'an', 'the', 'no article'], 1, 'Silent "h".', 'h উচ্চারিত নয়।', 'article'),
      mcq('The committee discussed ___ the proposal.', ['about', 'on', 'over', 'no word needed'], 3, '"Discuss" takes a direct object.', '"discuss"-এর পরে preposition নয়।', 'preposition'),
      mcq('If the government ___ taxes, investment will rise.', ['will reduce', 'reduces', 'reduced', 'would reduce'], 1, 'First conditional: present in the if-clause.', 'if-clause-এ present।', 'conditional'),
      mcq('He gave me some useful ___.', ['advices', 'advice', 'an advice', 'advise'], 1, '"Advice" is uncountable.', 'অগণনীয়।', 'countable'),
      mcq('I look forward to ___ from you.', ['hear', 'hearing', 'heard', 'be hearing'], 1, '"To" is a preposition here.', 'এখানে "to" preposition।', 'gerund'),
      mcq('Each of the candidates ___ given a number.', ['were', 'was', 'are', 'have been'], 1, '"Each" is singular.', '"Each" একবচন।', 'sva'),
    ],
  },
  {
    key: 'vocabulary', title: 'C. Vocabulary', titleBn: 'শব্দভান্ডার', intro: 'Choose the most precise and natural word.',
    questions: [
      mcq('Climate change ___ a serious threat to coastal communities.', ['makes', 'poses', 'does', 'gives'], 1, '"Pose a threat".', '"pose a threat"।', 'word-choice'),
      mcq('Exports rose by a ___ 15 percent.', ['paramount', 'significant', 'crucial', 'huge-ish'], 1, '"Significant" fits a measurable rise.', 'পরিমাপযোগ্য বৃদ্ধিতে significant।', 'word-choice'),
      mcq('"Mitigate" means…', ['make worse', 'make less severe', 'measure', 'move'], 1, 'Mitigate = lessen.', 'প্রশমিত করা।', 'word-choice'),
      mcq('The government should ___ steps to curb corruption.', ['do', 'make', 'take', 'give'], 2, '"Take steps".', '"take steps"।', 'word-choice'),
      mcq('Opposite of "transparent" (in governance):', ['clear', 'opaque', 'visible', 'honest'], 1, 'Opaque = not open.', 'অস্বচ্ছ।', 'word-choice'),
      mcq('Most appropriate for a formal essay:', ['Lots of kids drop out.', 'A large number of children leave school early.', 'Tons of children quit school.', 'Many kids leave school.'], 1, 'Formal and precise.', 'আনুষ্ঠানিক ও নির্দিষ্ট।', 'formality'),
    ],
  },
  {
    key: 'paragraph', title: 'D. Paragraph organisation', titleBn: 'অনুচ্ছেদ সংগঠন', intro: 'Choose the best option for a well-organised paragraph.',
    questions: [
      mcq('Best topic sentence for a paragraph about the benefits of the metro rail:', ['The metro rail exists.', 'The metro rail has cut travel time and offered a cleaner alternative to road transport.', 'Trains are long.', 'I like trains.'], 1, 'Topic + controlling idea.', 'বিষয় + নিয়ন্ত্রক ধারণা।', 'paragraph'),
      mcq('Topic: "Online banking saves time." Which sentence does NOT belong?', ['Customers can pay bills without visiting a branch.', 'Transfers are completed in seconds.', 'Banks were first established in Italy.', 'Statements are available instantly.'], 2, 'Bank history breaks unity.', 'অনুচ্ছেদের ঐক্য ভাঙে।', 'paragraph'),
      mcq('Best order: (1) As a result, crop yields fall. (2) Salinity is rising in coastal soil. (3) Farmers are therefore leaving agriculture.', ['1-2-3', '2-1-3', '3-2-1', '2-3-1'], 1, 'Cause → effect → consequence.', 'কারণ → ফল → পরিণতি।', 'organization'),
    ],
  },
  {
    key: 'reading', title: 'E. Reading comprehension', titleBn: 'পঠন অনুধাবন', intro: 'Read the passage and answer.', passage: READING,
    questions: [
      mcq('What is the main idea of the passage?', ['Vaccines are cheap.', 'Bangladesh reduced child mortality, but urban health problems now need attention.', 'Girls should stay in school.', 'Air pollution is unavoidable.'], 1, 'Success + new challenge + shift in focus.', 'সাফল্য + নতুন চ্যালেঞ্জ।', 'reading'),
      mcq('According to the passage, educated mothers…', ['moved to cities', 'were more likely to seek medical care', 'became health workers', 'made oral saline'], 1, 'Stated directly.', 'সরাসরি উল্লেখ আছে।', 'reading'),
      mcq('The word "scarce" most nearly means…', ['plentiful', 'expensive', 'in short supply', 'dirty'], 2, 'Scarce = not enough.', 'অপ্রতুল।', 'reading'),
      mcq('What does the author suggest for the future?', ['More rural outreach only', 'A focus on urban public health', 'Stopping urbanisation', 'More vaccines in villages'], 1, 'Final sentence.', 'শেষ বাক্য।', 'reading'),
    ],
  },
]

export const ASSESS_ESSAY_PROMPT = 'In 120–180 words, answer: "Should students in Bangladesh be required to do an internship before graduating?" Give your opinion with at least two reasons.'

/** Level from skill scores. Vocabulary alone cannot lift the level. */
/** Highest level each kind of writing evidence can support. Objective items alone cannot show
 *  advanced writing; self-marking is useful but weaker evidence than independent marking. */
export const LEVEL_CAP_BY_BASIS = { ai: 6, self: 4, pending: 3 } as const

export function levelFromScores(s: SkillScores, basis: 'ai' | 'self' | 'pending' = s.essay === null ? 'pending' : 'ai'): 1 | 2 | 3 | 4 | 5 | 6 {
  const weights: [keyof SkillScores, number][] = [['grammar', 0.25], ['sentence', 0.2], ['essay', 0.2], ['paragraph', 0.15], ['reading', 0.1], ['vocabulary', 0.1]]
  const have = weights.filter(([k]) => typeof s[k] === 'number')
  const composite = have.reduce((a, [k, w]) => a + (s[k] as number) * w, 0) / have.reduce((a, [, w]) => a + w, 0)
  let lvl: 1 | 2 | 3 | 4 | 5 | 6 = composite < 35 ? 1 : composite < 50 ? 2 : composite < 62 ? 3 : composite < 74 ? 4 : composite < 86 ? 5 : 6
  if (s.grammar < 50 && lvl > 2) lvl = 2
  if (s.essay !== null && s.essay < 45 && lvl > 3) lvl = 3
  if (lvl === 6 && (s.essay === null || s.essay < 80 || s.grammar < 85)) lvl = 5
  const cap = LEVEL_CAP_BY_BASIS[s.essay === null ? 'pending' : basis]
  return Math.min(lvl, cap) as 1 | 2 | 3 | 4 | 5 | 6
}

export const LEVELS = [
  { n: 1, name: 'Foundation', bn: 'ভিত্তি', desc: 'Building correct basic sentences and core grammar.' },
  { n: 2, name: 'Developing', bn: 'বিকাশমান', desc: 'Accurate simple and compound sentences; reducing common errors.' },
  { n: 3, name: 'Intermediate', bn: 'মধ্যবর্তী', desc: 'Complex sentences, organised paragraphs and wider vocabulary.' },
  { n: 4, name: 'Upper Intermediate', bn: 'উচ্চ-মধ্যবর্তী', desc: 'Structured essays with developed arguments.' },
  { n: 5, name: 'Advanced', bn: 'উন্নত', desc: 'Precise, cohesive, analytical writing with few errors.' },
  { n: 6, name: 'Competitive Exam Ready', bn: 'প্রতিযোগিতামূলক পরীক্ষার জন্য প্রস্তুত', desc: 'Consistently strong, timed exam writing.' },
] as const
