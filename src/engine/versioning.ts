// Curriculum versioning (M1-R, P0-3). The 365-day plan is generated from code, so changing the
// curriculum changes what a given day contains. To protect learners already in the program:
//   1. every session saves a snapshot of what that day taught, so history stays accurate;
//   2. each program records the curriculum version it is following;
//   3. when the version changes, lessons the new plan places before today that the learner has
//      not met are scheduled as catch-up, and the change is logged and shown to the learner.
// Nothing already done is deleted or re-dated.
import type { DayPlan } from './curriculum'
import type { SessionSnapshot, UserState } from '../types'
import { curriculumFor, taughtLessons } from './adaptive'
import { lessonById } from '../data'
import { today } from '../store/store'

/** Bump whenever MONTH_FOCI, phases or day types change in a way that moves lessons between days.
 *  History: 1 = Release 3 order; 2 = Milestone 2 reorder (foundations first, Module 10);
 *  3 = M2 of the transformation project: eight phases by day range, spans, 11 new lessons;
 *  4 = six vocabulary-for-writing lessons (m3-l04 to m3-l09) placed in phases 4–6. */
export const CURRICULUM_VERSION = 4

export function sessionSnapshot(plan: DayPlan): SessionSnapshot {
  const f = plan.focus
  return { v: CURRICULUM_VERSION, type: plan.type, stage: plan.phase.stage, focusTitle: plan.focusTitle, focusId: f && 'lesson' in f ? f.lesson : undefined, prompt: plan.writing.prompt }
}

/** Lessons the learner has met: from day snapshots, and from any recorded mastery evidence. */
export function metLessons(s: UserState): Set<string> {
  const met = new Set<string>()
  for (const r of Object.values(s.program?.sessions ?? {})) if (r.snapshot?.focusId) met.add(r.snapshot.focusId)
  for (const [id, m] of Object.entries(s.mastery ?? {})) if (m.r.length) met.add(id)
  return met
}

/** Bring a program onto the current curriculum version. Mutates and returns the change made, if any. */
export function reconcileCurriculum(s: UserState) {
  const p = s.program
  if (!p) return null
  const from = p.contentVersion ?? CURRICULUM_VERSION
  if (from >= CURRICULUM_VERSION) { p.contentVersion = CURRICULUM_VERSION; return null }
  const met = metLessons(s)
  const added = taughtLessons(s, p.day - 1).filter(id => !met.has(id) && lessonById(id))
  const upcoming = curriculumFor(s).slice(p.day - 1).flatMap(d => (d.focus && 'lesson' in d.focus ? [d.focus.lesson] : []))
  const alreadyMet = [...new Set(upcoming.filter(id => met.has(id)))]
  p.catchUp = [...new Set([...(p.catchUp ?? []), ...added])]
  const change = { from, to: CURRICULUM_VERSION, day: p.day, date: today(), added, alreadyMet }
  p.versionLog = [...(p.versionLog ?? []), change]
  p.contentVersion = CURRICULUM_VERSION
  return change
}
