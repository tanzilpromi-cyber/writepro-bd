// M9: growth against the baseline, weakness trends and vocabulary-knowledge history.
// Rules (from M1-R): a change is reported only between results measured the same way. Answer-key
// skills are comparable with each other; writing scores are compared only when both were marked
// the same way (both AI, or both self-assessed). Error trends are rates of DETECTED errors, which
// say nothing about errors the checker cannot see.
import type { FeedbackRecord, LevelNum, SkillScores, UserState, WritingBasis } from '../types'
import { knowledgeReport } from './vocabKnowledge'
import { today } from '../store/store'

export const GROWTH_SKILLS: { key: keyof SkillScores; label: string; objective: boolean }[] = [
  { key: 'grammar', label: 'Grammar', objective: true },
  { key: 'sentence', label: 'Sentence construction', objective: true },
  { key: 'vocabulary', label: 'Vocabulary', objective: true },
  { key: 'reading', label: 'Reading', objective: true },
  { key: 'essay', label: 'Writing', objective: false },
]

export interface GrowthRow { key: keyof SkillScores; label: string; baseline: number | null; latest: number | null; change: number | null; basis: string; note?: string }
export interface Growth { baselineDate: string; latestDate: string | null; latestLabel: string | null; baselineLevel: LevelNum; latestLevel: LevelNum | null; rows: GrowthRow[] }

const basisOf = (b: WritingBasis | undefined, engine?: string): 'ai' | 'self' | 'pending' | 'estimate' => (b === 'ai' || (!b && engine === 'ai') ? 'ai' : b === 'self' ? 'self' : b === 'pending' ? 'pending' : 'estimate')
const BASIS_TEXT = { ai: 'AI-marked', self: 'self-assessed', pending: 'not marked', estimate: 'estimate from an earlier version' }

/** Growth from the placement assessment (baseline) to the latest monthly proficiency exam. */
export function growthReport(s: UserState): Growth | null {
  const a = s.assessment
  if (!a) return null
  const ms = [...(s.program?.monthly ?? [])].sort((x, y) => x.month - y.month)
  const m = ms.length ? ms[ms.length - 1] : undefined
  const rows: GrowthRow[] = GROWTH_SKILLS.map(sk => {
    const b = a.scores[sk.key], l = m ? m.scores[sk.key] : null
    if (sk.objective) {
      const change = b !== null && l !== null && l !== undefined ? l - b : null
      return { key: sk.key, label: sk.label, baseline: b, latest: l ?? null, change, basis: 'answer keys' }
    }
    const bb = basisOf(a.writingBasis), lb = m ? basisOf(m.writingBasis, m.engine) : null
    const comparable = b !== null && l !== null && l !== undefined && lb !== null && bb === lb && (bb === 'ai' || bb === 'self')
    const note = !m ? undefined : !comparable
      ? `Not compared: the baseline was ${BASIS_TEXT[bb]} and the latest was ${lb ? BASIS_TEXT[lb] : 'not taken'}. A change is shown only between results marked the same way.`
      : undefined
    return { key: sk.key, label: sk.label, baseline: b, latest: l ?? null, change: comparable ? l! - b! : null, basis: comparable ? BASIS_TEXT[bb] : 'mixed', note }
  })
  return { baselineDate: a.date, latestDate: m?.date ?? null, latestLabel: m ? `Month ${m.month} exam` : null, baselineLevel: a.level, latestLevel: m ? m.level : null, rows }
}

export type TrendStatus = 'improving' | 'persistent' | 'worse' | 'new' | 'resolved'
export interface WeaknessTrend { tag: string; early: number; recent: number; earlyCount: number; recentCount: number; status: TrendStatus }
export const MIN_WINDOW_WORDS = 300

/** Detected errors per 1,000 words for each error type, earlier writing against recent writing.
 *  The checked writing is split into two halves by word count; each half needs ≥ 300 words. */
export function weaknessTrends(feedback: FeedbackRecord[]): { trends: WeaknessTrend[]; earlyWords: number; recentWords: number } | null {
  const fb = feedback.filter(f => f.words >= 20).sort((x, y) => x.at.localeCompare(y.at))
  const total = fb.reduce((a, f) => a + f.words, 0)
  if (total < MIN_WINDOW_WORDS * 2) return null
  let acc = 0, split = fb.length
  for (let i = 0; i < fb.length; i++) { acc += fb[i].words; if (acc >= total / 2) { split = i + 1; break } }
  const early = fb.slice(0, split), recent = fb.slice(split)
  const words = (xs: FeedbackRecord[]) => xs.reduce((a, f) => a + f.words, 0)
  const ew = words(early), rw = words(recent)
  if (ew < MIN_WINDOW_WORDS || rw < MIN_WINDOW_WORDS) return null
  const counts = (xs: FeedbackRecord[]) => { const c: Record<string, number> = {}; for (const f of xs) for (const t of f.errorTags) if (t !== 'other' && t !== 'capital') c[t] = (c[t] ?? 0) + 1; return c }
  const ec = counts(early), rc = counts(recent)
  const per1000 = (n: number, w: number) => Math.round((n / w) * 10000) / 10
  const trends = [...new Set([...Object.keys(ec), ...Object.keys(rc)])].map(tag => {
    const e = per1000(ec[tag] ?? 0, ew), r = per1000(rc[tag] ?? 0, rw)
    const status: TrendStatus = !ec[tag] ? 'new' : !rc[tag] ? (ec[tag] >= 2 ? 'resolved' : 'improving') : r <= e * 0.6 ? 'improving' : r >= e * 1.4 ? 'worse' : 'persistent'
    return { tag, early: e, recent: r, earlyCount: ec[tag] ?? 0, recentCount: rc[tag] ?? 0, status }
  }).sort((x, y) => y.recent - x.recent || y.early - x.early)
  return { trends, earlyWords: ew, recentWords: rw }
}

export const TREND_LABEL: Record<TrendStatus, { en: string; tone: 'good' | 'warn' | 'bad' | 'neutral' }> = {
  improving: { en: 'Improving', tone: 'good' }, resolved: { en: 'No longer detected', tone: 'good' },
  persistent: { en: 'Persistent', tone: 'warn' }, worse: { en: 'More frequent', tone: 'bad' }, new: { en: 'New', tone: 'neutral' },
}

/** Counts of words at knowledge levels 1–4 (recognition, understanding, controlled use, productive use). */
export function vocabCounts(s: UserState): [number, number, number, number] {
  const c: [number, number, number, number] = [0, 0, 0, 0]
  for (const r of knowledgeReport(s).rows) if (r.level > 0) c[r.level - 1]++
  return c
}

/** Saves a vocabulary-knowledge snapshot at most once every 7 days, so growth can be shown later. */
export function recordVocabSnapshot(s: UserState, date = today()): boolean {
  const last = s.vocabHistory[s.vocabHistory.length - 1]
  if (last && (new Date(date).getTime() - new Date(last.date).getTime()) / 86_400_000 < 7) return false
  const counts = vocabCounts(s)
  if (!counts.some(Boolean) && !last) return false
  s.vocabHistory.push({ date, counts })
  if (s.vocabHistory.length > 60) s.vocabHistory = s.vocabHistory.slice(-60)
  return true
}
