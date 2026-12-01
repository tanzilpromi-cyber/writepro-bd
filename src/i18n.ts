import { useStore } from './store/store'

// Interface strings. English examples, exam questions and writing tasks stay in
// English on purpose; only navigation, buttons, instructions and guidance change.
const dict = {
  dashboard: ['Dashboard', 'ড্যাশবোর্ড'],
  path: ['Learning Path', 'লার্নিং পাথ'],
  grammar: ['Grammar Lab', 'গ্রামার ল্যাব'],
  vocab: ['Vocabulary Builder', 'শব্দভান্ডার'],
  lab: ['Sentence Lab', 'সেনটেন্স ল্যাব'],
  reading: ['Critical Reading', 'বিশ্লেষণী পঠন'],
  compose: ['Composition', 'রচনা প্রক্রিয়া'],
  essay: ['Essay Academy', 'রচনা একাডেমি'],
  translate: ['Translation Studio', 'অনুবাদ স্টুডিও'],
  practice: ['Writing Practice', 'লেখার অনুশীলন'],
  coach: ['AI Writing Coach', 'এআই রাইটিং কোচ'],
  mock: ['Mock Exams', 'মক পরীক্ষা'],
  progress: ['My Progress', 'আমার অগ্রগতি'],
  prefs: ['Settings', 'সেটিংস'],
  daily: ['Daily Challenge', 'দৈনিক চ্যালেঞ্জ'],
  today: ['Today’s Session', 'আজকের সেশন'],
  program: ['My 365-Day Program', 'আমার ৩৬৫ দিনের প্রোগ্রাম'],
  assessment: ['Writing Assessment', 'লেখার মূল্যায়ন'],
  more: ['More', 'আরও'],
  continue: ['Continue learning', 'শেখা চালিয়ে যান'],
  start: ['Start', 'শুরু করুন'],
  next: ['Next', 'পরবর্তী'],
  back: ['Back', 'পেছনে'],
  check: ['Check answer', 'উত্তর যাচাই'],
  submit: ['Submit', 'জমা দিন'],
  tryAgain: ['Try again', 'আবার চেষ্টা করুন'],
  showModel: ['Show model answer', 'নমুনা উত্তর দেখুন'],
  correct: ['Correct', 'সঠিক'],
  incorrect: ['Not quite', 'সঠিক হয়নি'],
  level: ['Level', 'লেভেল'],
  streak: ['Day streak', 'দিনের ধারাবাহিকতা'],
  words: ['Words written', 'লেখা শব্দ'],
  accuracy: ['Answer accuracy', 'উত্তরের নির্ভুলতা'],
  lessonsDone: ['Lessons completed', 'সম্পন্ন পাঠ'],
  vocabLearned: ['Words in review', 'রিভিউতে থাকা শব্দ'],
  recommended: ['Recommended next', 'পরবর্তী প্রস্তাবিত পাঠ'],
  weekly: ['This week', 'এই সপ্তাহ'],
  goals: ['Upcoming goals', 'আসন্ন লক্ষ্য'],
  takeAssessment: ['Take the assessment', 'মূল্যায়ন দিন'],
  bnHelp: ['Bangla help', 'বাংলা সহায়তা'],
  objectives: ['Learning objectives', 'শেখার লক্ষ্য'],
  explanation: ['Explanation', 'ব্যাখ্যা'],
  examples: ['Examples', 'উদাহরণ'],
  commonMistakes: ['Common mistakes', 'সাধারণ ভুল'],
  guided: ['Guided practice', 'নির্দেশিত অনুশীলন'],
  independent: ['Independent practice', 'স্বাধীন অনুশীলন'],
  shortTest: ['Short test', 'সংক্ষিপ্ত পরীক্ষা'],
  minutes: ['min', 'মিনিট'],
  lessons: ['lessons', 'টি পাঠ'],
  completed: ['Completed', 'সম্পন্ন'],
  notStarted: ['Not started', 'শুরু হয়নি'],
  save: ['Save', 'সংরক্ষণ'],
  saved: ['Saved', 'সংরক্ষিত'],
  newDoc: ['New piece', 'নতুন লেখা'],
  evaluate: ['Get feedback', 'ফিডব্যাক নিন'],
  hint: ['Show hint', 'ইঙ্গিত দেখুন'],
  why: ['Why?', 'কেন?'],
} as const

export type TKey = keyof typeof dict

export function useT() {
  const { state } = useStore()
  const bn = state.uiLang === 'bn'
  return (k: TKey) => dict[k][bn ? 1 : 0]
}

/** Whether Bangla explanations should be shown by default for this learner. */
export function useBanglaDefault(): 'open' | 'collapsed' | 'hidden' {
  const { state } = useStore()
  if (state.support === 'beginner') return 'open'
  if (state.support === 'intermediate') return 'collapsed'
  return 'hidden'
}

/** Inline bilingual strings for interface text: L('English', 'বাংলা'). Practice content stays in English. */
export function useL() {
  const { state } = useStore()
  return (en: string, bn: string) => (state.uiLang === 'bn' ? bn : en)
}
