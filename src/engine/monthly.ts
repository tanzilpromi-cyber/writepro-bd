import type { LevelNum, MonthlyResult, Question, SkillScores, UserState } from '../types'
import { lessonById } from '../data'
import { VOCAB } from '../data/vocab'
import { PASSAGES } from '../data/reading'
import { mcq } from '../data/helpers'
import { levelFromScores } from '../data/assessment'
import { MONTH_FOCI, monthlyWritingTask, phaseOfMonth } from './curriculum'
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
  const lessonsSoFar = Object.entries(MONTH_FOCI).filter(([m]) => Number(m) <= Math.min(10, month)).flatMap(([, fs]) => fs.flatMap(f => ('lesson' in f ? [f.lesson] : [])))
  const thisMonth = (MONTH_FOCI[Math.min(10, month)] ?? []).flatMap(f => ('lesson' in f ? [f.lesson] : []))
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
    const others = VOCAB.filter(o => o.word !== w.word && o.pos === w.pos).sort((a, b) => a.word.localeCompare(b.word)).slice(0, 3)
    vocab.push(mcq(`(Month ${month} exam) Which sentence uses "${w.word}" correctly and naturally?`, [w.example, ...others.map(o => o.example.replace(new RegExp(o.word.split(' ')[0], 'i'), w.word))], 0, `"${w.word}" means: ${w.def}`, `${w.word} = ${w.bn}`, 'word-choice'))
  }
  const passageId = `x${String(month).padStart(2, '0')}`
  const writing = monthlyWritingTask(month)
  return { month, objective, vocab, passageId, writing, minutes: 25 + writing.minutes }
}

export function examPassage(e: MonthlyExam) { return PASSAGES.find(p => p.id === e.passageId)! }

export function scoreMonthly(s: UserState, e: MonthlyExam, answers: Record<string, boolean>, readingCorrect: number, ev: CoachResult, text: string): MonthlyResult {
  const obj = e.objective.map(q => ({ q, ok: !!answers[q.id] }))
  const gramItems = obj.filter(x => !x.q.tag || !SENTENCE_TAGS.includes(x.q.tag))
  const sentItems = obj.filter(x => x.q.tag && SENTENCE_TAGS.includes(x.q.tag))
  const pct = (xs: { ok: boolean }[]) => (xs.length ? Math.round((xs.filter(x => x.ok).length / xs.length) * 100) : null)
  const vocabPct = pct(e.vocab.map(q => ({ ok: !!answers[q.id] }))) ?? 0
  const ret = retention(s)
  const c = ev.categories
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  const lengthFactor = words >= e.writing.minWords ? 1 : Math.max(0.4, words / e.writing.minWords)
  const scores: SkillScores = {
    grammar: Math.round(((pct(gramItems) ?? pct(obj) ?? 0) * 0.6) + c.grammar * 0.4),
    sentence: Math.round(((pct(sentItems) ?? pct(obj) ?? 0) * 0.5) + c.structure * 0.5),
    vocabulary: Math.round(ret === null ? vocabPct * 0.7 + c.vocabulary * 0.3 : vocabPct * 0.5 + ret * 0.2 + c.vocabulary * 0.3),
    paragraph: Math.round(((c.organization + c.coherence + c.cohesion) / 3) * lengthFactor),
    reading: Math.round((readingCorrect / 3) * 100),
    essay: Math.round(ev.overall * lengthFactor),
  }
  const computed = levelFromScores(scores)
  const cap = LEVEL_CAP[e.month - 1]
  const prev = s.program?.monthly.slice(-1)[0]?.level ?? s.assessment?.level ?? 1
  let level: LevelNum = Math.min(computed, cap) as LevelNum
  // A task that cannot measure above `cap` must not demote a learner already proven above it if they performed at the cap.
  if (prev > cap && computed >= cap) level = prev
  const a = analyse(text)
  const weakSkills = (Object.keys(scores) as (keyof SkillScores)[]).sort((x, y) => scores[x] - scores[y]).filter(k => scores[k] < 75).slice(0, 3)
  const since = new Date(); since.setDate(since.getDate() - 30)
  const tagCounts: Record<string, number> = {}
  for (const m of s.mistakeLog) if (m.date >= localDate(since)) tagCounts[m.tag] = (tagCounts[m.tag] ?? 0) + 1
  for (const er of ev.errors) if (er.severity === 'error') tagCounts[er.tag] = (tagCounts[er.tag] ?? 0) + 1
  const topTags = Object.entries(tagCounts).sort((x, y) => y[1] - x[1]).slice(0, 3)
  const SK: Record<keyof SkillScores, string> = { grammar: 'grammar accuracy', sentence: 'sentence construction', vocabulary: 'vocabulary', paragraph: 'paragraph organisation', reading: 'reading and analysis', essay: 'overall writing quality' }
  const next = Math.min(12, e.month + 1)
  const roadmap = [
    `Month ${next}: ${phaseOfMonth(next).title} — daily writing focus: ${phaseOfMonth(next).writingLabel.toLowerCase()}.`,
    ...weakSkills.map(k => `Extra daily time on ${SK[k]} (scored ${scores[k]}). The session planner will shift minutes toward it automatically.`),
    ...topTags.filter(([t]) => lessonForTag(t)).map(([t, n]) => `Remedial review: ${lessonForTag(t)!.area} (${n} errors this month) — lesson ${lessonById(lessonForTag(t)!.lesson)?.title ?? ''}.`),
    a.complexShare < 0.25 && words > 40 ? 'Sentence variety: aim for at least one complex sentence in every three.' : 'Keep varying sentence structure; maintain at least one complex sentence in every three.',
  ]
  return {
    month: e.month, date: new Date().toISOString(), scores, writingScore: ev.overall, writingCategories: ev.categories,
    complexity: { avgLen: Math.round(a.avgLen * 10) / 10, complexShare: Math.round(a.complexShare * 100) / 100, transitions: a.transitions.length, words },
    level, engine: ev.engine, objective: { correct: obj.filter(x => x.ok).length + e.vocab.filter(q => answers[q.id]).length, total: obj.length + e.vocab.length },
    readingCorrect, weaknesses: [...weakSkills.map(k => SK[k]), ...topTags.map(([t]) => lessonForTag(t)?.area ?? t)], roadmap, writingText: text,
  }
}

export function baselineComplexity(s: UserState) {
  const t = s.assessment?.essayText
  if (!t) return null
  const a = analyse(t)
  return { avgLen: Math.round(a.avgLen * 10) / 10, complexShare: Math.round(a.complexShare * 100) / 100, transitions: a.transitions.length, words: a.words }
}
