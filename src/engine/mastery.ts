// Evidence-based mastery per lesson. Every answered question from a lesson, and every
// error of a lesson's type found in the learner's own writing, is one piece of evidence.
// Completion is not mastery: a lesson is mastered only with enough recent correct evidence.
import type { Question, UserState } from '../types'
import { ALL_LESSONS } from '../data'
import { today } from '../store/store'

export const TAG_LESSON: Record<string, string> = {
  svo: 'm1-l01', clause: 'm1-l02', fragment: 'm1-l16', runon: 'm1-l17', sva: 'm1-l07', tense: 'm1-l08', voice: 'm1-l09', speech: 'm1-l10',
  conditional: 'm1-l11', relative: 'm1-l12', participle: 'm1-l13', parallel: 'm1-l14', variety: 'm1-l15', transform: 'm1-l18',
  verbform: 'm2-l01', article: 'm2-l02', preposition: 'm2-l03', conjunction: 'm2-l04', countable: 'm2-l05', pronoun: 'm2-l06',
  comparative: 'm2-l07', gerund: 'm2-l08', modal: 'm2-l10', punctuation: 'm2-l11', capital: 'm1-l23', spelling: 'm2-l12', advanced: 'm2-l13',
  'word-choice': 'm3-l01', 'word-form': 'm3-l04', collocation: 'm3-l09', formality: 'm3-l03', redundancy: 'm6-l05', paraphrase: 'm6-l03', translation: 'm7-l01', idiom: 'm7-l03',
  transitions: 'm4-l09', development: 'm5-l07', organization: 'm5-l04', paragraph: 'm4-l01', essay: 'm5-l03', precis: 'm6-l01', formal: 'm8-l01',
  partsofspeech: 'm1-l19', question: 'm1-l20', thereis: 'm1-l21', nounclause: 'm1-l22', hedge: 'm10-l02', trend: 'm10-l03', proofread: 'm10-l10', inflated: 'm3-l01', plural: 'm2-l14', determiner: 'm2-l15', adjadv: 'm2-l16', adverbial: 'm1-l24', appositive: 'm1-l25', combining: 'm1-l26', inference: 'm10-l13', tone: 'm10-l14', factopinion: 'm10-l15', argument: 'm10-l16',
}

let qIndex: Map<string, string> | null = null
function lessonOfQuestion(id: string) {
  if (!qIndex) { qIndex = new Map(); for (const l of ALL_LESSONS) for (const q of [...l.guided, ...l.test]) qIndex.set(q.id, l.id) }
  return qIndex.get(id)
}

const WINDOW = 12
type Ev = { r: (0 | 1)[]; at: string }

function push(s: UserState, lessonId: string, ok: boolean) {
  const m = (s.mastery[lessonId] ??= { r: [], at: today() }) as Ev
  m.r.push(ok ? 1 : 0)
  if (m.r.length > WINDOW) m.r = m.r.slice(-WINDOW)
  m.at = today()
}

/** A practice answer: evidence for the lesson the question belongs to (or the lesson of its tag). */
export function recordAnswer(s: UserState, q: Question, ok: boolean) {
  const l = lessonOfQuestion(q.id) ?? (q.tag ? TAG_LESSON[q.tag] : undefined)
  if (l) push(s, l, ok)
}

/** Errors found in the learner's own writing count as failed evidence for that skill. */
export function recordWritingErrors(s: UserState, tags: string[]) {
  for (const t of new Set(tags)) { const l = TAG_LESSON[t]; if (l) push(s, l, false) }
}

/** Clean writing is positive evidence for the skills it was asked to show. */
export function recordWritingSuccess(s: UserState, lessonId: string | undefined) {
  if (lessonId) push(s, lessonId, true)
}

export type MasteryStatus = 'new' | 'learning' | 'mastered' | 'review'
export interface Mastery { score: number | null; evidence: number; status: MasteryStatus }

export function mastery(s: UserState, lessonId: string): Mastery {
  const m = s.mastery?.[lessonId] as Ev | undefined
  if (!m || !m.r.length) return { score: null, evidence: 0, status: 'new' }
  const recent = m.r.slice(-8)
  const score = Math.round((recent.reduce<number>((a, b) => a + b, 0) / recent.length) * 100)
  const everMastered = m.r.length >= 8 && m.r.slice(0, -4).filter(Boolean).length / Math.max(1, m.r.length - 4) >= 0.8
  const status: MasteryStatus = m.r.length >= 4 && score >= 80 ? 'mastered' : everMastered && score < 70 ? 'review' : 'learning'
  return { score, evidence: m.r.length, status }
}

export const MASTERY_LABEL: Record<MasteryStatus, [string, string]> = {
  new: ['Not started', 'শুরু হয়নি'], learning: ['Learning', 'শিখছেন'], mastered: ['Mastered', 'আয়ত্ত হয়েছে'], review: ['Needs review', 'পুনরায় অনুশীলন দরকার'],
}
