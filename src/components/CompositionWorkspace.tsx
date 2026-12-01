// M6 writing-process workspace. Shows every saved stage, carries earlier work forward (the outline
// while drafting, the draft while evaluating, the revision while proofreading) and opens only the
// first unsaved stage, so the stages are completed in order. Used by the daily plan (one or two
// stages per day) and by the free Composition page (all stages).
import { useState } from 'react'
import { useStore, logWords, today } from '../store/store'
import { BnNote, Pill, Section, wordCount } from './ui'
import { useAiAvailable } from './AiAssist'
import { aiJson } from '../engine/coach'
import { DAY_STEPS, STAGES, STAGE_INFO, canSave, detectedErrors, evaluationPoints, nextStage, projectKey, saveStage, stageMinWords, startingText } from '../engine/composition'
import type { CompStage, EssayTopic } from '../types'

export function CompositionWorkspace({ topic, week, day, onDayDone }: {
  topic: EssayTopic
  /** Plan mode: the composition week and the weekday step (1–6). Omit both for free mode. */
  week?: number; day?: number
  /** Plan mode: called once when today's step is complete, with the text to record for feedback. */
  onDayDone?: (text: string) => void
}) {
  const { state, update } = useStore()
  const ai = useAiAvailable()
  const p = state.compositions[projectKey(topic.id, week)]
  const step = day ? DAY_STEPS[(day - 1) % 6] : undefined
  const lastToday = step ? step.stages[step.stages.length - 1] : 'submit'
  const current: CompStage | null = p ? nextStage(p) : 'brainstorm'
  const reachable = current !== null && STAGES.indexOf(current) <= STAGES.indexOf(lastToday)
  const fullWords = stageMinWords(topic, 'draft')
  const draftGoal = step?.draftTarget && step.draftTarget < 1 ? Math.round(fullWords * step.draftTarget) : fullWords
  const partialDraftDay = !!step?.draftTarget && step.draftTarget < 1
  const dayDone = !!p && (partialDraftDay ? !!p.stages.draft || wordCount(p.draftWork ?? '') >= draftGoal : !!p.stages[lastToday])
  const [text, setText] = useState(() => (p && current ? startingText(p, current) : ''))
  const [shownFor, setShownFor] = useState<CompStage | null>(current)
  const [checks, setChecks] = useState<boolean[]>([])
  const [weakest, setWeakest] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [ideas, setIdeas] = useState(false)
  const [aiBusy, setAiBusy] = useState(false)
  const [aiComment, setAiComment] = useState<string | null>(null)
  const points = evaluationPoints(topic)
  // When the current stage changes (after a save), load the text it starts from.
  if (current !== shownFor) { setShownFor(current); setText(p && current ? startingText(p, current) : ''); setMsg(null) }

  // Validate and build the new project state first; the store update then only stores it.
  function commit(stage: CompStage, body: string, extra?: Parameters<typeof saveStage>[3]) {
    const proj = structuredClone(p ?? { id: projectKey(topic.id, week), topicId: topic.id, week, createdAt: today(), stages: {} })
    const err = saveStage(proj, stage, body, extra)
    setMsg(err)
    if (err) return
    update(s => { s.compositions[proj.id] = proj; logWords(s, stage === 'evaluate' || stage === 'submit' ? 0 : wordCount(body)) })
    if (stage === lastToday) onDayDone?.(body)
  }
  function saveDraftProgress() {
    const proj = structuredClone(p ?? { id: projectKey(topic.id, week), topicId: topic.id, week, createdAt: today(), stages: {} })
    proj.draftWork = text
    update(s => { s.compositions[proj.id] = proj })
    if (wordCount(text) >= draftGoal) onDayDone?.(text)
    else setMsg(`Saved. Today's target is about ${draftGoal} words in total; you have ${wordCount(text)}.`)
  }
  async function aiCheck() {
    if (!p?.stages.draft) return
    setAiBusy(true)
    try {
      const r = await aiJson<{ met: boolean[]; comment: string }>([
        'You are checking a learner\'s draft against specific points. Judge each point as met or not; ignore length and do not reward difficult vocabulary.',
        `Task: ${topic.title} (${topic.type}).`, topic.source ? `Source: """${topic.source}"""` : '', `Draft: """${p.stages.draft.text}"""`,
        'Points:', ...points.map((x, i) => `${i + 1}. ${x.en}`),
        `Reply with only JSON: {"met": [${points.map(() => 'true|false').join(', ')}], "comment": "<two sentences: the strongest feature and the most important thing to revise>"}`,
      ].filter(Boolean).join('\n'), state.apiKey)
      setChecks(points.map((_, i) => !!r.met?.[i])); setAiComment(String(r.comment ?? ''))
    } catch { setAiComment(null) }
    setAiBusy(false)
  }

  const words = wordCount(text)
  const editorStage = current && reachable && ['brainstorm', 'outline', 'draft', 'revise', 'proofread'].includes(current)
  const min = current ? (current === 'draft' && partialDraftDay ? draftGoal : stageMinWords(topic, current)) : 0
  const errs = current === 'proofread' ? detectedErrors(text) : []

  return (
    <div className="grid gap-4">
      <Section title={topic.title} right={<div className="flex flex-wrap gap-1.5"><Pill tone="navy">{topic.type}</Pill>{step && <Pill>Step {day} of 6: {step.label}</Pill>}</div>}>
        <ol className="flex flex-wrap gap-1.5" aria-label="Writing process stages">
          {STAGES.map((s, i) => {
            const done = !!p?.stages[s], cur = s === current
            return <li key={s} className={`rounded-md border px-2.5 py-1 text-xs ${done ? 'border-good/40 bg-good/10' : cur ? 'border-navy bg-navy-soft font-semibold' : 'border-line text-muted'}`} aria-current={cur ? 'step' : undefined}>{i + 1}. {STAGE_INFO[s].en}{done ? ' ✓' : ''}</li>
          })}
        </ol>
        {topic.source && <pre className="mt-3 whitespace-pre-wrap rounded-md bg-sunken px-3 py-2 font-display text-[0.98rem]">{topic.source}</pre>}
        {topic.angles && (current === 'brainstorm' || current === 'outline') && (
          <div className="mt-3 text-sm">{ideas ? <ul className="list-disc pl-5 text-muted">{topic.angles.map(a => <li key={a}>{a}</li>)}</ul>
            : <button className="text-navy hover:underline" onClick={() => setIdeas(true)}>Show ideas to consider (after you have tried on your own)</button>}</div>
        )}
      </Section>

      {p && STAGES.filter(s => p.stages[s] && s !== 'submit').map(s => (
        <details key={s} className="rounded-lg border border-line px-4 py-2" open={(s === 'outline' && current === 'draft') || (s === 'evaluate' && current === 'revise')}>
          <summary className="cursor-pointer text-sm font-semibold">{STAGE_INFO[s].en} <span className="font-normal text-muted">· saved {p.stages[s]!.at}</span></summary>
          {s === 'evaluate' && p.evaluation
            ? <div className="mt-2 text-sm"><p>{p.evaluation.checks.filter(Boolean).length} of {points.length} points met ({p.evaluation.by === 'ai' ? 'AI check' : 'self-check'}). Weakest part: <i>{p.evaluation.weakest}</i></p>{p.evaluation.comment && <p className="mt-1 text-muted">{p.evaluation.comment}</p>}</div>
            : <p className="mt-2 whitespace-pre-wrap font-display text-[0.98rem]">{p.stages[s]!.text}</p>}
        </details>
      ))}

      {current === null && p && (
        <Section title="Submitted">
          <p className="text-sm">Submitted on {p.submittedAt}. Detectable errors before proofreading: <b className="tnum">{p.errorsBefore ?? 0}</b>, after: <b className="tnum">{p.errorsAfter ?? 0}</b> (the rule engine finds only some kinds of error).</p>
          <p className="mt-2 whitespace-pre-wrap font-display">{p.stages.submit?.text}</p>
        </Section>
      )}

      {current && !reachable && dayDone && <p role="status" className="rounded-md border border-good/30 bg-good/5 px-3 py-2 text-sm">Today's step is complete. The next stage ({STAGE_INFO[current].en}) opens in the next session.</p>}

      {current && reachable && (
        <Section title={`Stage ${STAGES.indexOf(current) + 1}: ${STAGE_INFO[current].en}`}>
          <p className="text-sm">{STAGE_INFO[current].task.en}</p><BnNote text={STAGE_INFO[current].task.bn} />
          {current === 'draft' && partialDraftDay && <p className="mt-1 text-sm text-muted">Today: {step!.label.toLowerCase()} — about {draftGoal} words in total so far.</p>}

          {editorStage && (
            <>
              <textarea id={`comp-${current}`} aria-label={STAGE_INFO[current].en} className="input mt-3 min-h-[220px] font-display text-[1.04rem] leading-[1.75]" value={text}
                onChange={e => { setText(e.target.value); setMsg(null) }} onPaste={e => e.preventDefault()} placeholder={current === 'outline' ? 'Thesis: …\nIntroduction: …\nBody 1: …' : ''} />
              <div className="mt-1 text-xs text-muted tnum">{words} words{min ? ` · at least ${min}` : ''}</div>
              {current === 'proofread' && (
                <div className="mt-2 text-sm">{errs.length ? <><b>Detected errors ({errs.length}):</b><ul className="mt-1 grid gap-1">{errs.slice(0, 12).map(e => <li key={e.id}><span className="line-through">{e.original}</span>{e.replacement && <> → <b>{e.replacement}</b></>} — {e.explain.en}</li>)}</ul></>
                  : <p className="text-good">No detectable errors. Read once more for errors the checker cannot find.</p>}</div>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                {current === 'draft' && partialDraftDay && !p?.stages.draft
                  ? <button className="btn-primary" disabled={words < 20} onClick={saveDraftProgress}>Save today's draft</button>
                  : <button className="btn-primary" disabled={words < min} onClick={() => commit(current, text)}>Save {STAGE_INFO[current].en.toLowerCase()}</button>}
              </div>
            </>
          )}

          {current === 'evaluate' && (
            <div className="mt-3 grid gap-3 text-sm">
              <ul className="grid gap-1.5">{points.map((x, i) => <li key={i}><label className="flex gap-2"><input type="checkbox" className="mt-1" checked={!!checks[i]} onChange={e => setChecks(c => { const n = [...c]; n[i] = e.target.checked; return n })} /><span>{x.en}<span className="bn block text-xs text-muted" lang="bn">{x.bn}</span></span></label></li>)}</ul>
              {ai.available && <div><button className="btn-ghost" disabled={aiBusy} onClick={aiCheck}>{aiBusy ? 'Checking…' : 'Check the points with AI'}</button>{aiComment && <p className="mt-1 text-muted">{aiComment}</p>}</div>}
              <label className="grid gap-1"><span className="font-medium">The weakest part of my draft is…</span><input id="comp-weakest" className="input" value={weakest} onChange={e => setWeakest(e.target.value)} placeholder="e.g. body paragraph 2 has no specific example" /></label>
              <div><button className="btn-primary" disabled={weakest.trim().split(/\s+/).length < 3} onClick={() => commit('evaluate', weakest, { evaluation: { checks: points.map((_, i) => !!checks[i]), weakest, by: aiComment ? 'ai' : 'self', comment: aiComment ?? undefined } })}>Save evaluation</button></div>
            </div>
          )}

          {current === 'submit' && p && (
            <div className="mt-3 grid gap-2 text-sm">
              <p className="whitespace-pre-wrap rounded-md bg-sunken px-3 py-2 font-display text-[1rem]">{p.stages.proofread?.text}</p>
              <div><button className="btn-primary" onClick={() => commit('submit', p.stages.proofread?.text ?? '')}>Submit final version</button></div>
            </div>
          )}
          {msg && <p role="status" className="mt-2 text-sm text-warn">{msg}</p>}
          {current && !canSave(p ?? { id: '', topicId: '', createdAt: '', stages: {} }, current) && <p className="mt-2 text-sm text-warn">Earlier stages are missing.</p>}
        </Section>
      )}
    </div>
  )
}
