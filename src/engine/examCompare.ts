// M8: comparison of a candidate's answer with the benchmark (middle band) and model (top band)
// answers. Only things that can be counted reliably are measured: length against the limit,
// detectable errors, paragraphing and the expected parts of a letter or report. None of these is
// a score: content, argument and accuracy of translation need a reader (AI or the learner).
import type { ExamTask } from '../data/exams'
import { analyse } from './rules'

type WriteTask = Extract<ExamTask, { kind: 'write' }>
export interface Measures { words: number; withinLimit: boolean | null; errors: number | null; per100: number | null; paragraphs: number; format: { label: string; ok: boolean }[] }

const countWords = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0)

/** The parts a reader expects in each kind of formal writing (only checked for letters and reports). */
function formatChecks(task: WriteTask, text: string): { label: string; ok: boolean }[] {
  const t = text.toLowerCase()
  if (task.writeKind === 'Letter') {
    const toEditor = /editor/i.test(task.prompt + task.instructions)
    return [
      { label: 'Subject line', ok: /^\s*(subject|re)\s*:/im.test(text) },
      { label: toEditor ? 'Addressed to the Editor' : 'Salutation (Dear …)', ok: toEditor ? /\beditor\b/.test(t) : /^\s*dear\b/im.test(text) },
      { label: 'Formal closing (Yours faithfully / sincerely)', ok: /yours\s+(faithfully|sincerely|truly)/.test(t) },
      ...(toEditor ? [{ label: 'Request to publish or appeal to authorities', ok: /(publish|esteemed|widely read|your daily|attention of)/.test(t) }] : []),
    ]
  }
  if (task.writeKind === 'Report') return [
    { label: 'To / From / Subject lines', ok: /^\s*to\s*:/im.test(text) && /^\s*subject\s*:/im.test(text) },
    { label: 'Findings with figures', ok: /finding/.test(t) && /\d/.test(text) },
    { label: 'Recommendations', ok: /recommend/.test(t) },
  ]
  return []
}

export function measure(task: WriteTask, text: string): Measures {
  const words = countWords(text)
  const withinLimit = task.minWords || task.maxWords ? (!task.minWords || words >= task.minWords) && (!task.maxWords || words <= task.maxWords) : null
  // Error detection works on English only; translations into Bangla are not checked.
  const english = !task.bangla
  const errors = english && words ? analyse(text).issues.filter(i => i.severity === 'error' && i.tag !== 'capital').length : null
  return {
    words, withinLimit, errors, per100: errors === null || !words ? null : Math.round((errors / words) * 1000) / 10,
    paragraphs: text.split(/\n\s*\n/).filter(p => p.trim()).length,
    format: formatChecks(task, text),
  }
}

export type Placement = 'below' | 'near' | 'between' | 'model'
export const PLACEMENTS: { id: Placement; label: string }[] = [
  { id: 'below', label: 'Weaker than the benchmark' },
  { id: 'near', label: 'About the same as the benchmark' },
  { id: 'between', label: 'Better than the benchmark, not yet the model' },
  { id: 'model', label: 'As good as the model answer' },
]

/** The mark range a self-placement suggests, used only as guidance for self-marking. */
export function placementRange(p: Placement, benchmarkMarks: number, max: number): [number, number] {
  const b = benchmarkMarks, top = Math.round(max * 0.85 * 2) / 2
  if (p === 'below') return [0, Math.max(0, b - 1)]
  if (p === 'near') return [Math.max(0, b - 1), Math.min(max, b + 1)]
  if (p === 'between') return [Math.min(max, b + 1), top]
  return [top, max]
}
