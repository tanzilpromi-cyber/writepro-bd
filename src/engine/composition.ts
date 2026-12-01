// M6 writing process. A composition is one project that moves through seven saved stages in a
// fixed order: brainstorm → outline → draft → evaluate → revise → proofread → submit. A stage can
// be saved only when every earlier stage is saved, so the process is required, not optional.
// Nothing here scores the writing: evaluation is a self-check against points (or AI), and
// proofreading shows the errors the rule engine can detect, labelled as such.
import type { Bi, CompositionProject, CompStage, EssayTopic, UserState } from '../types'
import { analyse } from './rules'
import { today } from '../store/store'

export const STAGES: CompStage[] = ['brainstorm', 'outline', 'draft', 'evaluate', 'revise', 'proofread', 'submit']
export const STAGE_INFO: Record<CompStage, { en: string; bn: string; task: Bi }> = {
  brainstorm: { en: 'Brainstorm', bn: 'ভাবনা সংগ্রহ', task: { en: 'List ideas, examples and both sides of the issue. Notes are fine; sentences are not needed.', bn: 'ধারণা, উদাহরণ ও বিষয়টির দুই দিক লিখে রাখুন। বাক্য নয়, নোট লিখলেই চলবে।' } },
  outline: { en: 'Outline', bn: 'রূপরেখা', task: { en: 'Write your thesis, then one line for each paragraph: introduction, body paragraphs, conclusion.', bn: 'থিসিস লিখুন, তারপর প্রতিটি অনুচ্ছেদের জন্য এক লাইন: ভূমিকা, মূল অনুচ্ছেদ, উপসংহার।' } },
  draft: { en: 'Draft', bn: 'খসড়া', task: { en: 'Write the full first draft from your outline. Do not stop to polish; get the ideas down.', bn: 'রূপরেখা অনুযায়ী পূর্ণ প্রথম খসড়া লিখুন। এখনই নিখুঁত করার চেষ্টা নয়, ভাবনাগুলো লিখে ফেলুন।' } },
  evaluate: { en: 'Evaluate', bn: 'মূল্যায়ন', task: { en: 'Check your draft against each point honestly, then name its weakest part.', bn: 'প্রতিটি বিষয়ের সঙ্গে খসড়া সৎভাবে মিলিয়ে দেখুন, তারপর সবচেয়ে দুর্বল অংশটি চিহ্নিত করুন।' } },
  revise: { en: 'Revise', bn: 'সংশোধন', task: { en: 'Rewrite the draft to fix what your evaluation found, especially the weakest part.', bn: 'মূল্যায়নে যা পাওয়া গেছে, বিশেষ করে দুর্বলতম অংশটি ঠিক করে খসড়াটি নতুন করে লিখুন।' } },
  proofread: { en: 'Proofread', bn: 'প্রুফ দেখা', task: { en: 'Correct grammar, spelling and punctuation. Detected errors are listed; read for others yourself.', bn: 'ব্যাকরণ, বানান ও যতিচিহ্ন ঠিক করুন। শনাক্ত হওয়া ভুলের তালিকা দেওয়া আছে; বাকিগুলো নিজে পড়ে খুঁজুন।' } },
  submit: { en: 'Submit', bn: 'জমা', task: { en: 'Read the final version once more and submit it.', bn: 'চূড়ান্ত সংস্করণটি আরেকবার পড়ে জমা দিন।' } },
}

/** Minimum words for each written stage, by task kind. Length is a completion rule, never a score. */
export function stageMinWords(t: EssayTopic, stage: CompStage) {
  const full = t.type === 'Academic' ? 180 : 280
  return ({ brainstorm: 20, outline: 30, draft: full, evaluate: 0, revise: Math.round(full * 0.9), proofread: Math.round(full * 0.9), submit: 0 } as Record<CompStage, number>)[stage]
}

/** Self-check points for the evaluation stage, by kind of writing. */
export function evaluationPoints(t: EssayTopic): Bi[] {
  if (t.type === 'Academic') return [
    { en: 'My introduction says what the source shows.', bn: 'ভূমিকায় বলেছি উৎসটি কী দেখায়।' },
    { en: 'I described the main trend or finding accurately, with figures where relevant.', bn: 'প্রধান প্রবণতা বা ফলাফল সঠিকভাবে, প্রয়োজনে সংখ্যাসহ বর্ণনা করেছি।' },
    { en: 'I compared groups or periods instead of listing numbers one by one.', bn: 'সংখ্যা একে একে না বলে দল বা সময়ের তুলনা করেছি।' },
    { en: 'Explanations are cautious ("may", "suggests"), and I did not claim causes the source cannot show.', bn: 'ব্যাখ্যা সতর্ক ("may", "suggests"); উৎস যা দেখায় না এমন কারণ দাবি করিনি।' },
    { en: 'I stated a limitation of the data or study.', bn: 'তথ্য বা গবেষণার একটি সীমাবদ্ধতা উল্লেখ করেছি।' },
  ]
  const pts: Bi[] = [
    { en: 'My introduction ends with a clear thesis that answers the question.', bn: 'ভূমিকা একটি স্পষ্ট থিসিস দিয়ে শেষ হয়েছে যা প্রশ্নের উত্তর দেয়।' },
    { en: 'Each body paragraph makes one point and supports it with a specific example or evidence.', bn: 'প্রতিটি মূল অনুচ্ছেদে একটি বক্তব্য এবং তার পক্ষে নির্দিষ্ট উদাহরণ বা প্রমাণ আছে।' },
  ]
  if (t.type === 'Discursive') pts.push({ en: 'I presented both views fairly before giving my own judgement.', bn: 'নিজের মূল্যায়নের আগে দুই পক্ষের মত ন্যায্যভাবে উপস্থাপন করেছি।' })
  else if (t.type === 'Descriptive') pts.push({ en: 'My details are precise and organised by aspect, not a random list.', bn: 'বিবরণগুলো নির্দিষ্ট এবং দিক অনুযায়ী সাজানো, এলোমেলো তালিকা নয়।' })
  else pts.push({ en: 'I considered the strongest opposing view and answered it.', bn: 'সবচেয়ে শক্তিশালী বিপরীত মত বিবেচনা করে তার জবাব দিয়েছি।' })
  pts.push(
    { en: 'Paragraphs are linked, and each sentence follows from the one before.', bn: 'অনুচ্ছেদগুলো সংযুক্ত, এবং প্রতিটি বাক্য আগের বাক্য থেকে স্বাভাবিকভাবে আসে।' },
    { en: 'My conclusion draws the argument together without simply repeating the introduction.', bn: 'উপসংহার যুক্তিগুলোকে একত্র করে, শুধু ভূমিকার পুনরাবৃত্তি করে না।' },
  )
  return pts
}

export const projectKey = (topicId: string, week?: number) => (week === undefined ? `free-${topicId}` : `w${week}-${topicId}`)
export const nextStage = (p: CompositionProject): CompStage | null => STAGES.find(s => !p.stages[s]) ?? null
/** Can this stage be saved now? Only if every earlier stage is already saved. */
export const canSave = (p: CompositionProject, stage: CompStage) => STAGES.slice(0, STAGES.indexOf(stage)).every(s => !!p.stages[s])

export function ensureProject(s: UserState, topicId: string, week?: number): CompositionProject {
  const id = projectKey(topicId, week)
  return (s.compositions[id] ??= { id, topicId, week, createdAt: today(), stages: {} })
}

export const detectedErrors = (text: string) => analyse(text).issues.filter(i => i.severity === 'error')

/** Save a stage, enforcing order. Returns an error message if the stage cannot be saved yet. */
export function saveStage(p: CompositionProject, stage: CompStage, text: string, extra?: Partial<CompositionProject>): string | null {
  if (!canSave(p, stage)) return `Complete "${STAGE_INFO[nextStage(p)!].en}" first.`
  if (stage === 'revise' && norm(text) === norm(p.stages.draft?.text ?? '')) return 'Your revision is identical to the draft. Change at least the weakest part you named.'
  p.stages[stage] = { text, at: today() }
  if (stage === 'proofread') { p.errorsBefore = detectedErrors(p.stages.revise?.text ?? '').length; p.errorsAfter = detectedErrors(text).length }
  if (stage === 'submit') p.submittedAt = today()
  Object.assign(p, extra)
  return null
}
const norm = (t: string) => t.replace(/\s+/g, ' ').trim().toLowerCase()

/** The text a stage starts from: earlier work carried forward so nothing is retyped. */
export function startingText(p: CompositionProject, stage: CompStage) {
  if (stage === 'draft') return p.draftWork ?? ''
  if (stage === 'revise') return p.stages.draft?.text ?? ''
  if (stage === 'proofread') return p.stages.revise?.text ?? ''
  if (stage === 'submit') return p.stages.proofread?.text ?? ''
  return ''
}

/** Plan days in the composition phase: what each of the six weekday steps covers. */
export const DAY_STEPS: { stages: CompStage[]; draftTarget?: number; label: string }[] = [
  { stages: ['brainstorm', 'outline'], label: 'Brainstorm and outline' },
  { stages: ['draft'], draftTarget: 0.4, label: 'Draft: introduction and first body paragraph' },
  { stages: ['draft'], draftTarget: 0.7, label: 'Draft: remaining body paragraphs' },
  { stages: ['draft'], draftTarget: 1, label: 'Draft: conclusion, completing the first draft' },
  { stages: ['evaluate', 'revise'], label: 'Evaluate and revise' },
  { stages: ['proofread', 'submit'], label: 'Proofread and submit' },
]
