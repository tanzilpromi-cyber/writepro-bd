// One Sentence Engineering Lab exercise, stage by stage (M3). Used on the Lab page and in the
// daily session. Checks are structural (see engine/labCheck); the model and the explanation of
// the change are shown after every stage, because a different version can be just as good.
import { useMemo, useState } from 'react'
import { useStore, logAnswers, logWords } from '../store/store'
import { BnNote, Pill, Section, wordCount } from './ui'
import { Icon } from './Icon'
import { AskClaude, bnInstruction } from './AiAssist'
import { OP_INFO, type LabExercise } from '../data/sentenceLab'
import { checkLab, type LabResult } from '../engine/labCheck'
import { currentLevel } from '../engine/learning'

interface Done { text: string; passed: boolean; attempts: number }

export function LabExerciseCard({ ex, onNext, onComplete, inSession = false }: {
  ex: LabExercise; onNext?: () => void
  /** Called once when the last stage is finished. `passed` = every stage passed its checks. */
  onComplete?: (passed: boolean, words: number) => void
  /** In a session the block records words and accuracy itself. */
  inSession?: boolean
}) {
  const { state, update } = useStore()
  const [stage, setStage] = useState(0)
  const [done, setDone] = useState<Done[]>([])
  const [text, setText] = useState('')
  const [result, setResult] = useState<LabResult | null>(null)
  const [attempts, setAttempts] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const info = OP_INFO[ex.op]
  const multi = ex.stages.length > 1
  const st = ex.stages[stage]
  const finished = done.length === ex.stages.length
  // Each stage builds on the learner's own previous version (or the model if they gave up).
  const previous = stage === 0 ? ex.base : (done[stage - 1].passed ? done[stage - 1].text : ex.stages[stage - 1].model)
  const idBase = `lab-${ex.id}`
  const liveWords = useMemo(() => wordCount(text), [text])

  function check() {
    const r = checkLab(text, previous, st.checks)
    setResult(r); setAttempts(a => a + 1)
    if (r.passed) setRevealed(true)
  }
  function giveUp() { setRevealed(true) }
  function advance() {
    const passed = !!result?.passed
    const d = [...done, { text: passed ? text : st.model, passed, attempts }]
    setDone(d)
    const errTags = result?.problems.filter(p => p.code === 'grammar').length ? ['grammar'] : []
    if (!inSession) update(s => { logWords(s, wordCount(text)); logAnswers(s, 1, passed ? 1 : 0, errTags) })
    if (d.length === ex.stages.length) {
      const allPassed = d.every(x => x.passed)
      update(s => { s.labDone[ex.id] = (s.labDone[ex.id] ?? 0) + 1 })
      onComplete?.(allPassed, d.reduce((a, x) => a + wordCount(x.text), 0))
    } else {
      setStage(stage + 1); setText(passed ? text : st.model); setResult(null); setAttempts(0); setRevealed(false)
    }
  }

  return (
    <Section>
      <div className="flex flex-wrap items-center gap-2">
        <Pill tone="navy">{info.label}</Pill>
        <span className="bn text-xs text-muted" lang="bn">{info.bn}</span>
        <Pill>Difficulty {ex.level}</Pill>
        {multi && <Pill>{ex.stages.length} stages</Pill>}
        {!inSession && state.labDone[ex.id] ? <Pill tone="good">Completed {state.labDone[ex.id]}×</Pill> : null}
      </div>

      <p className="mt-4 eyebrow">{ex.flawedBase ? 'Sentence to improve (the weakness is deliberate)' : 'Starting sentence'}</p>
      <p className="mt-1 rounded-md bg-sunken px-4 py-3 font-display text-xl italic">{ex.base}</p>

      {multi && (
        <ol className="mt-4 grid gap-2" aria-label="Stages">
          {ex.stages.map((s, i) => (
            <li key={i} className={`rounded-md border px-3 py-2 text-sm ${i === stage && !finished ? 'border-navy/50' : 'border-line'} ${i > stage ? 'opacity-60' : ''}`}>
              <div className="flex flex-wrap items-center gap-2"><b>{s.label}</b>{done[i] && <Pill tone={done[i].passed ? 'good' : 'warn'}>{done[i].passed ? 'checks passed' : 'model used'}</Pill>}</div>
              {done[i] && <p className="mt-1 font-display">{done[i].text}</p>}
            </li>
          ))}
        </ol>
      )}

      {!finished && (
        <div className="mt-4">
          {multi && stage > 0 && <p className="mb-2 text-sm text-muted">Build on this version: <span className="font-display text-ink">{previous}</span></p>}
          <p className="font-medium">{multi && <span className="text-muted">{st.label}: </span>}{st.instruction}</p>
          <textarea id={`${idBase}-${stage}`} aria-label={`Your version, ${multi ? st.label : info.label}`} className="input mt-3 min-h-[96px] font-display text-[1.05rem]" value={text}
            onChange={e => { setText(e.target.value); setResult(null) }} placeholder="Write your version…" disabled={revealed} />
          <div className="mt-1 text-xs text-muted tnum">{liveWords} words{st.checks.maxWords ? ` · limit ${st.checks.maxWords}` : ''}{st.checks.minWords ? ` · at least ${st.checks.minWords}` : ''}</div>
          {!revealed && (
            <div className="mt-3 flex flex-wrap gap-2">
              <button className="btn-primary" disabled={liveWords < 2} onClick={check}>Check my version</button>
              {attempts > 0 && <button className="btn-ghost" onClick={giveUp}>Show the model</button>}
              {onNext && stage === 0 && attempts === 0 && <button className="btn-quiet" onClick={onNext}>Skip <Icon name="chevron" size={15} /></button>}
            </div>
          )}

          {result && (
            <div role="status" className={`fade-in mt-4 rounded-md border px-3 py-2.5 text-sm ${result.passed ? 'border-good/30 bg-good/5' : 'border-warn/30 bg-warn/5'}`}>
              {result.passed
                ? <p><b>All checks passed.</b> Now compare your version with the model: a different version can be just as good.</p>
                : <><b>Not yet:</b><ul className="mt-1 grid gap-1.5">{result.problems.map((p, i) => <li key={i}>{p.msg.en}{p.detail && <span className="text-muted"> ({p.detail})</span>}<span className="bn block text-xs text-muted" lang="bn">{p.msg.bn}</span></li>)}</ul>
                  <p className="mt-2 text-xs text-muted">Revise and check again, or show the model.</p></>}
            </div>
          )}

          {revealed && (
            <div className="fade-in mt-4 grid gap-3">
              <div className="rounded-lg border border-navy/25 bg-navy-soft/40 p-4">
                <div className="eyebrow mb-1">One possible answer</div>
                <p className="font-display text-lg">{st.model}</p>
                <p className="mt-2 text-sm"><b>What changed and why: </b>{st.change.en}</p>
                <BnNote text={st.change.bn} />
              </div>
              <div><button className="btn-primary" onClick={advance}>{stage + 1 < ex.stages.length ? <>Next stage <Icon name="chevron" size={15} /></> : 'Finish this exercise'}</button></div>
            </div>
          )}
        </div>
      )}

      {finished && (
        <div className="fade-in mt-4 grid gap-3">
          <p className="text-sm">{done.every(d => d.passed) ? 'Every stage passed its checks.' : `${done.filter(d => d.passed).length} of ${done.length} stage(s) passed their checks; the model was used for the rest.`}</p>
          <AskClaude label="Ask Claude to assess my versions" prompt={() => `You are an English writing tutor for a Bangladeshi learner (level ${currentLevel(state)}). Exercise type: ${info.label}. Starting sentence: "${ex.base}". ${ex.stages.map((s, i) => `Stage ${i + 1} task: "${s.instruction}" Learner's version: "${done[i]?.passed ? done[i].text : '(gave up; used the model)'}".`).join(' ')} In under 150 words: for each version say whether it is grammatical, whether it does what the task asks without changing the meaning, and give one specific improvement. Do not just rewrite it. ${bnInstruction(state.support)}`} />
          {onNext && <div><button className="btn-primary" onClick={onNext}>Next exercise <Icon name="chevron" size={15} /></button></div>}
        </div>
      )}

      <p className="mt-4 text-xs text-muted">The automatic checks look only at things software can verify: the required structure, key meaning words, length, copied phrases and detectable grammar errors. They cannot judge style, so passing is not a score.</p>
    </Section>
  )
}
