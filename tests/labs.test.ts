// M3 Sentence Engineering Lab tests: content self-consistency (every model passes the checks it
// is meant to teach), the checker catches the failures it claims to catch, legacy history is
// preserved, and sessions pick phase-appropriate exercises.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { LAB_EXERCISES, LAB_OPS, OP_INFO, labById, labStepCount } from '../src/data/sentenceLab'
import { LAB_ITEMS } from '../src/data/practice'
import { checkLab, copiedRun } from '../src/engine/labCheck'
import { analyse } from '../src/engine/rules'
import { labForDay, PHASE_LAB_OPS } from '../src/engine/adaptive'
import { defaultState } from '../src/store/store'

const errors = (t: string) => analyse(t).issues.filter(i => i.severity === 'error')
const words = (t: string) => t.trim().split(/\s+/).length

test('lab size: at least 300 exercises and 400 steps; every operation has at least 20', () => {
  assert.ok(LAB_EXERCISES.length >= 300, `${LAB_EXERCISES.length}`)
  assert.ok(labStepCount() >= 400, `${labStepCount()}`)
  for (const op of LAB_OPS) assert.ok(LAB_EXERCISES.filter(x => x.op === op).length >= 20, op)
  // Batch 2 added harder work: at least 90 exercises at level 4 or above.
  assert.ok(LAB_EXERCISES.filter(x => x.level >= 4).length >= 90)
})

test('ids are unique and the 27 earlier exercises keep their ids (practice history continues)', () => {
  const ids = LAB_EXERCISES.map(x => x.id)
  assert.equal(new Set(ids).size, ids.length)
  for (const l of LAB_ITEMS) assert.ok(labById(l.id), l.id)
})

test('every stage model passes its own checks, building on the previous model', () => {
  for (const x of LAB_EXERCISES) {
    let prev = x.base
    x.stages.forEach((s, i) => {
      const r = checkLab(s.model, prev, s.checks)
      assert.ok(r.passed, `${x.id} stage ${i + 1}: ${r.problems.map(p => p.code + ' ' + (p.detail ?? '')).join('; ')}`)
      prev = s.model
    })
  }
})

test('models contain no detected errors; bases are clean unless the weakness is deliberate', () => {
  for (const x of LAB_EXERCISES) {
    for (const s of x.stages) assert.deepEqual(errors(s.model).map(e => e.original), [], `${x.id} model`)
    if (!x.flawedBase) assert.deepEqual(errors(x.base).map(e => e.original), [], `${x.id} base`)
  }
})

test('every stage changes the sentence and explains the change in English and Bangla', () => {
  for (const x of LAB_EXERCISES) {
    let prev = x.base
    for (const s of x.stages) {
      assert.notEqual(s.model.trim().toLowerCase(), prev.trim().toLowerCase(), x.id)
      assert.ok(s.instruction.length >= 10, `${x.id} instruction`)
      assert.ok(s.change.en.length >= 20, `${x.id} en`)
      assert.ok(s.change.bn.length >= 15 && /[ঀ-৿]/.test(s.change.bn), `${x.id} bn`)
      prev = s.model
    }
  }
  for (const op of LAB_OPS) assert.ok(/[ঀ-৿]/.test(OP_INFO[op].method.bn), op)
})

test('expansion ladders grow at every stage and keep the core meaning', () => {
  const ladders = LAB_EXERCISES.filter(x => x.stages.length === 3)
  assert.ok(ladders.length >= 50)
  for (const x of ladders) {
    let prev = words(x.base)
    for (const s of x.stages) { assert.ok(words(s.model) > prev, x.id); prev = words(s.model); assert.ok(s.checks.keep?.length, `${x.id} keep`) }
  }
})

test('compression models are shorter; the checker would catch the redundancy-type weakness', () => {
  for (const x of LAB_EXERCISES.filter(e => e.op === 'compress' && !e.id.startsWith('lab'))) assert.ok(words(x.stages[0].model) < words(x.base), x.id)
  // Every exercise with an `avoid` list: the base itself must fail that check (the weakness is real).
  for (const x of LAB_EXERCISES) {
    const c = x.stages[0].checks
    if (c.avoid?.length) assert.ok(checkLab(x.base, x.base + ' x', { avoid: c.avoid }).problems.some(p => p.code === 'avoid'), `${x.id}: base lacks the weakness it removes`)
  }
})

test('checker catches the failures it claims to catch', () => {
  const r = (a: string, prev: string, c: Parameters<typeof checkLab>[2]) => checkLab(a, prev, c).problems.map(p => p.code)
  assert.ok(r('The road was flooded.', 'The road was flooded.', {}).includes('unchanged'))
  assert.ok(r('He go to school every day.', 'x', {}).includes('grammar'))
  assert.ok(r('The road flooded and the schools closed.', 'x', { anyOf: ['because', 'since'] }).includes('structure'))
  assert.ok(r('Schools closed because of rain.', 'x', { keep: ['road'] }).includes('meaning'))
  assert.ok(r('He returned back home.', 'x', { avoid: ['returned back'] }).includes('avoid'))
  assert.ok(r('one two three four five six', 'x', { maxWords: 5 }).includes('long'))
  assert.ok(r('one two', 'x', { minWords: 5 }).includes('short'))
  assert.ok(r('The road flooded. The schools closed.', 'x', { maxSentences: 1 }).includes('sentences'))
  assert.equal(copiedRun('Many young people leave villages for work', 'Many young people leave villages because', 4), 'many young people leave')
  assert.ok(r('Many young people leave villages because there is no work.', 'Many young people leave villages because there are no jobs there.', { maxCopyRun: 4 }).includes('copied'))
  // "as" must match as a word, not inside "has" or "was".
  assert.ok(r('The road was flooded and it has rained.', 'x', { anyOf: ['as'] }).includes('structure'))
  // Transition comma rule: flags "As a result prices…" but not "As a result of the flood, …".
  assert.ok(r('As a result prices rose.', 'x', {}).includes('grammar'))
  assert.deepEqual(r('As a result of the flood, prices rose.', 'x', {}), [])
  // A good answer that differs from the model still passes.
  assert.deepEqual(r('Since the road was flooded, the schools closed.', 'The road was flooded. The schools closed.', { maxSentences: 1, anyOf: ['because', 'since'], keep: ['road', 'school'] }), [])
})

test('sessions choose phase-appropriate lab exercises within reach and avoid repeats', () => {
  const s = defaultState()
  for (const [phase, ops] of Object.entries(PHASE_LAB_OPS)) {
    for (let i = 0; i < 20; i++) { const x = labForDay(s, phase, 2, i); assert.ok(ops.includes(x.op), `${phase}: ${x.op}`); assert.ok(x.level <= 3, `${phase}: level ${x.level}`) }
  }
  const first = labForDay(s, 'sentence', 2, 0)
  s.labDone[first.id] = 1
  assert.notEqual(labForDay(s, 'sentence', 2, 0).id, first.id)
  // Exam phases mix every operation.
  const ops = new Set(Array.from({ length: 200 }, (_, i) => labForDay(defaultState(), 'exam', 6, i).op))
  assert.equal(ops.size, LAB_OPS.length)
})
