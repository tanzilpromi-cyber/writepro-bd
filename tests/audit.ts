// Exploratory educational audit: structure, linguistic self-consistency, duplication, coverage.
import { ALL_LESSONS, MODULES } from '../src/data'
import { VOCAB, PRECISION } from '../src/data/vocab'
import { COLLOCATIONS } from '../src/data/program'
import { TRANSLATIONS } from '../src/data/practice'
import { LAB_EXERCISES, LAB_OPS, labStepCount } from '../src/data/sentenceLab'
import { PASSAGES, ARGUMENTS } from '../src/data/reading'
import { analyse } from '../src/engine/rules'
import { buildCurriculum, PHASES, phaseFoci } from '../src/engine/curriculum'
import type { Question } from '../src/types'

const errs = (t: string) => analyse(t).issues.filter(i => i.severity === 'error' && i.tag !== 'capital')
const out: string[] = []
const qs: { q: Question; lesson: string }[] = ALL_LESSONS.flatMap(l => [...l.guided, ...l.test].map(q => ({ q, lesson: l.id })))
// 1. Structure
for (const l of ALL_LESSONS) {
  const miss = [!l.objectives.length && 'objectives', !l.explain.length && 'explain', l.explain.some(e => !e.bn) && 'explain-bn', !l.examples.length && 'examples', !l.mistakes.length && 'mistakes', l.guided.length < 2 && 'guided<2', l.test.length < 2 && 'test<2', !l.independent.length && 'independent'].filter(Boolean)
  if (miss.length) out.push(`STRUCT ${l.id} ${l.title}: ${miss.join(', ')}`)
  const words = l.explain.map(e => e.en).join(' ').split(/\s+/).length
  if (words < 70) out.push(`SHALLOW ${l.id} ${l.title}: explanation ${words} words`)
}
// 2. Linguistic: model sentences must pass the checker
for (const l of ALL_LESSONS) for (const e of [...l.examples, ...l.mistakes]) { const x = errs(e.right); if (x.length) out.push(`MODEL-FLAG ${l.id}: "${e.right.slice(0, 70)}" -> ${x.map(i => i.tag + ':' + i.original).join('; ')}`) }
for (const { q, lesson } of qs) {
  if (q.kind === 'fix') { const x = errs(q.accept[0]); if (x.length) out.push(`ACCEPT-FLAG ${lesson}: "${q.accept[0]}" -> ${x.map(i => i.tag + ':' + i.original).join('; ')}`) }
  else {
    if (q.answer < 0 || q.answer >= q.options.length) out.push(`MCQ-INDEX ${lesson}: ${q.prompt}`)
    if (new Set(q.options).size !== q.options.length) out.push(`MCQ-DUP-OPT ${lesson}: ${q.prompt}`)
    const c = q.options[q.answer]; if (c.split(' ').length >= 5 && /[.?]$/.test(c)) { const x = errs(c); if (x.length) out.push(`MCQ-ANSWER-FLAG ${lesson}: "${c}" -> ${x.map(i => i.tag + ':' + i.original).join('; ')}`) }
  }
  if (!q.explain.bn) out.push(`NO-BN ${lesson}: ${q.prompt.slice(0, 50)}`)
  if ((q.explain.bn ?? '').length < 12) out.push(`TERSE-BN ${lesson}: "${q.explain.bn}" for ${q.prompt.slice(0, 50)}`)
}
// 3. Duplicates
const seenP = new Map<string, string>(); for (const { q, lesson } of qs) { const k = q.prompt + (q.kind === 'fix' ? q.source : q.options.join()); if (seenP.has(k)) out.push(`DUP-Q ${lesson} = ${seenP.get(k)}: ${q.prompt.slice(0, 50)}`); else seenP.set(k, lesson) }
// 4. Vocab
for (const w of VOCAB) {
  if (!new RegExp(w.word.split(' ')[0].slice(0, Math.max(4, w.word.length - 3)), 'i').test(w.example)) out.push(`VOCAB-EX ${w.word}: example lacks word`)
  const x = errs(w.example); if (x.length) out.push(`VOCAB-FLAG ${w.word}: ${x.map(i => i.original).join('; ')}`)
}
// The example must contain the collocation's content words (the verb may be inflected: took, made, fell).
const stem = (w: string) => w.toLowerCase().replace(/(ing|ed|es|s)$/, '')
for (const c of COLLOCATIONS) { const content = c.phrase.split(' ').filter(w => w.length > 3).slice(1); const ex = c.example.toLowerCase(); if (!(content.length ? content : c.phrase.split(' ').slice(0, 1)).every(w => ex.includes(stem(w)))) out.push(`COLLOC-EX ${c.phrase}`) }
for (const t of TRANSLATIONS) { const x = errs(t.right[0]); if (x.length) out.push(`TR-FLAG ${t.id}: ${t.right[0]} -> ${x.map(i => i.original)}`) }
for (const l of LAB_EXERCISES) for (const st of l.stages) { const x = errs(st.model); if (x.length) out.push(`LAB-FLAG ${l.id}: ${x.map(i => i.original)}`) }
for (const p of PASSAGES) { const x = errs(p.text); if (x.length) out.push(`PASSAGE-FLAG ${p.id}: ${x.map(i => i.tag + ':' + i.original)}`) }
// 5. Units without teaching content
const unitTitles = new Set<string>()
for (const t of ['BCS', 'Bank', 'IBA', 'Mixed'] as const) for (const p of PHASES) for (const f of phaseFoci(p.key, t)) if ('unit' in f) { unitTitles.add(f.unit.title); if (!f.unit.card) out.push(`UNIT-NO-TEACH P${p.n} ${t}: ${f.unit.title}`) }
const units = unitTitles.size
const cur = buildCurriculum('BCS'); const learn = cur.filter(d => d.type === 'learn')
const unitLearnDays = learn.filter(d => d.focus && 'unit' in d.focus && !d.focus.unit.card).length
const examUnits = (['BCS', 'Bank', 'IBA'] as const).flatMap(t => buildCurriculum(t)).filter(d => d.focus && 'unit' in d.focus && !d.focus.unit.card).map(d => 'unit' in d.focus! ? d.focus.unit.title : '')
for (const t of new Set(examUnits)) out.push(`UNIT-NO-TEACH exam: ${t}`)
// 6. Concept coverage checklist
const titles = ALL_LESSONS.map(l => (l.title + ' ' + l.objectives.join(' ')).toLowerCase()).join(' | ')
const concepts = ['parts of speech', 'question', 'negative', 'there is', 'noun clause', 'adjective', 'adverb', 'tense', 'article', 'preposition', 'passive', 'conditional', 'relative', 'indirect', 'gerund', 'modal', 'punctuation', 'hedg', 'trend', 'assumption', 'fallac', 'evidence', 'counterargument', 'thesis', 'paraphras', 'summar', 'register', 'collocation', 'proofread']
const missing = concepts.filter(c => !titles.includes(c))
console.log(out.join('\n'))
console.log('\n=== SUMMARY ===')
const tally = (p: string) => out.filter(o => o.startsWith(p)).length
for (const p of ['STRUCT', 'SHALLOW', 'MODEL-FLAG', 'ACCEPT-FLAG', 'MCQ-ANSWER-FLAG', 'MCQ-INDEX', 'MCQ-DUP-OPT', 'NO-BN', 'TERSE-BN', 'DUP-Q', 'VOCAB-EX', 'VOCAB-FLAG', 'COLLOC-EX', 'TR-FLAG', 'LAB-FLAG', 'PASSAGE-FLAG', 'UNIT-NO-TEACH']) console.log(p.padEnd(16), tally(p))
console.log('lessons', ALL_LESSONS.length, 'modules', MODULES.length, 'questions', qs.length, 'vocab', VOCAB.length, 'collocations', COLLOCATIONS.length, 'precision', PRECISION.length, 'passages', PASSAGES.length, 'arguments', ARGUMENTS.length)
console.log('units', units, 'learn days', learn.length, 'unit learn days without teaching', unitLearnDays)
console.log('lab exercises', LAB_EXERCISES.length, 'steps', labStepCount(), 'by operation', LAB_OPS.map(o => `${o} ${LAB_EXERCISES.filter(x => x.op === o).length}`).join(', '))
console.log('vocab by level', [1, 2, 3, 4, 5, 6].map(l => VOCAB.filter(w => w.level === l).length).join('/'))
console.log('concepts missing from lesson titles/objectives:', missing.join(', '))
