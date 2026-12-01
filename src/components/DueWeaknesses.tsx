// M7 step 8 follow-up: weaknesses whose spaced review is due, each with a new answer-keyed exercise.
import { useMemo, useState } from 'react'
import { useStore } from '../store/store'
import { QuestionCard, Section } from './ui'
import { lessonForTag } from '../engine/coach'
import { dueWeaknesses, scheduleWeakness, transferExercise } from '../engine/revision'

export function DueWeaknesses() {
  const { state, update } = useStore()
  const due = useMemo(() => dueWeaknesses(state), []) // eslint-disable-line react-hooks/exhaustive-deps
  const [done, setDone] = useState<Record<string, boolean>>({})
  const items = due.map((t, i) => ({ t, q: transferExercise(t, Object.keys(state.weaknessReview[t] ?? {}).length + (state.weaknessReview[t]?.reps ?? 0) + i * 7) })).filter(x => x.q)
  if (!items.length) return null
  return (
    <Section title="Weaknesses due for review" className="mb-5">
      <p className="mb-3 text-sm text-muted">These come from your earlier revision loops. A correct answer schedules the weakness further ahead; a wrong one brings it back soon.</p>
      <div className="grid gap-3">{items.map((x, i) => (
        <div key={x.t}><p className="mb-1 text-sm font-semibold">{lessonForTag(x.t)?.area ?? x.t}{done[x.t] !== undefined && <span className={done[x.t] ? ' text-good' : ' text-warn'}> · {done[x.t] ? 'scheduled further ahead' : 'comes back soon'}</span>}</p>
          <QuestionCard q={x.q!} index={i} compact onResult={ok => { if (x.t in done) return; setDone(d => ({ ...d, [x.t]: ok })); update(s => scheduleWeakness(s, x.t, ok)) }} /></div>
      ))}</div>
    </Section>
  )
}
