import { useEffect, useRef, useState } from 'react'
import { useStore, logWords } from '../store/store'
import { useT } from '../i18n'
import { href } from '../router'
import { PageHeader, Pill, wordCount, uid } from '../components/ui'
import { Icon } from '../components/Icon'
import { FeedbackReport } from '../components/FeedbackReport'
import { RevisionLoop } from '../components/RevisionLoop'
import { DueWeaknesses } from '../components/DueWeaknesses'
import { SentenceClinic, clinicItems } from '../components/SentenceClinic'
import { aiName, useAiAvailable } from '../components/AiAssist'
import { aiErrorMessage, aiEvaluate, ruleEvaluate, type CoachResult, type WritingKind } from '../engine/coach'
import { takeCoachDraft } from '../lib/handoff'
import { recordWritingErrors } from '../engine/mastery'

const KINDS: WritingKind[] = ['Essay', 'Paragraph', 'Précis', 'Translation', 'Letter', 'Report', 'Free']
const SAMPLE = `Nowadays people is highly dependent on technology. Mobile phone has changed our life. We can do many things with it, for example we can pay bills, talk with family and read news. Although technology have many benefits, but it also create problems. Many young people spend lots of time on social media and they don't study properly. In my opinion I think government should take necessary steps to make people aware.`

export default function Coach() {
  const t = useT()
  const { state, update } = useStore()
  const ai = useAiAvailable()
  const [text, setText] = useState('')
  const [kind, setKind] = useState<WritingKind>('Paragraph')
  const [task, setTask] = useState('')
  const [docId, setDocId] = useState<string | undefined>()
  const [useAi, setUseAi] = useState(true)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const [result, setResult] = useState<CoachResult | null>(null)
  const ctl = useRef<AbortController | null>(null)
  const resRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const d = takeCoachDraft()
    if (d) { setText(d.text); setKind(d.kind); setTask(d.task ?? ''); setDocId(d.docId) }
  }, [])

  const words = wordCount(text)
  const bangla = state.support !== 'advanced'

  async function evaluate() {
    setBusy(true); setNote(''); setResult(null)
    let r: CoachResult | null = null
    if (useAi && ai.available) {
      ctl.current = new AbortController()
      try { r = await aiEvaluate(text, kind, { task: task || undefined, bangla, apiKey: state.apiKey, signal: ctl.current.signal }) }
      catch (e) { setNote(aiErrorMessage(e)) }
    }
    if (!r) r = ruleEvaluate(text, kind)
    setResult(r); setBusy(false)
    const final = r
    update(s => {
      s.feedback.push({ id: uid(), at: new Date().toISOString(), engine: final.engine, words, overall: final.overall, categories: final.categories as Record<string, number>, errorsPer100: final.detected.per100, errorTags: final.errors.filter(e => e.severity === 'error').map(e => e.tag) })
      if (s.feedback.length > 200) s.feedback = s.feedback.slice(-200)
      for (const e of final.errors) if (e.severity === 'error' && e.tag !== 'other') s.mistakeTags[e.tag] = (s.mistakeTags[e.tag] ?? 0) + 1
      recordWritingErrors(s, final.errors.filter(e => e.severity === 'error').map(e => e.tag))
      if (!docId) logWords(s, words)
      const doc = docId ? s.docs.find(d => d.id === docId) : undefined
      if (doc) { if (final.engine === 'ai' && final.overall !== null) { doc.score = final.overall; doc.scoreBy = 'ai' } if (!doc.firstDraft) doc.firstDraft = text }
    })
    setTimeout(() => resRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }

  return (
    <div className="fade-in">
      <PageHeader eyebrow="Feedback" title={t('coach')} sub="Submit any English writing. You get a corrected version that keeps your meaning, an explanation of every important mistake, and sentences to fix yourself. With AI, you also get a rubric score and a polished version; without AI, the check finds detectable errors and gives no score."
        right={ai.checking ? <Pill>Checking AI…</Pill> : ai.available ? <Pill tone="navy"><Icon name="sparkle" size={13} />AI available ({ai.via})</Pill> : <Pill tone="warn">Rule-based mode</Pill>} />

      {!ai.checking && !ai.available && (
        <div className="mb-5 rounded-lg border border-warn/30 bg-warn/5 px-4 py-3 text-sm">
          AI evaluation is not available in this view, so feedback comes from the <b>rule-based engine</b>. It finds common grammar patterns and measures structure, but it cannot judge meaning. To enable AI evaluation, open WritePro BD on claude.ai, or add your Anthropic API key in <a className="font-medium text-navy hover:underline" href={href('preferences')}>Settings</a>.
        </div>
      )}

      <DueWeaknesses />
      <section className="card grid gap-4 p-5">
        <div className="flex flex-wrap gap-3">
          <label className="grid gap-1 text-sm" htmlFor="coach-kind"><span className="font-medium">Type of writing</span>
            <select id="coach-kind" className="input w-auto" value={kind} onChange={e => setKind(e.target.value as WritingKind)}>{KINDS.map(k => <option key={k}>{k}</option>)}</select></label>
          <label className="grid min-w-0 flex-1 gap-1 text-sm" htmlFor="coach-task"><span className="font-medium">Question or task (optional)</span>
            <input id="coach-task" className="input" value={task} onChange={e => setTask(e.target.value)} placeholder="e.g. Write a paragraph on traffic jam in Dhaka" /></label>
        </div>
        <textarea id="coach-text" className="input min-h-[260px] font-display text-[1.05rem] leading-relaxed" value={text} onChange={e => setText(e.target.value)} placeholder="Paste or write your English here…" />
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm tnum text-muted">{words} words · {text.length} characters</span>
          {!text && <button className="btn-quiet text-xs" onClick={() => { setText(SAMPLE); setKind('Paragraph'); setTask('Paragraph: technology in our daily life') }}>Load an example with typical mistakes</button>}
          <span className="flex-1" />
          {ai.available && <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-[rgb(var(--navy))]" checked={useAi} onChange={e => setUseAi(e.target.checked)} />Use AI evaluation</label>}
          {busy && ctl.current && <button className="btn-quiet" onClick={() => ctl.current?.abort()}>Stop</button>}
          <button className="btn-primary" disabled={busy || words < 5} onClick={evaluate}><Icon name="coach" size={16} />{busy ? (useAi && ai.available ? `${aiName(ai.via)} is reading your writing… (up to a minute)` : 'Checking…') : t('evaluate')}</button>
        </div>
        <p className="text-xs text-muted">Explanations appear {bangla ? 'in English with Bangla support' : 'in English (Bangla hints on request)'}, based on your Bangla support mode in Settings.</p>
      </section>

      {note && <div className="mt-5 rounded-lg border border-warn/30 bg-warn/5 px-4 py-3 text-sm">{note}</div>}
      <div ref={resRef} className="mt-6 grid scroll-mt-20 gap-6">{result && <>
        <section className="card p-5"><h2 className="mb-1 font-display text-lg font-semibold">Revise it yourself</h2>
          <p className="mb-4 text-sm text-muted">The revision loop comes first: you see your weaknesses and hints, rewrite, compare, then try a new exercise. The full report with every correction is below; open it after rewriting.</p>
          <RevisionLoop key={result.original + result.engine} r={result} kind={kind} /></section>
        <details className="card p-4"><summary className="cursor-pointer font-medium">Full report: scores, corrected and improved text, every problem explained (open after rewriting)</summary>
          <div className="mt-4 grid gap-6">{clinicItems(result).length > 0 && <section><h2 className="mb-1 font-display text-lg font-semibold">Sentence clinic</h2><SentenceClinic r={result} /></section>}<FeedbackReport r={result} /></div></details></>}</div>
    </div>
  )
}
