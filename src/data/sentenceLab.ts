// Sentence Engineering Lab (M3). Every exercise is a base sentence plus one or more stages.
// Each stage has an instruction, a model, an explanation of the grammatical and rhetorical
// change (English + Bangla), and checks that software can genuinely verify. Style and quality
// beyond those checks are judged by comparing with the model, or by AI when available.
import type { Bi, LevelNum } from '../types'
import { LAB_ITEMS } from './practice'
import { LADDERS } from './sentenceLabLadders'
import { OP_ITEMS } from './sentenceLabOps'
import { OP_ITEMS_2 } from './sentenceLabOps2'

export type LabOp = 'expand' | 'compress' | 'combine' | 'clause' | 'transform' | 'paraphrase' | 'voice' | 'formalize' | 'precision' | 'redundancy' | 'natural'

/** Checks a learner's version must pass. Every model is tested against its own checks. */
export interface LabCheck {
  /** At least one of these words or phrases must appear (the structure the step asks for). */
  anyOf?: string[]
  /** Content words (stems) that must remain, so the meaning is preserved. */
  keep?: string[]
  /** Words or phrases that must NOT appear (the weakness being removed). */
  avoid?: string[]
  minWords?: number
  maxWords?: number
  /** Maximum number of sentences (e.g. 1 for combining). */
  maxSentences?: number
  /** Paraphrase: no run of this many consecutive words copied from the source. */
  maxCopyRun?: number
}

export interface LabStage { label: string; instruction: string; model: string; change: Bi; checks: LabCheck }
export interface LabExercise { id: string; op: LabOp; level: LevelNum; topic: string; base: string; stages: LabStage[]; /** The base deliberately contains the weakness (errors, redundancy, unnatural phrasing). */ flawedBase?: boolean }

export const OP_INFO: Record<LabOp, { label: string; bn: string; method: Bi }> = {
  expand: { label: 'Sentence expansion', bn: 'বাক্য বিস্তার', method: { en: 'Build in steps: add a precise detail, then a cause or method, then analysis (who is affected, a contrast or a condition). Keep the core subject and verb; every addition must add meaning.', bn: 'ধাপে ধাপে গড়ুন: আগে নির্দিষ্ট তথ্য, তারপর কারণ বা উপায়, শেষে বিশ্লেষণ (কারা প্রভাবিত, বৈপরীত্য বা শর্ত)। মূল subject ও verb রাখুন; প্রতিটি সংযোজন যেন অর্থ যোগ করে।' } },
  compress: { label: 'Sentence compression', bn: 'বাক্য সংকোচন', method: { en: 'Find the core statement, then cut repetition, empty openers and hidden verbs ("make a decision" → "decide"). Keep every fact and the writer\'s certainty.', bn: 'মূল বক্তব্য খুঁজুন, তারপর পুনরাবৃত্তি, ফাঁকা সূচনা ও লুকানো verb কাটুন। প্রতিটি তথ্য ও লেখকের নিশ্চয়তা রাখুন।' } },
  combine: { label: 'Sentence combination', bn: 'বাক্য সংযোজন', method: { en: 'Ask how the ideas relate — reason, contrast, time, extra detail — and choose the joining tool that shows it: because/although/when, a relative clause, a participle or an appositive.', bn: 'ভাবনাগুলোর সম্পর্ক কী — কারণ, বৈপরীত্য, সময়, অতিরিক্ত তথ্য — তা ভেবে উপযুক্ত সংযোজক বাছুন: because/although/when, relative clause, participle বা appositive।' } },
  clause: { label: 'Clause construction', bn: 'খণ্ডবাক্য গঠন', method: { en: 'Build the clause the step names (relative, noun, adverbial, conditional). Check that it has its own subject and verb and is attached to a main clause.', bn: 'নির্দেশিত clause তৈরি করুন (relative, noun, adverbial, conditional)। দেখুন এর নিজস্ব subject ও verb আছে এবং এটি মূল clause-এর সঙ্গে যুক্ত।' } },
  transform: { label: 'Sentence transformation', bn: 'বাক্য রূপান্তর', method: { en: 'Change the structure (simple ↔ complex ↔ compound, degree, negative ↔ affirmative) while keeping the meaning, the tense and the degree of certainty exactly.', bn: 'কাঠামো বদলান, কিন্তু অর্থ, কাল ও নিশ্চয়তার মাত্রা হুবহু রাখুন।' } },
  paraphrase: { label: 'Paraphrasing', bn: 'ভাবার্থে পুনর্লিখন', method: { en: 'Change both the words and the structure: make a different element the subject, change word class (rise → an increase), or turn a clause into a phrase. Do not copy three or more words in a row; keep technical terms.', bn: 'শব্দ ও কাঠামো দুটিই বদলান: অন্য অংশকে subject করুন, শব্দের রূপ বদলান, বা clause-কে phrase করুন। পরপর তিন বা বেশি শব্দ কপি নয়; কারিগরি শব্দ রাখুন।' } },
  voice: { label: 'Active and passive', bn: 'কর্তৃবাচ্য ও কর্মবাচ্য', method: { en: 'Passive = the object becomes the subject + a form of "be" in the same tense + past participle. Use it when the doer is unknown or unimportant; use active when the doer matters.', bn: 'passive = object হয় subject + একই কালের "be" + past participle। কর্তা অজানা বা গুরুত্বহীন হলে passive; কর্তা গুরুত্বপূর্ণ হলে active।' } },
  formalize: { label: 'Formalisation', bn: 'আনুষ্ঠানিক রূপ', method: { en: 'Replace contractions, slang, vague intensifiers and most phrasal verbs with neutral, precise words. Formal does not mean long or rare.', bn: 'contraction, slang, অস্পষ্ট জোরদার শব্দ ও অধিকাংশ phrasal verb বদলে নিরপেক্ষ, নির্ভুল শব্দ দিন। আনুষ্ঠানিক মানে দীর্ঘ বা দুর্লভ নয়।' } },
  precision: { label: 'Precision', bn: 'নির্ভুলতা', method: { en: 'Replace vague words (thing, good, bad, very, a lot) with the specific noun, verb or quantity you mean. Ask: what exactly, who exactly, how much?', bn: 'অস্পষ্ট শব্দ (thing, good, bad, very, a lot) বদলে নির্দিষ্ট noun, verb বা পরিমাণ দিন। জিজ্ঞাসা করুন: ঠিক কী, কে, কতটা?' } },
  redundancy: { label: 'Removing redundancy', bn: 'দ্বিরুক্তি বর্জন', method: { en: 'Delete words that repeat meaning already present: "return back", "future plans", "each and every", "true facts". If removing a word changes nothing, remove it.', bn: 'যে শব্দ আগের অর্থের পুনরাবৃত্তি করে তা বাদ দিন: "return back", "future plans", "each and every"। কোনো শব্দ বাদ দিলে অর্থ না বদলালে বাদ দিন।' } },
  natural: { label: 'Natural expression', bn: 'স্বাভাবিক প্রকাশ', method: { en: 'Translated phrasing often follows Bangla structure. Ask who is doing or experiencing the action, make that the subject, and use the natural English verb or collocation.', bn: 'অনূদিত বাক্য প্রায়ই বাংলার কাঠামো অনুসরণ করে। কে কাজটি করছে বা অনুভব করছে তা subject করুন এবং স্বাভাবিক ইংরেজি verb বা collocation ব্যবহার করুন।' } },
}

// The 27 items from earlier releases, kept with their ids so practice history continues.
const MODE_OP: Record<string, LabOp> = { 'Simple → Complex': 'combine', 'Informal → Formal': 'formalize', 'Weak → Precise': 'precision', 'Repetitive → Concise': 'redundancy', 'Basic → Analytical': 'expand' }
const LEGACY: LabExercise[] = LAB_ITEMS.map(x => ({
  id: x.id, op: MODE_OP[x.mode], level: x.level, topic: x.mode, base: x.source, flawedBase: x.mode === 'Informal → Formal' || x.mode === 'Repetitive → Concise',
  stages: [{ label: x.mode, instruction: x.task, model: x.model, change: x.why, checks: { anyOf: x.signals.length ? x.signals : undefined } }],
}))

export const LAB_EXERCISES: LabExercise[] = [...LADDERS, ...OP_ITEMS, ...OP_ITEMS_2, ...LEGACY]
export const labById = (id: string) => LAB_EXERCISES.find(x => x.id === id)
export const LAB_OPS = Object.keys(OP_INFO) as LabOp[]
export const labStepCount = (xs: LabExercise[] = LAB_EXERCISES) => xs.reduce((a, x) => a + x.stages.length, 0)
