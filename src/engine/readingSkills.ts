// M5 reading-skill evidence. Accuracy per skill comes only from answer-keyed questions, first
// attempt per passage (a retake after seeing the answer does not count). Written responses are
// recorded as self-checked or AI-checked, never scored by length.
import type { UserState } from '../types'
import { READ_SKILLS, type ReadSkill } from '../data/readingCritical'
import { CRITICAL } from '../data/critical'
import { today } from '../store/store'

export function recordSkill(s: UserState, id: string, skill: ReadSkill, ok: boolean) {
  const r = (s.criticalDone[id] ??= { at: today(), skills: {} })
  if (!(skill in r.skills)) r.skills[skill] = ok
  r.at = today()
}
export function recordResponse(s: UserState, id: string, ok: boolean, by: 'self' | 'ai') {
  const r = (s.criticalDone[id] ??= { at: today(), skills: {} })
  r.response = { ok, by, at: today() }
}

export interface SkillStat { skill: ReadSkill; ok: number; total: number; pct: number | null }
/** Per-skill accuracy. A percentage is shown only from 3 answers upward. */
export function skillReport(s: UserState): SkillStat[] {
  return (Object.keys(READ_SKILLS) as ReadSkill[]).map(skill => {
    const xs = Object.values(s.criticalDone).map(r => r.skills[skill]).filter((x): x is boolean => typeof x === 'boolean')
    const ok = xs.filter(Boolean).length
    return { skill, ok, total: xs.length, pct: xs.length >= 3 ? Math.round((ok / xs.length) * 100) : null }
  })
}
/** The weakest skill with enough evidence, if any. */
export function weakestSkill(s: UserState) {
  return skillReport(s).filter(x => x.pct !== null).sort((a, b) => a.pct! - b.pct!)[0]
}
export const passagesDone = (s: UserState) => CRITICAL.filter(p => Object.keys(s.criticalDone[p.id]?.skills ?? {}).length === p.qs.length).length
