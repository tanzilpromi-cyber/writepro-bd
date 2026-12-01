// Educational content validation (Milestone 2). These tests encode the audit's minimum
// standards so that future content changes cannot silently reintroduce the problems found.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ALL_LESSONS, MODULES, lessonById } from '../src/data'
import { VOCAB } from '../src/data/vocab'
import { COLLOCATIONS } from '../src/data/program'
import { DRILLS } from '../src/data/drills'
import { EXAM_RUBRICS } from '../src/data/examRubrics'
import { analyse } from '../src/engine/rules'
import { buildCurriculum, MONTH_FOCI, TOTAL_DAYS, type DayPlan } from '../src/engine/curriculum'
import { TAG_LESSON } from '../src/engine/mastery'
import { applicationItems } from '../src/engine/adaptive'

const ruleErrors = (t: string) => analyse(t).issues.filter(i => i.severity === 'error' && i.tag !== 'capital')
const words = (s: string) => s.trim().split(/\s+/).length

test('every lesson has the full teaching structure', () => {
  const problems: string[] = []
  for (const l of ALL_LESSONS) {
    if (!l.objectives.length) problems.push(`${l.id}: no objectives`)
    if (!l.explain.length || l.explain.some(e => !e.bn)) problems.push(`${l.id}: explanation missing or without Bangla`)
    if (words(l.explain.map(e => e.en).join(' ')) < 70) problems.push(`${l.id}: explanation under 70 words`)
    if (!l.examples.length) problems.push(`${l.id}: no examples`)
    if (!l.mistakes.length) problems.push(`${l.id}: no common-mistake pairs`)
    if (l.guided.length < 2) problems.push(`${l.id}: fewer than 2 guided items`)
    if (l.test.length < 2) problems.push(`${l.id}: fewer than 2 test items`)
    if (!l.independent.length) problems.push(`${l.id}: no independent writing task`)
  }
  assert.deepEqual(problems, [])
})

test('module and lesson counts include the Milestone 2 additions', () => {
  assert.equal(MODULES.length, 10)
  for (const id of ['m1-l19', 'm1-l20', 'm1-l21', 'm1-l22', ...Array.from({ length: 12 }, (_, i) => `m10-l${String(i + 1).padStart(2, '0')}`)]) assert.ok(lessonById(id), `missing ${id}`)
  assert.ok(ALL_LESSONS.length >= 105)
})

test('every question has a valid answer and a real explanation in English and Bangla', () => {
  const problems: string[] = []
  const ids = new Set<string>()
  for (const l of ALL_LESSONS) for (const q of [...l.guided, ...l.test]) {
    if (ids.has(q.id)) problems.push(`${l.id}: duplicate id ${q.id}`)
    ids.add(q.id)
    if (q.kind === 'mcq') {
      if (q.answer < 0 || q.answer >= q.options.length) problems.push(`${l.id}: answer index out of range — ${q.prompt}`)
      if (new Set(q.options).size !== q.options.length) problems.push(`${l.id}: duplicate options — ${q.prompt}`)
    } else if (!q.accept.length) problems.push(`${l.id}: fix item with no accepted answer — ${q.prompt}`)
    if (q.explain.en.length < 12) problems.push(`${l.id}: terse English explanation "${q.explain.en}"`)
    if ((q.explain.bn ?? '').length < 12) problems.push(`${l.id}: terse/missing Bangla explanation "${q.explain.bn}"`)
  }
  assert.deepEqual(problems, [])
})

test('model answers and accepted answers pass the grammar checker (no self-contradiction)', () => {
  const problems: string[] = []
  for (const l of ALL_LESSONS) {
    for (const e of [...l.examples, ...l.mistakes]) { const x = ruleErrors(e.right); if (x.length) problems.push(`${l.id} model "${e.right.slice(0, 60)}": ${x.map(i => i.tag).join(',')}`) }
    for (const q of [...l.guided, ...l.test]) if (q.kind === 'fix') { const x = ruleErrors(q.accept[0]); if (x.length) problems.push(`${l.id} accept "${q.accept[0]}": ${x.map(i => i.tag).join(',')}`) }
  }
  assert.deepEqual(problems, [])
})

test('mistake tags map to a lesson that teaches them', () => {
  for (const [tag, id] of Object.entries(TAG_LESSON)) assert.ok(lessonById(id), `tag ${tag} → missing lesson ${id}`)
})

const plans = (['BCS', 'Bank', 'IBA', 'General'] as const).map(t => [t, buildCurriculum(t)] as const)

test('the plan has 365 days for every track, and every focus exists', () => {
  for (const [t, days] of plans) {
    assert.equal(days.length, TOTAL_DAYS, t)
    for (const d of days) if (d.focus && 'lesson' in d.focus) assert.ok(lessonById(d.focus.lesson), `${t} day ${d.day}: unknown lesson ${d.focus.lesson}`)
  }
  for (const [m, foci] of Object.entries(MONTH_FOCI)) assert.equal(foci.length, 12, `month ${m}`)
})

test('every learn day teaches something (a lesson or a unit teaching card)', () => {
  for (const [t, days] of plans) {
    const empty = days.filter(d => d.type === 'learn' && d.focus && 'unit' in d.focus && !d.focus.unit.card)
    assert.deepEqual(empty.map(d => `${t} day ${d.day}: ${'unit' in d.focus! ? d.focus.unit.title : ''}`), [])
  }
})

test('foundations are taught before the skills that depend on them', () => {
  // [prerequisite, dependent]: the prerequisite's first learn day must come earlier.
  const PREREQ: [string, string][] = [
    ['m1-l19', 'm1-l01'], ['m1-l01', 'm1-l04'], ['m1-l03', 'm1-l04'], ['m1-l07', 'm1-l21'], ['m2-l01', 'm1-l08'], ['m2-l01', 'm1-l20'],
    ['m1-l04', 'm1-l05'], ['m1-l05', 'm1-l06'], ['m1-l04', 'm1-l17'], ['m1-l05', 'm1-l16'], ['m1-l02', 'm1-l05'],
    ['m1-l12', 'm2-l09'], ['m1-l07', 'm2-l09'], ['m1-l05', 'm1-l12'], ['m1-l05', 'm1-l22'], ['m1-l09', 'm1-l10'],
    ['m1-l12', 'm1-l18'], ['m3-l01', 'm3-l02'], ['m6-l03', 'm6-l04'], ['m4-l01', 'm4-l02'], ['m4-l01', 'm5-l06'],
    ['m5-l03', 'm5-l06'], ['m5-l06', 'm5-l09'], ['m6-l01', 'm6-l06'], ['m10-l02', 'm10-l07'], ['m10-l04', 'm10-l06'], ['m8-l05', 'm10-l08'],
  ]
  const first = (days: readonly DayPlan[], id: string) => days.find(d => d.type === 'learn' && d.focus && 'lesson' in d.focus && d.focus.lesson === id)?.day
  const problems: string[] = []
  for (const [t, days] of plans) for (const [pre, dep] of PREREQ) {
    const a = first(days, pre), b = first(days, dep)
    if (a === undefined || b === undefined) problems.push(`${t}: ${a === undefined ? pre : dep} is never taught`)
    else if (a >= b) problems.push(`${t}: ${pre} (day ${a}) should come before ${dep} (day ${b})`)
  }
  assert.deepEqual(problems, [])
})

test('every core lesson (Modules 1–8, 10) appears in the plan', () => {
  const [, days] = plans[0]
  const taught = new Set(days.flatMap(d => (d.focus && 'lesson' in d.focus ? [d.focus.lesson] : [])))
  const missing = ALL_LESSONS.filter(l => l.moduleId !== 'm9' && l.id !== 'm10-l12' && !taught.has(l.id)).map(l => l.id)
  assert.deepEqual(missing, [])
})

test('daily writing tasks do not repeat within a year (learn and apply days)', () => {
  for (const [t, days] of plans) {
    // The same instruction may recur with a different source text; the task is the pair.
    const prompts = days.filter(d => d.type === 'learn' || d.type === 'apply').map(d => d.writing.prompt + ' | ' + (d.writing.source ?? ''))
    const dup = prompts.filter((p, i) => prompts.indexOf(p) !== i)
    assert.deepEqual(dup, [], t)
  }
})

test('vocabulary: examples use the word, no duplicates, core and advanced levels covered', () => {
  const seen = new Set<string>()
  for (const w of VOCAB) {
    assert.ok(!seen.has(w.word), `duplicate word ${w.word}`); seen.add(w.word)
    const stem = w.word.toLowerCase().split(' ')[0].slice(0, Math.max(4, w.word.split(' ')[0].length - 3))
    assert.ok(w.example.toLowerCase().includes(stem), `${w.word}: example does not use the word`)
    assert.ok(ruleErrors(w.example).length === 0, `${w.word}: example flagged by checker`)
    assert.ok(w.bn && w.exampleBn && w.usage, `${w.word}: incomplete entry`)
  }
  assert.ok(VOCAB.filter(w => w.level === 1).length >= 15, 'too few level-1 core writing words')
  assert.ok(VOCAB.filter(w => w.level >= 5).length >= 8, 'too few level-5/6 analytical words')
  assert.ok(VOCAB.some(w => w.rare), 'rare words should be flagged as recognition-only')
  for (const c of COLLOCATIONS) assert.ok(c.example.length > 10, `collocation ${c.phrase} has no example`)
})

test('every timed drill has an exam rubric whose shares sum to 1', () => {
  for (const d of DRILLS) {
    const r = EXAM_RUBRICS[d.rubric]
    assert.ok(r, `${d.id}: missing rubric`)
    assert.ok(Math.abs(r.criteria.reduce((a, c) => a + c.share, 0) - 1) < 1e-9, `${d.rubric}: shares do not sum to 1`)
    assert.ok(/official|not an official|teaching rubric|modelled/i.test(r.source), `${d.rubric}: source must say whether it is official`)
  }
  assert.ok(DRILLS.some(d => d.rubric === 'bank-focus'), 'bank focus-writing drill missing')
})

test('no content promises a guaranteed outcome', () => {
  const text = JSON.stringify(ALL_LESSONS) + JSON.stringify(MODULES.map(m => m.summary))
  const bad = text.match(/[^.]{0,60}\bguarantee[sd]?\b[^.]{0,60}/gi)?.filter(s => !/no course can guarantee|not guarantee|cannot guarantee|never guarantee|don't guarantee/i.test(s) && /(proficien|level|score|pass|success)/i.test(s)) ?? []
  assert.deepEqual(bad, [])
})

test('every vocabulary word yields a four-option application exercise', () => {
  const bad = applicationItems(VOCAB, COLLOCATIONS).filter(q => q.kind === 'mcq' && (q.options.length < 4 || new Set(q.options).size < 4)).map(q => q.prompt.slice(0, 70))
  assert.deepEqual(bad, [])
})
