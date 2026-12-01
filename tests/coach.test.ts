// M7 tests: the 15-criterion, 6-kind feedback schema; the eight-step revision loop (weaknesses,
// hints without answers, answer-keyed transfer exercises, rule comparison, spaced review); and the
// calibration harness's judging functions.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CATEGORIES, PROBLEM_KINDS, PROBLEM_LABEL, buildPrompt, normaliseAi, ruleEvaluate, type RawAi } from '../src/engine/coach'
import { RUBRIC } from '../src/data/rubric'
import { compareByRules, dueWeaknesses, hintsFor, scheduleWeakness, topWeaknesses, transferExercise } from '../src/engine/revision'
import { calibrationCases, judge, mustKeep, summarise } from '../src/engine/calibration'
import { defaultState, migrate } from '../src/store/store'
import type { UserState } from '../src/types'

const SPEC_CRITERIA = ['Grammatical accuracy', 'Vocabulary precision', 'Collocation and naturalness', 'Sentence structure', 'Sentence variety', 'Clarity', 'Coherence', 'Cohesion', 'Paragraph organization', 'Argument development', 'Evidence and examples', 'Relevance to the question', 'Formality and register', 'Concision', 'Task completion']

test('schema: exactly the 15 criteria of the specification, each with a five-band rubric', () => {
  assert.equal(CATEGORIES.length, 15)
  const labels = CATEGORIES.map(([, l]) => l.toLowerCase())
  for (const c of SPEC_CRITERIA) assert.ok(labels.includes(c.toLowerCase().replace('organization', 'organisation')), `missing criterion: ${c}`)
  for (const [key] of CATEGORIES) {
    const bands = RUBRIC[key]
    assert.ok(bands && bands.length === 5 && bands.every(b => b.length >= 10), `rubric for ${key}`)
  }
})

test('schema: six problem kinds with English and Bangla labels; the prompt asks for all of them', () => {
  assert.deepEqual([...PROBLEM_KINDS], ['grammar', 'wordchoice', 'unnatural', 'reasoning', 'structure', 'style'])
  for (const k of PROBLEM_KINDS) assert.ok(PROBLEM_LABEL[k].en && /[ঀ-৿]/.test(PROBLEM_LABEL[k].bn), k)
  const p = buildPrompt('Some text.', 'Paragraph', undefined, true)
  for (const k of PROBLEM_KINDS) assert.ok(p.includes(`"${k}"`), `prompt lacks kind ${k}`)
  for (const [key] of CATEGORIES) assert.ok(p.includes(`"${key}"`), `prompt JSON lacks category ${key}`)
  for (const field of ['corrected_sentence', 'improved_sentence', 'improve_why', 'exercise']) assert.ok(p.includes(field), `prompt lacks ${field}`)
  assert.match(p, /never.*(wrong|error).*(correct|sophisticated)|correct sentence/i, 'prompt must forbid marking correct sentences as wrong')
})

test('normaliseAi: kinds mapped, style is never an error, old "vocabulary" kind accepted', () => {
  const raw = {
    overall: 70, categories: Object.fromEntries(CATEGORIES.map(([k]) => [k, 70])),
    errors: [
      { kind: 'style', severity: 'error', original: 'very big', correction: 'large', tag: 'word-choice', explain: { en: 'x', bn: 'x' } },
      { kind: 'vocabulary', severity: 'error', original: 'do a crime', correction: 'commit a crime', tag: 'collocation', explain: { en: 'x', bn: 'x' } },
      { kind: 'grammar', severity: 'error', original: 'go', correction: 'goes', tag: 'sva', explain: { en: 'x', bn: 'x' }, exercise: { prompt: 'She ___ (go) to work.', answer: 'goes' } },
      { kind: 'nonsense', severity: 'error', original: 'x', tag: 'other', explain: { en: 'x', bn: 'x' } },
    ],
    weaknesses: [{ area: 'Agreement', tag: 'sva', detail: { en: 'x', bn: 'x' } }],
  } as unknown as RawAi
  const r = normaliseAi(raw, 'He go home.', 'test')
  assert.deepEqual(r.errors.map(e => e.kind), ['style', 'wordchoice', 'grammar', 'grammar'])
  assert.equal(r.errors[0].severity, 'suggestion', 'an optional stylistic improvement must not count as an error')
  assert.deepEqual(r.errors[2].exercise, { prompt: 'She ___ (go) to work.', answer: 'goes' })
  assert.equal(r.weaknesses[0].tag, 'sva')
})

test('rule engine labels its problems with the six kinds', () => {
  const r = ruleEvaluate('My brother go to school every day. He gave me an advice.', 'Free')
  assert.ok(r.errors.length > 0)
  for (const e of r.errors) assert.ok(PROBLEM_KINDS.includes(e.kind), e.kind)
})

const sample = 'My brother go to school every day. My mother cook rice. He gave me an advice. Yesterday I go to the market.'

test('loop steps 3–4: up to three weaknesses; hints show the sentence and the words, not the correction', () => {
  const r = ruleEvaluate(sample, 'Paragraph')
  const ws = topWeaknesses(r)
  assert.ok(ws.length >= 1 && ws.length <= 3)
  assert.equal(ws[0].tag, 'sva', 'the most frequent detected problem comes first')
  for (const h of hintsFor(r, 'sva')) {
    assert.ok(h.sentence && h.wrong)
    assert.ok(!('correction' in h), 'hints must not include the answer')
  }
})

test('loop step 3 with AI: the AI\'s chosen weaknesses are used, at most three', () => {
  const r = ruleEvaluate(sample, 'Paragraph')
  r.weaknesses = ['argument', 'cohesion', 'sva', 'article'].map(t => ({ area: t, detail: { en: '', bn: '' }, lessonTag: '', tag: t }))
  assert.deepEqual(topWeaknesses(r).map(w => w.tag), ['argument', 'cohesion', 'sva'])
})

test('loop step 7: every common weakness has an answer-keyed transfer exercise, and the salt varies it', () => {
  for (const tag of ['sva', 'article', 'tense', 'preposition', 'countable', 'runon', 'verbform', 'spelling']) {
    const q = transferExercise(tag, 0)
    assert.ok(q, `no transfer exercise for ${tag}`)
    if (q!.kind === 'mcq') assert.ok(q!.options.length >= 2 && q!.answer >= 0 && q!.answer < q!.options.length, tag)
    else if (q!.kind === 'fix') assert.ok(q!.accept.length > 0, tag)
  }
  const a = transferExercise('sva', 0), b = transferExercise('sva', 1)
  assert.notEqual(a?.id ?? a?.prompt, b?.id ?? b?.prompt, 'different salts should give different items')
})

test('loop step 6 without AI: verdicts follow detected counts; undetectable problems are "unmeasured"', () => {
  const ws = [{ tag: 'sva', area: 'Agreement' }, { tag: 'argument', area: 'Argument' }]
  const fixed = compareByRules(sample, sample.replace('go to school', 'goes to school').replace('mother cook', 'mother cooks'), ws)
  assert.equal(fixed.items[0].verdict, 'improved'); assert.equal(fixed.items[1].verdict, 'unmeasured')
  assert.ok(fixed.errorsAfter < fixed.errorsBefore)
  assert.equal(compareByRules(sample, sample.replace('go to school', 'goes to school'), ws).items[0].verdict, 'partly')
  assert.equal(compareByRules(sample, sample + ' Thanks.', ws).items[0].verdict, 'not')
})

test('loop step 8: weaknesses are scheduled, a correct answer pushes the review further away, due list works', () => {
  const s = defaultState()
  scheduleWeakness(s, 'sva', false); scheduleWeakness(s, 'article', true)
  assert.ok(s.weaknessReview.sva.due <= s.weaknessReview.article.due)
  const firstDue = s.weaknessReview.article.due
  scheduleWeakness(s, 'article', true)
  assert.ok(s.weaknessReview.article.due >= firstDue)
  s.weaknessReview.sva.due = '2000-01-01'
  assert.ok(dueWeaknesses(s).includes('sva'))
})

test('saved data from before M7 loads with empty revisions and weakness reviews', () => {
  const old = defaultState() as Partial<UserState>
  delete old.revisions; delete old.weaknessReview
  const m = migrate({ ...defaultState(), ...old } as UserState)
  assert.deepEqual(m.revisions, []); assert.deepEqual(m.weaknessReview, {})
})

test('calibration: cases cover every group, and judging matches the known answers', () => {
  const cases = calibrationCases()
  for (const g of ['correct', 'tuning', 'heldout', 'meaning', 'inflated', 'anchor']) assert.ok(cases.some(c => c.group === g), g)
  assert.equal(new Set(cases.map(c => c.id)).size, cases.length)
  // A perfect "AI": the rule engine on texts it handles well.
  const correct = cases.find(c => c.group === 'correct')!
  assert.equal(judge(correct, ruleEvaluate(correct.text, 'Free')).pass, true)
  const wrongly = ruleEvaluate(correct.text, 'Free'); wrongly.errors = [{ kind: 'grammar', severity: 'error', original: 'x', tag: 'sva', explain: { en: '', bn: '' } }]
  assert.equal(judge(correct, wrongly).pass, false, 'a false positive must fail')
  const t = cases.find(c => c.group === 'tuning')!
  assert.equal(judge(t, ruleEvaluate(t.text, 'Free')).pass, true)
  assert.deepEqual(mustKeep('In 2023 Rahim go to Sylhet with 3 friends.').sort(), ['2023', '3', 'Rahim', 'Sylhet'].sort())
  const m = cases.find(c => c.group === 'meaning')!
  const lost = ruleEvaluate(m.text, 'Free'); lost.corrected = 'Something else entirely.'
  assert.equal(judge(m, lost).pass, false, 'a correction that drops names or numbers must fail')
})

test('calibration summary: inflated vocabulary scored higher counts as a failure; anchors use a 10-point band', () => {
  const cases = calibrationCases().filter(c => c.group === 'inflated' || c.group === 'anchor')
  const outcomes = cases.map(c => {
    const r = ruleEvaluate(c.text, 'Paragraph')
    r.overall = c.group === 'anchor' ? (c.anchor ?? 0) + (c.id === 'a-paragraph-1' ? 15 : 5) : c.role === 'inflated' && c.pairId === 'p1' ? 80 : 60
    return judge(c, r)
  })
  const s = summarise(cases, outcomes)
  assert.equal(s.inflatedRewarded, 1)
  const inf = s.rows.find(r => r.group === 'inflated')!; assert.equal(inf.passed, inf.n - 1)
  const anc = s.rows.find(r => r.group === 'anchor')!; assert.equal(anc.passed, anc.n - 1)
  assert.equal(s.anchorMae, (15 + 5 * (anc.n - 1)) / anc.n)
})
