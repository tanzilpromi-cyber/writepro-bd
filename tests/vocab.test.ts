// M4 vocabulary tests: every entry has all specified fields and a self-consistent example; the
// exercises have valid answer keys; the four-level knowledge model uses only the evidence it
// claims; productive use is detected in the learner's own writing; old saved data still loads.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { VOCAB, VOCAB_CATEGORIES } from '../src/data/vocab'
import { CONFUSABLES, FAMILY_ITEMS } from '../src/data/vocabDrills'
import { analyse } from '../src/engine/rules'
import { formPattern, knowLevel, knowledgeReport, meaningItem, productiveUse, recordEvidence, retentionPool, rng, weeklyRevisionWords, wordKey } from '../src/engine/vocabKnowledge'
import { reviewCard } from '../src/engine/learning'
import { defaultState, migrate, localDate, today } from '../src/store/store'
import { buildExport, parseImport } from '../src/lib/exportData'
import type { UserState } from '../src/types'

const errors = (t: string) => analyse(t).issues.filter(i => i.severity === 'error' && i.tag !== 'capital')
const BN = /[ঀ-৿]/
const fill = (s: string, a: string) => s.replace('___', s.startsWith('___') ? a[0].toUpperCase() + a.slice(1) : a)
const daysAgo = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return localDate(d) }

test('size: at least 500 entries, no duplicates, 50+ at levels 5–6; public administration and everyday have 50 each', () => {
  assert.ok(VOCAB.length >= 500, `${VOCAB.length}`)
  assert.ok(VOCAB.filter(w => w.level >= 5).length >= 50, 'advanced levels')
  const words = VOCAB.map(w => w.word.toLowerCase())
  assert.equal(new Set(words).size, words.length)
  for (const c of ['Public Administration', 'Everyday']) { assert.ok(VOCAB_CATEGORIES.includes(c as never), c); assert.ok(VOCAB.filter(w => w.cat === c).length >= 50, c) }
})

test('every entry has all 11 specified fields plus a word family', () => {
  for (const w of VOCAB) {
    for (const k of ['word', 'bn', 'pron', 'pos', 'def', 'example', 'exampleBn', 'usage', 'mistake', 'exam'] as const) assert.ok((w[k] ?? '').trim().length > 1, `${w.word}: ${k}`)
    assert.ok(w.colloc.length >= 1, `${w.word}: collocations`)
    assert.ok(Array.isArray(w.syn) && Array.isArray(w.ant) && Array.isArray(w.family), `${w.word}: lists`)
    assert.ok(BN.test(w.bn) && BN.test(w.exampleBn), `${w.word}: Bangla`)
    assert.ok(w.mistake!.startsWith('✗'), `${w.word}: mistake marked ✗`)
  }
})

test('every example contains the word (or a family form) and has no detected error', () => {
  for (const w of VOCAB) {
    const stem = w.word.toLowerCase().split(' ')[0].slice(0, Math.max(4, w.word.length - 3))
    assert.ok(formPattern(w).test(w.example) || w.example.toLowerCase().includes(stem), `${w.word}: ${w.example}`)
    assert.deepEqual(errors(w.example).map(e => e.original), [], `${w.word}: ${w.example}`)
  }
})

test('words-often-confused sets: valid keys, both words tested, sentences correct', () => {
  assert.ok(CONFUSABLES.length >= 50)
  assert.equal(new Set(CONFUSABLES.map(c => c.id)).size, CONFUSABLES.length)
  for (const c of CONFUSABLES) {
    assert.ok(c.items.length >= 2 && BN.test(c.note.bn), c.id)
    for (const it of c.items) { assert.ok(c.words.includes(it.answer), `${c.id} ${it.answer}`); assert.ok(it.sentence.includes('___'), c.id); assert.deepEqual(errors(fill(it.sentence, it.answer)), [], `${c.id}: ${it.sentence}`) }
    for (const w of c.words) assert.ok(c.items.some(it => it.answer === w), `${c.id}: "${w}" is never the answer, so the set does not discriminate`)
  }
})

test('word-form items: valid keys, unique options, sentences correct, Bangla explanation', () => {
  assert.ok(FAMILY_ITEMS.length >= 60)
  assert.equal(new Set(FAMILY_ITEMS.map(f => f.id)).size, FAMILY_ITEMS.length)
  for (const f of FAMILY_ITEMS) {
    assert.ok(f.options.includes(f.answer), f.id)
    assert.equal(new Set(f.options).size, f.options.length, f.id)
    assert.deepEqual(errors(fill(f.sentence, f.answer)), [], `${f.id}: ${f.sentence}`)
    assert.ok(BN.test(f.why.bn), f.id)
  }
})

test('knowledge levels use only their own evidence', () => {
  const card = reviewCard(undefined, 5)
  assert.equal(knowLevel(undefined, undefined, false), 0)
  assert.equal(knowLevel(card, undefined, false), 1, 'a self-rated "Easy" is only recognition')
  const s = defaultState()
  recordEvidence(s, 'Mitigate', 'meaning', true)
  assert.equal(knowLevel(card, s.wordEvidence.mitigate, false), 2)
  recordEvidence(s, 'mitigate', 'meaning', false)
  assert.equal(knowLevel(card, s.wordEvidence.mitigate, false), 1, 'a later wrong answer removes understanding')
  recordEvidence(s, 'mitigate', 'use', true)
  assert.equal(knowLevel(card, s.wordEvidence.mitigate, false), 1, 'one correct use answer could be a guess')
  recordEvidence(s, 'mitigate', 'use', true)
  assert.equal(knowLevel(card, s.wordEvidence.mitigate, false), 3)
  assert.equal(knowLevel(undefined, undefined, true), 4, 'use in own writing is productive')
  assert.deepEqual([s.wordEvidence.mitigate.meaningOk, s.wordEvidence.mitigate.meaningMiss, s.wordEvidence.mitigate.useOk], [1, 1, 2])
})

test('productive use: family forms count, error sentences and substrings do not', () => {
  const s = defaultState()
  s.docs = [{ id: 'd', kind: 'Free', title: 't', text: 'A careful analysis of the data shows a clear rise in exports. He go to the office to mitigate the delay every day. The plan failed because of poor funding.', revisions: [], createdAt: today(), updatedAt: today() }]
  const used = productiveUse(s)
  assert.ok(used.has('analyse'), 'analysis → analyse (family form)')
  assert.ok(!used.has('mitigate'), 'sentence with a detected error is not counted')
  assert.ok(!used.has('cause'), '"because" does not count as "cause"')
  const rep = knowledgeReport(s)
  assert.equal(rep.rows.find(r => r.w.word === 'analyse')!.level, 4)
})

test('meaning items: four different options, key points to the right definition', () => {
  const r = rng(7)
  for (const w of VOCAB) {
    const it = meaningItem(w, r)
    assert.equal(it.options[it.answer], w.def, w.word)
    assert.equal(new Set(it.options).size, it.options.length, w.word)
    assert.equal(it.options.length, 4, w.word)
  }
})

test('weekly revision and retention pools use review dates correctly', () => {
  const s = defaultState()
  s.vocab.significant = reviewCard(undefined, 4) // reviewed today
  s.vocab.analyse = { ...reviewCard(undefined, 4), added: daysAgo(40) }
  s.vocab.evaluate = { ease: 2.5, interval: 20, due: daysAgo(-3), reps: 3, lapses: 0 } // pre-M4 card, last seen 17 days ago
  s.vocab.substantial = { ease: 2.5, interval: 0, due: today(), reps: 0, lapses: 0, added: daysAgo(60) } // never reviewed
  const weekly = weeklyRevisionWords(s).map(w => w.word)
  assert.ok(weekly.includes('significant') && !weekly.includes('evaluate'))
  const pool = retentionPool(s).map(w => w.word)
  assert.deepEqual(pool.sort(), ['analyse', 'evaluate'])
})

test('saved data from before M4 loads; notebook and evidence survive export and import', () => {
  const old = defaultState() as Partial<UserState>
  delete old.wordEvidence; delete old.notebook; delete old.retentionChecks
  const s = migrate({ ...defaultState(), ...old } as UserState)
  assert.deepEqual([s.wordEvidence, s.notebook, s.retentionChecks], [{}, [], []])
  s.notebook.push({ id: 'a', word: 'resilient', meaning: 'able to recover', example: 'Coastal families are remarkably resilient.', addedAt: today() })
  recordEvidence(s, 'resilience', 'meaning', true)
  s.retentionChecks.push({ date: today(), asked: 5, correct: 4, missed: ['impunity'] })
  const back = parseImport(buildExport(s))
  assert.ok(back.ok)
  if (back.ok) { assert.equal(back.state.notebook[0].word, 'resilient'); assert.equal(back.state.wordEvidence[wordKey('resilience')].meaningOk, 1); assert.equal(back.state.retentionChecks[0].correct, 4) }
})

test('monthly exam vocabulary items always have four options', async () => {
  const { buildMonthlyExam } = await import('../src/engine/monthly')
  const s = defaultState()
  for (const w of VOCAB) s.vocab[w.word] = reviewCard(undefined, 4)
  for (let m = 1; m <= 12; m++) for (const q of buildMonthlyExam(s, m).vocab) if (q.kind === 'mcq') assert.equal(q.options.length, 4, q.prompt)
})
