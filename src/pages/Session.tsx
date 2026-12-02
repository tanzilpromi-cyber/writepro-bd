import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore, logAnswers, logWords, today } from '../store/store'
import { useL } from '../i18n'
import { href } from '../router'
import { Bar, BiText, BnNote, Empty, PageHeader, Pill, QuestionCard, Section, gradeFix, normalise, uid, wordCount, ModelNote } from '../components/ui'
import { Icon } from '../components/Icon'
import { FeedbackReport } from '../components/FeedbackReport'
import { SentenceClinic, clinicItems } from '../components/SentenceClinic'
import { SelfMarkWriting } from '../components/SelfMarkWriting'
import { sessionSnapshot } from '../engine/versioning'
import { aiName, useAiAvailable } from '../components/AiAssist'
import { LabExerciseCard } from '../components/LabExerciseCard'
import { recordEvidence } from '../engine/vocabKnowledge'
import { CriticalReadingCard } from '../components/CriticalReadingCard'
import { CompositionWorkspace } from '../components/CompositionWorkspace'
import { RevisionLoop } from '../components/RevisionLoop'
import { topWeaknesses } from '../engine/revision'
import { ESSAY_TOPICS } from '../data/topics'
import { criticalById } from '../data/critical'
import { WordCard } from './Vocab'
import { lessonById } from '../data'
import { ARGUMENTS, PASSAGES } from '../data/reading'
import { BLOCKS, canAdvance, colKey, grammarContent, recordItem, sessionPlan, transformContent, vocabContent, type SessionPlan } from '../engine/adaptive'
import { aiErrorMessage, aiEvaluate, aiJson, lessonForTag, ruleEvaluate, type CoachResult } from '../engine/coach'
import { analyse } from '../engine/rules'
import { reviewCard, vocabKey } from '../engine/learning'
import { recordWritingErrors, recordWritingSuccess, TAG_LESSON } from '../engine/mastery'
import { TOTAL_DAYS, buildCurriculum } from '../engine/curriculum'
import type { BlockId, BlockRecord, Question, SessionRecord, TranslationItem, UserState } from '../types'

const TRANSITIONS = ['however', 'moreover', 'therefore', 'consequently', 'in addition', 'for example', 'for instance', 'as a result', 'on the other hand', 'in contrast', 'although', 'because', 'yet', 'but', 'so', 'then', 'finally', 'instead', 'while', 'whereas', 'since', 'thus', 'also', 'indeed', 'unless', 'if']

/** Seconds of active attention: counts only while the page is visible and the learner interacted in the last 45 s. */
function useActiveSeconds(active: boolean, onTick: (secs: number) => void) {
  const last = useRef(Date.now())
  useEffect(() => {
    const mark = () => { last.current = Date.now() }
    const evs = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const
    evs.forEach(e => window.addEventListener(e, mark, { passive: true }))
    return () => evs.forEach(e => window.removeEventListener(e, mark))
  }, [])
  useEffect(() => {
    if (!active) return
    let acc = 0
    const h = setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - last.current < 45_000) acc++
      if (acc >= 10) { onTick(acc); acc = 0 }
    }, 1000)
    return () => { clearInterval(h); if (acc) onTick(acc) }
  }, [active]) // eslint-disable-line react-hooks/exhaustive-deps
}

const SHORT_BN: Record<BlockId, string> = { grammar: 'ব্যাকরণ', vocab: 'শব্দভান্ডার', transform: 'রূপান্তর', reading: 'পঠন', writing: 'লেখা', feedback: 'ফিডব্যাক' }
const SHORT: Record<BlockId, string> = { grammar: 'Grammar', vocab: 'Vocabulary', transform: 'Transformation', reading: 'Reading', writing: 'Writing', feedback: 'Feedback' }
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

function useSession() {
  const { state, update } = useStore()
  const day = state.program?.day ?? 1
  const rec = state.program?.sessions[day]
  const patch = (fn: (r: SessionRecord, s: UserState) => void) => update(s => {
    const p = s.program; if (!p) return
    const r = p.sessions[p.day] ??= { day: p.day, date: today(), blocks: {} }
    fn(r, s)
    if (!r.completedAt && BLOCKS.every(b => r.blocks[b.id]?.done)) { r.completedAt = new Date().toISOString(); p.lastAdvanceDate = today() }
  })
  const block = (id: BlockId, planned: number) => (r: SessionRecord): BlockRecord => (r.blocks[id] ??= { seconds: 0, done: false, correct: 0, total: 0, planned })
  return { state, update, day, rec, patch, block }
}

// ───────────── Blocks ─────────────

/** Review-day teaching step (M2): the rule behind each of the learner's most frequent recent mistakes. */
function ErrorReview() {
  const { state } = useSession()
  const since = new Date(); since.setDate(since.getDate() - 14)
  const counts: Record<string, number> = {}
  for (const m of state.mistakeLog) if (m.date >= since.toISOString().slice(0, 10) && m.tag !== 'other') counts[m.tag] = (counts[m.tag] ?? 0) + 1
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([t, n]) => ({ t, n, l: lessonForTag(t) })).filter(x => x.l).slice(0, 3)
  return (
    <Section title={<span className="flex flex-wrap items-center gap-2"><Pill tone="navy">Error review</Pill>The rules behind your recent mistakes</span>}>
      {top.length ? <ul className="grid gap-3 text-sm">{top.map(x => <li key={x.t} className="rounded-md border border-line p-3"><p className="font-medium">{x.l!.area} <span className="text-muted">({x.n}× in 14 days)</span></p><p className="mt-1">{x.l!.detail.en}</p><BnNote text={x.l!.detail.bn} /><a className="mt-1 inline-block text-navy hover:underline" href={href('lesson', x.l!.lesson)}>Revise the lesson</a></li>)}</ul>
        : <p className="text-sm text-muted">No recurring mistakes in the last 14 days. The items below are spaced reviews of earlier questions.</p>}
    </Section>
  )
}

/** Consolidation-day teaching step (M2): the key rule from each lesson taught this month. */
function MonthRecap({ month }: { month: number }) {
  const { state } = useSession()
  const plan = buildCurriculum(state.program?.track ?? 'Mixed')
  const ids = [...new Set(plan.slice((month - 1) * 30, Math.min(TOTAL_DAYS, month * 30)).flatMap(d => (d.focus && 'lesson' in d.focus ? [d.focus.lesson] : [])))]
  const units = [...new Set(plan.slice((month - 1) * 30, Math.min(TOTAL_DAYS, month * 30)).flatMap(d => (d.focus && 'unit' in d.focus ? [d.focus.unit.title] : [])))]
  return (
    <Section title={<span className="flex flex-wrap items-center gap-2"><Pill tone="navy">Month {month} recap</Pill>Key rules from this month</span>}>
      <ul className="grid gap-2 text-sm">{ids.map(id => { const l = lessonById(id); return l && <li key={id}><a className="font-medium text-navy hover:underline" href={href('lesson', id)}>{l.title}</a>: {l.objectives[0]}</li> })}</ul>
      {units.length > 0 && <p className="mt-2 text-xs text-muted">Practice units this month: {units.join(' · ')}</p>}
    </Section>
  )
}

function GrammarBlock({ sp, planned }: { sp: SessionPlan; planned: number }) {
  const { state, patch, block } = useSession()
  const c = useMemo(() => grammarContent(state, sp), [sp.plan.day]) // eslint-disable-line react-hooks/exhaustive-deps
  const lesson = c.lessonId ? lessonById(c.lessonId) : undefined
  const remedial = c.remedialId ? lessonById(c.remedialId) : undefined
  const unit = sp.plan.focus && 'unit' in sp.plan.focus ? sp.plan.focus.unit : undefined
  const [answered, setAnswered] = useState<Set<string>>(new Set())
  function onResult(q: Question, ok: boolean) {
    const n = new Set(answered); n.add(q.id); setAnswered(n)
    patch((r, s) => { const b = block('grammar', planned)(r); b.total++; if (ok) b.correct++; recordItem(s, q, ok); if (n.size >= c.questions.length) { b.done = true; if (c.remedialId && s.program?.catchUp?.includes(c.remedialId)) s.program.catchUp = s.program.catchUp.filter(x => x !== c.remedialId) } })
  }
  return (
    <div className="grid gap-4">
      {remedial && (
        <Section title={<span className="flex flex-wrap items-center gap-2"><Pill tone="warn">Remedial</Pill>{remedial.title}</span>}>
          <div className="grid gap-3 text-[0.98rem]">{remedial.explain.slice(0, 2).map((b, i) => <BiText key={i} bi={b} force />)}</div>
          <a className="mt-2 inline-block text-sm font-medium text-navy hover:underline" href={href('lesson', remedial.id)}>Open the full lesson</a>
        </Section>
      )}
      {lesson && c.teach && (
        <Section title={<span className="flex flex-wrap items-center gap-2"><Pill tone="navy">Learn</Pill>{lesson.title}</span>}>
          <ul className="mb-3 grid gap-1 text-sm">{lesson.objectives.map(o => <li key={o} className="flex gap-2"><Icon name="target" size={15} className="mt-1 shrink-0 text-navy" />{o}</li>)}</ul>
          <div className="grid gap-3 text-[0.98rem]">{lesson.explain.map((b, i) => <BiText key={i} bi={b} />)}</div>
          {lesson.examples.slice(0, 2).map((p, i) => <div key={i} className="mt-3 rounded-md border border-line p-3 text-sm">{p.wrong && <p className="text-bad line-through decoration-bad/40">{p.wrong}</p>}<p className="font-display text-[1rem]">{p.right}</p><p className="mt-1 text-muted">{p.why.en}</p><BnNote text={p.why.bn} /></div>)}
          <a className="mt-3 inline-block text-sm font-medium text-navy hover:underline" href={href('lesson', lesson.id)}>Full lesson with all examples and mistakes</a>
        </Section>
      )}
      {unit?.card && (
        <Section title={<span className="flex flex-wrap items-center gap-2"><Pill tone="navy">{sp.plan.type === 'learn' ? 'Learn' : 'Recap'}</Pill>{unit.title}</span>}>
          <p className="mb-2 text-sm text-muted">{unit.objective}</p>
          <div className="grid gap-3 text-[0.98rem]"><BiText bi={{ en: unit.card.en, bn: unit.card.bn }} /></div>
          {sp.plan.type === 'learn' && (
            <div className="mt-3 rounded-md border border-line p-3 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Weak</p>
              <p className="text-bad">{unit.card.weak}</p>
              <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-muted">Strong</p>
              <p className="font-display text-[1rem]">{unit.card.strong}</p>
              <p className="mt-2 text-muted"><b className="text-ink">Why: </b>{unit.card.why.en}</p>
              <BnNote text={unit.card.why.bn} />
            </div>
          )}
        </Section>
      )}
      {lesson && !c.teach && sp.plan.focus && 'lesson' in sp.plan.focus && (
        <Section title={<span className="flex flex-wrap items-center gap-2"><Pill tone="navy">{(sp.plan.focusDay ?? 1) >= 2 ? 'Technique recap' : 'Recap'}</Pill>{lesson.title}</span>}>
          {(sp.plan.focusDay ?? 1) >= 2
            ? <div className="grid gap-3 text-[0.98rem]"><BiText bi={lesson.explain[lesson.explain.length - 1]} /></div>
            : <div className="grid gap-3 text-sm">
                {(() => { const e = lesson.examples[lesson.examples.length - 1]; return e && <div className="rounded-md border border-line p-3"><p className="eyebrow mb-1">Worked example</p>{e.wrong && <p className="text-bad line-through decoration-bad/40">{e.wrong}</p>}<p className="font-display text-[1rem]">{e.right}</p><p className="mt-1 text-muted">{e.why.en}</p><BnNote text={e.why.bn} /></div> })()}
                {(() => { const m = lesson.mistakes[0]; return m && <div className="rounded-md border border-line p-3"><p className="eyebrow mb-1">Common mistake</p>{m.wrong && <p className="text-bad line-through decoration-bad/40">{m.wrong}</p>}<p className="font-display text-[1rem]">{m.right}</p><p className="mt-1 text-muted">{m.why.en}</p><BnNote text={m.why.bn} /></div> })()}
              </div>}
          <p className="mt-3 text-xs text-muted">Now test yourself. Missed items return in later sessions for spaced review.</p>
        </Section>
      )}
      {sp.plan.type === 'review' && <ErrorReview />}
      {sp.plan.type === 'consolidate' && <MonthRecap month={sp.plan.month} />}
      {c.reviewCount > 0 && <p className="text-xs text-muted">{c.reviewCount} item(s) you missed earlier are included for spaced review.</p>}
      {c.questions.map((q, i) => <QuestionCard key={q.id} q={q} index={i} compact onResult={ok => onResult(q, ok)} />)}
    </div>
  )
}

function VocabBlock({ sp, planned }: { sp: SessionPlan; planned: number }) {
  const { state, patch, block } = useSession()
  const c = useMemo(() => vocabContent(state, sp), [sp.plan.day]) // eslint-disable-line react-hooks/exhaustive-deps
  const [flipped, setFlipped] = useState<Record<string, boolean>>({})
  const [doneItems, setDoneItems] = useState<Record<string, boolean>>({})
  const [sentence, setSentence] = useState('')
  const [checked, setChecked] = useState<null | string>(null)
  const target = c.fresh[0]?.word ?? c.due[0]?.word ?? c.colNew[0]?.phrase ?? c.colDue[0]?.phrase ?? 'significant'
  const items = [...c.due.map(w => ({ key: vocabKey(w), label: w.word, kind: 'due' as const, w })), ...c.fresh.map(w => ({ key: vocabKey(w), label: w.word, kind: 'new' as const, w }))]
  const cols = [...c.colDue.map(x => ({ ...x, kind: 'due' as const })), ...c.colNew.map(x => ({ ...x, kind: 'new' as const }))]
  const [applied, setApplied] = useState<Record<string, boolean>>({})
  const allDone = (ap = applied) => items.every(i => doneItems[i.key]) && cols.every(x => doneItems[colKey(x.phrase)]) && c.apply.every(q => q.id in ap)
  function grade(key: string, g: 0 | 3 | 4 | 5) {
    const n = { ...doneItems, [key]: true }; setDoneItems(n)
    patch((r, s) => { s.vocab[key] = reviewCard(s.vocab[key], g); const b = block('vocab', planned)(r); b.total++; if (g >= 3) b.correct++; if (checked === 'ok' && items.every(i => n[i.key]) && cols.every(x => n[colKey(x.phrase)]) && c.apply.every(q => q.id in applied)) b.done = true })
  }
  function checkSentence() {
    const has = new RegExp(target.split(' ')[0].slice(0, Math.max(4, target.split(' ')[0].length - 2)), 'i').test(sentence)
    const errs = analyse(sentence).issues.filter(i => i.severity === 'error')
    const ok = has && wordCount(sentence) >= 6 && errs.length === 0
    setChecked(ok ? 'ok' : !has ? 'missing' : wordCount(sentence) < 6 ? 'short' : 'errors:' + errs.map(e => `${e.original} → ${e.replacement ?? '?'}`).join('; '))
    patch((r, s) => { const b = block('vocab', planned)(r); logWords(s, wordCount(sentence)); if (ok && allDone()) b.done = true })
  }
  return (
    <div className="grid gap-4">
      {items.length === 0 && cols.length === 0 && <p className="text-sm text-muted">No words are due and no new words are scheduled today. Use the time for the sentence task below, then browse the <a className="text-navy hover:underline" href={href('vocab')}>word bank</a>.</p>}
      {items.map(it => (
        <div key={it.key} className="card p-4">
          <div className="mb-2 flex items-center gap-2">{it.kind === 'due' ? <Pill tone="warn">Review</Pill> : <Pill tone="navy">New word</Pill>}{doneItems[it.key] && <Icon name="check" className="text-good" />}</div>
          {it.kind === 'due' && !flipped[it.key] ? (
            <div className="flex flex-wrap items-center justify-between gap-3"><span className="font-display text-2xl font-semibold">{it.label}</span><button className="btn-ghost" onClick={() => setFlipped(f => ({ ...f, [it.key]: true }))}>Recall the meaning, then show</button></div>
          ) : <WordCard w={it.w} compact />}
          {(it.kind === 'new' || flipped[it.key]) && !doneItems[it.key] && (
            <div className="mt-3 flex flex-wrap gap-2">
              {it.kind === 'new' ? <button className="btn-primary" onClick={() => grade(it.key, 4)}>Add to my review queue</button>
                : ([[0, 'Forgot'], [3, 'Hard'], [4, 'Good'], [5, 'Easy']] as const).map(([g, l]) => <button key={g} className="btn-ghost" onClick={() => grade(it.key, g)}>{l}</button>)}
            </div>
          )}
        </div>
      ))}
      {cols.map(x => (
        <div key={x.phrase} className="card p-4">
          <div className="mb-1 flex items-center gap-2">{x.kind === 'due' ? <Pill tone="warn">Collocation review</Pill> : <Pill tone="navy">New collocation</Pill>}{doneItems[colKey(x.phrase)] && <Icon name="check" className="text-good" />}</div>
          <p className="font-display text-xl font-semibold">{x.phrase}</p><p className="bn text-sm" lang="bn">{x.bn}</p><p className="mt-1 font-display italic text-muted">{x.example}</p>
          {!doneItems[colKey(x.phrase)] && <div className="mt-2 flex gap-2">{x.kind === 'new' ? <button className="btn-primary" onClick={() => grade(colKey(x.phrase), 4)}>Add to review</button> : <><button className="btn-ghost" onClick={() => grade(colKey(x.phrase), 0)}>Did not remember</button><button className="btn-ghost" onClick={() => grade(colKey(x.phrase), 4)}>Remembered</button></>}</div>}
        </div>
      ))}
      {c.apply.length > 0 && (
        <Section title="Apply the words">
          <p className="mb-3 text-sm text-muted">Recognising a word is not enough: choose it in context and pair it with its natural partners.</p>
          <div className="grid gap-3">{c.apply.map((q, i) => <QuestionCard key={q.id} q={q} index={i} compact onResult={ok => { const n = { ...applied, [q.id]: ok }; setApplied(n); patch((r, s) => { const b = block('vocab', planned)(r); b.total++; if (ok) b.correct++; if (c.applyWords[i]) recordEvidence(s, c.applyWords[i], 'use', ok); if (checked === 'ok' && allDone(n)) b.done = true }) }} />)}</div>
        </Section>
      )}
      <Section title="Use it in your own sentence">
        <p className="text-sm">Write one meaningful sentence (6+ words) using <b>{target}</b>. Production, not recognition, is what makes vocabulary stick.</p>
        <BnNote text="শব্দটি নিজের বাক্যে ব্যবহার করলে তা দীর্ঘদিন মনে থাকে।" />
        <textarea id="v-sent" className="input mt-2 font-display" rows={2} value={sentence} onChange={e => { setSentence(e.target.value); setChecked(null) }} />
        <button className="btn-ghost mt-2" disabled={!sentence.trim()} onClick={checkSentence}>Check sentence</button>
        {checked && <p className={`mt-2 text-sm ${checked === 'ok' ? 'text-good' : 'text-warn'}`}>{checked === 'ok' ? 'Good: the word is used and no grammar problems were detected.' : checked === 'missing' ? `Your sentence does not contain "${target}".` : checked === 'short' ? 'Write a fuller sentence (at least 6 words) that shows the meaning.' : `Fix: ${checked.slice(7)}`}</p>}
        {checked === 'ok' && !allDone() && <p className="mt-1 text-xs text-muted">Finish the word cards above to complete this block.</p>}
      </Section>
    </div>
  )
}

function ChipTrainer({ item, onDone }: { item: TranslationItem; onDone: (ok: boolean) => void }) {
  const chips = useMemo(() => { const w = item.right[0].replace(/[.!?]$/, '').split(/\s+/); const r = [...w]; for (let i = r.length - 1; i > 0; i--) { const j = (i * 7 + 3) % (i + 1); [r[i], r[j]] = [r[j], r[i]] } return r }, [item])
  const [built, setBuilt] = useState<number[]>([])
  const [res, setRes] = useState<null | boolean>(null)
  const sentence = built.map(k => chips[k]).join(' ')
  return (
    <div>
      <p className="bn text-lg" lang="bn">{item.bn}</p>
      <div className="mt-2 min-h-[48px] rounded-md border border-dashed border-line bg-sunken p-2 font-display text-lg">{sentence || <span className="text-faint">Tap the words in English order…</span>}</div>
      <div className="mt-2 flex flex-wrap gap-2">{chips.map((c, k) => <button key={k} disabled={built.includes(k) || res !== null} onClick={() => setBuilt(b => [...b, k])} className="rounded-md border border-line bg-surface px-3 py-1.5 hover:border-navy/50 disabled:opacity-30">{c}</button>)}</div>
      <div className="mt-2 flex gap-2"><button className="btn-quiet" disabled={!built.length || res !== null} onClick={() => setBuilt(b => b.slice(0, -1))}>Undo</button>
        <button className="btn-primary" disabled={built.length !== chips.length || res !== null} onClick={() => { const ok = item.right.some(r => normalise(r) === normalise(sentence)); setRes(ok); onDone(ok) }}>Check</button></div>
      {res !== null && <div className="mt-2 text-sm">{res ? <span className="text-good">Correct English order.</span> : <>Natural order: <b className="font-display">{item.right[0]}</b></>}<p className="mt-1 text-muted">Word-for-word (wrong): <span className="line-through">{item.wrong}</span></p><BnNote text={item.why.bn} force={!res} /></div>}
    </div>
  )
}

function TransformBlock({ sp, planned }: { sp: SessionPlan; planned: number }) {
  const { state, patch, block } = useSession()
  const c = useMemo(() => transformContent(state, sp), [sp.plan.day]) // eslint-disable-line react-hooks/exhaustive-deps
  const parts = [c.trainer && 'trainer', c.lab && 'lab', c.translation && 'translation', ...c.fixes.map(f => f.id)].filter(Boolean) as string[]
  const [done, setDone] = useState<Record<string, boolean>>({})
  const [tr, setTr] = useState(''); const [trRes, setTrRes] = useState<string | null>(null)
  function mark(key: string, ok: boolean, words = 0) {
    const n = { ...done, [key]: true }; setDone(n)
    patch((r, s) => { const b = block('transform', planned)(r); b.total++; if (ok) b.correct++; logWords(s, words); if (parts.every(p => n[p])) b.done = true })
  }
  return (
    <div className="grid gap-4">
      {c.trainer && <Section title="Bangla → English word order"><ChipTrainer item={c.trainer} onDone={ok => mark('trainer', ok)} /></Section>}
      {c.lab && (
        <div><h3 className="mb-2 font-semibold">Sentence engineering</h3>
          <LabExerciseCard ex={c.lab} inSession onComplete={(ok, w) => mark('lab', ok, w)} /></div>
      )}
      {c.translation && (
        <Section title="Translation">
          <p className="bn text-lg" lang="bn">{c.translation.bn}</p>
          <textarea id="t-tr" className="input mt-2 font-display" rows={2} value={tr} onChange={e => setTr(e.target.value)} placeholder="Natural English…" />
          <button className="btn-ghost mt-2" disabled={wordCount(tr) < 2 || trRes !== null} onClick={() => { const g = gradeFix(tr, c.translation!.right); setTrRes(g); mark('translation', g !== 'wrong', wordCount(tr)) }}>Check</button>
          {trRes && <div className="fade-in mt-2 text-sm"><p className={trRes === 'wrong' ? 'text-warn' : 'text-good'}>{trRes === 'wrong' ? 'Different from the stored answers; compare carefully.' : 'Matches an accepted translation.'}</p><p className="mt-1"><span className="text-muted line-through">{c.translation.wrong}</span> → <b className="font-display">{c.translation.right[0]}</b></p><p className="mt-1">{c.translation.why.en}</p><BnNote text={c.translation.why.bn} force={trRes === 'wrong'} /></div>}
        </Section>
      )}
      {c.fixes.map((q, i) => <QuestionCard key={q.id} q={q} index={i} compact onResult={ok => mark(q.id, ok)} />)}
    </div>
  )
}

const CHECK_POINTS: Record<'summary' | 'linking' | 'evaluate', { en: string; bn: string }[]> = {
  summary: [
    { en: 'It states the same central idea as the model (not a detail or example).', bn: 'মডেলের মতো একই কেন্দ্রীয় ভাব বলা হয়েছে (খুঁটিনাটি বা উদাহরণ নয়)।' },
    { en: 'It is in my own words, without long copied phrases.', bn: 'নিজের ভাষায় লেখা, দীর্ঘ অংশ হুবহু কপি করা হয়নি।' },
    { en: 'It adds no opinion or information that is not in the passage.', bn: 'অনুচ্ছেদে নেই এমন মত বা তথ্য যোগ করা হয়নি।' },
  ],
  linking: [
    { en: 'The linking words I named really appear in the passage.', bn: 'যে সংযোজক শব্দগুলো লিখেছি সেগুলো সত্যিই অনুচ্ছেদে আছে।' },
    { en: 'For each one, I said correctly what it signals (contrast, result, addition, example…).', bn: 'প্রতিটি কী বোঝায় (বৈপরীত্য, ফল, সংযোজন, উদাহরণ…) তা সঠিকভাবে লিখেছি।' },
  ],
  evaluate: [
    { en: 'I identified the argument\'s conclusion.', bn: 'যুক্তির সিদ্ধান্ত চিহ্নিত করেছি।' },
    { en: 'I named the key assumption or flaw that the model answer identifies.', bn: 'মডেল উত্তরে যে মূল অনুমান বা দুর্বলতা চিহ্নিত, সেটি বলেছি।' },
    { en: 'I said what evidence would test or weaken it.', bn: 'কোন প্রমাণ এটি যাচাই বা দুর্বল করবে তা বলেছি।' },
  ],
}

/** Runs of 4+ consecutive words copied from the source (a detectable fact, shown as information). */
function copiedRuns(answer: string, source: string) {
  const tok = (x: string) => x.toLowerCase().replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean)
  const a = tok(answer), src = ' ' + tok(source).join(' ') + ' '
  const out: string[] = []
  for (let i = 0; i + 4 <= a.length; i++) { const g = a.slice(i, i + 4).join(' '); if (src.includes(' ' + g + ' ') && !out.some(o => o.includes(g))) out.push(g) }
  return out
}

function ReadingBlock({ sp, planned }: { sp: SessionPlan; planned: number }) {
  if (sp.plan.reading.kind === 'critical') return <CriticalBlock sp={sp} planned={planned} />
  return <ClassicReadingBlock sp={sp} planned={planned} />
}

/** Phase 5: a Critical Reading passage — skill questions on one day, the written response on the next. */
function CriticalBlock({ sp, planned }: { sp: SessionPlan; planned: number }) {
  const { patch, block } = useSession()
  const { reading } = sp.plan
  const p = criticalById(reading.id)
  if (!p) return <p className="text-sm text-muted">This passage is not available.</p>
  const questions = reading.task === 'questions'
  return (
    <div className="grid gap-3">
      <p className="text-sm text-muted">{questions ? 'Today: answer the seven skill questions. Tomorrow\'s session asks for a written response to the same passage.' : 'Today: write a response to the passage you analysed in your last session. Re-read it first.'}</p>
      <CriticalReadingCard p={p} mode={questions ? 'questions' : 'response'}
        onQuestion={(ok, n) => patch(r => { const b = block('reading', planned)(r); b.total++; if (ok) b.correct++; if (n >= p.qs.length) b.done = true })}
        onResponse={ok => patch(r => { const b = block('reading', planned)(r); b.total++; if (ok) b.correct++; b.done = true })} />
    </div>
  )
}

function ClassicReadingBlock({ sp, planned }: { sp: SessionPlan; planned: number }) {
  const { state, patch, block } = useSession()
  const { reading } = sp.plan
  const passage = reading.kind === 'passage' ? PASSAGES.find(p => p.id === reading.id) : undefined
  const arg = reading.kind === 'argument' ? ARGUMENTS.find(a => a.id === reading.id) : undefined
  const qs = reading.task === 'questions' ? (passage ? passage.qs : arg ? [arg.q] : []) : reading.task === 'evaluate' && arg ? [arg.q] : []
  const [answered, setAnswered] = useState(0)
  const [text, setText] = useState(''); const [shown, setShown] = useState(false)
  const needsWriting = reading.task !== 'questions'
  const [okCount, setOk] = useState(0)
  function finishQ(ok: boolean) {
    const n = answered + 1; setAnswered(n); if (ok) setOk(o => o + 1)
    patch(r => { const b = block('reading', planned)(r); b.total++; if (ok) b.correct++; if (n >= qs.length && !needsWriting) b.done = true })
  }
  // Open answers are never marked by length (M1-R). The learner compares with the model and
  // records a self-check; with AI available, Claude judges the answer against the same points.
  const [checks, setChecks] = useState<boolean[]>([])
  const [marked, setMarked] = useState<null | { ok: boolean; by: 'self' | 'ai'; comment?: string }>(null)
  const [aiBusy, setAiBusy] = useState(false)
  const ai = useAiAvailable()
  const points = CHECK_POINTS[reading.task as 'summary' | 'linking' | 'evaluate'] ?? []
  const source = passage?.text ?? arg?.text ?? ''
  const modelText = reading.task === 'summary' ? passage?.summary ?? '' : reading.task === 'evaluate' ? arg?.q.explain.en ?? '' : `Linking words in the passage: ${TRANSITIONS.filter(t => new RegExp(`\\b${t}\\b`, 'i').test(source)).join(', ')}`
  function submitWriting() {
    setShown(true)
    patch((_r, s) => { logWords(s, wordCount(text)) })
  }
  function record(ok: boolean, by: 'self' | 'ai', comment?: string) {
    setMarked({ ok, by, comment })
    patch(r => { const b = block('reading', planned)(r); b.total++; if (ok) b.correct++; if (answered >= qs.length) b.done = true })
  }
  async function checkWithAi() {
    setAiBusy(true)
    const taskText = reading.task === 'summary' ? 'state the central idea in one sentence in their own words' : reading.task === 'linking' ? 'name linking words from the passage and what each signals' : 'state what the argument concludes, what it assumes and what evidence would test it'
    try {
      const r = await aiJson<{ met: boolean[]; comment: string }>([
        'You are checking a learner\'s short written answer about a reading text. Judge only whether each point is met; ignore length and do not reward difficult vocabulary.',
        `Task: ${taskText}.`, `Text: """${source}"""`, `Model answer / key: """${modelText}"""`,
        'Points to judge:', ...points.map((p, i) => `${i + 1}. ${p.en}`),
        `Learner's answer: """${text}"""`,
        `Reply with only JSON: {"met": [${points.map(() => 'true|false').join(', ')}], "comment": "<one or two sentences: what is right and the most important thing missing>"}`,
      ].join('\n'), state.apiKey)
      const met = points.map((_, i) => !!r.met?.[i])
      setChecks(met); record(met.every(Boolean), 'ai', String(r.comment ?? ''))
    } catch { /* stay with the self-check */ }
    setAiBusy(false)
  }
  const body = passage?.text ?? arg?.text ?? ''
  return (
    <div className="grid gap-4">
      <Section title={passage ? passage.title : 'Analyse the argument'} right={<Pill>{reading.task === 'questions' ? 'First reading' : 'Deep reading'}</Pill>}>
        <p className="font-display text-[1.05rem] leading-relaxed">{body}</p>
        {reading.task === 'questions' && <p className="mt-3 text-xs text-muted">Read once for the main idea, then answer. Tip: underline the claim and its support.</p>}
      </Section>
      {qs.map((q, i) => <QuestionCard key={q.id} q={q} index={i} compact onResult={ok => finishQ(ok)} />)}
      {needsWriting && (
        <Section title={reading.task === 'linking' ? 'Analyse how the passage is linked' : reading.task === 'summary' ? 'Summarise in one sentence' : 'Evaluate the argument in writing'}>
          <p className="text-sm">{reading.task === 'linking' ? 'Find three linking words or phrases in the passage. For each, write what it signals (contrast, result, addition, example…).' : reading.task === 'summary' ? 'Write the central idea in one sentence of 10–35 words, in your own words.' : 'In 2–4 sentences: what does the argument conclude, what does it assume, and what evidence would test it?'}</p>
          <BnNote text={reading.task === 'linking' ? 'সংযোগকারী শব্দগুলো লেখকের যুক্তির দিক দেখায়।' : reading.task === 'summary' ? 'নিজের ভাষায় এক বাক্যে মূলভাব লিখুন।' : 'সিদ্ধান্ত, অনুমান ও প্রয়োজনীয় প্রমাণ চিহ্নিত করুন।'} />
          <textarea id="r-write" className="input mt-2 font-display" rows={3} value={text} onChange={e => setText(e.target.value)} />
          <div className="mt-2 flex items-center gap-2"><span className="mr-auto text-xs tnum text-muted">{wordCount(text)} words</span><button className="btn-ghost" disabled={wordCount(text) < 8 || shown || answered < qs.length} onClick={submitWriting}>Submit</button></div>
          {shown && <div className="fade-in mt-3 grid gap-3 rounded-md border border-navy/25 bg-navy-soft/40 p-3 text-sm">
            {reading.task === 'summary' && passage && <div><div className="eyebrow mb-1">Model summary</div><ModelNote /><p className="font-display">{passage.summary}</p></div>}
            {reading.task === 'linking' && <p>Linking words in this passage include: {TRANSITIONS.filter(t => new RegExp(`\\b${t}\\b`, 'i').test(body)).join(', ') || 'few explicit connectors; the author links ideas through repeated key nouns'}.</p>}
            {reading.task === 'evaluate' && arg && <div><div className="eyebrow mb-1">Key point</div><p>{arg.q.explain.en} <span className="text-muted">({arg.skill})</span></p></div>}
            {reading.task === 'summary' && passage && copiedRuns(text, passage.text).length > 0 && <p className="text-warn">Copied from the passage: “{copiedRuns(text, passage.text).slice(0, 3).join('”, “')}”. Try to restate these in your own words.</p>}
            {reading.task === 'linking' && (() => { const named = TRANSITIONS.filter(t => new RegExp(`\\b${t}\\b`, 'i').test(text)); const inP = named.filter(t => new RegExp(`\\b${t}\\b`, 'i').test(body)); return named.length ? <p className="text-muted">Of the linking words you named, {inP.length ? inP.join(', ') : 'none'} appear{inP.length === 1 ? 's' : ''} in the passage.</p> : null })()}
            {!marked ? (<div>
              <p className="font-medium">Check your answer against the model. Tick only what is true:</p>
              <ul className="mt-2 grid gap-1.5">{points.map((p, i) => <li key={i}><label className="flex gap-2"><input type="checkbox" className="mt-1" checked={!!checks[i]} onChange={e => setChecks(c => { const n = [...c]; n[i] = e.target.checked; return n })} /><span>{p.en}<span className="bn block text-xs text-muted" lang="bn">{p.bn}</span></span></label></li>)}</ul>
              <div className="mt-2 flex flex-wrap gap-2">
                <button className="btn-ghost" onClick={() => record(points.every((_, i) => checks[i]), 'self')}>Record my self-check</button>
                {ai.available && <button className="btn-ghost" disabled={aiBusy} onClick={checkWithAi}>{aiBusy ? 'Checking…' : 'Check with AI'}</button>}
              </div>
            </div>) : <p className={marked.ok ? 'text-good' : 'text-warn'}>{marked.by === 'ai' ? 'AI check' : 'Self-check'}: {marked.ok ? 'all points met.' : `${points.filter((_, i) => checks[i]).length} of ${points.length} points met. Rewrite the answer with the missing point in mind.`}{marked.comment && <span className="block text-ink">{marked.comment}</span>}</p>}
          </div>}
        </Section>
      )}
      {okCount > 0 && <span className="sr-only">{okCount}</span>}
    </div>
  )
}

function WritingBlock({ sp, planned, onSubmitted }: { sp: SessionPlan; planned: number; onSubmitted: () => void }) {
  const { state, rec, patch, block } = useSession()
  const w = sp.plan.writing
  const weakest = useMemo(() => {
    if (sp.plan.type !== 'review') return undefined
    // Weakest piece this week: lowest AI score if there is one, otherwise the most detectable errors per word.
    const wk = Object.values(state.program?.sessions ?? {}).filter(r => r.writing && r.day > sp.plan.day - 7 && r.day < sp.plan.day && r.writing.engine !== undefined)
    const key = (r: (typeof wk)[number]) => r.writing!.engine === 'ai' && r.writing!.score !== undefined ? r.writing!.score : 100 - ((r.writing!.errors ?? 0) / Math.max(1, r.writing!.words)) * 1000
    return wk.sort((a, b) => key(a) - key(b))[0]
  }, [sp.plan.day]) // eslint-disable-line react-hooks/exhaustive-deps
  const [text, setText] = useState(rec?.writing?.text ?? weakest?.writing?.text ?? '')
  const [hints, setHints] = useState(sp.mode === 'scaffold' ? 2 : rec?.writing?.hintsUsed ?? 0)
  const typing = useRef(rec?.writing?.typingSeconds ?? 0)
  const lastKey = useRef(0)
  const [elapsed, setElapsed] = useState(rec?.blocks.writing?.seconds ?? 0)
  useEffect(() => { const h = setInterval(() => { if (Date.now() - lastKey.current < 5000) typing.current++; setElapsed(e => (document.visibilityState === 'visible' ? e + 1 : e)) }, 1000); return () => clearInterval(h) }, [])
  const submitted = !!rec?.writing
  const words = wordCount(text)
  const limit = sp.minutes.writing * 60
  function submit(body = text) {
    const words = wordCount(body)
    patch((r, s) => {
      r.writing = { text: body, words, typingSeconds: typing.current, overtime: elapsed > limit + 60, hintsUsed: hints }
      const b = block('writing', planned)(r); b.done = true; b.total = 1; b.correct = words >= sp.minWords ? 1 : 0
      logWords(s, words)
    })
    onSubmitted()
  }
  const compTopic = w.composition ? ESSAY_TOPICS.find(t => t.id === w.composition!.topicId) : undefined
  if (w.composition && compTopic) return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2 text-sm"><Pill tone="navy">Writing process</Pill><span className="text-muted">{w.prompt}</span>{submitted && <Pill tone="good"><Icon name="check" size={13} />Today's step saved</Pill>}</div>
      <CompositionWorkspace topic={compTopic} week={w.composition.week} day={w.composition.day} onDayDone={t => { if (!submitted) submit(t) }} />
    </div>
  )
  return (
    <div className="grid gap-4">
      <Section>
        <div className="flex flex-wrap items-center gap-2"><Pill tone="navy">{w.kind}</Pill><Pill>Stage {w.stage}: {sp.plan.phase.writingLabel}</Pill>{sp.mode === 'challenge' && <Pill tone="good">Stretch goal</Pill>}{sp.mode === 'scaffold' && <Pill tone="warn">Extra support</Pill>}
          <span className={`ml-auto rounded-md px-2.5 py-1 font-mono text-sm tnum ${elapsed > limit ? 'bg-warn/10 text-warn' : 'bg-sunken'}`}>{elapsed > limit ? `+${fmt(elapsed - limit)} over` : `${fmt(Math.max(0, limit - elapsed))} left`}</span></div>
        <p className="mt-3 font-medium">{w.prompt}</p>
        {w.requirement && <p className="mt-1 text-sm"><b>Requirement:</b> {w.requirement}</p>}
        {weakest && <p className="mt-1 text-xs text-muted">Rewriting your Day {weakest.day} piece ({weakest.writing?.engine === 'ai' ? `AI score ${weakest.writing?.score}` : `${weakest.writing?.errors ?? 0} detectable errors`}). Its original text is loaded below.</p>}
        {w.source && <div className={`mt-3 whitespace-pre-wrap rounded-md bg-sunken px-3 py-2 ${w.sourceLang === 'bn' ? 'bn text-[1.05rem]' : 'font-display'}`} lang={w.sourceLang}>{w.source}</div>}
        <p className="mt-2 text-xs text-muted tnum">Target: at least {sp.minWords} words{w.maxWords ? `, at most ${w.maxWords}` : ''} · {sp.minutes.writing} minutes</p>
        {w.hints.length > 0 && (
          <div className="mt-3 grid gap-1.5">
            {w.hints.slice(0, hints).map((h, i) => <p key={i} className="rounded-md border-l-2 border-navy/40 bg-navy-soft/40 px-3 py-1.5 text-sm"><b>Hint {i + 1}:</b> {h}</p>)}
            {hints < w.hints.length && !submitted && <button className="justify-self-start text-sm font-medium text-navy hover:underline" onClick={() => setHints(h => h + 1)}>Show hint {hints + 1} of {w.hints.length}</button>}
          </div>
        )}
      </Section>
      <textarea id="w-text" className={`input min-h-[260px] text-[1.07rem] leading-[1.8] ${w.prompt.includes('standard Bangla') ? 'bn' : 'font-display'}`} value={text} readOnly={submitted}
        onChange={e => { setText(e.target.value); lastKey.current = Date.now() }} onPaste={e => { e.preventDefault() }} placeholder="Write here. Pasting is disabled: this is your own writing practice." />
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className={`tnum ${words >= sp.minWords ? 'text-good' : 'text-muted'}`}>{words} / {sp.minWords} words</span>
        <span className="text-xs text-muted tnum">Active typing {fmt(typing.current)}</span>
        <span className="flex-1" />
        {submitted ? <Pill tone="good"><Icon name="check" size={13} />Submitted</Pill> : <button className="btn-primary" disabled={words < Math.max(5, Math.round(sp.minWords * 0.6))} onClick={() => submit()}>Submit for feedback</button>}
      </div>
      {!submitted && words < sp.minWords && words >= Math.round(sp.minWords * 0.6) && <p className="text-xs text-warn">You can submit now, but you are below the target; the session records this.</p>}
    </div>
  )
}

function FeedbackBlock({ sp, planned }: { sp: SessionPlan; planned: number }) {
  const { state, rec, patch, block } = useSession()
  const ai = useAiAvailable()
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const [result, setResult] = useState<CoachResult | null>(null)
  const [rev, setRev] = useState(rec?.writing?.revisedText ?? rec?.writing?.text ?? '')
  const [revCheck, setRevCheck] = useState<null | { before: number; after: number; changed: boolean }>(null)
  const w = rec?.writing
  const weekly = state.program?.weekly.find(x => x.week === Math.ceil(sp.plan.day / 7))
  if (!w) return <Empty title="Finish your independent writing first">Feedback and correction start once you submit today's writing.</Empty>
  async function evaluate() {
    setBusy(true); setNote('')
    let r: CoachResult | null = null
    if (ai.available) { try { r = await aiEvaluate(w!.text, sp.plan.writing.coachKind, { task: `${sp.plan.writing.prompt} ${sp.plan.writing.requirement}`, bangla: state.support !== 'advanced', apiKey: state.apiKey }) } catch (e) { setNote(aiErrorMessage(e)) } }
    if (!r) r = ruleEvaluate(w!.text, sp.plan.writing.coachKind)
    const final = r
    setResult(final); setBusy(false)
    const errs = final.errors.filter(e => e.severity === 'error')
    patch((rr, s) => {
      rr.writing = { ...rr.writing!, score: final.overall ?? undefined, engine: final.engine, errors: errs.length, categories: final.categories as Record<string, number> }
      s.feedback.push({ id: uid(), at: new Date().toISOString(), engine: final.engine, words: w!.words, overall: final.overall, categories: final.categories as Record<string, number>, errorsPer100: final.detected.per100, errorTags: errs.map(e => e.tag) })
      logAnswers(s, 0, 0, errs.map(e => e.tag).filter(t => t !== 'other'))
      recordWritingErrors(s, errs.map(e => e.tag))
      const focus = sp.plan.focus && 'lesson' in sp.plan.focus ? sp.plan.focus.lesson : undefined
      if (focus && !errs.some(e => TAG_LESSON[e.tag] === focus)) recordWritingSuccess(s, focus)
      if (sp.plan.type === 'review' && s.program) {
        const week = Math.ceil(sp.plan.day / 7)
        s.program.weekly = [...s.program.weekly.filter(x => x.week !== week), { week, day: sp.plan.day, date: today(), score: final.overall, categories: final.categories as Record<string, number>, errorsPer100: final.detected.per100, words: w!.words, engine: final.engine, prompt: sp.plan.writing.prompt }]
      }
      const b = block('feedback', planned)(rr); b.total = 1
    })
  }
  function submitRevision() {
    const before = w!.errors ?? 0
    const after = analyse(rev).issues.filter(i => i.severity === 'error').length
    const changed = normalise(rev) !== normalise(w!.text)
    setRevCheck({ before, after, changed })
    const ok = changed && (before === 0 || after < before || after === 0)
    patch((rr, s) => { rr.writing = { ...rr.writing!, revisedText: rev, revisedErrors: after }; const b = block('feedback', planned)(rr); if (ok) { b.done = true; b.correct = 1 } logWords(s, Math.max(0, wordCount(rev) - w!.words)) })
  }
  return (
    <div className="grid gap-4">
      {w.score === undefined && !result ? (
        <Section title="Get feedback on today's writing">
          <p className="text-sm">{ai.available ? `${aiName(ai.via)} will evaluate your writing against the course rubric.` : 'The rule-based engine will check your writing (clearly labelled; it cannot judge meaning).'}</p>
          <button className="btn-primary mt-3" disabled={busy} onClick={evaluate}><Icon name="coach" size={16} />{busy ? 'Evaluating… up to a minute' : 'Evaluate my writing'}</button>
          {note && <p className="mt-2 text-sm text-warn">{note}</p>}
        </Section>
      ) : result ? (
        <Section title="Today's result" right={<Pill tone={result.engine === 'ai' ? 'navy' : 'warn'}>{result.engine === 'ai' ? 'AI evaluation' : 'Rule check (not scored)'}</Pill>}>
          {result.overall !== null
            ? <div className="flex flex-wrap items-end gap-4"><span className="font-display text-4xl font-semibold tnum">{result.overall}</span><span className="pb-1 text-sm text-muted">out of 100 · {result.errors.filter(e => e.severity === 'error').length} error(s) to fix yourself</span></div>
            : <div><p className="flex flex-wrap items-end gap-3"><span className="font-display text-4xl font-semibold tnum">{result.detected.errors}</span><span className="pb-1 text-sm text-muted">detectable error(s) to fix yourself · {result.detected.per100} per 100 words</span></p><p className="mt-2 text-sm text-muted">No score: the rule check cannot judge meaning, organisation or argument. It finds common, detectable errors only.</p></div>}
          {note && <p className="mt-2 text-sm text-warn">{note}</p>}
        </Section>
      ) : <p className="text-sm text-muted">{w.engine === 'ai' && w.score !== undefined ? <>Today's writing scored <b className="text-ink">{w.score}</b> (AI evaluation).</> : <>Today's writing was checked{w.engine === 'rule' ? ' by the rule check (not scored)' : ''}: {w.errors ?? 0} detectable error(s).</>}</p>}
      {result && result.overall === null && sp.plan.type === 'review' && (
        <Section title="Weekly assessment: mark your writing yourself">
          {weekly?.selfScore !== undefined ? <p className="text-sm">Saved: self-assessed score <b className="tnum">{weekly.selfScore}</b>. It is labelled self-assessed in your progress.</p>
            : <SelfMarkWriting onSave={(_, score) => patch((_rr, s) => { const wk = s.program?.weekly.find(x => x.week === Math.ceil(sp.plan.day / 7)); if (wk) wk.selfScore = score })} />}
        </Section>
      )}
      {result && topWeaknesses(result).length > 0 && (
        <Section title="Revise it yourself (revision loop)">
          <RevisionLoop r={result} kind={sp.plan.writing.coachKind} onDone={revised => patch((rr, s) => { const after = analyse(revised).issues.filter(i => i.severity === 'error').length; rr.writing = { ...rr.writing!, revisedText: revised, revisedErrors: after }; const b = block('feedback', planned)(rr); b.done = true; b.total = 1; b.correct = 1; logWords(s, Math.max(0, wordCount(revised) - w!.words)) })} />
        </Section>
      )}
      {result && clinicItems(result).length > 0 && (
        <Section title={topWeaknesses(result).length > 0 ? 'Extra practice: sentence clinic' : 'Sentence clinic: fix it yourself'}>
          <SentenceClinic r={result} onComplete={(fixed, total) => patch((rr, s) => { const b = block('feedback', planned)(rr); b.done = true; b.correct = fixed; b.total = total; rr.writing = { ...rr.writing!, revisedErrors: total - fixed }; logWords(s, 0) })} />
        </Section>
      )}
      {(w.engine !== undefined || result) && (!result || clinicItems(result).length === 0) && (
        <Section title="Correct and improve your own writing">
          <p className="text-sm">{result ? 'No sentence-level errors were found. Improve at least one sentence: make it more precise or combine two short sentences.' : 'Fix the errors yourself. Do not copy a corrected version; rewrite the sentences so the corrections become yours.'}</p>
          <BnNote text="সংশোধিত সংস্করণ কপি করবেন না। নিজে ভুলগুলো ঠিক করুন, তাহলেই শেখা স্থায়ী হবে।" />
          <textarea id="f-rev" className="input mt-2 min-h-[200px] font-display text-[1.03rem] leading-relaxed" value={rev} onChange={e => setRev(e.target.value)} onPaste={e => e.preventDefault()} />
          <button className="btn-primary mt-2" onClick={submitRevision}>Submit correction</button>
          {revCheck && <p className={`mt-2 text-sm ${revCheck.changed && (revCheck.after < revCheck.before || revCheck.after === 0 || revCheck.before === 0) ? 'text-good' : 'text-warn'}`}>
            {!revCheck.changed ? 'Your revision is identical to the original. Change at least one sentence.' : `Detected errors: ${revCheck.before} → ${revCheck.after} (automatic re-check finds pattern errors only).`}</p>}
        </Section>
      )}
      {rec?.blocks.feedback?.done && (
        <>
          {result && <details className="card p-4"><summary className="cursor-pointer font-medium">Full feedback report (scores, vocabulary, improved version)</summary><div className="mt-4"><FeedbackReport r={result} /></div></details>}
          {sp.plan.writing.model && <div className="fade-in rounded-lg border border-navy/25 bg-navy-soft/40 p-4"><div className="eyebrow mb-1">Model answer (shown after your own correction)</div><ModelNote /><p className="whitespace-pre-wrap font-display">{sp.plan.writing.model}</p></div>}
        </>
      )}
    </div>
  )
}

// ───────────── Page ─────────────

export default function Session() {
  const { state, update } = useStore()
  const L = useL()
  const p = state.program
  const [active, setActive] = useState<BlockId>('grammar')
  const activeRef = useRef<BlockId>(active)
  activeRef.current = active
  useEffect(() => { if (canAdvance(state)) update(s => { s.program!.day++ }) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const sp = useMemo(() => (p ? sessionPlan(state, p.day) : null), [p?.day, p?.track]) // eslint-disable-line react-hooks/exhaustive-deps
  const rec = p?.sessions[p.day]
  useEffect(() => { if (p && sp && !rec) update(s => { s.program!.sessions[p.day] = { day: p.day, date: today(), blocks: {}, mode: sp.mode, snapshot: sessionSnapshot(sp.plan) } }) }, [p?.day]) // eslint-disable-line react-hooks/exhaustive-deps
  useActiveSeconds(!!sp && !rec?.completedAt, secs => update(s => {
    const r = s.program?.sessions[s.program.day]; if (!r) return
    const id = activeRef.current
    const b = r.blocks[id] ??= { seconds: 0, done: false, correct: 0, total: 0, planned: sp?.minutes[id] ?? 10 }
    b.seconds += secs
  }))
  if (!p || !sp) return <Empty title="Start your 365-day program first"><a className="btn-primary mt-3" href={href('program')}>Set up my program</a></Empty>
  if (sp.plan.type === 'exam') return (
    <div className="mx-auto max-w-2xl fade-in">
      <PageHeader eyebrow={`Day ${sp.plan.day} of ${TOTAL_DAYS} · Month ${sp.plan.month}`} title={sp.plan.focusTitle} sub="Today is your proficiency examination. Your level changes only through results like this one, never through time spent or lessons completed." />
      <a className="btn-primary" href={href('exam', String(sp.plan.month))}><Icon name="mock" size={16} />Begin the examination</a>
    </div>
  )
  const totalPlanned = BLOCKS.reduce((a, b) => a + sp.minutes[b.id], 0) * 60
  const spent = BLOCKS.reduce((a, b) => a + (rec?.blocks[b.id]?.seconds ?? 0), 0)
  const doneCount = BLOCKS.filter(b => rec?.blocks[b.id]?.done).length
  const typingMin = Math.round((rec?.writing?.typingSeconds ?? 0) / 60)
  return (
    <div className="fade-in">
      <PageHeader eyebrow={L(`Day ${sp.plan.day} of ${TOTAL_DAYS} · Month ${sp.plan.month} · ${sp.plan.phase.title}`, `দিন ${sp.plan.day}/${TOTAL_DAYS} · মাস ${sp.plan.month} · ${sp.plan.phase.bn}`)} title={sp.plan.focusTitle}
        sub={<><p>{sp.plan.objective}</p>{sp.plan.mock && <p className="mt-1 text-sm">Exam-month extra: <a className="font-medium text-navy hover:underline" href={href('mock', sp.plan.mock)}>timed mock paper</a> (optional, outside the 60 minutes).</p>}</>} />
      {sp.mode !== 'standard' && <div className={`mb-4 rounded-lg border px-4 py-3 text-sm ${sp.mode === 'remedial' ? 'border-warn/30 bg-warn/5' : sp.mode === 'challenge' ? 'border-good/30 bg-good/5' : 'border-navy/30 bg-navy-soft/40'}`}>{L(sp.modeReason, sp.modeReasonBn)}</div>}
      {rec?.completedAt && (
        <div className="mb-5 card border-good/40 p-5">
          <div className="flex flex-wrap items-center gap-3"><Icon name="check" className="text-good" /><b>{L('Session complete.', 'সেশন সম্পন্ন।')}</b><span className="text-sm text-muted">{L(`Day ${sp.plan.day + 1} unlocks tomorrow; daily spacing is part of the method.`, `দিন ${sp.plan.day + 1} আগামীকাল খুলবে; প্রতিদিন নিয়মিত অনুশীলনই এই পদ্ধতির মূল।`)}</span></div>
          <p className="mt-2 text-sm tnum">Active study {Math.round(spent / 60)} min · independent writing {typingMin} min of typing · {rec.writing?.words ?? 0} words{rec.writing?.score !== undefined ? ` · score ${rec.writing.score}` : ''}</p>
        </div>
      )}
      <div className="sticky z-10 -mx-4 mb-4 border-b border-line bg-bg/95 px-4 pb-2 pt-2 backdrop-blur" style={{ top: 'calc(env(safe-area-inset-top, 0px) + 3.5rem)' }}>
        <div className="mb-2 flex items-center gap-3 text-sm"><span className="font-medium tnum">{fmt(spent)} / {Math.round(totalPlanned / 60)}:00</span><Bar value={spent} max={totalPlanned} className="flex-1" /><span className="tnum text-muted">{doneCount}/6</span></div>
        <nav className="flex gap-1.5 overflow-x-auto pb-1" aria-label="Session blocks">
          {BLOCKS.map(b => { const r = rec?.blocks[b.id]; return (
            <button key={b.id} onClick={() => setActive(b.id)} aria-current={active === b.id ? 'step' : undefined}
              className={`flex min-w-[8.5rem] shrink-0 flex-col rounded-md border px-2.5 py-1.5 text-left text-xs ${active === b.id ? 'border-navy bg-navy-soft' : 'border-line bg-surface'}`}>
              <span className="flex items-center gap-1 font-semibold">{r?.done ? <Icon name="check" size={13} className="text-good" /> : <span className="h-3 w-3 rounded-full border border-faint" />}{L(SHORT[b.id], SHORT_BN[b.id])}</span>
              <span className="tnum text-muted">{fmt(r?.seconds ?? 0)} / {sp.minutes[b.id]}:00</span>
            </button>) })}
        </nav>
      </div>
      {sp.reasons.length > 0 && <details className="mb-4 text-sm"><summary className="cursor-pointer text-muted">{L("Why today's time is allocated this way", 'আজকের সময় কেন এভাবে ভাগ করা হয়েছে')}</summary><ul className="mt-1 list-disc pl-5 text-muted">{sp.reasons.map(r => <li key={r}>{r}</li>)}</ul></details>}
      <h2 className="mb-3 font-display text-xl font-semibold">{L(BLOCKS.find(b => b.id === active)!.title, BLOCKS.find(b => b.id === active)!.bn)} <span className="bn text-sm font-normal text-muted" lang="bn">{L(`· ${BLOCKS.find(b => b.id === active)!.bn}`, '')}</span></h2>
      {active === 'grammar' && <GrammarBlock sp={sp} planned={sp.minutes.grammar} />}
      {active === 'vocab' && <VocabBlock sp={sp} planned={sp.minutes.vocab} />}
      {active === 'transform' && <TransformBlock sp={sp} planned={sp.minutes.transform} />}
      {active === 'reading' && <ReadingBlock sp={sp} planned={sp.minutes.reading} />}
      {active === 'writing' && <WritingBlock sp={sp} planned={sp.minutes.writing} onSubmitted={() => setActive('feedback')} />}
      {active === 'feedback' && <FeedbackBlock sp={sp} planned={sp.minutes.feedback} />}
      <div className="mt-6 flex justify-between">
        {BLOCKS.findIndex(b => b.id === active) > 0 ? <button className="btn-quiet" onClick={() => setActive(BLOCKS[BLOCKS.findIndex(b => b.id === active) - 1].id)}><Icon name="left" size={16} />{L('Previous', 'আগের অংশ')}</button> : <span />}
        {BLOCKS.findIndex(b => b.id === active) < 5 && <button className="btn-primary" onClick={() => setActive(BLOCKS[BLOCKS.findIndex(b => b.id === active) + 1].id)}>{L('Next block', 'পরের অংশ')}<Icon name="chevron" size={16} /></button>}
      </div>
    </div>
  )
}
