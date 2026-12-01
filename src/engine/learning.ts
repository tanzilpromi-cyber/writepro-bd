import type { CardState, Lesson, LevelNum, Module, SkillScores, UserState, VocabWord } from '../types'
import { ESSAY_TOPICS } from '../data/topics'
import { ALL_LESSONS, MODULES } from '../data'
import { VOCAB } from '../data/vocab'
import { lessonForTag } from './coach'
import { localDate, today } from '../store/store'

// ───────────── Level ─────────────

/** Demonstrated level only: the latest monthly/final exam, else the baseline assessment.
 *  Completing lessons or spending time never promotes a learner. */
export function currentLevel(s: UserState): LevelNum {
  return s.program?.monthly.slice(-1)[0]?.level ?? s.assessment?.level ?? 1
}

// ───────────── Roadmap ─────────────

const SKILL_MODULES: Record<keyof SkillScores, string[]> = {
  sentence: ['m1'], grammar: ['m2'], vocabulary: ['m3'], paragraph: ['m4'], reading: ['m6'], essay: ['m5', 'm4'],
}

/** Module order personalised by goal and weaknesses. Foundations always come before essays. */
export function roadmap(s: UserState): Module[] {
  const weak = s.assessment?.weaknesses ?? []
  const level = s.assessment?.level ?? 1
  const weight: Record<string, number> = { m1: 10, m2: 20, m3: 30, m4: 40, m7: 45, m5: 50, m6: 60, m8: 70, m10: 80, m9: 90 }
  weak.forEach((w, i) => SKILL_MODULES[w].forEach(m => { weight[m] -= 12 - i * 3 }))
  if (s.goal === 'BCS') { weight.m7 -= 10; weight.m6 -= 8 }
  if (s.goal === 'Bank') { weight.m8 -= 18 }
  if (s.goal === 'IBA') { weight.m5 -= 8; weight.m3 -= 6 }
  if (level <= 2) { weight.m1 -= 30; weight.m2 -= 25 } // basics first
  return [...MODULES].sort((a, b) => weight[a.id] - weight[b.id])
}

export function moduleProgress(s: UserState, m: Module) {
  const done = m.lessons.filter(l => s.lessons[l.id]?.done).length
  return { done, total: m.lessons.length, pct: Math.round((done / m.lessons.length) * 100) }
}

/** Next lesson: fixes for frequent mistakes first, then the first unfinished lesson at an appropriate level. */
export function recommendedLesson(s: UserState): { lesson: Lesson; reason: string } | null {
  const level = currentLevel(s)
  const tags = Object.entries(s.mistakeTags).sort((a, b) => b[1] - a[1])
  for (const [tag, count] of tags) {
    if (count < 3) break
    const id = lessonForTag(tag)?.lesson
    const l = id ? ALL_LESSONS.find(x => x.id === id) : undefined
    if (l && (!s.lessons[l.id]?.done || (s.lessons[l.id]?.best ?? 0) < 80)) return { lesson: l, reason: `You have made ${count} ${lessonForTag(tag)!.area.toLowerCase()} mistakes. This lesson targets them.` }
  }
  for (const m of roadmap(s)) {
    const l = m.lessons.find(x => !s.lessons[x.id]?.done && x.level <= level + 1)
    if (l) return { lesson: l, reason: s.assessment ? `Next step in your roadmap (${m.title}).` : 'A good place to start.' }
  }
  const any = ALL_LESSONS.find(l => !s.lessons[l.id]?.done)
  return any ? { lesson: any, reason: 'Continue the curriculum.' } : null
}

// ───────────── Spaced repetition (SM-2, simplified) ─────────────

export const vocabKey = (w: VocabWord) => w.word

export function reviewCard(prev: CardState | undefined, grade: 0 | 3 | 4 | 5): CardState {
  const c: CardState = prev ? { ...prev } : { ease: 2.5, interval: 0, due: today(), reps: 0, lapses: 0, added: today() }
  if (grade < 3) { c.reps = 0; c.interval = 1; c.lapses += 1 }
  else {
    c.reps += 1
    c.interval = c.reps === 1 ? 1 : c.reps === 2 ? 3 : Math.round(c.interval * c.ease)
    if (grade === 5) c.interval = Math.round(c.interval * 1.3)
  }
  c.ease = Math.max(1.3, c.ease + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02)))
  const d = new Date(); d.setDate(d.getDate() + c.interval)
  c.due = localDate(d)
  return c
}

export function dueWords(s: UserState): VocabWord[] {
  const t = today()
  return VOCAB.filter(w => s.vocab[vocabKey(w)] && s.vocab[vocabKey(w)].due <= t)
}

export function newWords(s: UserState, n: number, level: LevelNum): VocabWord[] {
  // Common, useful words first; rare recognition-only words last; then nearest to the learner's level.
  return VOCAB.filter(w => !s.vocab[vocabKey(w)]).sort((a, b) => Number(!!a.rare) - Number(!!b.rare) || Math.abs(a.level - level) - Math.abs(b.level - level) || a.level - b.level).slice(0, n)
}

/** Share of reviewed words remembered at the last review (interval ≥ 3 days and few lapses). */
export function retention(s: UserState) {
  const cards = Object.values(s.vocab).filter(c => c.reps > 0 || c.lapses > 0)
  if (!cards.length) return null
  const kept = cards.filter(c => c.reps >= 2 && c.lapses <= c.reps).length
  return Math.round((kept / cards.length) * 100)
}

// ───────────── Bangla support adaptation ─────────────

export function recentAccuracy(s: UserState, days = 7) {
  const since = new Date(); since.setDate(since.getDate() - days)
  const recent = s.activity.filter(a => a.date >= localDate(since))
  const answered = recent.reduce((a, d) => a + d.answered, 0)
  const correct = recent.reduce((a, d) => a + d.correct, 0)
  return { answered, correct, pct: answered ? Math.round((correct / answered) * 100) : null }
}

/** Returns a reduced support mode if the learner is consistently strong (never increases automatically). */
export function suggestedSupport(s: UserState): UserState['support'] | null {
  const { answered, pct } = recentAccuracy(s)
  if (!s.supportAuto || pct === null || answered < 40) return null
  if (pct >= 85 && s.support === 'beginner') return 'intermediate'
  if (pct >= 88 && s.support === 'intermediate' && currentLevel(s) >= 4) return 'advanced'
  return null
}

export const essayTopicById = (id: string) => ESSAY_TOPICS.find(t => t.id === id)
