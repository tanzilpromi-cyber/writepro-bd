// M6 tests: the seven-stage writing process is enforced in order and carries work forward; the
// composition phase rotates through discursive, descriptive, academic and argumentative writing,
// with every weekday linked to one project; paragraph length grows from about 80 to about 200
// words; executive summaries are included; new tasks are complete; old saved data still loads.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ACADEMIC_TASKS, DISCURSIVE_TOPICS } from '../src/data/compositionTasks'
import { ESSAY_TOPICS } from '../src/data/topics'
import { STAGES, canSave, evaluationPoints, nextStage, saveStage, startingText } from '../src/engine/composition'
import { buildCurriculum } from '../src/engine/curriculum'
import { analyse } from '../src/engine/rules'
import { defaultState, migrate } from '../src/store/store'
import type { CompositionProject, UserState } from '../src/types'

const errors = (t: string) => analyse(t).issues.filter(i => i.severity === 'error' && i.tag !== 'capital').map(i => `${i.tag}:${i.original}`)
const words = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ')
const TRACKS = ['BCS', 'Bank', 'IBA', 'Mixed'] as const

test('new tasks: 8 discursive and 6 academic, complete, unique ids, illustrative sources, error-free theses', () => {
  assert.equal(DISCURSIVE_TOPICS.length, 8); assert.equal(ACADEMIC_TASKS.length, 6)
  const ids = ESSAY_TOPICS.map(t => t.id); assert.equal(new Set(ids).size, ids.length)
  for (const t of [...DISCURSIVE_TOPICS, ...ACADEMIC_TASKS]) {
    assert.ok(t.angles!.length >= 4 && t.outline!.length >= 5 && t.thesis!.length > 40, t.id)
    assert.deepEqual(errors(t.thesis!), [], t.id)
  }
  for (const t of ACADEMIC_TASKS) assert.ok(/illustrative/i.test(t.source ?? ''), `${t.id}: source must say figures are illustrative`)
})

test('process: stages can only be saved in order, and each starts from the previous work', () => {
  const p: CompositionProject = { id: 'x', topicId: 'd01', createdAt: '2026-01-01', stages: {} }
  assert.equal(nextStage(p), 'brainstorm')
  assert.ok(saveStage(p, 'draft', words(300)), 'drafting before brainstorming must be refused')
  assert.equal(saveStage(p, 'brainstorm', 'notes'), null)
  assert.ok(!canSave(p, 'draft'))
  assert.equal(saveStage(p, 'outline', 'Thesis: … Body 1: …'), null)
  p.draftWork = 'partial draft'
  assert.equal(startingText(p, 'draft'), 'partial draft')
  assert.equal(saveStage(p, 'draft', 'The full draft text.'), null)
  assert.equal(saveStage(p, 'evaluate', 'body two is weak', { evaluation: { checks: [true, false], weakest: 'body two is weak', by: 'self' } }), null)
  assert.equal(startingText(p, 'revise'), 'The full draft text.')
  assert.ok(saveStage(p, 'revise', '  The full  draft text. '), 'an unchanged revision must be refused')
  assert.equal(saveStage(p, 'revise', 'He go to school. The revised draft.'), null)
  assert.equal(startingText(p, 'proofread'), 'He go to school. The revised draft.')
  assert.equal(saveStage(p, 'proofread', 'He goes to school. The revised draft.'), null)
  assert.ok((p.errorsBefore ?? 0) > (p.errorsAfter ?? 0), 'detected errors before and after proofreading are recorded')
  assert.equal(saveStage(p, 'submit', p.stages.proofread!.text), null)
  assert.ok(p.submittedAt); assert.equal(nextStage(p), null)
  assert.deepEqual(STAGES, ['brainstorm', 'outline', 'draft', 'evaluate', 'revise', 'proofread', 'submit'])
})

test('evaluation points suit the kind of writing', () => {
  const pts = (id: string) => evaluationPoints(ESSAY_TOPICS.find(t => t.id === id)!).map(p => p.en).join(' ')
  assert.match(pts('a01'), /cautious/); assert.match(pts('a01'), /limitation/)
  assert.match(pts('d01'), /both views/)
  for (const t of ESSAY_TOPICS.slice(0, 20)) for (const p of evaluationPoints(t)) assert.ok(/[ঀ-৿]/.test(p.bn), t.id)
})

test('composition phase: every weekday is a step of one project; types rotate; no topic repeats', () => {
  for (const track of TRACKS) {
    const days = buildCurriculum(track).filter(d => d.phase.key === 'composition' && d.writing.composition)
    assert.ok(days.length >= 20, `${track}: ${days.length} process days`)
    const byWeek = new Map<number, Set<string>>()
    for (const d of days) {
      const c = d.writing.composition!
      assert.ok(ESSAY_TOPICS.some(t => t.id === c.topicId), c.topicId)
      assert.equal(c.day, d.dow, `${track} day ${d.day}: step must match the weekday`)
      byWeek.set(c.week, (byWeek.get(c.week) ?? new Set()).add(c.topicId))
    }
    for (const [w, ids] of byWeek) assert.equal(ids.size, 1, `${track} week ${w}: one topic per week`)
    const topics = [...byWeek.values()].map(s => [...s][0])
    assert.equal(new Set(topics).size, topics.length, `${track}: a composition topic repeats`)
    const types = new Set(topics.map(id => ESSAY_TOPICS.find(t => t.id === id)!.type))
    for (const ty of ['Discursive', 'Descriptive', 'Academic', 'Argumentative']) assert.ok(types.has(ty as never), `${track}: no ${ty} composition`)
  }
})

test('composition phase includes executive summaries on professional days', () => {
  for (const track of TRACKS) {
    const n = buildCurriculum(track).filter(d => d.phase.key === 'composition' && d.writing.prompt.startsWith('Executive summary')).length
    assert.ok(n >= 2, `${track}: ${n} executive summaries`)
  }
})

test('paragraph phase: length grows from about 80 to about 200 words', () => {
  for (const track of TRACKS) {
    const para = buildCurriculum(track).filter(d => d.phase.key === 'paragraph' && d.writing.kind === 'Paragraph')
    const first = para[0].writing.minWords, last = para[para.length - 1].writing.minWords
    assert.ok(first <= 90 && last >= 165, `${track}: ${first} → ${last}`)
    assert.ok(para.every(d => (d.writing.maxWords ?? 0) <= 260), `${track}: a paragraph task exceeds the paragraph range`)
    const mid = para[Math.floor(para.length / 2)].writing.minWords
    assert.ok(first < mid && mid < last, `${track}: lengths should rise through the phase`)
  }
})

test('saved data from before M6 loads with no compositions', () => {
  const old = defaultState() as Partial<UserState>
  delete old.compositions
  assert.deepEqual(migrate({ ...defaultState(), ...old } as UserState).compositions, {})
})
