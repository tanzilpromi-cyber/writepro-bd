// Checks for Sentence Engineering Lab answers (M3). Only things software can verify are
// checked: required structure, kept meaning words, removed weaknesses, length limits, copied
// runs and detectable grammar errors. Passing the checks is not a quality score.
import type { Bi } from '../types'
import type { LabCheck } from '../data/sentenceLab'
import { analyse } from './rules'

export interface LabProblem { code: 'unchanged' | 'grammar' | 'structure' | 'meaning' | 'avoid' | 'long' | 'short' | 'sentences' | 'copied' | 'inflated'; msg: Bi; detail?: string }
export interface LabResult { passed: boolean; problems: LabProblem[] }

const norm = (t: string) => t.toLowerCase().replace(/[“”"']/g, '').replace(/[.!?]+\s*$/, '').replace(/\s+/g, ' ').trim()
const words = (t: string) => t.trim().split(/\s+/).filter(Boolean)
/** Phrase match; a phrase that starts with a letter must start a word ("as" does not match "has"). */
const has = (text: string, phrase: string) => {
  const p = phrase.toLowerCase().trim(), esc = p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(/^[a-z]/.test(p) ? `(^|[^a-z])${esc}` : esc, 'i').test(text.toLowerCase())
}
const sentences = (t: string) => t.split(/(?<=[.!?])\s+(?=[A-Z])/).filter(s => s.trim()).length

/** Runs of `n` or more consecutive words copied from the source. */
export function copiedRun(answer: string, source: string, n: number) {
  const tok = (x: string) => x.toLowerCase().replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean)
  const a = tok(answer), src = ' ' + tok(source).join(' ') + ' '
  for (let i = 0; i + n <= a.length; i++) { const g = a.slice(i, i + n).join(' '); if (src.includes(' ' + g + ' ')) return g }
  return null
}

export function checkLab(answer: string, previous: string, c: LabCheck): LabResult {
  const p: LabProblem[] = []
  if (norm(answer) === norm(previous)) p.push({ code: 'unchanged', msg: { en: 'Your version is the same as the sentence you started from.', bn: 'আপনার বাক্যটি শুরুর বাক্যের মতোই রয়ে গেছে।' } })
  const issues = analyse(answer).issues
  const errs = issues.filter(i => i.severity === 'error')
  if (errs.length) p.push({ code: 'grammar', msg: { en: 'Fix the detected error(s) first.', bn: 'আগে শনাক্ত হওয়া ভুল ঠিক করুন।' }, detail: errs.map(e => `${e.original}${e.replacement ? ` → ${e.replacement}` : ''}`).join('; ') })
  const inflated = issues.filter(i => i.tag === 'inflated')
  if (inflated.length) p.push({ code: 'inflated', msg: { en: 'A plainer word would be clearer here; this lab rewards precision, not rare words.', bn: 'এখানে সহজ শব্দ বেশি স্পষ্ট; এই অনুশীলনে দুর্লভ শব্দ নয়, নির্ভুলতা মূল্য পায়।' }, detail: inflated.map(i => i.original).join(', ') })
  if (c.anyOf?.length && !c.anyOf.some(s => has(answer, s))) p.push({ code: 'structure', msg: { en: 'Your version does not yet use the structure this step asks for.', bn: 'এই ধাপে যে কাঠামো চাওয়া হয়েছে, তা এখনও ব্যবহার হয়নি।' }, detail: `for example: ${c.anyOf.slice(0, 5).join(', ')}` })
  const lost = (c.keep ?? []).filter(k => !answer.toLowerCase().includes(k.toLowerCase()))
  if (lost.length) p.push({ code: 'meaning', msg: { en: 'Part of the original meaning seems to be missing.', bn: 'মূল অর্থের একটি অংশ বাদ পড়েছে বলে মনে হচ্ছে।' }, detail: `missing: ${lost.join(', ')}` })
  const bad = (c.avoid ?? []).filter(a => has(answer, a))
  if (bad.length) p.push({ code: 'avoid', msg: { en: 'The weakness this exercise removes is still there.', bn: 'যে দুর্বলতা দূর করার কথা, তা এখনও রয়ে গেছে।' }, detail: bad.join(', ') })
  const n = words(answer).length
  if (c.maxWords && n > c.maxWords) p.push({ code: 'long', msg: { en: `Too long for this task: ${n} words (limit ${c.maxWords}).`, bn: `এই কাজের জন্য বেশি দীর্ঘ: ${n} শব্দ (সীমা ${c.maxWords})।` } })
  if (c.minWords && n < c.minWords) p.push({ code: 'short', msg: { en: `This step needs more development: ${n} words (at least ${c.minWords}).`, bn: `এই ধাপে আরও বিস্তার দরকার: ${n} শব্দ (অন্তত ${c.minWords})।` } })
  if (c.maxSentences && sentences(answer) > c.maxSentences) p.push({ code: 'sentences', msg: { en: `Write it as ${c.maxSentences === 1 ? 'one sentence' : `at most ${c.maxSentences} sentences`}.`, bn: c.maxSentences === 1 ? 'একটি বাক্যে লিখুন।' : `সর্বোচ্চ ${c.maxSentences}টি বাক্যে লিখুন।` } })
  const run = c.maxCopyRun ? copiedRun(answer, previous, c.maxCopyRun) : null
  if (run) p.push({ code: 'copied', msg: { en: 'This copies words in a row from the original; change the structure as well as the words.', bn: 'মূল বাক্য থেকে পরপর শব্দ কপি হয়েছে; শব্দের সঙ্গে কাঠামোও বদলান।' }, detail: `“${run}”` })
  return { passed: p.length === 0, problems: p }
}
