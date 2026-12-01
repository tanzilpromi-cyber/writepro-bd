// M9 tests: benchmark sets (8 task types × 6 levels) are complete and ordered, with scores inside
// each level's band and lower levels showing more detected errors; growth is reported only between
// results measured the same way; weakness trends classify error types correctly and need enough
// writing; vocabulary snapshots are weekly; old saved data loads.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BENCHMARK_SETS, LEVEL_BANDS, levelForScore } from '../src/data/levelBenchmarks'
import { growthReport, recordVocabSnapshot, weaknessTrends } from '../src/engine/growth'
import { calibrationCases } from '../src/engine/calibration'
import { analyse } from '../src/engine/rules'
import { defaultState, migrate } from '../src/store/store'
import { VOCAB } from '../src/data/vocab'
import type { AssessmentResult, FeedbackRecord, MonthlyResult, UserState } from '../src/types'

const detected = (t: string) => analyse(t).issues.filter(i => i.severity === 'error' && i.tag !== 'capital').length
const words = (t: string) => t.trim().split(/\s+/).length

test('benchmark sets: 8 task types, each with one script per level, scores inside the level band and rising', () => {
  assert.ok(BENCHMARK_SETS.length >= 8)
  assert.equal(new Set(BENCHMARK_SETS.map(b => b.id)).size, BENCHMARK_SETS.length)
  for (const set of BENCHMARK_SETS) {
    assert.deepEqual(set.scripts.map(s => s.level), [1, 2, 3, 4, 5, 6], set.id)
    for (const sc of set.scripts) {
      const [, lo, hi] = LEVEL_BANDS[sc.level - 1]
      assert.ok(sc.score >= lo && sc.score <= hi, `${set.id} L${sc.level}: score ${sc.score} outside ${lo}–${hi}`)
      assert.equal(levelForScore(sc.score), sc.level)
      assert.ok(sc.why.length >= 80, `${set.id} L${sc.level}: reasons too short`)
    }
    for (let i = 1; i < 6; i++) assert.ok(set.scripts[i].score > set.scripts[i - 1].score, `${set.id}: scores must rise with level`)
    assert.equal(new Set(set.scripts.map(s => s.text)).size, 6, `${set.id}: duplicate scripts`)
  }
  assert.equal(BENCHMARK_SETS.reduce((a, s) => a + s.scripts.length, 0), 48)
})

test('benchmark sets: top-level scripts have no detected errors; level 1 has more than level 6', () => {
  for (const set of BENCHMARK_SETS) {
    const l1 = set.scripts[0].text, l6 = set.scripts[5].text
    assert.equal(detected(l6), 0, `${set.id}: level 6 script has detected errors`)
    assert.ok(detected(l1) >= 1, `${set.id}: level 1 script should contain detectable basic errors`)
    if (set.kind !== 'Translation' && set.id !== 'summary' && set.id !== 'email') assert.ok(words(l6) > words(l1), `${set.id}: level 6 should be more developed than level 1`)
  }
})

const A = (essay: number | null, basis: AssessmentResult['writingBasis']): AssessmentResult => ({ date: '2026-01-01', level: 2, weaknesses: [], essayWords: 120, writingBasis: basis, scores: { grammar: 50, sentence: 40, vocabulary: 45, paragraph: null, reading: 60, essay } })
const M = (essay: number | null, basis: MonthlyResult['writingBasis'], level = 3): MonthlyResult => ({ month: 2, date: '2026-03-01', level: level as MonthlyResult['level'], engine: basis === 'ai' ? 'ai' : 'rule', writingBasis: basis, writingScore: essay, writingCategories: {}, objective: { correct: 0, total: 0 }, complexity: { avgLen: 0, complexShare: 0, transitions: 0, words: 0 }, scores: { grammar: 62, sentence: 48, vocabulary: 45, paragraph: null, reading: 58, essay } })
const withProgram = (s: UserState, monthly: MonthlyResult[]) => { s.program = { startedAt: '2026-01-01', startMonth: 1, track: 'BCS', day: 60, sessions: {}, monthly, weekly: [] }; return s }

test('growth: answer-key skills are compared; writing only when both results were marked the same way', () => {
  const s = defaultState()
  assert.equal(growthReport(s), null)
  s.assessment = A(40, 'ai')
  const noExam = growthReport(s)!
  assert.equal(noExam.latestLabel, null); assert.ok(noExam.rows.every(r => r.change === null))
  withProgram(s, [M(55, 'ai')])
  const g = growthReport(s)!
  assert.equal(g.rows.find(r => r.key === 'grammar')!.change, 12)
  assert.equal(g.rows.find(r => r.key === 'reading')!.change, -2)
  assert.equal(g.rows.find(r => r.key === 'essay')!.change, 15)
  s.assessment = A(40, 'self')
  const mixed = growthReport(s)!.rows.find(r => r.key === 'essay')!
  assert.equal(mixed.change, null); assert.match(mixed.note!, /self-assessed/)
  withProgram(s, [M(55, 'ai'), { ...M(60, 'pending'), month: 3, date: '2026-04-01' }])
  assert.equal(growthReport(s)!.latestLabel, 'Month 3 exam')
  assert.equal(growthReport(s)!.rows.find(r => r.key === 'essay')!.change, null, 'unmarked writing is never compared')
})

const F = (at: string, words: number, tags: string[]): FeedbackRecord => ({ id: at, at, engine: 'rule', words, overall: null, categories: {}, errorTags: tags })

test('weakness trends: need enough writing, then classify each error type', () => {
  assert.equal(weaknessTrends([F('2026-01-01', 200, ['sva'])]), null)
  const fb = [
    F('2026-01-01', 200, ['sva', 'sva', 'sva', 'article', 'tense', 'tense']), F('2026-01-02', 200, ['sva', 'sva', 'article', 'preposition', 'preposition']),
    F('2026-02-01', 200, ['article', 'spelling']), F('2026-02-02', 200, ['sva', 'article', 'preposition', 'preposition', 'preposition', 'preposition']),
  ]
  const r = weaknessTrends(fb)!
  assert.equal(r.earlyWords, 400); assert.equal(r.recentWords, 400)
  const st = Object.fromEntries(r.trends.map(t => [t.tag, t.status]))
  assert.equal(st.sva, 'improving')      // 5 → 1
  assert.equal(st.tense, 'resolved')     // 2 → 0
  assert.equal(st.spelling, 'new')       // 0 → 1
  assert.equal(st.article, 'persistent') // 2 → 2
  assert.equal(st.preposition, 'worse')  // 2 → 4
  assert.equal(r.trends.find(t => t.tag === 'sva')!.early, 12.5)
})

test('vocabulary snapshots: at most one a week; old saved data loads with an empty history', () => {
  const s = defaultState()
  s.vocab[VOCAB[0].word] = { ease: 2.5, interval: 1, due: '2026-01-02', reps: 1, lapses: 0 }
  assert.equal(recordVocabSnapshot(s, '2026-01-01'), true)
  assert.equal(recordVocabSnapshot(s, '2026-01-05'), false)
  assert.equal(recordVocabSnapshot(s, '2026-01-08'), true)
  assert.equal(s.vocabHistory.length, 2)
  const old = defaultState() as Partial<UserState>; delete old.vocabHistory
  assert.deepEqual(migrate({ ...defaultState(), ...old } as UserState).vocabHistory, [])
})

test('calibration uses all 48 benchmark scripts with their own tasks', () => {
  const anchors = calibrationCases().filter(c => c.group === 'anchor')
  assert.equal(anchors.length, 48)
  assert.ok(anchors.every(a => a.task && a.kind && typeof a.anchor === 'number'))
})
