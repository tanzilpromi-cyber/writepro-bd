// M1-R integrity tests: honest scoring without AI, curriculum versioning, safe loading of data
// saved by earlier versions, and export/import. Each test maps to an acceptance criterion in
// docs/M1_AUDIT_AND_PLAN.md (section 6, M1-R).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ruleEvaluate } from '../src/engine/coach'
import { buildMonthlyExam, scoreMonthly, applySelfMarkToMonthly, composeMonthly } from '../src/engine/monthly'
import { levelFromScores } from '../src/data/assessment'
import { markByRubric } from '../src/engine/examMarking'
import { reconcileCurriculum, CURRICULUM_VERSION, sessionSnapshot } from '../src/engine/versioning'
import { dayPlan, taughtLessons } from '../src/engine/adaptive'
import { defaultState, migrate } from '../src/store/store'
import { buildExport, parseImport } from '../src/lib/exportData'
import type { MonthlyResult, UserState } from '../src/types'

const PLAIN = 'Many people in Dhaka use buses every day. The buses are crowded, so the city needs more of them.'
const LONG_FANCY = 'Notwithstanding the multifarious exigencies confronting the metropolis, it is incontrovertibly evident that a comprehensive, sustainable and holistic paradigm of transportation is quintessential. Furthermore, the governmental apparatus must therefore implement substantial infrastructural interventions, consequently ameliorating congestion. Moreover, for example, according to research, this demonstrates significant evidence. In conclusion, the implications are profound and far-reaching for every stakeholder in society today.'

function programState(): UserState {
  const s = defaultState()
  s.assessment = { date: '2026-01-01T00:00:00Z', scores: { sentence: 60, grammar: 60, vocabulary: 60, paragraph: 60, reading: 60, essay: null }, level: 3, weaknesses: [], essayWords: 0, writingBasis: 'pending' }
  s.program = { startedAt: '2026-01-01', startMonth: 1, track: 'BCS', day: 30, sessions: {}, monthly: [], weekly: [], contentVersion: CURRICULUM_VERSION }
  return s
}

// ── 1. Honest scoring without AI ──
test('without AI, monthly writing scores are not derived from text features', () => {
  const s = programState(), e = buildMonthlyExam(s, 1)
  const answers = Object.fromEntries([...e.objective, ...e.vocab].map((q, i) => [q.id, i % 2 === 0]))
  const a = scoreMonthly(s, e, answers, 2, ruleEvaluate(PLAIN, 'Paragraph'), PLAIN)
  const b = scoreMonthly(s, e, answers, 2, ruleEvaluate(LONG_FANCY, 'Paragraph'), LONG_FANCY)
  // Same answers, very different texts (short and plain vs long, linker-heavy and "academic"): identical scores and level.
  assert.deepEqual(a.scores, b.scores)
  assert.equal(a.level, b.level)
  assert.equal(a.writingScore, null)
  assert.equal(a.scores.essay, null)
  assert.equal(a.scores.paragraph, null)
  assert.equal(a.writingBasis, 'pending')
  assert.equal(a.provisional, true)
  assert.deepEqual(a.writingCategories, {})
})

test('levels are capped by the kind of writing evidence: unmarked ≤ 3, self-assessed ≤ 4, AI ≤ 6', () => {
  const top = { sentence: 100, grammar: 100, vocabulary: 100, reading: 100 }
  assert.equal(levelFromScores({ ...top, paragraph: null, essay: null }), 3)
  assert.equal(levelFromScores({ ...top, paragraph: 95, essay: 95 }, 'self'), 4)
  assert.equal(levelFromScores({ ...top, paragraph: 95, essay: 95 }, 'ai'), 6)
})

test('an unmarked monthly result never lowers a level already demonstrated', () => {
  const items = { grammar: 40, sentence: 40, vocab: 40, reading: 40 }
  assert.equal(composeMonthly(items, 'pending', {}, null, 8, 5).level, 5)
  assert.equal(composeMonthly(items, 'pending', {}, null, 2, 1).level, 2) // objective items can still raise it within the cap
})

test('self-marking a monthly result is labelled and capped at level 4', () => {
  const s = programState(), e = buildMonthlyExam(s, 1)
  const answers = Object.fromEntries([...e.objective, ...e.vocab].map(q => [q.id, true]))
  s.program!.monthly.push(scoreMonthly(s, e, answers, 3, ruleEvaluate(PLAIN, 'Paragraph'), PLAIN))
  const bands = { grammar: 0, vocabulary: 0, structure: 0, organization: 0, coherence: 0, argument: 0 }
  applySelfMarkToMonthly(s, 1, bands, 95)
  const r = s.program!.monthly[0]
  assert.equal(r.writingBasis, 'self')
  assert.equal(r.writingScore, 95)
  assert.ok(r.level <= 4)
  assert.equal(r.provisional, true)
})

test('exam answers are not given estimated marks without AI', async () => {
  const r = await markByRubric({ rubric: 'bank-essay', marks: 20, task: 'Write an essay.', answer: LONG_FANCY, kind: 'Essay', useAi: false })
  assert.equal(r.total, -1)
  assert.ok(r.criteria.every(c => c.marks === -1))
  assert.match(r.feedback, /Not marked/)
})

// ── 2. Curriculum versioning ──
test('every session snapshot records what the day taught', () => {
  const s = programState()
  const snap = sessionSnapshot(dayPlan(s, 5))
  assert.equal(snap.v, CURRICULUM_VERSION)
  assert.ok(snap.focusTitle && snap.prompt)
})

test('a curriculum update schedules unmet lessons as catch-up and deletes nothing', () => {
  const s = programState()
  s.program!.day = 45
  // The learner met only some of the lessons the current plan places before day 45 (recorded in snapshots).
  const before = taughtLessons(s, 44)
  const met = before.filter((_, i) => i % 2 === 0)
  met.forEach((id, i) => { s.program!.sessions[i + 1] = { day: i + 1, date: '2026-01-01', blocks: {}, snapshot: { v: 1, type: 'learn', stage: 1, focusTitle: id, focusId: id, prompt: 'p' + i } } })
  s.program!.contentVersion = CURRICULUM_VERSION - 1
  const sessionsBefore = JSON.stringify(s.program!.sessions)
  const change = reconcileCurriculum(s)!
  assert.ok(change)
  assert.deepEqual(new Set(change.added), new Set(before.filter(id => !met.includes(id))))
  assert.deepEqual(new Set(s.program!.catchUp), new Set(change.added))
  assert.equal(s.program!.contentVersion, CURRICULUM_VERSION)
  assert.equal(JSON.stringify(s.program!.sessions), sessionsBefore)
  assert.equal(reconcileCurriculum(s), null) // idempotent
})

// ── 3. Data saved by the previous version loads without loss ──
test('a state saved before M1-R (rule-engine scores, no versioning) loads without losing anything', () => {
  const legacy = {
    ...defaultState(), name: 'Mitu',
    feedback: [{ id: 'f1', at: '2026-02-01T00:00:00Z', engine: 'rule', words: 120, overall: 71, categories: { grammar: 88, structure: 80 }, errorTags: ['sva'] }],
    docs: [{ id: 'd1', title: 'Essay', kind: 'Essay', text: 'Some text', createdAt: '2026-02-01', updatedAt: '2026-02-01', revisions: [], score: 74 }],
    program: { startedAt: '2026-01-01', startMonth: 1, track: 'BCS', day: 31, sessions: { 1: { day: 1, date: '2026-01-01', blocks: { grammar: { seconds: 300, done: true, correct: 4, total: 5, planned: 10 } }, writing: { text: 'x', words: 1, typingSeconds: 5, overtime: false, score: 70, engine: 'rule', hintsUsed: 0 } } }, weekly: [{ week: 1, day: 7, date: '2026-01-07', score: 66, categories: {}, words: 90, engine: 'rule', prompt: 'p' }],
      monthly: [{ month: 1, date: '2026-01-30', scores: { sentence: 60, grammar: 70, vocabulary: 55, paragraph: 72, reading: 66, essay: 70 }, writingScore: 70, writingCategories: { grammar: 80 }, complexity: { avgLen: 12, complexShare: 0.3, transitions: 3, words: 150 }, level: 3, engine: 'rule', objective: { correct: 10, total: 15 }, readingCorrect: 2, weaknesses: [], roadmap: [], writingText: 'w' }] },
  } as unknown as UserState
  const s = migrate(JSON.parse(JSON.stringify(legacy)))
  assert.equal(s.program!.contentVersion, 2)
  assert.equal(s.feedback.length, 1)
  assert.equal(s.docs[0].text, 'Some text')
  assert.equal(s.program!.sessions[1].blocks.grammar!.correct, 4)
  assert.equal(s.program!.monthly[0].level, 3)
  assert.equal(s.program!.weekly.length, 1)
  assert.equal((s.program!.monthly[0] as MonthlyResult).writingBasis, undefined) // shown as "estimate (earlier version)", never as a score
})

// ── 4. Export and import ──
test('export excludes the API key and round-trips through import', () => {
  const s = programState(); s.name = 'Rafi'; s.apiKey = 'sk-ant-secret'
  const text = buildExport(s)
  assert.ok(!text.includes('sk-ant-secret'))
  const r = parseImport(text, 'kept-key')
  assert.ok(r.ok)
  if (r.ok) { assert.equal(r.state.name, 'Rafi'); assert.equal(r.state.apiKey, 'kept-key'); assert.equal(r.state.program!.day, 30) }
})

test('import rejects files that are not WritePro BD exports, or come from a newer format', () => {
  assert.equal(parseImport('not json').ok, false)
  assert.equal(parseImport(JSON.stringify({ app: 'other', state: {} })).ok, false)
  assert.equal(parseImport(JSON.stringify({ app: 'writepro-bd', format: 99, state: { version: 1 } })).ok, false)
})

// ── Post-M10: daily session length ──
import { sessionPlan as planFor } from '../src/engine/adaptive'
test('daily session length scales every block and keeps the total', () => {
  for (const m of [30, 45, 60, 90] as const) {
    const s = defaultState(); s.sessionMinutes = m
    s.program = { startedAt: '2026-01-01', startMonth: 1, track: 'BCS', day: 10, sessions: {}, monthly: [], weekly: [], contentVersion: CURRICULUM_VERSION }
    const sp = planFor(s, 10)
    const total = Object.values(sp.minutes).reduce((a, b) => a + b, 0)
    assert.equal(total, m, `${m}: total ${total}`)
    assert.ok(Object.values(sp.minutes).every(x => x >= 2), `${m}: a block below 2 minutes`)
  }
})
