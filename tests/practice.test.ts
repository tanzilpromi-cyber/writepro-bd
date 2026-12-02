// Practice Pack 1 tests: new translation passages, sentence-making words, précis passages and the
// common-errors bank are complete and answer-keyed; their model answers pass the checker; drills
// use them; the checker detects a stable share of the bank's errors and flags nothing in the
// app's correct English (no false positives in 750+ texts).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BN_EN_MORE, EN_BN, ERROR_BANK, PRECIS_MORE, WORDS_MORE } from '../src/data/practicePack'
import { PRECIS_PASSAGES, SENTENCE_MAKING } from '../src/data/practice'
import { BN_PASSAGES } from '../src/data/program'
import { DRILLS } from '../src/data/drills'
import { PASSAGES } from '../src/data/reading'
import { CRITICAL } from '../src/data/critical'
import { VOCAB } from '../src/data/vocab'
import { MOCK_EXAMS } from '../src/data/exams'
import { TAG_LESSON } from '../src/engine/mastery'
import { analyse } from '../src/engine/rules'

const errs = (t: string) => analyse(t).issues.filter(i => i.severity === 'error' && i.tag !== 'capital')
const bangla = (t: string) => /[ঀ-৿]/.test(t)
const words = (t: string) => t.replace(/\(\d+ words\)\s*$/, '').trim().split(/\s+/).length

test('translation passages: Bangla→English and English→Bangla, with models, no detected errors in English', () => {
  assert.ok(BN_EN_MORE.length >= 25); assert.ok(EN_BN.length >= 15)
  for (const p of BN_EN_MORE) { assert.ok(bangla(p.bn) && !bangla(p.en), p.en); assert.deepEqual(errs(p.en).map(i => i.tag), [], p.en) }
  for (const p of EN_BN) { assert.ok(bangla(p.bn) && !bangla(p.en), p.en); assert.deepEqual(errs(p.en).map(i => i.tag), [], p.en) }
  assert.equal(new Set([...BN_PASSAGES.map(p => p.bn)]).size, BN_PASSAGES.length, 'duplicate Bangla passage')
  assert.ok(BN_PASSAGES.filter(p => p.level >= 4).length >= 25, 'enough higher-level passages for the BCS drill')
})

test('sentence-making words: 60 unique words, each model uses its word with no detected error', () => {
  assert.ok(SENTENCE_MAKING.length >= 60)
  assert.equal(new Set(SENTENCE_MAKING.map(w => w.word)).size, SENTENCE_MAKING.length)
  for (const w of WORDS_MORE) {
    const stem = w.word.toLowerCase().slice(0, Math.max(4, w.word.length - 3))
    assert.ok(w.model.toLowerCase().includes(stem), `${w.word}: model does not use the word`)
    assert.ok(w.hint.includes(':'), `${w.word}: hint should give the word class`)
    assert.deepEqual(errs(w.model).map(i => i.tag), [], w.model)
  }
})

test('précis passages: 150–260 words, model within the target and with a correct word count', () => {
  assert.ok(PRECIS_PASSAGES.length >= 11)
  assert.equal(new Set(PRECIS_PASSAGES.map(p => p.id)).size, PRECIS_PASSAGES.length)
  for (const p of PRECIS_MORE) {
    const n = words(p.passage)
    assert.ok(n >= 150 && n <= 260, `${p.id}: passage ${n} words`)
    const m = words(p.model), claimed = Number(p.model.match(/\((\d+) words\)/)?.[1])
    assert.equal(m, claimed, `${p.id}: stated word count ${claimed}, actual ${m}`)
    assert.ok(m <= p.targetWords, `${p.id}: model ${m} words over target ${p.targetWords}`)
    assert.deepEqual(errs(p.passage).map(i => i.tag), [], `${p.id}: passage`)
    assert.deepEqual(errs(p.model.replace(/\(\d+ words\)\s*$/, '')).map(i => i.tag), [], `${p.id}: model`)
    assert.ok(bangla(p.notes.bn ?? ''), `${p.id}: Bangla note`)
  }
})

test('error bank: answer-keyed corrections with Bangla, known error types, models pass the checker', () => {
  assert.ok(ERROR_BANK.length >= 90)
  assert.equal(new Set(ERROR_BANK.map(q => q.id)).size, ERROR_BANK.length)
  for (const q of ERROR_BANK) {
    assert.ok(q.accept.length && q.accept[0] !== q.source, q.source)
    assert.deepEqual(errs(q.accept[0]).map(i => i.tag), [], `model "${q.accept[0]}"`)
    assert.ok((q.explain.bn ?? '').length >= 6 && bangla(q.explain.bn!), `${q.source}: Bangla explanation`)
    assert.ok(q.tag && (TAG_LESSON[q.tag] || q.tag === 'speech' || q.tag === 'question'), `${q.source}: unknown tag ${q.tag}`)
  }
})

test('the checker detects at least 65 of the bank\'s errors (regression guard)', () => {
  const hit = ERROR_BANK.filter(q => errs(q.source).length).length
  console.log(`  error bank detection: ${hit}/${ERROR_BANK.length}`)
  assert.ok(hit >= 65, `detection fell to ${hit}`)
})

test('no false positives across the app\'s correct English (passages, models, examples)', () => {
  const texts = [
    ...PASSAGES.map(p => p.text), ...CRITICAL.map(c => (c as unknown as { text: string }).text),
    ...PRECIS_PASSAGES.flatMap(p => [p.passage, p.model.replace(/\(\d+ words\)\s*$/, '')]), ...SENTENCE_MAKING.map(w => w.model),
    ...VOCAB.map(v => v.example), ...BN_PASSAGES.map(b => b.en),
    ...MOCK_EXAMS.flatMap(e => e.tasks.flatMap(t => (t.kind === 'write' && !t.bangla ? [t.model] : []))),
  ].filter(Boolean)
  assert.ok(texts.length >= 700)
  const fp = texts.flatMap(t => errs(t).map(i => `${i.tag}: ${i.original} — ${t.slice(0, 50)}`))
  assert.deepEqual(fp, [])
})

test('drills use the new material: English→Bangla has a Bangla model; summaries include précis passages', () => {
  const eb = DRILLS.find(d => d.id === 'bcs-eb')!
  const items = Array.from({ length: EN_BN.length }, (_, i) => eb.build(i))
  assert.ok(items.every(x => x.model && bangla(x.model)))
  const sum = DRILLS.find(d => d.id === 'bcs-summary')!
  const titles = new Set(Array.from({ length: 60 }, (_, i) => sum.build(i).task))
  assert.ok(PRECIS_MORE.every(p => [...titles].some(t => t.includes(p.title))), 'précis passages appear in the summary drill')
})
