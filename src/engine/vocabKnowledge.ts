// M4 word-knowledge model. Four levels, each from a different kind of evidence:
//   1 Recognition  — the learner has reviewed the word's card (self-rated flashcard).
//   2 Understanding — answered an answer-keyed meaning item correctly, and the latest such answer was right.
//   3 Controlled use — chose or completed the word correctly in a sentence at least twice, latest correct.
//   4 Productive use — the word (or a family form) appears in the learner's own writing in a sentence
//                      with no detected error. Software cannot judge whether it was used well; AI feedback can.
// Nothing here is inferred from time spent or from self-ratings beyond level 1.
import type { CardState, NotebookEntry, UserState, VocabWord, WordEvidence } from '../types'
import { VOCAB } from '../data/vocab'
import { analyse } from './rules'
import { localDate, today } from '../store/store'
import { sessionsList } from './adaptive'

export type KnowLevel = 0 | 1 | 2 | 3 | 4
export const KNOW_LABELS: Record<KnowLevel, { en: string; bn: string; basis: string }> = {
  0: { en: 'Not started', bn: 'শুরু হয়নি', basis: 'no evidence yet' },
  1: { en: 'Recognition', bn: 'চেনা', basis: 'reviewed as a flashcard (self-rated)' },
  2: { en: 'Understanding', bn: 'অর্থ বোঝা', basis: 'meaning question answered correctly' },
  3: { en: 'Controlled use', bn: 'নিয়ন্ত্রিত ব্যবহার', basis: 'chosen or formed correctly in a sentence at least twice (latest answer correct)' },
  4: { en: 'Productive use', bn: 'নিজের লেখায় ব্যবহার', basis: 'found in your own writing, in a sentence with no detected error' },
}

export const wordKey = (word: string) => word.toLowerCase()

/** Record an answer-keyed result. `kind` = 'meaning' (understanding) or 'use' (controlled use). */
export function recordEvidence(s: UserState, word: string, kind: 'meaning' | 'use', ok: boolean) {
  const k = wordKey(word)
  const e: WordEvidence = s.wordEvidence[k] ?? { meaningOk: 0, meaningMiss: 0, useOk: 0, useMiss: 0, at: today() }
  if (kind === 'meaning') { if (ok) e.meaningOk++; else e.meaningMiss++; e.meaningLast = ok ? 'ok' : 'miss' }
  else { if (ok) e.useOk++; else e.useMiss++; e.useLast = ok ? 'ok' : 'miss' }
  e.at = today()
  s.wordEvidence[k] = e
}

/** The learner's own writing: program-session writing and writing-studio documents. */
export function ownWriting(s: UserState): string[] {
  return [...sessionsList(s).map(r => r.writing?.text ?? ''), ...s.docs.map(d => d.text)].filter(t => t.trim().length > 0)
}

const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/** Forms to look for: the headword and its family, each allowing regular endings. */
export function formPattern(w: Pick<VocabWord, 'word' | 'family'>) {
  const forms = [w.word, ...(w.family ?? [])].map(f => f.trim()).filter(f => f.length >= 2)
  const parts = forms.map(f => f.includes(' ') || f.includes('-') ? esc(f) : `${esc(f)}(?:s|es|d|ed|ing)?`)
  return new RegExp(`(^|[^a-z])(?:${parts.join('|')})(?=[^a-z]|$)`, 'i')
}

/** Sentences from the learner's writing that contain each word and have no detected error. */
export function productiveUse(s: UserState, words: Pick<VocabWord, 'word' | 'family'>[] = VOCAB): Map<string, string> {
  const sentences = ownWriting(s).flatMap(t => t.split(/(?<=[.!?])\s+/)).map(x => x.trim()).filter(x => x.split(/\s+/).length >= 4)
  const clean = new Map<string, boolean>()
  const isClean = (x: string) => { if (!clean.has(x)) clean.set(x, !analyse(x).issues.some(i => i.severity === 'error')); return clean.get(x)! }
  const out = new Map<string, string>()
  for (const w of words) {
    const re = formPattern(w)
    const hit = sentences.find(x => re.test(x) && isClean(x))
    if (hit) out.set(wordKey(w.word), hit)
  }
  return out
}

export function knowLevel(card: CardState | undefined, ev: WordEvidence | undefined, usedInWriting: boolean): KnowLevel {
  if (usedInWriting) return 4
  // Two correct use answers (some items have only two options, so one could be a guess).
  if (ev && ev.useOk >= 2 && ev.useLast === 'ok') return 3
  if (ev && ev.meaningOk > 0 && ev.meaningLast === 'ok') return 2
  if (card && (card.reps > 0 || card.lapses > 0)) return 1
  return 0
}

export interface KnowledgeRow { w: VocabWord; level: KnowLevel; sentence?: string }
/** Knowledge level for every word the learner has started (card, evidence or use in writing). */
export function knowledgeReport(s: UserState) {
  const used = productiveUse(s)
  const rows: KnowledgeRow[] = VOCAB.map(w => {
    const k = wordKey(w.word)
    return { w, level: knowLevel(s.vocab[w.word], s.wordEvidence[k], used.has(k)), sentence: used.get(k) }
  })
  const started = rows.filter(r => r.level > 0 || s.vocab[r.w.word])
  const counts = [0, 1, 2, 3, 4].map(l => started.filter(r => r.level === l).length) as [number, number, number, number, number]
  return { rows, started, counts }
}

// ───────────── Meaning questions (answer-keyed) ─────────────

export interface MeaningItem { word: string; prompt: string; options: string[]; answer: number; explain: string; bn: string }
/** Deterministic pseudo-random generator so a set of questions is stable for a given seed. */
export function rng(seed: number) { let x = seed % 2147483647 || 1; return () => (x = (x * 48271) % 2147483647) / 2147483647 }

export function meaningItem(w: VocabWord, r: () => number): MeaningItem {
  // Distractors share the part of speech where possible; otherwise any other word fills the set.
  const main = (p: string) => p.split(/[/ ]/)[0]
  const pool = VOCAB.filter(o => o.word !== w.word && main(o.pos) === main(w.pos) && o.def !== w.def)
  const rest = VOCAB.filter(o => o.word !== w.word && main(o.pos) !== main(w.pos) && o.def !== w.def)
  const others: VocabWord[] = []
  while (others.length < 3 && pool.length) others.push(pool.splice(Math.floor(r() * pool.length), 1)[0])
  while (others.length < 3 && rest.length) others.push(rest.splice(Math.floor(r() * rest.length), 1)[0])
  const opts = [w, ...others].map(o => o.def)
  for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]] }
  return { word: w.word, prompt: `What does "${w.word}" mean?`, options: opts, answer: opts.indexOf(w.def), explain: `${w.word}: ${w.def} Example: ${w.example}`, bn: w.bn }
}

const daysAgo = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return localDate(d) }
/** Date a card was last reviewed (its due date minus its interval). */
export function lastReviewed(c: CardState) { const d = new Date(c.due + 'T00:00:00'); d.setDate(d.getDate() - c.interval); return localDate(d) }

/** This week's revision: library words reviewed in the last 7 days. */
export function weeklyRevisionWords(s: UserState, max = 10): VocabWord[] {
  const since = daysAgo(7)
  return VOCAB.filter(w => { const c = s.vocab[w.word]; return c && (c.reps > 0 || c.lapses > 0) && lastReviewed(c) >= since }).slice(0, max)
}

/** Retention pool: words studied at least 30 days ago (or, for cards saved before M4, words not seen for 14+ days). */
export function retentionPool(s: UserState): VocabWord[] {
  const cutoff = daysAgo(30), stale = daysAgo(14)
  return VOCAB.filter(w => {
    const c = s.vocab[w.word]
    if (!c || c.reps + c.lapses === 0) return false
    return c.added ? c.added <= cutoff : lastReviewed(c) <= stale
  })
}

export const RETENTION_MIN = 5
/** Days until the next monthly retention check is due (0 = due now). */
export function retentionDueIn(s: UserState) {
  const last = s.retentionChecks.slice(-1)[0]
  if (!last) return 0
  const next = new Date(last.date + 'T00:00:00'); next.setDate(next.getDate() + 30)
  return Math.max(0, Math.ceil((next.getTime() - new Date(today() + 'T00:00:00').getTime()) / 86400000))
}

// ───────────── Notebook ─────────────

export const notebookKey = (e: NotebookEntry) => `nb:${e.id}`
export function dueNotebook(s: UserState) { const t = today(); return s.notebook.filter(e => { const c = s.vocab[notebookKey(e)]; return c && c.due <= t }) }

/** Level of a notebook word: recognition from reviews, productive if found in the learner's writing. */
export function notebookLevel(s: UserState, e: NotebookEntry, used: Map<string, string>): KnowLevel {
  return knowLevel(s.vocab[notebookKey(e)], s.wordEvidence[wordKey(e.word)], used.has(wordKey(e.word)))
}

