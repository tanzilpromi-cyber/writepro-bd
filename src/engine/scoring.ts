// Honest scoring rules (M1-R). A number shown to the learner as a score must come from:
//   • objective items (answer keys), • AI marking against the rubric, or
//   • the learner's own marking against the rubric, labelled "self-assessed".
// The rule engine contributes only counts of detected errors.
import type { CategoryKey } from './coach'
import type { FeedbackRecord } from '../types'

/** Criteria a learner marks when self-assessing a piece of writing. */
export const SELF_CRITERIA: [CategoryKey, string, string][] = [
  ['grammar', 'Grammar accuracy', 'ব্যাকরণগত নির্ভুলতা'],
  ['vocabulary', 'Vocabulary precision', 'শব্দচয়নের নির্ভুলতা'],
  ['structure', 'Sentence control', 'বাক্য গঠনে নিয়ন্ত্রণ'],
  ['organization', 'Organisation', 'সংগঠন'],
  ['coherence', 'Coherence and clarity', 'সংগতি ও স্পষ্টতা'],
  ['argument', 'Ideas and support', 'ভাবনা ও সমর্থন'],
]
/** Mid-point of each rubric band, top band first (matches rubric BANDS). */
export const BAND_POINTS = [95, 82, 67, 50, 25]

export function selfScore(bands: Record<string, number>) {
  const v = SELF_CRITERIA.map(([k]) => bands[k]).filter((b): b is number => typeof b === 'number')
  return v.length === SELF_CRITERIA.length ? Math.round(v.reduce((a, b) => a + BAND_POINTS[b], 0) / v.length) : null
}
export function selfCategories(bands: Record<string, number>) {
  return Object.fromEntries(SELF_CRITERIA.filter(([k]) => typeof bands[k] === 'number').map(([k]) => [k, BAND_POINTS[bands[k]]]))
}

/** Feedback records whose scores are real (AI-marked). Older rule-engine records are kept but not used as scores. */
export const scoredFeedback = (fb: FeedbackRecord[]) => fb.filter(f => f.engine === 'ai' && typeof f.overall === 'number')

/** Detected-error rate, available for every record: from the saved field or the saved error tags. */
export const errorRate = (f: FeedbackRecord) => f.errorsPer100 ?? (f.words ? Math.round((f.errorTags.length / f.words) * 1000) / 10 : 0)
