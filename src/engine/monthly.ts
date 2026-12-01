import type { VocabWord, LevelNum, MonthlyResult, Question, SkillScores, UserState, WritingBasis } from '../types'
import { selfCategories } from './scoring'
import { lessonById } from '../data'
import { VOCAB } from '../data/vocab'
import { PASSAGES } from '../data/reading'
import { mcq } from '../data/helpers'
import { levelFromScores } from '../data/assessment'
import { buildCurriculum, monthlyWritingTask, phaseOfMonth, TOTAL_DAYS } from './curriculum'
import { analyse } from './rules'
import type { CoachResult } from './coach'
import { lessonForTag } from './coach'
import { retention, vocabKey } from './learning'
import { localDate } from '../store/store'

/** What a month's unseen task can demonstrate. Early tasks cannot certify advanced writing. */
const LEVEL_CAP: LevelNum[] = [3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6]
const SENTENCE_TAGS = ['svo', 'clause', 'runon', 'fragment', 'transform', 'conjunction', 'voice', 'speech', 'conditional', 'relative', 'participle', 'parallel', 'variety']

function seeded(n: number) { let h = 2166136261 ^ (n * 97); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296 } }

export interface MonthlyExam { month: number; objective: Question[]; vocab: Question[]; passageId: string; writing: ReturnType<typeof monthlyWritingTask>; minutes: number }

export function buildMonthlyExam(s: UserState, month: number): MonthlyExam {
  const r = seeded(month)
  // Objective items from every lesson taught so far, weighted to this month.
  // Lessons come from the learner's own plan, so items never test something not yet taught.
  const plan = buildCurriculum(s.program?.track ?? 'Mixed')
  const lessonsIn = (from: number, to: number) => [...new Set(plan.slice(from - 1, to).flatMap(d => (d.focus && 'lesson' in d.focus && lessonById(d.focus.lesson)?.test.length ? [d.focus.lesson] : [])))]
  const lessonsSoFar = lessonsIn(1, Math.min(TOTAL_DAYS, month * 30))
  const thisMonth = lessonsIn((month - 1) * 30 + 1, Math.min(TOTAL_DAYS, month * 30))
  const pick = (ids: string[], n: number, taken: Set<string>) => {
    const pool = ids.flatMap(id => lessonById(id)?.test ?? []).filter(q => !taken.has(q.id))
    const out: Question[] = []
    for (let i = 0; i < 400 && out.length < n && pool.length; i++) { const q = pool[Math.floor(r() * pool.length)]; if (!taken.has(q.id)) { taken.add(q.id); out.push(q) } }
    return out
  }
  const taken = new Set<string>()
  const objective = [...pick(thisMonth, 6, taken), ...pick(lessonsSoFar, 6, taken)]
  // Vocabulary items from words the learner has studied (falls back to level-appropriate words).
  const studied = VOCAB.filter(w => s.vocab[vocabKey(w)])
  const vpool = (studied.length >= 5 ? studied : VOCAB.filter(w => w.level <= Math.min(6, Math.ceil(month / 2) + 1))).slice()
  const vocab: Question[] = []
  for (let i = 0; i < 5 && vpool.length; i++) {
    const w = vpool.splice(Math.floor(r() * vpool.length), 1)[0]
    // Same part of speech first; other words fill the set when too few share it (e.g. prepositions).
    const byWord = (a: VocabWord, b: VocabWord) => a.word.localeCompare(b.word)
    const others = [...VOCAB.filter(o => o.word !== w.word && o.pos === w.pos).sort(byWord), ...VOCAB.filter(o => o.word !== w.word && o.pos !== w.pos).sort(byWord)].slice(0, 3)
    vocab.push(mcq(`(Month ${month} exam) Which sentence uses "${w.word}" correctly and naturally?`, [w.example, ...others.map(o => o.example.replace(new RegExp(o.word.split(' ')[0], 'i'), w.word))], 0, `"${w.word}" means: ${w.def}`, `${w.word} = ${w.bn}`, 'word-choice'))
  }
  const passageId = `x${String(month).padStart(2, '0')}`
  const writing = monthlyWritingTask(month)
  return { month, objective, vocab, passageId, writing, minutes: 25 + writing.minutes }
}

export function examPassage(e: MonthlyExam) { return PASSAGES.find(p => p.id === e.passageId)! }

/** Objective-only components of a monthly exam (from answer keys), kept so the result can be
 *  recomputed when the writing is marked later (self-assessment or AI). */
export interface MonthlyItems { grammar: number; sentence: number; vocab: number; reading: number }

/** Combine objective items with the writing evidence that actually exists (M1-R). */
export function composeMonthly(items: MonthlyItems, basis: WritingBasis, cats: Partial<Record<string, number>>, overall: number | null, month: number, prev: LevelNum) {
  const has = (k: string) => basis !== 'pending' && typeof cats[k] === 'number'
  const mean = (ks: string[]) => { const v = ks.filter(has).map(k => cats[k] as number); return v.length ? Math.round(v.reduce((x, y) => x + y, 0) / v.length) : null }
  const scores: SkillScores = {
    grammar: Math.round(has('grammar') ? items.grammar * 0.6 + (cats.grammar as number) * 0.4 : items.grammar),
    sentence: Math.round(has('structure') ? items.sentence * 0.5 + (cats.structure as number) * 0.5 : items.sentence),
    vocabulary: Math.round(has('vocabulary') ? items.vocab * 0.7 + (cats.vocabulary as number) * 0.3 : items.vocab),
    paragraph: basis === 'pending' ? null : mean(['organization', 'coherence', 'cohesion']),
    reading: items.reading,
    essay: basis === 'pending' ? null : overall,
  }
  const computed = levelFromScores(scores, basis)
  const cap = LEVEL_CAP[month - 1]
  let level: LevelNum = Math.min(computed, cap) as LevelNum
  if (basis === 'ai') {
    // A task that cannot measure above `cap` must not demote a learner already proven above it if they performed at the cap.
    if (prev > cap && computed >= cap) level = prev
  } else {
    // Without independent marking, the result cannot lower a level already shown, and can raise it only up to the basis cap.
    level = Math.max(level, Math.min(prev, cap)) as LevelNum
  }
  return { scores, level, provisional: basis !== 'ai' }
}

export function scoreMonthly(s: UserState, e: MonthlyExam, answers: Record<string, boolean>, readingCorrect: number, ev: CoachResult, text: string): MonthlyResult {
  const obj = e.objective.map(q => ({ q, ok: !!answers[q.id] }))
  const gramItems = obj.filter(x => !x.q.tag || !SENTENCE_TAGS.includes(x.q.tag))
  const sentItems = obj.filter(x => x.q.tag && SENTENCE_TAGS.includes(x.q.tag))
  const pct = (xs: { ok: boolean }[]) => (xs.length ? Math.round((xs.filter(x => x.ok).length / xs.length) * 100) : null)
  const vocabPct = pct(e.vocab.map(q => ({ ok: !!answers[q.id] }))) ?? 0
  const ret = retention(s)
  const items: MonthlyItems = {
    grammar: pct(gramItems) ?? pct(obj) ?? 0,
    sentence: pct(sentItems) ?? pct(obj) ?? 0,
    vocab: Math.round(ret === null ? vocabPct : vocabPct * 0.7 + ret * 0.3),
    reading: Math.round((readingCorrect / 3) * 100),
  }
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  const basis: WritingBasis = ev.engine === 'ai' && ev.overall !== null ? 'ai' : 'pending'
  const prev = (s.program?.monthly.slice(-1)[0]?.level ?? s.assessment?.level ?? 1) as LevelNum
  const { scores, level, provisional } = composeMonthly(items, basis, ev.categories, ev.overall, e.month, prev)
  const a = analyse(text)
  const since = new Date(); since.setDate(since.getDate() - 30)
  const tagCounts: Record<string, number> = {}
  for (const m of s.mistakeLog) if (m.date >= localDate(since)) tagCounts[m.tag] = (tagCounts[m.tag] ?? 0) + 1
  for (const er of ev.errors) if (er.severity === 'error') tagCounts[er.tag] = (tagCounts[er.tag] ?? 0) + 1
  const topTags = Object.entries(tagCounts).sort((x, y) => y[1] - x[1]).slice(0, 3)
  const weakSkills = weakOf(scores)
  const next = Math.min(12, e.month + 1)
  const roadmap = [
    `Month ${next}: ${phaseOfMonth(next).title} — daily writing focus: ${phaseOfMonth(next).writingLabel.toLowerCase()}.`,
    ...weakSkills.map(k => `Extra daily time on ${SK[k]} (scored ${scores[k]}). The session planner will shift minutes toward it automatically.`),
    ...topTags.filter(([t]) => lessonForTag(t)).map(([t, n]) => `Remedial review: ${lessonForTag(t)!.area} (${n} errors this month) — lesson ${lessonById(lessonForTag(t)!.lesson)?.title ?? ''}.`),
    ...(basis === 'pending' ? ['Your writing has not been marked yet. Mark it yourself against the rubric on the report page (or with AI when available); until then your level is provisional.'] : []),
  ]
  return {
    month: e.month, date: new Date().toISOString(), scores, items, writingScore: basis === 'ai' ? ev.overall : null, writingCategories: basis === 'ai' ? (ev.categories as Record<string, number>) : {},
    writingBasis: basis, provisional, errorsPer100: ev.detected.per100,
    complexity: { avgLen: Math.round(a.avgLen * 10) / 10, complexShare: Math.round(a.complexShare * 100) / 100, transitions: a.transitions.length, words },
    level, engine: ev.engine, objective: { correct: obj.filter(x => x.ok).length + e.vocab.filter(q => answers[q.id]).length, total: obj.length + e.vocab.length },
    readingCorrect, weaknesses: [...weakSkills.map(k => SK[k]), ...topTags.map(([t]) => lessonForTag(t)?.area ?? t)], roadmap, writingText: text,
  }
}

const SK: Record<keyof SkillScores, string> = { grammar: 'grammar accuracy', sentence: 'sentence construction', vocabulary: 'vocabulary', paragraph: 'paragraph organisation', reading: 'reading and analysis', essay: 'overall writing quality' }
function weakOf(scores: SkillScores) {
  return (Object.keys(scores) as (keyof SkillScores)[]).filter(k => typeof scores[k] === 'number').sort((x, y) => (scores[x] as number) - (scores[y] as number)).filter(k => (scores[k] as number) < 75).slice(0, 3)
}

/** Apply the learner's self-assessment to a monthly result whose writing was not marked. */
export function applySelfMarkToMonthly(s: UserState, month: number, bands: Record<string, number>, score: number) {
  const list = s.program?.monthly ?? []
  const i = list.findIndex(m => m.month === month)
  if (i < 0) return
  const r = list[i]
  if (r.writingBasis === 'ai' || !r.items) return
  const prev = (list[i - 1]?.level ?? s.assessment?.level ?? 1) as LevelNum
  const cats = selfCategories(bands)
  const { scores, level, provisional } = composeMonthly(r.items, 'self', cats, score, month, prev)
  list[i] = { ...r, scores, level, provisional, writingBasis: 'self', writingScore: score, writingCategories: cats, selfBands: bands, weaknesses: [...weakOf(scores).map(k => SK[k]), ...r.weaknesses.filter(w => !Object.values(SK).includes(w))] }
}

export function baselineComplexity(s: UserState) {
  const t = s.assessment?.essayText
  if (!t) return null
  const a = analyse(t)
  return { avgLen: Math.round(a.avgLen * 10) / 10, complexShare: Math.round(a.complexShare * 100) / 100, transitions: a.transitions.length, words: a.words }
}
