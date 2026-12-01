// M7 mandatory revision loop (specification Part 5), steps 3–8 after the learner has written (1)
// and the text has been evaluated (2). Each step opens only when the one before it is done.
import { useMemo, useState } from 'react'
import { useStore, today } from '../store/store'
import { BnNote, Pill, QuestionCard, Section, uid, wordCount } from './ui'
import { DiffView } from './DiffView'
import { useAiAvailable } from './AiAssist'
import { aiJson, lessonForTag, type CoachResult } from '../engine/coach'
import { compareByRules, hintsFor, scheduleWeakness, topWeaknesses, transferExercise, type RevisionRecord, type Verdict } from '../engine/revision'

const VERDICT: Record<Verdict, { en: string; tone: 'good' | 'warn' | 'bad' | 'neutral' }> = {
  improved: { en: 'Improved', tone: 'good' }, partly: { en: 'Partly improved', tone: 'warn' }, not: { en: 'Not yet improved', tone: 'bad' }, unmeasured: { en: 'Cannot be measured without AI', tone: 'neutral' },
}

function highlight(sentence: string, wrong: string) {
  const i = wrong ? sentence.indexOf(wrong) : -1
  if (i < 0) return sentence
  return <>{sentence.slice(0, i)}<mark className="rounded bg-warn/25 px-0.5">{wrong}</mark>{sentence.slice(i + wrong.length)}</>
}

export function RevisionLoop({ r, kind, onDone }: { r: CoachResult; kind: string; onDone?: (revised: string) => void }) {
  const { state, update } = useStore()
  const ai = useAiAvailable()
  const weaknesses = useMemo(() => topWeaknesses(r), [r])
  const [step, setStep] = useState(3)
  const [revised, setRevised] = useState(r.original)
  const [comparison, setComparison] = useState<RevisionRecord['comparison']>()
  const [busy, setBusy] = useState(false)
  const [transfer, setTransfer] = useState<Record<string, boolean>>({})
  const [scheduled, setScheduled] = useState<string[] | null>(null)
  const exercises = useMemo(() => weaknesses.map((w, i) => ({ w, q: transferExercise(w.tag, r.original.length + i), ai: r.errors.find(e => e.tag === w.tag && e.exercise)?.exercise })), [weaknesses, r])
  const unchanged = revised.replace(/\s+/g, ' ').trim() === r.original.replace(/\s+/g, ' ').trim()

  if (!weaknesses.length) return (
    <Section title="Revision loop"><p className="text-sm text-muted">No weakness with a practice tag was identified in this piece{r.engine === 'rule' ? ' by the rule engine, which detects only some kinds of error' : ''}. Read the report below, then write your next piece.</p></Section>
  )

  async function compare() {
    setBusy(true)
    let c = compareByRules(r.original, revised, weaknesses)
    if (ai.available) {
      try {
        const res = await aiJson<{ items: { tag: string; verdict: Verdict; note: string }[]; meaning_kept: boolean }>([
          'Compare a learner\'s original text with their revision. For each weakness, say whether the revision fixed it. Judge only the weakness; ignore length; do not reward difficult vocabulary.',
          `Original: """${r.original}"""`, `Revision: """${revised}"""`,
          'Weaknesses:', ...weaknesses.map(w => `- tag "${w.tag}": ${w.area}`),
          'Also say whether the revision kept the original meaning, position and level of certainty.',
          `Reply with only JSON: {"items":[{"tag":"<tag>","verdict":"improved|partly|not","note":"<one sentence>"}],"meaning_kept":true}`,
        ].join('\n'), state.apiKey)
        const items = weaknesses.map(w => { const x = res.items?.find(i => i.tag === w.tag); return { tag: w.tag, verdict: (['improved', 'partly', 'not'].includes(String(x?.verdict)) ? x!.verdict : 'unmeasured') as Verdict, note: String(x?.note ?? '') } })
        c = { ...c, by: 'ai', items, meaningKept: res.meaning_kept !== false }
      } catch { /* keep the rule comparison */ }
    }
    setComparison(c); setBusy(false); setStep(7)
  }

  function finish() {
    const tags = weaknesses.map(w => w.tag)
    update(s => {
      for (const t of tags) scheduleWeakness(s, t, transfer[t] === true)
      s.revisions.push({ id: uid(), at: new Date().toISOString(), kind, original: r.original, revised, weaknesses, comparison, transfer, scheduled: tags })
      if (s.revisions.length > 100) s.revisions = s.revisions.slice(-100)
    })
    setScheduled(tags); setStep(9)
    onDone?.(revised)
  }
  const transferDone = exercises.every(x => !x.q || x.w.tag in transfer)

  return (
    <div className="grid gap-4" data-loop>
      <ol className="flex flex-wrap gap-1.5 text-xs" aria-label="Revision loop steps">
        {['Write', 'Evaluate', 'Weaknesses', 'Hints', 'Rewrite', 'Compare', 'New exercise', 'Schedule review'].map((x, i) => (
          <li key={x} className={`rounded-md border px-2 py-1 ${i + 1 < step ? 'border-good/40 bg-good/10' : i + 1 === step ? 'border-navy bg-navy-soft font-semibold' : 'border-line text-muted'}`} aria-current={i + 1 === step ? 'step' : undefined}>{i + 1}. {x}</li>
        ))}
      </ol>

      <Section title="Step 3: Your three most important weaknesses">
        <ol className="grid gap-2 text-sm">{weaknesses.map((w, i) => { const l = lessonForTag(w.tag); return <li key={w.tag}><b>{i + 1}. {w.area}</b>{l && <><p className="text-muted">{l.detail.en}</p><BnNote text={l.detail.bn} /></>}</li> })}</ol>
        {step === 3 && <button className="btn-primary mt-3" onClick={() => setStep(4)}>Show hints</button>}
      </Section>

      {step >= 4 && (
        <Section title="Step 4: Hints (the answers stay hidden)">
          <p className="mb-2 text-sm text-muted">Look at the marked words. Work out what is wrong before you rewrite; the corrections are in the report, which you can open after rewriting.</p>
          <ul className="grid gap-3">{weaknesses.map(w => (
            <li key={w.tag}><p className="text-sm font-semibold">{w.area}</p>
              {hintsFor(r, w.tag).length ? <ul className="mt-1 grid gap-1">{hintsFor(r, w.tag).map((h, i) => <li key={i} className="font-display">{highlight(h.sentence, h.wrong)}</li>)}</ul>
                : <p className="text-sm text-muted">This weakness concerns the whole text rather than one sentence.</p>}</li>
          ))}</ul>
          {step === 4 && <button className="btn-primary mt-3" onClick={() => setStep(5)}>Rewrite my text</button>}
        </Section>
      )}

      {step >= 5 && (
        <Section title="Step 5: Rewrite">
          <textarea id="loop-revised" aria-label="Your revision" className="input min-h-[200px] font-display text-[1.04rem] leading-[1.75]" value={revised} readOnly={step > 5}
            onChange={e => setRevised(e.target.value)} onPaste={e => e.preventDefault()} />
          <div className="mt-1 text-xs text-muted tnum">{wordCount(revised)} words</div>
          {step === 5 && <><button className="btn-primary mt-3" disabled={unchanged || busy} onClick={compare}>{busy ? 'Comparing…' : 'Compare with my original'}</button>
            {unchanged && <p className="mt-1 text-xs text-muted">Change your text first.</p>}</>}
        </Section>
      )}

      {step >= 7 && comparison && (
        <Section title="Step 6: Original and revision compared">
          <p className="mb-2 text-xs text-muted">{comparison.by === 'ai' ? 'Compared by AI, which can occasionally be wrong.' : 'Compared by the rule engine: only errors it can detect are counted.'} Detected errors: {comparison.errorsBefore} before, {comparison.errorsAfter} after.{comparison.meaningKept === false && <b className="text-warn"> The AI thinks your revision changed your meaning or position; check it.</b>}</p>
          <ul className="grid gap-1.5 text-sm">{comparison.items.map(x => <li key={x.tag}><Pill tone={VERDICT[x.verdict].tone}>{VERDICT[x.verdict].en}</Pill> {weaknesses.find(w => w.tag === x.tag)?.area}{x.note && <span className="text-muted"> — {x.note}</span>}</li>)}</ul>
          <div className="mt-3"><DiffView from={r.original} to={revised} /></div>
        </Section>
      )}

      {step >= 7 && (
        <Section title="Step 7: Apply it to a new sentence">
          <p className="mb-2 text-sm text-muted">A new exercise on each weakness, from the course's answer-keyed bank.</p>
          <div className="grid gap-3">{exercises.map((x, i) => (
            <div key={x.w.tag}><p className="mb-1 text-sm font-semibold">{x.w.area}</p>
              {x.q ? <QuestionCard q={x.q} index={i} compact onResult={ok => setTransfer(t => (x.w.tag in t ? t : { ...t, [x.w.tag]: ok }))} />
                : x.ai ? <details className="rounded-md border border-dashed border-line p-3 text-sm"><summary className="cursor-pointer">{x.ai.prompt}</summary><p className="mt-1"><b>Answer:</b> {x.ai.answer} <span className="text-muted">(written by AI; not answer-checked)</span></p></details>
                : <p className="text-sm text-muted">No practice item for this weakness yet.</p>}</div>
          ))}</div>
          {step === 7 && <button className="btn-primary mt-3" disabled={!transferDone} onClick={finish}>Schedule these weaknesses for review</button>}
        </Section>
      )}

      {step >= 9 && scheduled && (
        <Section title="Step 8: Scheduled for review">
          <ul className="grid gap-1 text-sm">{scheduled.map(t => <li key={t}>{weaknesses.find(w => w.tag === t)?.area}: next review <b className="tnum">{state.weaknessReview[t]?.due ?? today()}</b>{transfer[t] === true ? ' (you applied it correctly, so it comes back later)' : ' (it comes back soon)'}</li>)}</ul>
        </Section>
      )}
    </div>
  )
}
