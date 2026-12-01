import { useState, type ReactNode } from 'react'
import { useStore, logAnswers } from '../store/store'
import { recordAnswer } from '../engine/mastery'
import { ALL_LESSONS } from '../data'
import { useBanglaDefault, useL, useT } from '../i18n'
import type { Bi, Question } from '../types'
import { Icon } from './Icon'

export function PageHeader({ eyebrow, title, sub, right }: { eyebrow?: string; title: string; sub?: ReactNode; right?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 max-w-2xl">
        {eyebrow && <div className="eyebrow mb-1">{eyebrow}</div>}
        <h1 className="font-display text-[1.75rem] font-semibold leading-tight text-ink md:text-[2rem]">{title}</h1>
        {sub && <div className="mt-2 text-muted">{sub}</div>}
      </div>
      {right && <div className="flex flex-wrap gap-2">{right}</div>}
    </header>
  )
}

export function Section({ title, children, className = '', right }: { title?: ReactNode; children: ReactNode; className?: string; right?: ReactNode }) {
  return (
    <section className={`card p-5 ${className}`}>
      {(title || right) && <div className="mb-3 flex items-center justify-between gap-3">
        {title && <h2 className="font-display text-lg font-semibold">{title}</h2>}{right}
      </div>}
      {children}
    </section>
  )
}

/**
 * Bangla support block. Beginner: shown. Intermediate: one tap away.
 * Advanced: a small on-demand hint. `force` opens it (e.g. repeated mistakes).
 */
export function BnNote({ text, force = false, label }: { text?: string; force?: boolean; label?: string }) {
  const mode = useBanglaDefault()
  const [open, setOpen] = useState(mode === 'open' || force)
  if (!text) return null
  if (open) return (
    <div className="bn mt-2 rounded-md border-l-2 border-navy/40 bg-navy-soft/60 px-3 py-2 text-[0.95rem] text-ink" lang="bn">
      <span className="mr-1 text-xs font-semibold text-navy">বাংলায়:</span>{text}
    </div>
  )
  return (
    <button onClick={() => setOpen(true)} className={`mt-1 text-xs font-medium text-navy hover:underline ${mode === 'hidden' ? 'opacity-70' : ''}`}>
      {label ?? (mode === 'hidden' ? 'বাংলা ইঙ্গিত' : 'বাংলায় বুঝুন')}
    </button>
  )
}

export function BiText({ bi, className = '', force }: { bi: Bi; className?: string; force?: boolean }) {
  return <div className={className}><p>{bi.en}</p><BnNote text={bi.bn} force={force} /></div>
}

export function Pill({ tone = 'neutral', children }: { tone?: 'neutral' | 'good' | 'warn' | 'bad' | 'navy'; children: ReactNode }) {
  const cls = {
    neutral: 'border-line text-muted',
    good: 'border-good/30 bg-good/10 text-good',
    warn: 'border-warn/30 bg-warn/10 text-warn',
    bad: 'border-bad/30 bg-bad/10 text-bad',
    navy: 'border-navy/30 bg-navy-soft text-navy',
  }[tone]
  return <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${cls}`}>{children}</span>
}

export function Bar({ value, max = 100, tone = 'navy', className = '' }: { value: number; max?: number; tone?: 'navy' | 'good' | 'warn' | 'bad' | 'gold'; className?: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  const bg = { navy: 'bg-navy', good: 'bg-good', warn: 'bg-warn', bad: 'bg-bad', gold: 'bg-gold' }[tone]
  return <div className={`h-1.5 w-full overflow-hidden rounded-full bg-sunken ${className}`}><div className={`h-full rounded-full ${bg} transition-[width] duration-500`} style={{ width: `${pct}%` }} /></div>
}

export function Ring({ value, size = 120, label, sub }: { value: number; size?: number; label: string; sub?: string }) {
  const r = (size - 12) / 2, c = 2 * Math.PI * r, pct = Math.max(0, Math.min(100, value))
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--sunken))" strokeWidth={8} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--navy))" strokeWidth={8} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} style={{ transition: 'stroke-dashoffset .6s ease' }} />
      </svg>
      <div className="absolute text-center">
        <div className="font-display text-2xl font-semibold tnum">{label}</div>
        {sub && <div className="text-[11px] text-muted">{sub}</div>}
      </div>
    </div>
  )
}

export const normalise = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().replace(/[.!?]+$/, '').trim()
const bare = (s: string) => normalise(s).replace(/[^a-z0-9' ]/g, '').replace(/\s+/g, ' ').trim()

export function gradeFix(input: string, accept: string[]): 'exact' | 'punct' | 'wrong' {
  const n = normalise(input)
  if (accept.some(a => normalise(a) === n)) return 'exact'
  if (accept.some(a => bare(a) === bare(input))) return 'punct'
  return 'wrong'
}

const tok = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '')

/** Token positions in `source` that are wrong (changed/removed), or that follow a missing word. */
export function errorPositions(source: string, target: string): Set<number> {
  const A = source.split(/\s+/).filter(Boolean), B = target.split(/\s+/).filter(Boolean)
  const a = A.map(tok), b = B.map(tok)
  const dp = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
  const out = new Set<number>()
  let i = 0, j = 0, lastDel = -2
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { i++; j++ }
    else if (i < a.length && (j >= b.length || dp[i + 1][j] >= dp[i][j + 1])) { out.add(i); lastDel = i; i++ }
    else { if (lastDel !== i - 1) { out.add(Math.min(i, a.length - 1)); if (i > 0) out.add(i - 1) } j++ }
  }
  return out
}

const isCorrection = (q: Question) => q.kind === 'fix' && /\b(correct|fix)\b/i.test(q.prompt) && !/translate|combine|change|make|rewrite|paraphrase/i.test(q.prompt)

let _bank: Question[] | null = null
/** Another question that practises the same weakness (same tag), for immediate follow-up. */
export function similarQuestion(q: Question, salt = 0): Question | undefined {
  _bank ??= ALL_LESSONS.flatMap(l => [...l.guided, ...l.test])
  if (!q.tag) return undefined
  const same = _bank.filter(x => x.tag === q.tag && x.id !== q.id)
  if (!same.length) return undefined
  let h = salt + 7; for (const c of q.id) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return same[h % same.length]
}

/**
 * One practice question (MCQ or correction). Reports the result once and
 * logs it to activity + mistake tags so the app can spot repeated errors.
 */
export function QuestionCard({ q, index, onResult, compact = false }: { q: Question; index?: number; onResult?: (correct: boolean) => void; compact?: boolean }) {
  const t = useT()
  const L = useL()
  const { state, update } = useStore()
  const [picked, setPicked] = useState<number | null>(null)
  const [text, setText] = useState('')
  const [result, setResult] = useState<null | 'right' | 'punct' | 'wrong'>(null)
  const findMode = isCorrection(q) && q.kind === 'fix'
  const positions = q.kind === 'fix' ? errorPositions(q.source, q.accept[0]) : new Set<number>()
  const [found, setFound] = useState<null | 'yes' | 'reveal'>(findMode && positions.size ? null : 'yes')
  const [tries, setTries] = useState<number[]>([])
  const [follow, setFollow] = useState(false)
  const repeated = !!q.tag && (state.mistakeTags[q.tag] ?? 0) >= 3

  function finish(ok: boolean, r: 'right' | 'punct' | 'wrong') {
    setResult(r)
    update(s => { logAnswers(s, 1, ok ? 1 : 0, ok || !q.tag ? [] : [q.tag]); recordAnswer(s, q, ok) })
    onResult?.(ok)
  }

  return (
    <div className={`rounded-lg border border-line bg-surface ${compact ? 'p-4' : 'p-5'}`}>
      <div className="mb-3 flex gap-3">
        {index !== undefined && <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-sunken text-xs font-semibold text-muted tnum">{index + 1}</span>}
        <div className="min-w-0 flex-1">
          <p className="font-medium text-ink">{q.prompt}</p>
          {q.kind === 'fix' && found !== null && <p className="mt-2 rounded-md bg-sunken px-3 py-2 font-display text-[1.05rem] italic text-ink">{q.source.split(/\s+/).map((w, i) => <span key={i} className={found === 'reveal' && positions.has(i) || tries.includes(i) && positions.has(i) ? 'rounded bg-bad/15 px-0.5 not-italic text-bad underline decoration-bad/50' : ''}>{w} </span>)}</p>}
          {q.kind === 'fix' && found === null && (
            <div className="mt-2">
              <p className="mb-1.5 text-xs font-medium text-navy">{L('Step 1: tap the word that is wrong (or the word next to a missing word).', 'ধাপ ১: ভুল শব্দটিতে ট্যাপ করুন (বা যেখানে শব্দ বাদ পড়েছে তার পাশের শব্দে)।')}</p>
              <div className="flex flex-wrap gap-1.5 rounded-md bg-sunken p-2 font-display text-[1.05rem]">
                {q.source.split(/\s+/).map((w, i) => (
                  <button key={i} onClick={() => {
                    const n = [...tries, i]; setTries(n)
                    if (positions.has(i)) setFound('yes')
                    else if (n.length >= 2) { setFound('reveal'); update(s => { if (q.tag) { s.mistakeTags[q.tag] = (s.mistakeTags[q.tag] ?? 0) + 1 } }) }
                  }} className={`rounded px-1.5 py-0.5 ${tries.includes(i) ? 'bg-bad/15 text-bad line-through' : 'hover:bg-navy-soft'}`}>{w}</button>
                ))}
              </div>
              {tries.length === 1 && <p className="mt-1 text-xs text-warn">{L('Not that word. Read the sentence again: check the verb, the article and the prepositions.', 'এই শব্দটি নয়। বাক্যটি আবার পড়ুন: verb, article ও preposition লক্ষ করুন।')}</p>}
            </div>
          )}
          {q.kind === 'fix' && found === 'yes' && findMode && tries.length > 0 && result === null && <p className="mt-1 text-xs text-good">{L(`${tries.length === 1 ? 'You found the error.' : 'Found it.'} Step 2: rewrite the whole sentence correctly.`, 'ভুলটি খুঁজে পেয়েছেন। ধাপ ২: পুরো বাক্যটি সঠিকভাবে আবার লিখুন।')}</p>}
          {q.kind === 'fix' && found === 'reveal' && result === null && <p className="mt-1 text-xs text-warn">{L('The error is highlighted. Step 2: rewrite the whole sentence correctly.', 'ভুলটি চিহ্নিত করা হয়েছে। ধাপ ২: পুরো বাক্যটি সঠিকভাবে আবার লিখুন।')}</p>}
        </div>
      </div>

      {q.kind === 'mcq' ? (
        <div className="grid gap-2">
          {q.options.map((o, i) => {
            const isAns = i === q.answer, chosen = picked === i
            const tone = result === null ? (chosen ? 'border-navy bg-navy-soft' : 'border-line hover:border-navy/50')
              : isAns ? 'border-good bg-good/10' : chosen ? 'border-bad bg-bad/10' : 'border-line opacity-70'
            return (
              <button key={i} disabled={result !== null}
                onClick={() => { setPicked(i); finish(i === q.answer, i === q.answer ? 'right' : 'wrong') }}
                className={`flex items-center gap-3 rounded-md border px-3 py-2.5 text-left text-[0.95rem] transition-colors ${tone}`}>
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-current text-[10px] font-semibold opacity-70">{String.fromCharCode(65 + i)}</span>
                <span className="min-w-0">{o}</span>
                {result !== null && isAns && <Icon name="check" className="ml-auto text-good" />}
              </button>
            )
          })}
        </div>
      ) : (
        found !== null && <div className="grid gap-2">
          <textarea value={text} onChange={e => setText(e.target.value)} disabled={result !== null} rows={2}
            className="input font-display text-[1.02rem]" placeholder={L('Type your corrected sentence…', 'সঠিক বাক্যটি ইংরেজিতে লিখুন…')} aria-label="Your answer" />
          {result === null && <div><button className="btn-primary" disabled={!text.trim()} onClick={() => {
            const g = gradeFix(text, q.accept)
            finish(g !== 'wrong', g === 'exact' ? 'right' : g === 'punct' ? 'punct' : 'wrong')
          }}>{t('check')}</button></div>}
        </div>
      )}

      {result && (
        <div className={`fade-in mt-3 rounded-md border px-3 py-2.5 text-sm ${result === 'wrong' ? 'border-bad/30 bg-bad/5' : 'border-good/30 bg-good/5'}`}>
          <div className={`mb-1 flex items-center gap-1.5 font-semibold ${result === 'wrong' ? 'text-bad' : 'text-good'}`}>
            <Icon name={result === 'wrong' ? 'x' : 'check'} size={16} />
            {result === 'wrong' ? t('incorrect') : result === 'punct' ? 'Correct — check punctuation' : t('correct')}
          </div>
          {q.kind === 'fix' && result !== 'right' && <p className="mb-1">{L('Accepted answer:', 'গ্রহণযোগ্য উত্তর:')} <span className="font-medium">{q.accept[0]}</span></p>}
          <p className="text-ink">{q.explain.en}</p>
          <BnNote text={q.explain.bn} force={result === 'wrong' && repeated} />
          {result === 'wrong' && repeated && <p className="mt-1 text-xs text-warn">You have missed this kind of question several times, so the Bangla explanation is shown automatically.</p>}
          {result === 'wrong' && !follow && similarQuestion(q) && <button className="mt-2 text-sm font-medium text-navy hover:underline" onClick={() => setFollow(true)}>{L('Practise the same point again', 'একই বিষয় আবার অনুশীলন করুন')}</button>}
        </div>
      )}
      {follow && (() => { const sq = similarQuestion(q); return sq ? <div className="mt-3 border-l-2 border-navy/30 pl-3"><p className="mb-2 text-xs font-medium text-navy">{L('Follow-up: same weakness, new example', 'একই দুর্বলতার ওপর নতুন অনুশীলন')}</p><QuestionCard q={sq} compact /></div> : null })()}
    </div>
  )
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="rounded-lg border border-dashed border-line px-6 py-10 text-center"><p className="font-medium">{title}</p>{children && <div className="mt-2 text-sm text-muted">{children}</div>}</div>
}

export const wordCount = (s: string) => (s.trim().match(/[A-Za-z0-9ঀ-৿'’-]+/g) ?? []).length
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)

/** Honest provenance label for every model / sample answer (M1-R, P0-4). */
export const MODEL_NOTE = 'Written by the course authors as a model, not an official answer, and not yet reviewed by an independent teacher.'
export function ModelNote() { return <p className="mb-1 text-[11px] leading-snug text-faint">{MODEL_NOTE}</p> }
