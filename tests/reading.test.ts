// M5 Critical Reading tests: every passage has one valid question per skill, every answer is
// supported by a line that really appears in the passage, the answer key cannot be found from
// option length, the written-response material is complete, the reading phase schedules the
// passages, and skill evidence uses first attempts only.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CRITICAL, criticalById } from '../src/data/critical'
import { READ_SKILLS, READ_TOPICS, type ReadSkill } from '../src/data/readingCritical'
import { analyse } from '../src/engine/rules'
import { buildCurriculum } from '../src/engine/curriculum'
import { recordResponse, recordSkill, skillReport } from '../src/engine/readingSkills'
import { defaultState, migrate } from '../src/store/store'
import type { UserState } from '../src/types'

const errors = (t: string) => analyse(t).issues.filter(i => i.severity === 'error' && i.tag !== 'capital').map(i => `${i.tag}:${i.original}`)
const BN = /[ঀ-৿]/
const SKILLS = Object.keys(READ_SKILLS) as ReadSkill[]

test('library: at least 40 passages, unique ids, all 11 topic areas, levels 3–6', () => {
  assert.ok(CRITICAL.length >= 40)
  for (const t of READ_TOPICS) assert.ok(CRITICAL.filter(p => p.topic === t).length >= 3, `${t}: fewer than 3 passages`)
  assert.equal(new Set(CRITICAL.map(p => p.id)).size, CRITICAL.length)
  assert.deepEqual([...new Set(CRITICAL.map(p => p.topic))].sort(), [...READ_TOPICS].sort())
  for (const p of CRITICAL) assert.ok(p.level >= 3 && p.level <= 6, p.id)
})

test('each passage: 150–260 words, no detected errors, one question per skill', () => {
  for (const p of CRITICAL) {
    const w = p.text.split(/\s+/).length
    assert.ok(w >= 150 && w <= 260, `${p.id}: ${w} words`)
    assert.deepEqual(errors(p.text), [], p.id)
    assert.deepEqual(p.qs.map(q => q.skill).sort(), [...SKILLS].sort(), p.id)
  }
})

test('each question: four distinct options, valid key, Bangla explanation, evidence quoted from the passage', () => {
  for (const p of CRITICAL) for (const q of p.qs) {
    const id = `${p.id}/${q.skill}`
    assert.equal(q.q.options.length, 4, id)
    assert.equal(new Set(q.q.options).size, 4, id)
    assert.ok(q.q.answer >= 0 && q.q.answer < 4, id)
    assert.ok(q.q.explain.en.length > 20 && BN.test(q.q.explain.bn ?? ''), id)
    assert.ok(q.ev.length >= 15 && p.text.includes(q.ev), `${id}: evidence not found in passage: "${q.ev}"`)
  }
})

test('answer keys cannot be found from option length', () => {
  const qs = CRITICAL.flatMap(p => p.qs)
  const rank = (q: typeof qs[number]) => q.q.options.filter(o => o.length > q.q.options[q.q.answer].length).length
  const share = (r: number) => qs.filter(q => rank(q) === r).length / qs.length
  assert.ok(share(0) <= 0.35, `"pick the longest" would score ${Math.round(share(0) * 100)}%`)
  assert.ok(share(1) <= 0.45, `"pick the second longest" would score ${Math.round(share(1) * 100)}%`)
  for (const s of SKILLS) {
    const xs = qs.filter(q => q.skill === s)
    assert.ok(xs.filter(q => rank(q) === 0).length / xs.length <= 0.5, `${s}: correct answer is usually the longest`)
    for (const r of [0, 1, 2, 3]) assert.ok(xs.filter(q => rank(q) === r).length / xs.length <= 0.55, `${s}: the correct answer is at length position ${r + 1} too often`)
  }
})

test('no two options in a question say nearly the same thing', () => {
  const W = (x: string) => new Set(x.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(w => w.length > 3))
  for (const p of CRITICAL) for (const q of p.qs) {
    const o = q.q.options
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
      const a = W(o[i]), b = W(o[j]); const inter = [...a].filter(x => b.has(x)).length
      assert.ok(inter / (a.size + b.size - inter) < 0.5, `${p.id}/${q.skill}: "${o[i]}" ~ "${o[j]}"`)
    }
  }
})

test('written responses: prompt, model answer without detected errors, 3+ check points with Bangla', () => {
  for (const p of CRITICAL) {
    assert.ok(p.response.prompt.length > 30, p.id)
    assert.ok(p.response.model.split(/\s+/).length >= 60, `${p.id}: model too short to illustrate the task`)
    // Lines of six words or fewer are salutations, addresses, headings or sign-offs, which have no full stop.
    for (const line of p.response.model.split('\n').filter(l => l.split(/\s+/).length > 6)) assert.deepEqual(errors(line), [], `${p.id}: ${line.slice(0, 40)}`)
    assert.ok(p.response.points.length >= 3, p.id)
    for (const x of p.response.points) assert.ok(BN.test(x.bn), p.id)
  }
})

test('reading phase: learning days use Critical Reading, questions then response on the same passage', () => {
  for (const track of ['BCS', 'Bank', 'IBA', 'Mixed'] as const) {
    const days = buildCurriculum(track)
    const phase = days.filter(d => d.phase.key === 'reading' && (d.type === 'learn' || d.type === 'apply'))
    assert.ok(phase.length >= 20, track)
    for (const d of phase) { assert.equal(d.reading.kind, 'critical', `${track} day ${d.day}`); assert.ok(criticalById(d.reading.id), d.reading.id) }
    for (let i = 0; i + 1 < phase.length; i += 2) {
      assert.equal(phase[i].reading.task, 'questions'); assert.equal(phase[i + 1].reading.task, 'response')
      assert.equal(phase[i].reading.id, phase[i + 1].reading.id, `${track}: pair at day ${phase[i].day}`)
    }
    assert.ok(days.filter(d => d.phase.key !== 'reading').every(d => d.reading.kind !== 'critical'), `${track}: critical reading outside phase 5`)
    assert.ok(new Set(phase.map(d => d.reading.id)).size >= 10, `${track}: too few different passages`)
  }
})

test('skill evidence: first attempt only, no percentage below three answers, responses recorded by source', () => {
  const s = defaultState()
  recordSkill(s, 'cr01', 'main', false)
  recordSkill(s, 'cr01', 'main', true)
  assert.equal(s.criticalDone.cr01.skills.main, false, 'a retake must not overwrite the first attempt')
  assert.equal(skillReport(s).find(r => r.skill === 'main')!.pct, null)
  recordSkill(s, 'cr02', 'main', true); recordSkill(s, 'cr03', 'main', true)
  assert.equal(skillReport(s).find(r => r.skill === 'main')!.pct, 67)
  recordResponse(s, 'cr01', true, 'self')
  assert.deepEqual([s.criticalDone.cr01.response!.ok, s.criticalDone.cr01.response!.by], [true, 'self'])
})

test('saved data from before M5 loads with an empty reading record', () => {
  const old = defaultState() as Partial<UserState>
  delete old.criticalDone
  const s = migrate({ ...defaultState(), ...old } as UserState)
  assert.deepEqual(s.criticalDone, {})
})
