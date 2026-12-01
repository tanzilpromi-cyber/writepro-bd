import { useRef, useState } from 'react'
import { useStore } from '../store/store'
import { PageHeader, Pill, Section } from '../components/ui'
import { useAiAvailable } from '../components/AiAssist'
import { aiErrorMessage, aiEvaluate } from '../engine/coach'
import { BENCHMARK_PROMPT } from '../data/rubric'
import { CAL_GROUPS, calibrationCases, judge, summarise, type CalGroup, type CalOutcome } from '../engine/calibration'

const pct = (x: number | null) => (x === null ? '—' : `${Math.round(x * 100)}%`)

/** M7: runs the evaluation set through the AI coach and reports agreement with the known answers. */
export default function Calibration() {
  const { state } = useStore()
  const ai = useAiAvailable()
  const all = calibrationCases()
  const [groups, setGroups] = useState<Set<CalGroup>>(new Set(['correct', 'heldout', 'inflated']))
  const [outcomes, setOutcomes] = useState<CalOutcome[]>([])
  const [running, setRunning] = useState(false)
  const [progress, setProgress] = useState(0)
  const [note, setNote] = useState('')
  const [copied, setCopied] = useState(false)
  const stop = useRef<AbortController | null>(null)
  const chosen = all.filter(c => groups.has(c.group))

  async function run() {
    setRunning(true); setOutcomes([]); setProgress(0); setNote('')
    const ctl = new AbortController(); stop.current = ctl
    const out: CalOutcome[] = []
    for (const c of chosen) {
      if (ctl.signal.aborted) break
      try {
        const r = await aiEvaluate(c.text, c.group === 'anchor' || c.group === 'inflated' ? 'Paragraph' : 'Free', { task: c.group === 'anchor' ? BENCHMARK_PROMPT : undefined, bangla: false, apiKey: state.apiKey, signal: ctl.signal })
        out.push(judge(c, r))
      } catch (e) {
        if ((e as { code?: string })?.code === 'cancelled') break
        out.push({ id: c.id, group: c.group, pass: false, detail: `AI call failed: ${aiErrorMessage(e)}` })
      }
      setOutcomes([...out]); setProgress(out.length)
    }
    if (ctl.signal.aborted) setNote(`Stopped after ${out.length} of ${chosen.length} samples.`)
    setRunning(false)
  }

  const summary = summarise(chosen, outcomes)
  const report = () => JSON.stringify({ at: new Date().toISOString(), via: ai.via, summary: summary.rows, outcomes }, null, 2)

  return (
    <div className="mx-auto max-w-4xl fade-in">
      <PageHeader eyebrow="AI quality check" title="AI calibration" sub="Runs the project's evaluation set through the AI coach and reports how often it agrees with the known answers. Use it after changing the prompt or the model." />
      <div className="mb-4 rounded-lg border border-warn/30 bg-warn/5 px-4 py-3 text-sm">
        This is not agreement with human examiners: no teacher-scored scripts exist yet. The samples were written for this project, and the benchmark anchors were scored by the course author. Their descriptions are part of the AI's prompt, so agreement on anchors is partly circular.
      </div>
      {!ai.available ? (
        <Section title="AI is not available here"><p className="text-sm">Open the app on claude.ai, use a site with the WRITEPRO server, or add an API key in Settings.</p></Section>
      ) : (
        <Section title="Choose what to check" right={<Pill tone="navy">via {ai.via}</Pill>}>
          <div className="grid gap-2 sm:grid-cols-2">
            {CAL_GROUPS.map(g => {
              const n = all.filter(c => c.group === g.id).length
              return (
                <label key={g.id} className="flex items-start gap-2 rounded-lg border border-line p-3 text-sm">
                  <input type="checkbox" className="mt-1 accent-[rgb(var(--navy))]" checked={groups.has(g.id)} disabled={running}
                    onChange={e => setGroups(prev => { const s = new Set(prev); if (e.target.checked) s.add(g.id); else s.delete(g.id); return s })} />
                  <span><b>{g.label}</b> · {n} sample{n === 1 ? '' : 's'}<br /><span className="text-muted">{g.what}</span></span>
                </label>
              )
            })}
          </div>
          <p className="mt-3 text-sm text-muted">{chosen.length} AI evaluations, one at a time. Each takes up to a minute{ai.via === 'API key' ? ' and is billed to your key' : ''}.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {!running ? <button className="btn-primary" disabled={!chosen.length} onClick={run}>Run calibration</button>
              : <button className="btn-ghost" onClick={() => stop.current?.abort()}>Stop</button>}
            {running && <span className="self-center text-sm tnum" aria-live="polite">{progress} / {chosen.length}</span>}
          </div>
          {note && <p className="mt-2 text-sm text-warn">{note}</p>}
        </Section>
      )}
      {outcomes.length > 0 && (
        <>
          <Section title="Agreement" className="mt-4" right={<button className="btn-ghost" onClick={async () => { try { await navigator.clipboard.writeText(report()); setCopied(true) } catch { setCopied(false) } }}>{copied ? 'Copied' : 'Copy report (JSON)'}</button>}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-muted"><th className="py-1 pr-3">Check</th><th className="pr-3">Passed</th><th className="pr-3">Rate</th><th>Note</th></tr></thead>
                <tbody>{summary.rows.filter(r => r.n > 0).map(r => (
                  <tr key={r.group} className="border-t border-line align-top"><td className="py-2 pr-3 font-medium">{r.label}</td><td className="pr-3 tnum">{r.passed} / {r.n}</td><td className="pr-3 tnum">{pct(r.rate)}</td><td className="text-muted">{r.note}</td></tr>
                ))}</tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-muted">Small samples: a rate from 20 items has a wide margin of error. Look at the individual results below before drawing conclusions.</p>
          </Section>
          <Section title="Individual results" className="mt-4">
            <ul className="grid gap-2 text-sm">
              {outcomes.map(o => {
                const c = all.find(x => x.id === o.id)!
                return (
                  <li key={o.id} className="rounded-lg border border-line p-3">
                    <div className="flex flex-wrap items-center gap-2"><Pill tone={o.pass === null ? 'neutral' : o.pass ? 'good' : 'bad'}>{o.pass === null ? 'pair' : o.pass ? 'agrees' : 'disagrees'}</Pill><span className="text-muted">{CAL_GROUPS.find(g => g.id === o.group)!.label}</span></div>
                    <p className="mt-1 font-display">{c.text.length > 220 ? c.text.slice(0, 220) + '…' : c.text}</p>
                    <p className="mt-1 text-muted">{o.detail}</p>
                  </li>
                )
              })}
            </ul>
          </Section>
        </>
      )}
    </div>
  )
}
