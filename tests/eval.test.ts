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

const errorsOf = (t: string) => ruleEvaluate(t, 'Free').errors.filter(e => e.severity === 'error')

// ── 1. Correct English: zero errors expected ──
const CORRECT_SIMPLE = [
  'I live in Dhaka. My father works in a bank. Every morning he goes to the office by bus.',
  'Our school has a large library. Students read books there after class.',
  'Rice is the main food in Bangladesh. Farmers grow it in almost every district.',
  'Yesterday it rained heavily. The roads were flooded, so many people stayed at home.',
  'She wants to become a doctor because she likes helping people.',
  'There are many trees in our village. They give us shade in summer.',
  'My brother does not like tea. He drinks coffee every evening.',
  'Mobile phones help people stay in touch with their families.',
  'The exam will start at ten o\'clock. Please bring your admit card.',
  'Do you know where the post office is?',
  'Nowadays people are very busy.',
  'Finally the train arrived.',
]
const CORRECT_ADVANCED = [
  'Although remittances have risen steadily, they cannot replace domestic investment as a source of long-term growth.',
  'The policy, however, depends on whether local governments have the capacity to implement it.',
  'What the country needs is not more degrees but skills that employers actually value.',
  'Not only did exports recover, but imports also rose sharply in the second quarter.',
  'Had the embankment been repaired before the monsoon, the damage would have been far smaller.',
  'Students who attend classes regularly tend to perform better, although attendance alone does not explain the difference.',
  'Dear Sir,\nI am writing to request a copy of my transcript for a scholarship application.\nYours faithfully,\nRahim Uddin',
  'The data suggest that the scheme may reduce dropout rates, but more evidence is needed.',
  'Each of the officers has submitted a report.',
  'The committee has approved the budget, which will be published next week.',
  'Even where enrolment has risen, however, rural schools often lack enough trained teachers.',
  'If prices keep rising, poor families will cut spending on food.',
  'The news is encouraging: exports rose by 12 percent in the first quarter.',
  'Wood is used to make paper, and bamboo is used to build low-cost houses.',
]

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
type Case = [text: string, tag: string, expected?: string]
// Tuning set: Milestone 2 rules were added so that these are detected.
const TUNING: Case[] = [
  ['My brother go to school every day.', 'sva', 'My brother goes to school every day.'],
  ['She don\'t like vegetables.', 'sva', 'She doesn\'t like vegetables.'],
  ['He is a honest man.', 'article', 'He is an honest man.'],
  ['I have many informations about the job.', 'countable'],
  ['We discussed about the problem.', 'preposition', 'We discussed the problem.'],
  ['Although he was ill, but he came to the office.', 'conjunction', 'Although he was ill, he came to the office.'],
  ['The prices are increasing day by day, people are suffering.', 'runon'],
  ['Yesterday I go to the market.', 'tense', 'Yesterday I went to the market.'],
  ['He did not went to school.', 'verbform', 'He did not go to school.'],
  ['I am agree with you.', 'verbform', 'I agree with you.'],
  ['Each of the students have a book.', 'sva', 'Each of the students has a book.'],
  ['Students should to read newspapers.', 'modal', 'Students should read newspapers.'],
  ['i live in dhaka.', 'capital', 'I live in Dhaka.'],
  ['The meeting will held tomorrow.', 'verbform'],
  ['He has been working here since five years.', 'tense', 'He has been working here for five years.'],
  ['She is more cleverer than her sister.', 'comparative', 'She is cleverer than her sister.'],
  ['I am looking forward to meet you.', 'gerund', 'I am looking forward to meeting you.'],
  ['Despite of the rain, we went out.', 'preposition', 'Despite the rain, we went out.'],
  ['He gave me an advice.', 'countable', 'He gave me a piece of advice.'],
  ['The news are good.', 'sva', 'The news is good.'],
]
// Held-out set: written after the rules, never used to tune them. Its recall is the honest estimate.
const HELD_OUT: Case[] = [
  ['My mother cook rice every day.', 'sva'],
  ['They was very happy with the result.', 'sva'],
  ['It do not work properly.', 'sva'],
  ['Neither of the reports were complete.', 'sva'],
  ['We can able to finish the work today.', 'modal'],
  ['I have a little informations about this.', 'countable'],
  ['Last year we visit Cox\'s Bazar.', 'tense'],
  ['She must to submit the form by Monday.', 'modal'],
  ['He is the most strongest player in the team.', 'comparative'],
  ['Many students are living here since 2019.', 'tense'],
  ['Every students must bring a pen.', 'countable'],
  ['The children is playing in the field.', 'sva'],
  ['One of the reason is poverty.', 'countable'],
  ['I will went there tomorrow.', 'verbform'],
  ['We are looking forward to see the results.', 'gerund'],
  ['He returned back home after the exam.', 'redundancy'],
  ['The goverment should act quickly.', 'spelling'],
  ['Prices rose sharply, people could not afford rice.', 'runon'],
  ['She explained me the problem.', 'preposition'],
  ['He married with a doctor last year.', 'preposition'],
]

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
  const texts = [
    'In 2023 Rahim go to Sylhet with 3 friends and they was happy.',
    'The report may show that 45 percent of students doesn\'t have internet.',
    'Karim said that the project might to finish by June.',
  ]
  for (const t of texts) {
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
const PAIRS: [plain: string, inflated: string][] = [
  ['Many people in Dhaka use buses every day. The buses are crowded, so the city needs more of them.', 'A plethora of individuals in Dhaka utilise omnibuses on a quotidian basis. The omnibuses are congested, so the metropolis necessitates a proliferation of them.'],
  ['The government should improve rural roads because farmers need to reach markets quickly.', 'The governmental apparatus ought to ameliorate rural thoroughfares inasmuch as agriculturalists necessitate expeditious access to marketplaces.'],
  ['Prices rose sharply last year, and poor families suffered most.', 'Prices escalated precipitously in the antecedent year, and impecunious households were disproportionately afflicted.'],
  // Pairs keep the same sentence structure and length so that only the vocabulary differs.
  ['Education is essential for the development of the country. It gives people useful skills and helps them get better jobs.', 'Education is of paramount significance for the facilitation of national development. It confers competencies upon individuals and facilitates their acquisition of superior employment.'],
]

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
