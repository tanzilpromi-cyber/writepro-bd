import type { Bi, ExamplePair, FixItem, MCQ, SkillKey, WriteTask } from '../types'

// Content-hash ids: stable across releases, so review history survives new content being added.
const seen = new Map<string, number>()
function id(p: string, key = '') {
  let h = 2166136261
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  const base = `${p}-${(h >>> 0).toString(36)}`
  const n = (seen.get(base) ?? 0) + 1
  seen.set(base, n)
  return n === 1 ? base : `${base}-${n}`
}

/** Deterministic shuffle (same order on every visit) so the correct answer is not always in one position. */
function shuffleOptions(prompt: string, options: string[], answer: number) {
  // Positional options (A/B/C/D segments, "No change", sentence orders like 1-2-3) keep their order.
  if (options.every(o => /^[A-D]$/.test(o)) || options.some(o => /^no change$/i.test(o)) || options.every(o => /^[\d-]+$/.test(o))) return { options, answer }
  let h = 2166136261
  for (const ch of prompt) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  const idx = options.map((_, i) => i)
  for (let i = idx.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 13), 1597334677) >>> 0; const j = h % (i + 1); [idx[i], idx[j]] = [idx[j], idx[i]] }
  return { options: idx.map(i => options[i]), answer: idx.indexOf(answer) }
}

/** mcq(prompt, options, answerIndex, englishExplanation, banglaExplanation?, tag?) */
export const mcq = (prompt: string, options: string[], answer: number, en: string, bn?: string, tag?: string, skill?: SkillKey): MCQ =>
  ({ kind: 'mcq', id: id('q', prompt + options.join('|')), prompt, ...shuffleOptions(prompt, options, answer), explain: { en, bn }, tag, skill })

/** fix(instruction, source, acceptedAnswers, en, bn?, tag?) */
export const fix = (prompt: string, source: string, accept: string | string[], en: string, bn?: string, tag?: string, skill?: SkillKey): FixItem =>
  ({ kind: 'fix', id: id('f', prompt + source), prompt, source, accept: Array.isArray(accept) ? accept : [accept], explain: { en, bn }, tag, skill })

/** ex(wrong | null, right, en, bn?) */
export const ex = (wrong: string | null, right: string, en: string, bn?: string): ExamplePair => ({ wrong: wrong ?? undefined, right, why: { en, bn } })

export const bi = (en: string, bn?: string): Bi => ({ en, bn })

export const task = (prompt: string, model: string, hintEn?: string, hintBn?: string, minWords?: number): WriteTask =>
  ({ id: id('t', prompt), prompt, model, hint: hintEn ? { en: hintEn, bn: hintBn } : undefined, minWords })
