import { useMemo, useState, type ReactNode } from 'react'
import type { Question } from '../types'
import { useStore, logAnswers } from '../store/store'
import { analyse } from '../engine/rules'
import { recordAnswer } from '../engine/mastery'
import type { CoachError, CoachResult } from '../engine/coach'
import { BnNote, Pill, QuestionCard, normalise, similarQuestion } from './ui'
import { Icon } from './Icon'
import { ALL_LESSONS } from '../data'
import { useL } from '../i18n'

const KIND = { grammar: ['Grammar mistake', 'ব্যাকরণগত ভুল'], vocabulary: ['Vocabulary mistake', 'শব্দ ব্যবহারের ভুল'], structure: ['Sentence structure problem', 'বাক্য গঠনের সমস্যা'], style: ['Style', 'লেখার মান'] } as const

interface Item { sentence: string; errors: CoachError[]; corrected?: string; improved?: string }

/** Group real errors by the sentence they occur in (max 5 sentences). */
export function clinicItems(r: CoachResult): Item[] {
  const map = new Map<string, Item>()
  for (const e of r.errors) {
    if (e.severity !== 'error') continue
    const key = (e.sentence ?? e.original).trim()
    if (!key) continue
    const it = map.get(key) ?? { sentence: key, errors: [], corrected: e.correctedSentence, improved: e.improvedSentence }
    it.errors.push(e); it.corrected ??= e.correctedSentence; it.improved ??= e.improvedSentence
    map.set(key, it)
  }
  return [...map.values()].slice(0, 5)
}

function highlight(sentence: string, errors: CoachError[]) {
  const parts: ReactNode[] = []
  let rest = sentence, k = 0
  for (const e of errors) {
    const frag = e.original.replace(/^…/, '').trim()
    const i = frag ? rest.toLowerCase().indexOf(frag.toLowerCase()) : -1
    if (i < 0) continue
    parts.push(rest.slice(0, i), <mark key={k++} className="rounded bg-bad/15 px-0.5 text-bad underline decoration-bad/50">{rest.slice(i, i + frag.length)}</mark>)
    rest = rest.slice(i + frag.length)
  }
  parts.push(rest)
  return parts
}

let _bank: Question[] | null = null
function practiceFor(tag: string, salt: number): Question | undefined {
  _bank ??= ALL_LESSONS.flatMap(l => [...l.guided, ...l.test])
  const q = _bank.find(x => x.tag === tag)
  return q ? similarQuestion(q, salt) ?? q : undefined
}

function ClinicRow({ it, index, onDone }: { it: Item; index: number; onDone: (ok: boolean) => void }) {
  const { state, update } = useStore()
  const L = useL()
  const [text, setText] = useState('')
  const [tries, setTries] = useState(0)
  const [state2, setState2] = useState<'try' | 'solved' | 'revealed'>('try')
  const [practice, setPractice] = useState(false)
  const tags = [...new Set(it.errors.map(e => e.tag))]
  const bnNeeded = state.support !== 'advanced' || tries > 0
  function check() {
    const n = normalise(text)
    const same = n === normalise(it.sentence)
    const issues = analyse(text).issues.filter(i => i.severity === 'error' && i.tag !== 'punctuation')
    const stillSameError = issues.some(i => tags.includes(i.tag)) || it.errors.some(e => e.original.length > 2 && n.includes(normalise(e.original)) && !(e.correction && n.includes(normalise(e.correction))))
    const ok = !same && (n === normalise(it.corrected ?? '') || !stillSameError)
    const t = tries + 1; setTries(t)
    if (ok) { setState2('solved'); onDone(true) }
    else if (t >= 2) { setState2('revealed'); onDone(false) }
    update(s => logAnswers(s, 1, ok ? 1 : 0, ok ? [] : tags))
  }
  const firstTag = tags[0]
  const pq = useMemo(() => (firstTag ? practiceFor(firstTag, index) : undefined), [firstTag, index])
  return (
    <li className="rounded-lg border border-line bg-surface p-4">
      <div className="mb-2 flex flex-wrap items-center gap-2"><span className="grid h-6 w-6 place-items-center rounded-full bg-sunken text-xs font-semibold tnum">{index + 1}</span>
        {[...new Set(it.errors.map(e => e.kind))].map(k => <Pill key={k} tone={k === 'grammar' ? 'bad' : 'warn'}>{KIND[k][0]} <span className="bn" lang="bn">· {KIND[k][1]}</span></Pill>)}
        {state2 !== 'try' && <span className="ml-auto">{state2 === 'solved' ? <Pill tone="good"><Icon name="check" size={13} />{L('Fixed by you', 'আপনি নিজে ঠিক করেছেন')}</Pill> : <Pill tone="warn">{L('Shown after 2 tries', '২ বার চেষ্টার পর দেখানো হয়েছে')}</Pill>}</span>}</div>
      <p className="font-display text-[1.05rem]">{highlight(it.sentence, it.errors)}</p>
      <ul className="mt-2 grid gap-1.5 text-sm">{it.errors.map((e, i) => (
        <li key={i}><span className="font-semibold">{L('Why: ', 'কেন: ')}</span>{e.explain.en}{bnNeeded && e.explain.bn ? <div className="bn mt-1 rounded-md border-l-2 border-navy/40 bg-navy-soft/60 px-3 py-1.5 text-[0.98rem]" lang="bn"><span className="mr-1 text-xs font-semibold text-navy">বাংলায়:</span>{e.explain.bn}</div> : <BnNote text={e.explain.bn} />}</li>
      ))}</ul>
      {state2 === 'try' ? (
        <div className="mt-3">
          <label htmlFor={`clinic-${index}`} className="text-xs font-medium text-navy">{L(`Rewrite the whole sentence yourself${tries ? ' (one more try; check the highlighted words)' : ''}`, `পুরো বাক্যটি নিজে আবার লিখুন${tries ? ' (আর একবার চেষ্টা করুন; চিহ্নিত শব্দগুলো দেখুন)' : ''}`)}</label>
          <textarea id={`clinic-${index}`} rows={2} className="input mt-1 font-display" value={text} onChange={e => setText(e.target.value)} onPaste={e => e.preventDefault()} />
          <button className="btn-primary mt-2" disabled={text.trim().split(/\s+/).length < 2} onClick={check}>{L('Check my sentence', 'আমার বাক্য যাচাই করুন')}</button>
          {tries > 0 && <p className="mt-1 text-xs text-warn">The same problem is still there. Read the explanation again, then try once more.</p>}
        </div>
      ) : (
        <div className="fade-in mt-3 grid gap-2 text-[0.97rem]">
          <div className="grid gap-1 sm:grid-cols-[7.5rem_1fr]"><span className="eyebrow pt-1">{L('Original', 'মূল বাক্য')}</span><span className="text-muted line-through decoration-bad/40">{it.sentence}</span></div>
          {state2 === 'solved' && <div className="grid gap-1 sm:grid-cols-[7.5rem_1fr]"><span className="eyebrow pt-1">{L('Your rewrite', 'আপনার লেখা')}</span><span className="font-display">{text}</span></div>}
          {it.corrected && <div className="grid gap-1 sm:grid-cols-[7.5rem_1fr]"><span className="eyebrow pt-1 text-good">{L('Corrected', 'সংশোধিত')}</span><span className="font-display">{it.corrected}</span></div>}
          {it.improved && normalise(it.improved) !== normalise(it.corrected ?? '') && <div className="grid gap-1 sm:grid-cols-[7.5rem_1fr]"><span className="eyebrow pt-1 text-navy">{L('Improved', 'উন্নত')}</span><span className="font-display">{it.improved}</span></div>}
          {pq && (!practice ? <button className="justify-self-start text-sm font-medium text-navy hover:underline" onClick={() => setPractice(true)}>{L('Practise this weakness with a new exercise', 'এই দুর্বলতা নিয়ে নতুন অনুশীলন করুন')}</button>
            : <div className="border-l-2 border-navy/30 pl-3"><p className="mb-2 text-xs font-medium text-navy">Targeted exercise: same weakness, new sentence</p><QuestionCard q={pq} compact onResult={ok => update(s => recordAnswer(s, pq, ok))} /></div>)}
        </div>
      )}
    </li>
  )
}

/** Error-by-error teaching: explain why, require the learner's own rewrite, then show corrected and improved versions and a targeted exercise. */
export function SentenceClinic({ r, onComplete }: { r: CoachResult; onComplete?: (fixedByLearner: number, total: number) => void }) {
  const items = useMemo(() => clinicItems(r), [r])
  const [done, setDone] = useState<Record<number, boolean>>({})
  if (!items.length) return <p className="text-sm text-good">No sentence-level errors were found, so there is nothing to rewrite here. Use the improved version above to make one sentence more precise in your next piece.</p>
  return (
    <div>
      <p className="mb-3 text-sm text-muted">Fix each sentence <b>yourself</b> before you see the answer. You get two tries; the correction is shown only after that. <span className="bn" lang="bn">প্রথমে নিজে ঠিক করুন, তারপর সঠিক রূপ দেখুন।</span></p>
      <ol className="grid gap-3">{items.map((it, i) => <ClinicRow key={it.sentence} it={it} index={i} onDone={ok => { const n = { ...done, [i]: ok }; setDone(n); if (Object.keys(n).length === items.length) onComplete?.(Object.values(n).filter(Boolean).length, items.length) }} />)}</ol>
    </div>
  )
}
