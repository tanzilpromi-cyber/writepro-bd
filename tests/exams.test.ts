// M8 tests: at least three complete papers per track; marks add up to the exam's total; every
// writing task has a model and a middle-band benchmark with reasons; no paper claims to be a
// previous exam; model answers respect word limits and have no detected errors; the comparison
// measures are correct; plan mock days rotate through every paper.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EXAM_RULES, MOCK_EXAMS, type ExamTask } from '../src/data/exams'
import { EXAM_BENCHMARKS } from '../src/data/examBenchmarks'
import { measure, placementRange } from '../src/engine/examCompare'
import { buildCurriculum, mockFor } from '../src/engine/curriculum'
import { analyse } from '../src/engine/rules'

type W = Extract<ExamTask, { kind: 'write' }>
const writes = (): [string, W][] => MOCK_EXAMS.flatMap(e => e.tasks.filter((t): t is W => t.kind === 'write').map(t => [`${e.id}:${t.id}`, t] as [string, W]))
const words = (t: string) => t.replace(/\(\d+ words\)\s*$/, '').trim().split(/\s+/).filter(Boolean).length
const errors = (t: string) => analyse(t).issues.filter(i => i.severity === 'error' && i.tag !== 'capital').map(i => `${i.tag}: ${i.original}`)

test('at least three complete papers per track; BCS has three of each part', () => {
  const by = (p: string) => MOCK_EXAMS.filter(e => e.pathway === p)
  assert.ok(by('Bank').length >= 3, 'Bank'); assert.ok(by('IBA').length >= 3, 'IBA')
  assert.ok(by('BCS').filter(e => /Part A/.test(e.title)).length >= 3, 'BCS Part A')
  assert.ok(by('BCS').filter(e => /Part B/.test(e.title)).length >= 3, 'BCS Part B')
  assert.equal(new Set(MOCK_EXAMS.map(e => e.id)).size, MOCK_EXAMS.length)
})

test('marks add up to each exam\'s total, and each paper has the standard sections', () => {
  for (const e of MOCK_EXAMS) {
    const total = e.tasks.reduce((a, t) => a + t.marks, 0)
    const expected = e.pathway === 'BCS' ? 100 : e.pathway === 'Bank' ? 60 : 30
    assert.equal(total, expected, `${e.id}: ${total} marks`)
    if (e.pathway === 'BCS' && /Part A/.test(e.title)) {
      assert.ok(e.passage && e.passage.text.split(/\s+/).length >= 250, `${e.id}: passage`)
      assert.deepEqual(e.tasks.map(t => t.marks), [30, 30, 20, 20], e.id)
    }
    if (e.pathway === 'BCS' && /Part B/.test(e.title)) assert.deepEqual(e.tasks.map(t => t.marks), [50, 25, 25], e.id)
    if (e.pathway === 'IBA') assert.equal((e.tasks[0] as Extract<ExamTask, { kind: 'questions' }>).questions.length, 15, e.id)
  }
})

test('no paper is presented as a previous or official exam paper', () => {
  for (const e of MOCK_EXAMS) {
    assert.match(e.basis, /original practice/i, `${e.id}: basis must say the material is original practice`)
    assert.doesNotMatch(e.title, /past paper|previous year|question bank|\b(19|20)\d\d\b/i, e.id)
    assert.doesNotMatch(e.basis.replace(/not (a )?previous[^.]*\./gi, '').replace(/no item is a previous[^.]*\./gi, ''), /previous (BCS )?(exam|year|question)/i, e.id)
  }
})

test('every question is answer-keyed; fixed-order items do not always have the same answer', () => {
  const fixedOrder: number[] = []
  for (const e of MOCK_EXAMS) for (const t of e.tasks) {
    if (t.kind === 'questions') for (const q of t.questions) {
      if (q.kind === 'mcq') {
        assert.ok(q.answer >= 0 && q.answer < q.options.length, `${e.id}: ${q.prompt}`)
        assert.equal(new Set(q.options).size, q.options.length, `${e.id}: duplicate options in ${q.prompt}`)
        if (q.options.includes('No change') || q.options.every(o => /^[A-D]$/.test(o))) fixedOrder.push(q.answer)
      } else if (q.kind === 'fix') {
        assert.ok(q.accept.length > 0, `${e.id}: ${q.prompt}`)
        assert.deepEqual(errors(q.accept[0]), [], `${e.id}: accepted answer "${q.accept[0]}"`)
      }
    }
    if (t.kind === 'short') for (const it of t.items) assert.ok(it.model.length > 40, `${e.id}: short-answer model`)
  }
  assert.ok(new Set(fixedOrder).size >= 3, `fixed-order answers cluster on ${[...new Set(fixedOrder)]}`)
})

test('every writing task has a model and a middle-band benchmark with reasons', () => {
  const tasks = writes()
  assert.ok(tasks.length >= 28)
  for (const [key, t] of tasks) {
    assert.ok(t.model.length > 80, `${key}: model`)
    const b = t.benchmark
    assert.ok(b, `${key}: no benchmark`)
    assert.ok(b!.marks >= t.marks * 0.25 && b!.marks <= t.marks * 0.7, `${key}: benchmark ${b!.marks}/${t.marks} is not middle-band`)
    assert.ok(b!.why.length >= 120, `${key}: the reasons for the benchmark's marks are too short`)
    assert.notEqual(b!.text, t.model, key)
    if (b!.excerpt) assert.equal(t.writeKind, 'Essay', `${key}: only essays may use an excerpt`)
    if (t.bangla) assert.ok(/[ঀ-৿]/.test(b!.text), `${key}: a Bangla translation benchmark must be in Bangla`)
  }
  const keys = new Set(tasks.map(([k]) => k))
  for (const k of Object.keys(EXAM_BENCHMARKS)) assert.ok(keys.has(k), `benchmark ${k} matches no task`)
})

test('model answers keep to the word limits and have no detected errors', () => {
  for (const [key, t] of writes()) {
    const n = words(t.model)
    if (t.maxWords && !/outline/i.test(t.model)) assert.ok(n <= t.maxWords, `${key}: model has ${n} words, limit ${t.maxWords}`)
    if (t.minWords && t.writeKind !== 'Essay' || t.minWords && t.minWords < 400) assert.ok(n >= t.minWords! * 0.9, `${key}: model has ${n} words, minimum ${t.minWords}`)
    if (!t.bangla && t.writeKind !== 'Translation' && t.source !== 'Bangla → English') assert.deepEqual(errors(t.model), [], `${key}: model answer`)
  }
})

test('comparison measures: limits, errors, letter and report format parts', () => {
  const letter = writes().find(([k]) => k === 'bank-3:k4')![1]
  const mModel = measure(letter, letter.model), mBench = measure(letter, letter.benchmark!.text)
  assert.ok(mModel.format.every(f => f.ok), `model letter format: ${JSON.stringify(mModel.format)}`)
  assert.ok(mBench.words < mModel.words)
  const short = writes().find(([k]) => k === 'bank-1:k4')![1]
  assert.deepEqual(measure(short, short.benchmark!.text).format.filter(f => !f.ok).map(f => f.label), ['Subject line', 'Formal closing (Yours faithfully / sincerely)'])
  assert.equal(mModel.withinLimit, true)
  const editor = writes().find(([k]) => k === 'bcs-a2:a4')![1]
  assert.ok(measure(editor, editor.model).format.every(f => f.ok), 'letter to the editor format')
  const report = writes().find(([k]) => k === 'bank-2:k4')![1]
  assert.ok(measure(report, report.model).format.every(f => f.ok), 'report format (model)')
  assert.ok(measure(report, report.benchmark!.text).format.some(f => !f.ok), 'the benchmark report lacks report headings')
  const summary = writes().find(([k]) => k === 'bcs-a:a3')![1]
  assert.equal(measure(summary, Array(120).fill('word').join(' ')).withinLimit, false, 'over 100 words is outside the limit')
  const eb = writes().find(([k]) => k === 'bcs-b:b3')![1]
  assert.equal(measure(eb, eb.model).errors, null, 'Bangla answers are not error-checked')
  assert.ok((measure(summary, 'He go to school every day and she do not.').errors ?? 0) >= 1)
})

test('placement suggests a mark range around the benchmark', () => {
  assert.deepEqual(placementRange('near', 10, 20), [9, 11])
  assert.deepEqual(placementRange('below', 10, 20), [0, 9])
  const [lo, hi] = placementRange('between', 10, 20); assert.ok(lo === 11 && hi === 17)
  assert.deepEqual(placementRange('model', 10, 20), [17, 20])
})

test('exam-day instructions exist for every pathway', () => {
  for (const p of ['BCS', 'Bank', 'IBA'] as const) assert.ok(EXAM_RULES[p].length >= 3, p)
})

test('plan mock days rotate through every paper of the track', () => {
  for (const track of ['BCS', 'Bank', 'IBA'] as const) {
    const used = new Set(buildCurriculum(track).filter(d => d.mock).map(d => d.mock!))
    for (const e of MOCK_EXAMS.filter(x => x.pathway === track)) assert.ok(used.has(e.id), `${track}: ${e.id} never set`)
    for (const id of used) assert.ok(MOCK_EXAMS.some(e => e.id === id), `${id} does not exist`)
  }
  assert.equal(mockFor('Mixed', 1), 'bank-1'); assert.equal(mockFor('Mixed', 2), 'iba-1')
})
