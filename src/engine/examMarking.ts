import { EXAM_RUBRICS, type RubricId } from '../data/examRubrics'
import { aiJson, ruleEvaluate, type CoachResult, type WritingKind } from './coach'

export interface CriterionMark { name: string; marks: number; max: number; comment?: string }
export interface RubricMark { total: number; max: number; criteria: CriterionMark[]; feedback: string; engine: 'ai' | 'rule'; rule: CoachResult }

const round = (x: number) => Math.round(x * 2) / 2

/** Mark an exam answer against its exam-specific rubric with AI. Without AI the answer is left unmarked (total -1) for self-marking. */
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
    } catch { /* AI failed: leave unmarked for self-marking */ }
  }
  // No AI: the answer is not given marks. Marks for content, organisation and language need a
  // reader who understands the answer, so the learner self-marks against the criteria (M1-R).
  const errs = rule.errors.filter(e => e.severity === 'error')
  const lengthNote = opts.minWords && words < opts.minWords ? ` It is shorter than the ${opts.minWords}-word guidance (${words} words).` : opts.maxWords && words > opts.maxWords * 1.05 ? ` It is longer than the ${opts.maxWords}-word limit (${words} words).` : ''
  const criteria = rb.criteria.map(c => ({ name: c.name, max: round(c.share * opts.marks), marks: -1, comment: c.descriptor }))
  return { total: -1, max: opts.marks, criteria, engine: 'rule', rule,
    feedback: isBangla
      ? 'Bangla translations cannot be marked automatically without AI. Compare with the model answer and mark yourself against the criteria.'
      : `Not marked: without AI, nobody has read your answer for content, organisation or language, so no marks are given. The rule check found ${errs.length} detectable error(s)${errs.length ? ` (${[...new Set(errs.map(e => e.tag))].slice(0, 4).join(', ')})` : ''}.${lengthNote} Compare your answer with the model answer and award your own marks against each criterion; they will be labelled self-marked.` }
}
