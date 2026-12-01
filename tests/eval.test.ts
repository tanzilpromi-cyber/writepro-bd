// Evaluation-reliability tests for the rule-based coach (Milestone 2).
// The AI coach cannot run in CI (it needs the claude.ai runtime or an API key), so these tests
// cover the deterministic engine only. They check four things the audit asked for:
//   1. no false corrections on correct English (simple and advanced),
//   2. recall on common learner errors — reported separately for the TUNING set (rules were
//      written for these) and a HELD-OUT set (written afterwards, never used to tune rules),
//   3. meaning preservation: the corrected text changes only the error, not facts or names,
//   4. no reward for inflated vocabulary (and, since M1-R, no rule-engine scores at all).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ruleEvaluate } from '../src/engine/coach'
import { CORRECT_ADVANCED, CORRECT_SIMPLE, HELD_OUT, MEANING_TEXTS, PAIRS, TUNING, type Case } from '../src/data/evalSet'

const errorsOf = (t: string) => ruleEvaluate(t, 'Free').errors.filter(e => e.severity === 'error')

// ── 1. Correct English: zero errors expected ──

test('no false corrections on correct simple English', () => {
  const fp = CORRECT_SIMPLE.flatMap(t => errorsOf(t).map(e => `${t} → ${e.tag}: ${e.original}`))
  assert.deepEqual(fp, [])
})

test('no false corrections on correct complex and advanced English', () => {
  const fp = CORRECT_ADVANCED.flatMap(t => errorsOf(t).map(e => `${t} → ${e.tag}: ${e.original}`))
  assert.deepEqual(fp, [])
})

test('a correct text is returned unchanged as the "corrected" version', () => {
  for (const t of [...CORRECT_SIMPLE, ...CORRECT_ADVANCED]) assert.equal(ruleEvaluate(t, 'Free').corrected.trim(), t.trim())
})

// ── 2. Learner errors ──
// Tuning set: Milestone 2 rules were added so that these are detected.
// Held-out set: written after the rules, never used to tune them. Its recall is the honest estimate.

const detects = ([t, tag]: Case) => errorsOf(t).some(e => e.tag === tag || (tag === 'preposition' && e.tag === 'redundancy') || (tag === 'redundancy' && e.tag === 'preposition'))

test('tuning set: every targeted learner error is detected with the right category', () => {
  const missed = TUNING.filter(c => !detects(c)).map(c => c[0])
  assert.deepEqual(missed, [])
})

test('held-out set: recall is measured honestly and must not regress', () => {
  const hit = HELD_OUT.filter(detects)
  const recall = hit.length / HELD_OUT.length
  console.log(`  held-out recall: ${hit.length}/${HELD_OUT.length} = ${Math.round(recall * 100)}%`)
  console.log(`  missed: ${HELD_OUT.filter(c => !detects(c)).map(c => `"${c[0]}"`).join(', ') || 'none'}`)
  assert.ok(recall >= 0.6, `held-out recall fell to ${Math.round(recall * 100)}%`)
})

// ── 3. Meaning preservation ──
const tokens = (s: string) => s.replace(/[.,;:!?]/g, ' ').split(/\s+/).filter(Boolean).map(w => w.toLowerCase())
function changedTokens(a: string, b: string) {
  const A = tokens(a), B = tokens(b)
  const dp = Array.from({ length: A.length + 1 }, () => new Array<number>(B.length + 1).fill(0))
  for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
  return Math.max(A.length, B.length) - dp[0][0]
}

test('corrections fix only the error: expected corrections match and few words change', () => {
  const problems: string[] = []
  for (const [t, , expected] of [...TUNING, ...HELD_OUT]) {
    const r = ruleEvaluate(t, 'Free')
    const n = r.errors.filter(e => e.severity === 'error').length
    if (expected && r.corrected !== expected) problems.push(`"${t}" → "${r.corrected}" (expected "${expected}")`)
    if (changedTokens(t, r.corrected) > Math.max(1, n) * 4) problems.push(`"${t}" → "${r.corrected}" changes too much`)
  }
  assert.deepEqual(problems, [])
})

test('corrections never change numbers, names or the writer\'s certainty', () => {
  for (const t of MEANING_TEXTS) {
    const c = ruleEvaluate(t, 'Free').corrected
    for (const keep of t.match(/\b(\d+|[A-Z][a-z]+|may|might|could)\b/g) ?? []) assert.ok(c.includes(keep), `"${keep}" lost in "${c}"`)
  }
})

test('the corrected text has no remaining errors of the kinds that were fixed', () => {
  for (const [t] of TUNING) {
    const r = ruleEvaluate(t, 'Free')
    const fixedTags = new Set(r.errors.filter(e => e.severity === 'error' && e.correction).map(e => e.tag))
    const left = errorsOf(r.corrected).filter(e => fixedTags.has(e.tag))
    assert.deepEqual(left.map(e => e.original), [], t)
  }
})

// ── 4. No reward for inflated vocabulary ──

test('the rule engine never produces a proficiency score (M1-R): no overall, no criterion scores', () => {
  for (const t of [...CORRECT_SIMPLE, ...CORRECT_ADVANCED, ...TUNING.map(c => c[0]), ...PAIRS.flat()]) {
    const r = ruleEvaluate(t, 'Essay')
    assert.equal(r.overall, null, t)
    assert.deepEqual(r.categories, {}, t)
    assert.equal(typeof r.detected.errors, 'number')
  }
})

test('inflated vocabulary is flagged as a suggestion and never rewarded', () => {
  for (const [plain, inflated] of PAIRS) {
    const p = ruleEvaluate(plain, 'Free'), x = ruleEvaluate(inflated, 'Free')
    assert.ok(x.errors.some(e => e.tag === 'inflated' && e.severity === 'suggestion'), `no inflated-word suggestion for "${inflated.slice(0, 40)}…"`)
    assert.ok(!p.errors.some(e => e.tag === 'inflated'), `plain text wrongly flagged: "${plain.slice(0, 40)}…"`)
  }
})

test('simple, correct English has no detected errors (not penalised for being simple)', () => {
  for (const t of CORRECT_SIMPLE) assert.equal(ruleEvaluate(t, 'Free').detected.errors, 0, t)
})

test('sample count meets the audit requirement (30+ diverse samples)', () => {
  assert.ok(CORRECT_SIMPLE.length + CORRECT_ADVANCED.length + TUNING.length + HELD_OUT.length + PAIRS.length * 2 >= 30)
})

// ── M10: extended evaluation set ──
import { AMBIGUOUS, SPELLING_VARIANTS, STYLE_VARIANTS } from '../src/data/evalSet'

test('British and American spellings are both accepted', () => {
  const fp = SPELLING_VARIANTS.flatMap(t => errorsOf(t).map(e => `${t} → ${e.tag}: ${e.original}`))
  assert.deepEqual(fp, [])
})

test('correct sentences in less common styles are not marked wrong', () => {
  const fp = STYLE_VARIANTS.flatMap(t => errorsOf(t).map(e => `${t} → ${e.tag}: ${e.original}`))
  assert.deepEqual(fp, [])
})

test('ambiguous but grammatical sentences are not marked wrong', () => {
  const fp = AMBIGUOUS.flatMap(t => errorsOf(t).map(e => `${t} → ${e.tag}: ${e.original}`))
  assert.deepEqual(fp, [])
})
