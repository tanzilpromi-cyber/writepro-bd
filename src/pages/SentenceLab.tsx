import { useMemo, useState } from 'react'
import { useStore, logAnswers, logWords } from '../store/store'
import { useT } from '../i18n'
import { BnNote, PageHeader, Pill, Section, wordCount } from '../components/ui'
import { Icon } from '../components/Icon'
import { AskClaude, bnInstruction } from '../components/AiAssist'
import { LAB_ITEMS, SENTENCE_MAKING } from '../data/practice'
import { analyse } from '../engine/rules'
import { currentLevel } from '../engine/learning'
import type { LabItem } from '../types'

const MODES = ['All', 'Simple → Complex', 'Informal → Formal', 'Weak → Precise', 'Repetitive → Concise', 'Basic → Analytical'] as const

function LabCard({ item, onNext }: { item: LabItem; onNext: () => void }) {
  const { state, update } = useStore()
  const [text, setText] = useState('')
  const [checked, setChecked] = useState(false)
  const a = useMemo(() => analyse(text), [text])
  const errors = a.issues.filter(i => i.severity === 'error' && i.tag !== 'punctuation')
  const hasSignal = item.signals.some(s => text.toLowerCase().includes(s.toLowerCase()))
  const sameAsSource = text.trim().toLowerCase().replace(/[.!?]$/, '') === item.source.trim().toLowerCase().replace(/[.!?]$/, '')
  const verdict = sameAsSource ? 'unchanged' : errors.length ? 'errors' : hasSignal ? 'strong' : 'check'

  function check() {
    setChecked(true)
    update(s => { s.labDone[item.id] = (s.labDone[item.id] ?? 0) + 1; logWords(s, wordCount(text)); logAnswers(s, 1, verdict === 'strong' ? 1 : 0, errors.map(e => e.tag)) })
  }

  return (
    <Section>
      <div className="flex flex-wrap items-center gap-2"><Pill tone="navy">{item.mode}</Pill><Pill>Difficulty {item.level}</Pill>{state.labDone[item.id] && <Pill tone="good">Practised {state.labDone[item.id]}×</Pill>}</div>
      <p className="mt-4 eyebrow">Basic sentence</p>
      <p className="mt-1 rounded-md bg-sunken px-4 py-3 font-display text-xl italic">{item.source}</p>
      <p className="mt-3 font-medium">{item.task}</p>
      <textarea id={`lab-${item.id}`} className="input mt-3 min-h-[96px] font-display text-[1.05rem]" value={text} onChange={e => { setText(e.target.value); setChecked(false) }} placeholder="Write your improved version…" />
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="btn-primary" disabled={wordCount(text) < 2} onClick={check}>Check my version</button>
        <button className="btn-quiet" onClick={onNext}>Skip / next sentence <Icon name="chevron" size={15} /></button>
      </div>

      {checked && (
        <div className="fade-in mt-4 grid gap-4">
          <div className={`rounded-md border px-3 py-2.5 text-sm ${verdict === 'strong' ? 'border-good/30 bg-good/5' : verdict === 'errors' ? 'border-bad/30 bg-bad/5' : 'border-warn/30 bg-warn/5'}`}>
            {verdict === 'unchanged' && 'Your sentence is the same as the original. Try changing the structure or the key words.'}
            {verdict === 'errors' && <><b>Fix these first:</b><ul className="mt-1 grid gap-1">{errors.map(e => <li key={e.id}><span className="line-through">{e.original}</span>{e.replacement && <> → <b>{e.replacement}</b></>} — {e.explain.en}</li>)}</ul></>}
            {verdict === 'strong' && 'Good: no grammar problems were detected, and your version uses the kind of structure this task asks for. Compare it with the model below.'}
            {verdict === 'check' && 'No grammar problems were detected. Check that your version actually does what the task asks (look at the model\'s structure).'}
            <p className="mt-1 text-xs text-muted">Automatic check: grammar patterns plus a structural hint. It cannot judge style fully; your version may be excellent even if it differs from the model.</p>
          </div>
          <div className="rounded-lg border border-navy/25 bg-navy-soft/40 p-4">
            <div className="eyebrow mb-1">Possible answer</div>
            <p className="font-display text-lg">{item.model}</p>
            <p className="mt-2 text-sm"><b>Why it is better: </b>{item.why.en}</p>
            <BnNote text={item.why.bn} />
          </div>
          <AskClaude label="Ask Claude to assess my version" prompt={() => `You are an English writing tutor for a Bangladeshi learner (level ${currentLevel(state)}). Task: "${item.task}" Original: "${item.source}" Learner's version: "${text}". In under 120 words: say whether it is grammatically correct, whether it achieves the task, and give one specific improvement. Do not just rewrite it. ${bnInstruction(state.support)}`} />
          <div><button className="btn-primary" onClick={onNext}>Next sentence <Icon name="chevron" size={15} /></button></div>
        </div>
      )}
    </Section>
  )
}

function SentenceMaking() {
  const [i, setI] = useState(0)
  const [text, setText] = useState('')
  const [show, setShow] = useState(false)
  const item = SENTENCE_MAKING[i % SENTENCE_MAKING.length]
  const used = text.toLowerCase().includes(item.word.toLowerCase().slice(0, Math.max(4, item.word.length - 2)))
  return (
    <Section title="Sentence making with given words" right={<Pill>IBA-style</Pill>}>
      <p className="text-sm text-muted">Write one meaningful sentence that shows you understand the word.</p>
      <p className="mt-3"><span className="font-display text-2xl font-semibold">{item.word}</span> <span className="text-sm text-muted">({item.hint})</span></p>
      <textarea id="sm-text" className="input mt-3 font-display" rows={2} value={text} onChange={e => { setText(e.target.value); setShow(false) }} placeholder={`A sentence using "${item.word}"`} />
      <div className="mt-2 flex flex-wrap gap-2">
        <button className="btn-ghost" disabled={!text.trim()} onClick={() => setShow(true)}>Compare</button>
        <button className="btn-quiet" onClick={() => { setI(i + 1); setText(''); setShow(false) }}>Next word</button>
      </div>
      {show && <div className="fade-in mt-3 text-sm">{!used && <p className="mb-1 text-warn">Your sentence does not seem to contain "{item.word}".</p>}<p><b>Model:</b> <span className="font-display">{item.model}</span></p><p className="mt-1 text-muted">A strong sentence shows the meaning through context, not just by including the word.</p></div>}
    </Section>
  )
}

export default function SentenceLab() {
  const t = useT()
  const { state } = useStore()
  const [mode, setMode] = useState<typeof MODES[number]>('All')
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1000))
  const level = currentLevel(state)
  const pool = LAB_ITEMS.filter(x => mode === 'All' || x.mode === mode)
  const sorted = [...pool].sort((a, b) => Math.abs(a.level - level) - Math.abs(b.level - level) || (state.labDone[a.id] ?? 0) - (state.labDone[b.id] ?? 0))
  const item = sorted[seed % Math.min(sorted.length, 8)] ?? sorted[0]
  return (
    <div className="fade-in">
      <PageHeader eyebrow="Practice" title={t('lab')} sub="Take a basic sentence and make it better: more complex, more formal, more precise, more concise or more analytical. You learn to build better sentences yourself rather than memorising sophisticated ones."
        right={<Pill tone="navy">{Object.keys(state.labDone).length}/{LAB_ITEMS.length} sentences practised</Pill>} />
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Transformation type">
        {MODES.map(m => <button key={m} onClick={() => { setMode(m); setSeed(s => s + 1) }} className={`chip ${mode === m ? 'border-navy bg-navy text-navy-ink' : 'hover:border-navy/50'}`}>{m}</button>)}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">{item && <LabCard key={item.id + seed} item={item} onNext={() => setSeed(s => s + 1)} />}</div>
        <SentenceMaking />
      </div>
    </div>
  )
}
