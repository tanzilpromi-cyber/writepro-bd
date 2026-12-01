import { useMemo, useState } from 'react'
import { useStore } from '../store/store'
import { useT } from '../i18n'
import { BnNote, PageHeader, Pill, Section } from '../components/ui'
import { SENTENCE_MAKING } from '../data/practice'
import { LAB_EXERCISES, LAB_OPS, OP_INFO, labStepCount, type LabOp } from '../data/sentenceLab'
import { LabExerciseCard } from '../components/LabExerciseCard'
import { currentLevel } from '../engine/learning'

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
  const [op, setOp] = useState<LabOp | 'all'>('all')
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1000))
  const level = currentLevel(state)
  // Least-practised first, nearest difficulty next; rotate through the closest few. Chosen once per
  // filter/next press, so finishing an exercise (which updates progress) does not swap the card.
  const item = useMemo(() => {
    const pool = LAB_EXERCISES.filter(x => op === 'all' || x.op === op)
    const sorted = [...pool].sort((a, b) => (state.labDone[a.id] ?? 0) - (state.labDone[b.id] ?? 0) || Math.abs(a.level - level) - Math.abs(b.level - level))
    return sorted[seed % Math.min(sorted.length, 8)] ?? sorted[0]
  }, [op, seed]) // eslint-disable-line react-hooks/exhaustive-deps
  const doneIn = (o: LabOp | 'all') => LAB_EXERCISES.filter(x => (o === 'all' || x.op === o) && state.labDone[x.id]).length
  return (
    <div className="fade-in">
      <PageHeader eyebrow="Practice" title={t('lab')} sub="Engineer better sentences yourself: expand, compress, combine, build clauses, transform, paraphrase, change voice, formalise, sharpen, remove redundancy and fix unnatural phrasing. Every step explains what changed and why, in English and Bangla."
        right={<Pill tone="navy">{doneIn('all')}/{LAB_EXERCISES.length} exercises completed</Pill>} />
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Operation">
        <button onClick={() => { setOp('all'); setSeed(s => s + 1) }} aria-pressed={op === 'all'} className={`chip ${op === 'all' ? 'border-navy bg-navy text-navy-ink' : 'hover:border-navy/50'}`}>All</button>
        {LAB_OPS.map(o => <button key={o} onClick={() => { setOp(o); setSeed(s => s + 1) }} aria-pressed={op === o} className={`chip ${op === o ? 'border-navy bg-navy text-navy-ink' : 'hover:border-navy/50'}`}>{OP_INFO[o].label} <span className="tnum text-xs opacity-75">{doneIn(o)}/{LAB_EXERCISES.filter(x => x.op === o).length}</span></button>)}
      </div>
      {op !== 'all' && (
        <div className="mb-5 rounded-md border border-line bg-sunken px-4 py-3 text-sm">
          <b>Method: </b>{OP_INFO[op].method.en}
          <BnNote text={OP_INFO[op].method.bn} />
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">{item && <LabExerciseCard key={item.id + seed} ex={item} onNext={() => setSeed(s => s + 1)} />}</div>
        <div className="grid content-start gap-6">
          <SentenceMaking />
          <Section title="What the lab contains">
            <p className="text-sm text-muted tnum">{LAB_EXERCISES.length} exercises, {labStepCount()} checked steps. Expansion exercises are three-stage ladders: detail, then cause or method, then analysis.</p>
          </Section>
        </div>
      </div>
    </div>
  )
}
