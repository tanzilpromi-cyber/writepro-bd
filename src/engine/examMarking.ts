import { EXAM_RUBRICS, type RubricId } from '../data/examRubrics'
import { aiJson, ruleEvaluate, type CoachResult, type WritingKind } from './coach'

export interface CriterionMark { name: string; marks: number; max: number; comment?: string }
export interface RubricMark { total: number; max: number; criteria: CriterionMark[]; feedback: string; engine: 'ai' | 'rule'; rule: CoachResult }

const round = (x: number) => Math.round(x * 2) / 2

function formatScore(text: string, rubric: RubricId) {
  const t = text.toLowerCase()
  if (rubric === 'bcs-letter') return [/the editor/, /subject/, /publish/, /yours faithfully/].filter(r => r.test(t)).length / 4
  if (rubric === 'bank-report') return [/purpose|introduction/, /finding/, /conclusion/, /recommend/].filter(r => r.test(t)).length / 4
  return [/dear|to\b|the editor|subject/, /sincerely|faithfully|regards/].filter(r => r.test(t)).length / 2
}

/** Mark an exam answer against its exam-specific rubric. AI when available, else a rule-based estimate. */
export async function markByRubric(opts: { rubric: RubricId; marks: number; task: string; source?: string; answer: string; minWords?: number; maxWords?: number; kind: WritingKind; useAi: boolean; apiKey?: string }): Promise<RubricMark> {
  const rb = EXAM_RUBRICS[opts.rubric]
  const words = opts.answer.trim() ? opts.answer.trim().split(/\s+/).length : 0
  const rule = ruleEvaluate(opts.answer || '.', opts.kind)
  const isBangla = opts.rubric === 'bcs-translation-eb'
  if (opts.useAi && words > 0) {
    try {
      const r = await aiJson<{ criteria: { name: string; marks: number; comment: string }[]; feedback: string }>(`You are an experienced examiner marking a Bangladeshi competitive exam answer (${rb.title}, ${opts.marks} marks).
Mark strictly but fairly against these criteria (maximum marks in brackets). Do not penalise correct but simple English, and do not reward rare or showy vocabulary for its own sake: precise, natural word choice earns the marks. Award no marks for content the answer does not contain, whatever its length.${isBangla ? ' The answer is a Bangla translation: judge accuracy and natural standard Bangla.' : ''}
${rb.criteria.map(c => `- ${c.name} [${round(c.share * opts.marks)}]: ${c.descriptor}`).join('\n')}
Task: ${opts.task}
${opts.source ? `Source/passage:\n"""${opts.source}"""` : ''}
${opts.minWords || opts.maxWords ? `Word guidance: ${opts.minWords ?? ''}–${opts.maxWords ?? ''}. The candidate wrote ${words} words.` : ''}
Reply with only JSON: {"criteria":[{"name":"<criterion name exactly as above>","marks":<number, half marks allowed>,"comment":"<one sentence with a specific example from the answer>"}],"feedback":"<3-4 sentences: strengths, the main problem, the single most useful improvement>"}
Answer:
"""${opts.answer}"""`, opts.apiKey)
      const criteria = rb.criteria.map(c => {
        const max = round(c.share * opts.marks)
        const got = r.criteria?.find(x => x.name?.toLowerCase().startsWith(c.name.toLowerCase().slice(0, 12)))
        return { name: c.name, max, marks: Math.max(0, Math.min(max, round(Number(got?.marks) || 0))), comment: got?.comment }
      })
      return { total: round(criteria.reduce((a, c) => a + c.marks, 0)), max: opts.marks, criteria, feedback: String(r.feedback ?? ''), engine: 'ai', rule }
    } catch { /* fall back to rule estimate */ }
  }
  // Rule-based estimate: each criterion from the matching evaluation categories.
  const lengthOk = (!opts.minWords || words >= opts.minWords) && (!opts.maxWords || words <= opts.maxWords * 1.05)
  const lengthScore = !words ? 0 : lengthOk ? 1 : opts.minWords && words < opts.minWords ? Math.max(0.2, words / opts.minWords) : 0.5
  const criteria = rb.criteria.map(c => {
    const max = round(c.share * opts.marks)
    const vals = c.basis.map(b => b === 'length' ? lengthScore * 100 : b === 'format' ? formatScore(opts.answer, opts.rubric) * 100 : rule.categories[b])
    const pct = isBangla || !words ? 0 : vals.reduce((a, b) => a + b, 0) / vals.length / 100
    return { name: c.name, max, marks: round(pct * max) }
  })
  return { total: isBangla ? -1 : round(criteria.reduce((a, c) => a + c.marks, 0)), max: opts.marks, criteria, feedback: isBangla ? 'Bangla translations cannot be marked automatically without AI. Compare with the model and mark yourself.' : 'Rule-based estimate (not AI): grammar and structure are measured, but content and argument cannot be judged. Use AI marking for a reliable score.', engine: 'rule', rule }
}
