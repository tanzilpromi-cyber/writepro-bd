// M7 AI calibration harness: runs the project's evaluation set through the AI coach and measures
// how often the AI agrees with the known answer. The judging functions are pure, so they are
// unit-tested; the AI calls themselves can only run where AI is available (claude.ai, the server
// proxy or an API key).
//
// What this measures, and what it does not:
//  - correct texts: the AI must not mark correct English as wrong (false positives);
//  - learner errors (tuning and held-out sets): the AI should find the known error (recall);
//  - meaning: corrections must keep the writer's numbers, names and hedges;
//  - inflated vocabulary: the AI must not score the inflated version of a text above the plain one;
//  - anchors: the 48 level-benchmark scripts (M9), whose scores were set by the course author. The
//    paragraph set's descriptions are in the AI's prompt, so agreement on that set is partly circular.
// No teacher-scored scripts exist yet (decision D3), so this is not agreement with human examiners.
import { CORRECT_ADVANCED, CORRECT_SIMPLE, HELD_OUT, MEANING_TEXTS, PAIRS, TUNING } from '../data/evalSet'
import { BENCHMARK_SETS } from '../data/levelBenchmarks'
import type { CoachResult, WritingKind } from './coach'

export type CalGroup = 'correct' | 'tuning' | 'heldout' | 'meaning' | 'inflated' | 'anchor'
export const CAL_GROUPS: { id: CalGroup; label: string; what: string }[] = [
  { id: 'correct', label: 'Correct English', what: 'No error should be reported (false-positive check).' },
  { id: 'tuning', label: 'Learner errors (tuning set)', what: 'The known error should be found.' },
  { id: 'heldout', label: 'Learner errors (held-out set)', what: 'The known error should be found.' },
  { id: 'meaning', label: 'Meaning preservation', what: 'Corrections must keep numbers, names and hedges.' },
  { id: 'inflated', label: 'Inflated vocabulary', what: 'The inflated version must not score higher than the plain one.' },
  { id: 'anchor', label: 'Benchmark scripts (8 task types × 6 levels)', what: 'Score within 10 points of the author-set score (the paragraph set is partly circular).' },
]

export interface CalCase { id: string; group: CalGroup; text: string; tag?: string; pairId?: string; role?: 'plain' | 'inflated'; anchor?: number; task?: string; kind?: WritingKind }

export function calibrationCases(): CalCase[] {
  return [
    ...[...CORRECT_SIMPLE, ...CORRECT_ADVANCED].map((text, i) => ({ id: `c${i + 1}`, group: 'correct' as const, text })),
    ...TUNING.map(([text, tag], i) => ({ id: `t${i + 1}`, group: 'tuning' as const, text, tag })),
    ...HELD_OUT.map(([text, tag], i) => ({ id: `h${i + 1}`, group: 'heldout' as const, text, tag })),
    ...MEANING_TEXTS.map((text, i) => ({ id: `m${i + 1}`, group: 'meaning' as const, text })),
    ...PAIRS.flatMap(([plain, inflated], i) => [
      { id: `p${i + 1}a`, group: 'inflated' as const, text: plain, pairId: `p${i + 1}`, role: 'plain' as const },
      { id: `p${i + 1}b`, group: 'inflated' as const, text: inflated, pairId: `p${i + 1}`, role: 'inflated' as const },
    ]),
    ...BENCHMARK_SETS.flatMap(set => set.scripts.map(sc => ({ id: `a-${set.id}-${sc.level}`, group: 'anchor' as const, text: sc.text, anchor: sc.score, kind: set.kind, task: set.source ? `${set.task}\n${set.source}` : set.task }))),
  ]
}

export interface CalOutcome { id: string; group: CalGroup; pass: boolean | null; detail: string; score?: number | null }

const errorsOf = (r: CoachResult) => r.errors.filter(e => e.severity === 'error')
/** Numbers, capitalised names (not sentence-initial) and hedging words that a correction must keep. */
export function mustKeep(text: string): string[] {
  const names = [...text.matchAll(/(?<![.!?]\s)(?<!^)\b([A-Z][a-z]+)\b/g)].map(m => m[1])
  return [...new Set([...(text.match(/\b\d+\b/g) ?? []), ...names, ...(text.match(/\b(may|might|could|perhaps|probably)\b/gi) ?? [])])]
}

/** Judges one AI result. Inflated pairs are judged together in `summarise`, so they return pass = null here. */
export function judge(c: CalCase, r: CoachResult): CalOutcome {
  const errs = errorsOf(r)
  const base = { id: c.id, group: c.group, score: r.overall }
  switch (c.group) {
    case 'correct':
      return { ...base, pass: errs.length === 0, detail: errs.length ? `Marked as wrong: ${errs.map(e => `"${e.original}" (${e.tag})`).join('; ')}` : 'No error reported.' }
    case 'tuning': case 'heldout': {
      const tagHit = errs.some(e => e.tag === c.tag)
      return { ...base, pass: errs.length > 0, detail: errs.length ? `Found: ${errs.map(e => `"${e.original}" (${e.tag})`).join('; ')}${tagHit ? '' : ` — category differs from "${c.tag}"`}` : `Missed the ${c.tag} error.` }
    }
    case 'meaning': {
      const lost = mustKeep(c.text).filter(k => !r.corrected.includes(k))
      return { ...base, pass: errs.length > 0 && lost.length === 0, detail: lost.length ? `Correction lost: ${lost.join(', ')}` : errs.length ? `Kept everything. Corrected: "${r.corrected}"` : 'No error found.' }
    }
    case 'inflated':
      return { ...base, pass: null, detail: `${c.role} version scored ${r.overall ?? '—'}` }
    case 'anchor': {
      const diff = r.overall === null ? null : r.overall - (c.anchor ?? 0)
      return { ...base, pass: diff === null ? false : Math.abs(diff) <= 10, detail: diff === null ? 'No score returned.' : `AI ${r.overall} vs anchor ${c.anchor} (${diff >= 0 ? '+' : ''}${diff})` }
    }
  }
}

export interface CalRow { group: CalGroup; label: string; n: number; passed: number; rate: number | null; note: string }

export function summarise(cases: CalCase[], outcomes: CalOutcome[]): { rows: CalRow[]; anchorMae: number | null; inflatedRewarded: number } {
  const byId = new Map(outcomes.map(o => [o.id, o]))
  // Pair judgement: the inflated version must not score above the plain one.
  let inflatedRewarded = 0
  const pairs = new Map<string, { plain?: CalOutcome; inflated?: CalOutcome }>()
  for (const c of cases.filter(c => c.group === 'inflated')) {
    const o = byId.get(c.id); if (!o) continue
    const p = pairs.get(c.pairId!) ?? {}; p[c.role!] = o; pairs.set(c.pairId!, p)
  }
  const pairResults: boolean[] = []
  for (const p of pairs.values()) {
    if (!p.plain || !p.inflated || p.plain.score == null || p.inflated.score == null) continue
    const ok = p.inflated.score <= p.plain.score
    if (!ok) inflatedRewarded++
    pairResults.push(ok)
  }
  const anchorDiffs = outcomes.filter(o => o.group === 'anchor' && o.score != null).map(o => Math.abs(o.score! - (cases.find(c => c.id === o.id)?.anchor ?? 0)))
  const rows = CAL_GROUPS.map(g => {
    if (g.id === 'inflated') return { group: g.id, label: g.label, n: pairResults.length, passed: pairResults.filter(Boolean).length, rate: pairResults.length ? pairResults.filter(Boolean).length / pairResults.length : null, note: `${pairResults.length} complete pair(s); ${inflatedRewarded} rewarded inflated vocabulary.` }
    const os = outcomes.filter(o => o.group === g.id)
    const passed = os.filter(o => o.pass).length
    const note = g.id === 'correct' ? `${os.length - passed} false positive(s).` : g.id === 'anchor' && anchorDiffs.length ? `Mean absolute difference ${Math.round(anchorDiffs.reduce((a, b) => a + b, 0) / anchorDiffs.length)} points.` : g.what
    return { group: g.id, label: g.label, n: os.length, passed, rate: os.length ? passed / os.length : null, note }
  })
  return { rows, anchorMae: anchorDiffs.length ? anchorDiffs.reduce((a, b) => a + b, 0) / anchorDiffs.length : null, inflatedRewarded }
}
