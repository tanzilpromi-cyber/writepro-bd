// M7 revision loop (specification Part 5). The eight steps, in order:
//   1 write independently → 2 evaluation → 3 the three most important weaknesses → 4 hints without
//   the answer → 5 the learner rewrites → 6 original and revision compared → 7 a new, answer-keyed
//   exercise on each weakness → 8 each weakness scheduled for spaced review.
// Comparison without AI uses only what the rule engine can detect, and says so.
import type { CardState, Question, UserState } from '../types'
import type { CoachResult } from './coach'
import { analyse } from './rules'
import { reviewCard } from './learning'
import { ALL_LESSONS } from '../data'
import { ERROR_BANK } from '../data/practicePack'
import { today } from '../store/store'

export interface Weakness { tag: string; area: string }
export type Verdict = 'improved' | 'partly' | 'not' | 'unmeasured'
export interface RevisionRecord {
  id: string; at: string; kind: string; original: string; revised?: string
  weaknesses: Weakness[]
  comparison?: { by: 'ai' | 'rule'; items: { tag: string; verdict: Verdict; note: string }[]; errorsBefore: number; errorsAfter: number; meaningKept?: boolean }
  transfer?: Record<string, boolean>
  scheduled?: string[]
}

/** Step 3: up to three weaknesses with an error tag (AI-chosen, or the most frequent detected tags). */
export function topWeaknesses(r: CoachResult): Weakness[] {
  const fromAi = r.weaknesses.filter(w => w.tag).map(w => ({ tag: w.tag!, area: w.area }))
  if (fromAi.length) return fromAi.slice(0, 3)
  const count: Record<string, number> = {}
  for (const e of r.errors) if (e.severity === 'error' && e.tag !== 'other') count[e.tag] = (count[e.tag] ?? 0) + 1
  const byTag = Object.entries(count).sort((a, b) => b[1] - a[1]).map(([t]) => t)
  return byTag.slice(0, 3).map(t => ({ tag: t, area: r.weaknesses.find(w => w.tag === t)?.area ?? t }))
}

/** Step 4: hints that point to the problem without giving the correction: the sentence, the words
 *  to look at, and the general rule for this weakness. */
export function hintsFor(r: CoachResult, tag: string): { sentence: string; wrong: string }[] {
  return r.errors.filter(e => e.tag === tag && e.sentence).slice(0, 3).map(e => ({ sentence: e.sentence!, wrong: e.original }))
}

// Error tags the AI may use that the question bank files under a related tag.
const ALIAS: Record<string, string[]> = { spelling: ['proofread', 'capital'], 'word-choice': ['word-choice', 'idiom'], development: ['development', 'argument'], other: ['proofread'] }
let _bank: Question[] | null = null
/** Step 7: an answer-keyed practice item (multiple choice or correction) on the same weakness. */
export function transferExercise(tag: string, salt = 0): Question | undefined {
  _bank ??= [...ALL_LESSONS.flatMap(l => [...l.guided, ...l.test]), ...ERROR_BANK].filter(q => q.kind === 'mcq' || (q.kind === 'fix' && q.accept.length > 0))
  const tags = ALIAS[tag] ?? [tag]
  const xs = _bank.filter(q => q.tag && tags.includes(q.tag))
  return xs.length ? xs[(salt + xs.length) % xs.length] : undefined
}

const count = (text: string, tag: string) => analyse(text).issues.filter(i => i.severity === 'error' && i.tag === tag).length
const errorsIn = (text: string) => analyse(text).issues.filter(i => i.severity === 'error').length
/** Step 6 without AI: detected errors of each weakness's tag before and after. */
export function compareByRules(original: string, revised: string, weaknesses: Weakness[]): NonNullable<RevisionRecord['comparison']> {
  const items = weaknesses.map(w => {
    const b = count(original, w.tag), a = count(revised, w.tag)
    const verdict: Verdict = b === 0 ? 'unmeasured' : a === 0 ? 'improved' : a < b ? 'partly' : 'not'
    const note = b === 0 ? 'The rule engine cannot detect this kind of problem, so it cannot tell whether it improved.' : `Detected before: ${b}, after: ${a}.`
    return { tag: w.tag, verdict, note }
  })
  return { by: 'rule', items, errorsBefore: errorsIn(original), errorsAfter: errorsIn(revised) }
}

/** Step 8: schedule a weakness for spaced review; a correct transfer answer pushes it further away. */
export function scheduleWeakness(s: UserState, tag: string, ok: boolean) {
  const prev: CardState | undefined = s.weaknessReview[tag]
  s.weaknessReview[tag] = reviewCard(prev, ok ? 4 : 0)
}
export const dueWeaknesses = (s: UserState) => Object.entries(s.weaknessReview).filter(([, c]) => c.due <= today()).map(([t]) => t)
