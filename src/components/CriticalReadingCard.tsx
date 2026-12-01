// One Critical Reading passage (M5): the text, seven answer-keyed skill questions (each answer
// shows the line of the passage that supports it), and an open written response checked against
// a model answer and a self-check list, or by AI when available. Never marked by length.
import { useMemo, useState } from 'react'
import { useStore, logWords } from '../store/store'
import { BnNote, Pill, Section, wordCount } from './ui'
import { useAiAvailable } from './AiAssist'
import { aiJson } from '../engine/coach'
import { copiedRun } from '../engine/labCheck'
import { READ_SKILLS, type CPassage, type CQ } from '../data/readingCritical'
import { recordResponse, recordSkill } from '../engine/readingSkills'

function SkillQuestion({ q, index, onAnswer, passageId }: { q: CQ; index: number; passageId: string; onAnswer: (ok: boolean) => void }) {
  const [picked, setPicked] = useState<number | null>(null)
  const info = READ_SKILLS[q.skill]
  const right = picked === q.q.answer
  return (
    <div className="rounded-lg border border-line p-4" data-q={`${passageId}-${q.skill}`}>
      <div className="mb-2 flex flex-wrap items-center gap-2"><span className="text-xs tnum text-muted">{index + 1}.</span><Pill tone="navy">{info.en}</Pill><span className="bn text-xs text-muted" lang="bn">{info.bn}</span></div>
      <p className="font-medium">{q.q.prompt}</p>
      <div className="mt-3 grid gap-2" role="group" aria-label={`${info.en} question`}>
        {q.q.options.map((o, i) => {
          const cls = picked === null ? 'hover:border-navy/50' : i === q.q.answer ? 'border-good bg-good/10' : i === picked ? 'border-bad bg-bad/10' : 'opacity-70'
          return <button key={i} disabled={picked !== null} onClick={() => { setPicked(i); onAnswer(i === q.q.answer) }} className={`rounded-md border border-line px-3 py-2 text-left text-sm ${cls}`}>{o}</button>
        })}
      </div>
      {picked !== null && (
        <div role="status" className="fade-in mt-3 grid gap-1.5 text-sm">
          <p><b className={right ? 'text-good' : 'text-bad'}>{right ? 'Correct.' : 'Not quite.'}</b> {q.q.explain.en}</p>
          <BnNote text={q.q.explain.bn} />
          <p className="rounded-md bg-sunken px-3 py-2"><span className="eyebrow mr-1">Evidence in the passage</span><span className="font-display italic">“{q.ev}”</span></p>
          {!right && <p className="text-muted"><b>How to answer {info.en.toLowerCase()} questions:</b> {info.how.en}</p>}
        </div>
      )}
    </div>
  )
}

export function CriticalReadingCard({ p, mode = 'full', onQuestion, onResponse }: {
  p: CPassage
  /** 'questions' = text + skill questions; 'response' = text + written response; 'full' = both. */
  mode?: 'questions' | 'response' | 'full'
  onQuestion?: (ok: boolean, answered: number) => void
  onResponse?: (ok: boolean, by: 'self' | 'ai') => void
}) {
  const { state, update } = useStore()
  const ai = useAiAvailable()
  const [answered, setAnswered] = useState(0)
  const [text, setText] = useState('')
  const [shown, setShown] = useState(false)
  const [checks, setChecks] = useState<boolean[]>([])
  const [marked, setMarked] = useState<null | { ok: boolean; by: 'self' | 'ai'; comment?: string }>(null)
  const [aiBusy, setAiBusy] = useState(false)
  const words = wordCount(text)
  const copied = useMemo(() => (shown ? copiedRun(text, p.text, 6) : null), [shown, text, p.text])
  const showQs = mode !== 'response', showResp = mode !== 'questions'

  function answer(q: CQ, ok: boolean) {
    const n = answered + 1; setAnswered(n)
    update(s => recordSkill(s, p.id, q.skill, ok))
    onQuestion?.(ok, n)
  }
  function record(ok: boolean, by: 'self' | 'ai', comment?: string) {
    setMarked({ ok, by, comment })
    update(s => recordResponse(s, p.id, ok, by))
    onResponse?.(ok, by)
  }
  async function checkWithAi() {
    setAiBusy(true)
    try {
      const r = await aiJson<{ met: boolean[]; comment: string }>([
        'You are checking a learner\'s written response to a reading passage. Judge only whether each point is met; ignore length and do not reward difficult vocabulary. A different but well-reasoned answer can meet the points.',
        `Task: ${p.response.prompt}`, `Passage: """${p.text}"""`, `Model answer (one possible answer): """${p.response.model}"""`,
        'Points to judge:', ...p.response.points.map((x, i) => `${i + 1}. ${x.en}`),
        `Learner's answer: """${text}"""`,
        `Reply with only JSON: {"met": [${p.response.points.map(() => 'true|false').join(', ')}], "comment": "<one or two sentences: what is good and the most important thing missing>"}`,
      ].join('\n'), state.apiKey)
      const met = p.response.points.map((_, i) => !!r.met?.[i])
      setChecks(met); record(met.every(Boolean), 'ai', String(r.comment ?? ''))
    } catch { /* stay with the self-check */ }
    setAiBusy(false)
  }

  return (
    <div className="grid gap-4">
      <Section title={p.title} right={<div className="flex flex-wrap gap-1.5"><Pill>{p.topic}</Pill><Pill>{p.genre}</Pill><Pill>Level {p.level}</Pill></div>}>
        <article className="font-display text-[1.06rem] leading-relaxed" lang="en">{p.text}</article>
        <p className="mt-3 text-xs text-muted">An original passage written for practice: names, surveys and figures in it are illustrative, not real data.</p>
      </Section>

      {showQs && (
        <Section title="Seven reading skills" right={<Pill tone="navy">{answered}/{p.qs.length}</Pill>}>
          <p className="mb-3 text-sm text-muted">Read once for the main idea, then answer. After each answer you will see the line of the passage that supports it.</p>
          <div className="grid gap-3">{p.qs.map((q, i) => <SkillQuestion key={q.skill} q={q} index={i} passageId={p.id} onAnswer={ok => answer(q, ok)} />)}</div>
        </Section>
      )}

      {showResp && (
        <Section title="Written response">
          <p className="font-medium">{p.response.prompt}</p>
          <textarea id={`resp-${p.id}`} aria-label="Your response" className="input mt-3 min-h-[160px] font-display" value={text} onChange={e => { setText(e.target.value); setShown(false) }} disabled={!!marked} />
          <div className="mt-1 text-xs text-muted tnum">{words} words</div>
          {!shown && <button className="btn-primary mt-3" disabled={words < 20} onClick={() => { setShown(true); update(s => logWords(s, words)) }}>Compare with the model answer</button>}
          {shown && (
            <div className="fade-in mt-4 grid gap-3 text-sm">
              <div className="rounded-lg border border-navy/25 bg-navy-soft/40 p-4"><div className="eyebrow mb-1">One possible answer</div><p className="whitespace-pre-line font-display">{p.response.model}</p></div>
              {copied && <p className="text-warn">Your answer copies “{copied}” from the passage. Responses should be in your own words.</p>}
              {!marked ? (
                <div>
                  <p className="font-medium">Check your answer against these points. Tick only what is true:</p>
                  <ul className="mt-2 grid gap-1.5">{p.response.points.map((x, i) => <li key={i}><label className="flex gap-2"><input type="checkbox" className="mt-1" checked={!!checks[i]} onChange={e => setChecks(c => { const n = [...c]; n[i] = e.target.checked; return n })} /><span>{x.en}<span className="bn block text-xs text-muted" lang="bn">{x.bn}</span></span></label></li>)}</ul>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button className="btn-ghost" onClick={() => record(p.response.points.every((_, i) => checks[i]), 'self')}>Record my self-check</button>
                    {ai.available && <button className="btn-ghost" disabled={aiBusy} onClick={checkWithAi}>{aiBusy ? 'Checking…' : 'Check with AI'}</button>}
                  </div>
                  <p className="mt-2 text-xs text-muted">Length is not a criterion. Your answer can differ from the model and still meet every point.</p>
                </div>
              ) : <p role="status" className={marked.ok ? 'text-good' : 'text-warn'}>{marked.by === 'ai' ? 'AI check' : 'Self-check'}: {marked.ok ? 'all points met.' : `${p.response.points.filter((_, i) => checks[i]).length} of ${p.response.points.length} points met. Revise with the missing point in mind.`}{marked.comment && <span className="block text-ink">{marked.comment}</span>}</p>}
            </div>
          )}
        </Section>
      )}
    </div>
  )
}
