import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore, logAnswers, today } from '../store/store'
import { useT } from '../i18n'
import { BnNote, Empty, PageHeader, Pill, Section } from '../components/ui'
import { Icon } from '../components/Icon'
import { PRECISION, VOCAB, VOCAB_CATEGORIES } from '../data/vocab'
import { CONFUSABLES, FAMILY_ITEMS } from '../data/vocabDrills'
import { currentLevel, dueWords, newWords, retention, reviewCard, vocabKey } from '../engine/learning'
import { analyse } from '../engine/rules'
import {
  KNOW_LABELS, RETENTION_MIN, dueNotebook, formPattern, knowLevel, knowledgeReport, meaningItem, notebookKey, notebookLevel,
  productiveUse, recordEvidence, retentionDueIn, retentionPool, rng, weeklyRevisionWords, wordKey, type KnowLevel, type MeaningItem,
} from '../engine/vocabKnowledge'
import type { NotebookEntry, VocabWord } from '../types'

const TABS = ['Review', 'Word bank', 'Practice', 'Notebook', 'Revision', 'My progress', 'Precision'] as const
const LEVEL_TONE: Record<KnowLevel, 'neutral' | 'warn' | 'navy' | 'good'> = { 0: 'neutral', 1: 'warn', 2: 'navy', 3: 'navy', 4: 'good' }

export function KnowPill({ level }: { level: KnowLevel }) {
  return <Pill tone={LEVEL_TONE[level]}>{level > 0 ? `Level ${level}: ` : ''}{KNOW_LABELS[level].en}</Pill>
}

export function WordCard({ w, compact = false }: { w: VocabWord; compact?: boolean }) {
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-display text-2xl font-semibold">{w.word}</span>
        <span className="font-mono text-sm text-muted">/{w.pron}/</span>
        <Pill>{w.pos}</Pill><Pill tone="navy">{w.cat}</Pill>{w.rare && <Pill tone="warn">Recognise only: prefer a common word in your writing</Pill>}
      </div>
      <p className="bn text-[1.05rem]" lang="bn">বাংলা অর্থ: {w.bn}</p>
      <p><span className="font-semibold">Meaning:</span> {w.def}</p>
      <div className="rounded-md bg-sunken px-3 py-2"><p className="font-display italic">{w.example}</p><p className="bn mt-1 text-sm text-muted" lang="bn">{w.exampleBn}</p></div>
      {w.mistake && <p className="text-sm"><span className="font-semibold text-bad">Common mistake: </span>{w.mistake.replace(/^✗\s*/, '')}</p>}
      {!compact && (
        <dl className="grid gap-1.5 text-sm sm:grid-cols-2">
          {w.syn.length > 0 && <div><dt className="eyebrow">Synonyms</dt><dd>{w.syn.join(', ')}</dd></div>}
          {w.ant.length > 0 && <div><dt className="eyebrow">Antonyms</dt><dd>{w.ant.join(', ')}</dd></div>}
          {w.family && w.family.length > 0 && <div className="sm:col-span-2"><dt className="eyebrow">Word family</dt><dd>{w.family.join(' · ')}</dd></div>}
          <div className="sm:col-span-2"><dt className="eyebrow">Collocations</dt><dd>{w.colloc.join(' · ')}</dd></div>
          <div className="sm:col-span-2"><dt className="eyebrow">Usage</dt><dd>{w.usage}</dd></div>
          {w.exam && <div className="sm:col-span-2"><dt className="eyebrow">In exams</dt><dd>{w.exam}</dd></div>}
        </dl>
      )}
    </div>
  )
}

/** An answer-keyed choice item. Reports the result once. */
function KeyedChoice({ prompt, options, answer, explain, bn, onResult, id }: { prompt: string; options: string[]; answer: number; explain: string; bn?: string; onResult: (ok: boolean) => void; id: string }) {
  const [picked, setPicked] = useState<number | null>(null)
  return (
    <div className="card p-4" data-item={id}>
      <p className="font-medium">{prompt}</p>
      <div className="mt-3 grid gap-2" role="group" aria-label={prompt}>
        {options.map((o, i) => {
          const state = picked === null ? '' : i === answer ? 'border-good bg-good/10' : i === picked ? 'border-bad bg-bad/10' : 'opacity-70'
          return <button key={i} disabled={picked !== null} onClick={() => { setPicked(i); onResult(i === answer) }} className={`rounded-md border border-line px-3 py-2 text-left text-sm hover:border-navy/50 ${state}`}>{o}</button>
        })}
      </div>
      {picked !== null && <div role="status" className="fade-in mt-3 text-sm"><b className={picked === answer ? 'text-good' : 'text-bad'}>{picked === answer ? 'Correct.' : 'Not quite.'}</b> {explain}{bn && <BnNote text={bn} />}</div>}
    </div>
  )
}

function Review() {
  const { state, update } = useStore()
  const level = currentLevel(state)
  type Card = { key: string; label: string; w?: VocabWord; nb?: NotebookEntry; isNew: boolean }
  const queue = useMemo<Card[]>(() => [
    ...dueWords(state).map(w => ({ key: vocabKey(w), label: w.word, w, isNew: false })),
    ...dueNotebook(state).map(e => ({ key: notebookKey(e), label: e.word, nb: e, isNew: false })),
    ...newWords(state, 5, level).map(w => ({ key: vocabKey(w), label: w.word, w, isNew: true })),
  ], []) // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const c = queue[i]
  if (!queue.length) return <Empty title="Nothing to review right now">Every word you have learnt is scheduled for later. Browse the word bank or add words to your notebook.</Empty>
  if (!c) return <Empty title="Session complete">You reviewed {queue.length} cards. Spaced repetition brings each word back just before you are likely to forget it.</Empty>
  function grade(g: 0 | 3 | 4 | 5) {
    update(s => { s.vocab[c.key] = reviewCard(s.vocab[c.key], g); logAnswers(s, 1, g >= 3 ? 1 : 0) })
    setFlipped(false); setI(i + 1)
  }
  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-3 flex items-center justify-between text-sm text-muted"><span className="tnum">Card {i + 1} of {queue.length}</span>{c.isNew ? <Pill tone="navy">New word</Pill> : c.nb ? <Pill tone="good">From your notebook</Pill> : <Pill tone="warn">Due for review</Pill>}</div>
      <div className="card min-h-[260px] p-6">
        {!flipped ? (
          <div className="grid place-items-center gap-4 py-8 text-center">
            <span className="font-display text-4xl font-semibold">{c.label}</span>
            <span className="text-muted">Recall what it means and how to use it, then check.</span>
            <button className="btn-primary" onClick={() => setFlipped(true)}>Show meaning</button>
          </div>
        ) : c.w ? <WordCard w={c.w} /> : <div className="grid gap-2"><span className="font-display text-2xl font-semibold">{c.nb!.word}</span><p>{c.nb!.meaning}</p><p className="rounded-md bg-sunken px-3 py-2 font-display italic">{c.nb!.example}</p></div>}
      </div>
      {flipped && (
        <div className="mt-3 grid grid-cols-4 gap-2">
          {([[0, 'Again'], [3, 'Hard'], [4, 'Good'], [5, 'Easy']] as const).map(([g, l]) => <button key={g} className="btn-ghost flex-col py-2.5" onClick={() => grade(g)}><span className="font-semibold">{l}</span></button>)}
        </div>
      )}
      <p className="mt-3 text-center text-xs text-muted">This rating is your own judgement. It schedules the next review and counts only as recognition (level 1). Understanding and use are measured by the practice and revision questions.</p>
    </div>
  )
}

function Bank() {
  const { state, update } = useStore()
  const [cat, setCat] = useState<string>('All')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const used = useMemo(() => productiveUse(state), []) // eslint-disable-line react-hooks/exhaustive-deps
  const list = VOCAB.filter(w => (cat === 'All' || w.cat === cat) && (!q || w.word.toLowerCase().includes(q.toLowerCase()) || w.bn.includes(q) || w.def.toLowerCase().includes(q.toLowerCase())))
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-3">
        <input id="vocab-search" className="input max-w-xs" placeholder="Search English or বাংলা" value={q} onChange={e => setQ(e.target.value)} aria-label="Search words" />
        <select id="vocab-cat" className="input w-auto" value={cat} onChange={e => setCat(e.target.value)} aria-label="Category">
          <option>All</option>{VOCAB_CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        <span className="self-center text-sm tnum text-muted">{list.length} words</span>
      </div>
      <ul className="grid gap-2">
        {list.map(w => {
          const inReview = !!state.vocab[vocabKey(w)]
          const lv = knowLevel(state.vocab[w.word], state.wordEvidence[wordKey(w.word)], used.has(wordKey(w.word)))
          return (
            <li key={w.word} className="card overflow-hidden">
              <button className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-sunken" onClick={() => setOpen(open === w.word ? null : w.word)} aria-expanded={open === w.word}>
                <span className="min-w-0 flex-1"><span className="font-semibold">{w.word}</span> <span className="bn text-sm text-muted" lang="bn">· {w.bn}</span><span className="block truncate text-xs text-faint">{w.def}</span></span>
                <span className="hidden text-xs text-faint sm:inline">{w.cat} · L{w.level}</span>
                {lv > 0 && <span className="text-xs tnum text-muted" title={KNOW_LABELS[lv].en}>K{lv}</span>}
                {inReview && <Icon name="check" size={16} className="text-good" />}
                <Icon name="chevron" size={16} className={`text-faint transition-transform ${open === w.word ? 'rotate-90' : ''}`} />
              </button>
              {open === w.word && (
                <div className="fade-in border-t border-line p-4">
                  <div className="mb-3"><KnowPill level={lv} /> <span className="text-xs text-muted">{KNOW_LABELS[lv].basis}</span></div>
                  <WordCard w={w} />
                  {used.get(wordKey(w.word)) && <p className="mt-3 text-sm"><b>You used it: </b><span className="font-display italic">“{used.get(wordKey(w.word))}”</span></p>}
                  {!inReview && <button className="btn-ghost mt-3" onClick={() => update(s => { s.vocab[vocabKey(w)] = { ease: 2.5, interval: 0, due: today(), reps: 0, lapses: 0, added: today() } })}>Add to my review queue</button>}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

// ───────────── Practice: meaning, word choice, word forms ─────────────

function blankFor(w: VocabWord) {
  const re = formPattern(w)
  const m = w.example.match(re)
  if (!m) return null
  const start = (m.index ?? 0) + m[1].length
  return w.example.slice(0, start) + '_____' + w.example.slice(start + m[0].length - m[1].length)
}

function MeaningPractice() {
  const { state, update } = useStore()
  const [round, setRound] = useState(0)
  const items = useMemo(() => {
    const r = rng(Date.now() + round)
    const studied = VOCAB.filter(w => state.vocab[w.word])
    const pool = (studied.length >= 8 ? studied : VOCAB.filter(w => Math.abs(w.level - currentLevel(state)) <= 1)).slice()
    const out: (MeaningItem & { kind: 'meaning' | 'use' })[] = []
    for (let i = 0; i < 8 && pool.length; i++) {
      const w = pool.splice(Math.floor(r() * pool.length), 1)[0]
      const blank = i % 2 === 1 ? blankFor(w) : null
      if (blank) {
        const others = VOCAB.filter(o => o.word !== w.word && o.pos.split('/')[0] === w.pos.split('/')[0] && !o.rare).sort(() => r() - 0.5).slice(0, 3).map(o => o.word)
        const opts = [w.word, ...others].sort(() => r() - 0.5)
        out.push({ word: w.word, prompt: `Complete the sentence: "${blank}"`, options: opts, answer: opts.indexOf(w.word), explain: `"${w.word}" fits: ${w.def}`, bn: w.bn, kind: 'use' })
      } else out.push({ ...meaningItem(w, r), kind: 'meaning' })
    }
    return out
  }, [round]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="grid gap-3">
      <p className="text-sm text-muted">Meaning questions measure understanding (level 2); sentence completions measure controlled use (level 3). Your results update each word's level.</p>
      {items.map((it, i) => <KeyedChoice key={`${round}-${i}`} id={`m-${i}`} prompt={it.prompt} options={it.options} answer={it.answer} explain={it.explain} bn={it.bn}
        onResult={ok => update(s => { recordEvidence(s, it.word, it.kind, ok); logAnswers(s, 1, ok ? 1 : 0, ok ? [] : ['word-choice']) })} />)}
      <div><button className="btn-primary" onClick={() => setRound(r => r + 1)}><Icon name="refresh" size={16} />New set</button></div>
    </div>
  )
}

function WordChoice() {
  const { update } = useStore()
  const [si, setSi] = useState(0)
  const set = CONFUSABLES[si % CONFUSABLES.length]
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor="cf-set" className="text-sm font-medium">Words often confused</label>
        <select id="cf-set" className="input w-auto" value={si} onChange={e => setSi(+e.target.value)}>{CONFUSABLES.map((c, i) => <option key={c.id} value={i}>{c.words.join(' / ')}</option>)}</select>
      </div>
      {set.items.map((it, i) => <KeyedChoice key={set.id + i} id={`${set.id}-${i}`} prompt={it.sentence.replace('___', '_____')} options={set.words} answer={set.words.indexOf(it.answer)} explain={set.note.en} bn={set.note.bn}
        onResult={ok => update(s => { recordEvidence(s, it.answer, 'use', ok); logAnswers(s, 1, ok ? 1 : 0, ok ? [] : ['word-choice']) })} />)}
      <div><button className="btn-ghost" onClick={() => setSi(si + 1)}>Next pair <Icon name="chevron" size={15} /></button></div>
    </div>
  )
}

function WordForms() {
  const { update } = useStore()
  const [page, setPage] = useState(0)
  const items = FAMILY_ITEMS.slice((page * 5) % FAMILY_ITEMS.length, (page * 5) % FAMILY_ITEMS.length + 5)
  return (
    <div className="grid gap-3">
      <p className="text-sm text-muted">Choose the form that fits the grammar of the sentence: noun, verb, adjective or adverb.</p>
      {items.map(f => <KeyedChoice key={f.id} id={f.id} prompt={f.sentence.replace('___', '_____')} options={f.options} answer={f.options.indexOf(f.answer)} explain={f.why.en} bn={f.why.bn}
        onResult={ok => update(s => { recordEvidence(s, f.base, 'use', ok); logAnswers(s, 1, ok ? 1 : 0, ok ? [] : ['word-form']) })} />)}
      <div><button className="btn-ghost" onClick={() => setPage(page + 1)}>Next five <Icon name="chevron" size={15} /></button></div>
    </div>
  )
}

function Practice() {
  const [mode, setMode] = useState<'meaning' | 'choice' | 'forms'>('meaning')
  const M = [['meaning', 'Meaning and use'], ['choice', 'Words often confused'], ['forms', 'Word forms']] as const
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Practice type">{M.map(([k, l]) => <button key={k} aria-pressed={mode === k} onClick={() => setMode(k)} className={`chip ${mode === k ? 'border-navy bg-navy text-navy-ink' : 'hover:border-navy/50'}`}>{l}</button>)}</div>
      {mode === 'meaning' && <MeaningPractice />}
      {mode === 'choice' && <WordChoice />}
      {mode === 'forms' && <WordForms />}
    </div>
  )
}

// ───────────── Notebook ─────────────

function Notebook() {
  const { state, update } = useStore()
  const [word, setWord] = useState(''), [meaning, setMeaning] = useState(''), [example, setExample] = useState(''), [source, setSource] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [confirmDel, setConfirmDel] = useState<string | null>(null)
  const used = useMemo(() => productiveUse(state, state.notebook.map(e => ({ word: e.word }))), [state.notebook.length]) // eslint-disable-line react-hooks/exhaustive-deps
  const exampleHasWord = !!word.trim() && formPattern({ word: word.trim() }).test(example)
  const exampleErrors = example.trim() ? analyse(example).issues.filter(i => i.severity === 'error') : []
  function add() {
    if (!word.trim() || !meaning.trim()) { setMsg('Add the word and its meaning.'); return }
    if (!exampleHasWord) { setMsg('Write your own example sentence that contains the word.'); return }
    const e: NotebookEntry = { id: Date.now().toString(36), word: word.trim(), meaning: meaning.trim(), example: example.trim(), source: source.trim() || undefined, addedAt: today() }
    update(s => { s.notebook.push(e); s.vocab[notebookKey(e)] = { ease: 2.5, interval: 0, due: today(), reps: 0, lapses: 0, added: today() } })
    setWord(''); setMeaning(''); setExample(''); setSource(''); setMsg(`"${e.word}" added. It will appear in your reviews.`)
  }
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Section title="Add a word you met">
        <p className="text-sm text-muted">Collect words from newspapers, passages and model answers. Writing your own example is what makes a word yours.</p>
        <div className="mt-3 grid gap-3">
          <label className="grid gap-1 text-sm"><span className="font-medium">Word or phrase</span><input id="nb-word" className="input" value={word} onChange={e => setWord(e.target.value)} /></label>
          <label className="grid gap-1 text-sm"><span className="font-medium">Meaning (English or বাংলা)</span><input id="nb-meaning" className="input" value={meaning} onChange={e => setMeaning(e.target.value)} /></label>
          <label className="grid gap-1 text-sm"><span className="font-medium">Your own example sentence</span><textarea id="nb-example" className="input font-display" rows={2} value={example} onChange={e => setExample(e.target.value)} /></label>
          {example.trim() && word.trim() && !exampleHasWord && <p className="text-sm text-warn">Your example does not contain "{word.trim()}" yet.</p>}
          {exampleErrors.length > 0 && <p className="text-sm text-warn">Check: {exampleErrors.map(e => `${e.original}${e.replacement ? ` → ${e.replacement}` : ''}`).join('; ')}</p>}
          <label className="grid gap-1 text-sm"><span className="font-medium">Where you found it (optional)</span><input id="nb-source" className="input" value={source} onChange={e => setSource(e.target.value)} placeholder="e.g. The Daily Star editorial" /></label>
          <div><button className="btn-primary" onClick={add}>Add to notebook</button></div>
          {msg && <p role="status" className="text-sm">{msg}</p>}
        </div>
      </Section>
      <Section title={`My notebook (${state.notebook.length})`}>
        {!state.notebook.length ? <p className="text-sm text-muted">No words yet.</p> : (
          <ul className="grid gap-2">
            {[...state.notebook].reverse().map(e => (
              <li key={e.id} className="rounded-md border border-line p-3 text-sm">
                <div className="flex flex-wrap items-center gap-2"><b className="font-display text-base">{e.word}</b><KnowPill level={notebookLevel(state, e, used)} /></div>
                <p className="mt-1">{e.meaning}</p><p className="font-display italic text-muted">{e.example}</p>
                {e.source && <p className="text-xs text-faint">Source: {e.source}</p>}
                {confirmDel === e.id
                  ? <div className="mt-2 flex gap-2"><button className="btn-ghost text-bad" onClick={() => { update(s => { s.notebook = s.notebook.filter(x => x.id !== e.id); delete s.vocab[notebookKey(e)] }); setConfirmDel(null) }}>Delete "{e.word}"</button><button className="btn-quiet" onClick={() => setConfirmDel(null)}>Keep</button></div>
                  : <button className="btn-quiet mt-1 text-xs" onClick={() => setConfirmDel(e.id)}>Remove</button>}
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  )
}

// ───────────── Revision: weekly revision and monthly retention check ─────────────

function MeaningSet({ words, seed, onDone, onItem }: { words: VocabWord[]; seed: number; onItem: (w: string, ok: boolean) => void; onDone?: (results: Record<string, boolean>) => void }) {
  const items = useMemo(() => { const r = rng(seed); return words.map(w => meaningItem(w, r)) }, [seed]) // eslint-disable-line react-hooks/exhaustive-deps
  const [res, setRes] = useState<Record<string, boolean>>({})
  const reported = useRef(false)
  const all = Object.keys(res).length === items.length
  useEffect(() => { if (all && !reported.current) { reported.current = true; onDone?.(res) } }, [all]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="grid gap-3">
      {items.map((it, i) => <KeyedChoice key={it.word} id={`r-${i}`} prompt={it.prompt} options={it.options} answer={it.answer} explain={it.explain} bn={it.bn} onResult={ok => { setRes(r => ({ ...r, [it.word]: ok })); onItem(it.word, ok) }} />)}
      {all && <p role="status" className="font-medium tnum">Result: {Object.values(res).filter(Boolean).length} of {items.length} correct.</p>}
    </div>
  )
}

function Revision() {
  const { state, update } = useStore()
  const weekly = useMemo(() => weeklyRevisionWords(state), []) // eslint-disable-line react-hooks/exhaustive-deps
  const pool = useMemo(() => retentionPool(state), []) // eslint-disable-line react-hooks/exhaustive-deps
  const dueIn = retentionDueIn(state)
  const [mode, setMode] = useState<'none' | 'weekly' | 'retention'>('none')
  const [seed] = useState(() => Date.now())
  const retentionWords = useMemo(() => { const r = rng(seed); const p = pool.slice(); const out: VocabWord[] = []; while (out.length < 10 && p.length) out.push(p.splice(Math.floor(r() * p.length), 1)[0]); return out }, [pool, seed])
  const item = (w: string, ok: boolean) => update(s => { recordEvidence(s, w, 'meaning', ok); logAnswers(s, 1, ok ? 1 : 0) })
  return (
    <div className="grid gap-5">
      <Section title="Weekly revision" right={<Pill>{weekly.length} word(s) this week</Pill>}>
        <p className="text-sm text-muted">A meaning question for each word you reviewed in the last 7 days. Answers are checked against the key and update each word's level.</p>
        {mode === 'weekly' ? <div className="mt-3"><MeaningSet words={weekly} seed={seed} onItem={item} /></div>
          : <button className="btn-primary mt-3" disabled={weekly.length === 0} onClick={() => setMode('weekly')}>{weekly.length ? 'Start weekly revision' : 'Review some words first'}</button>}
      </Section>
      <Section title="Monthly retention check" right={state.retentionChecks.length ? <Pill tone="navy">Last: {state.retentionChecks.slice(-1)[0].date}</Pill> : undefined}>
        <p className="text-sm text-muted">Tests up to 10 words you studied at least a month ago (for older saved progress: words you have not seen for two weeks), without showing them first. This measures what you have kept, not what you have just seen.</p>
        {mode === 'retention' ? (
          <div className="mt-3"><MeaningSet words={retentionWords} seed={seed + 1} onItem={item} onDone={res => update(s => { s.retentionChecks.push({ date: today(), asked: Object.keys(res).length, correct: Object.values(res).filter(Boolean).length, missed: Object.keys(res).filter(k => !res[k]) }) })} /></div>
        ) : pool.length < RETENTION_MIN ? <p className="mt-3 text-sm">Available once at least {RETENTION_MIN} words are old enough to test ({pool.length} now).</p>
          : <div className="mt-3 flex flex-wrap items-center gap-3"><button className="btn-primary" onClick={() => setMode('retention')}>Start retention check ({retentionWords.length} words)</button>{dueIn > 0 && <span className="text-sm text-muted">Recommended monthly; next in {dueIn} day(s). You can take it now.</span>}</div>}
        {state.retentionChecks.length > 0 && (
          <table className="mt-4 w-full text-sm"><thead><tr className="text-left text-muted"><th className="py-1 font-medium">Date</th><th className="font-medium">Kept</th><th className="font-medium">Missed</th></tr></thead>
            <tbody>{[...state.retentionChecks].reverse().map((c, i) => <tr key={i} className="border-t border-line align-top"><td className="py-1.5 tnum">{c.date}</td><td className="tnum">{c.correct}/{c.asked} ({Math.round((c.correct / Math.max(1, c.asked)) * 100)}%)</td><td>{c.missed.join(', ') || '—'}</td></tr>)}</tbody></table>
        )}
      </Section>
    </div>
  )
}

function MyProgress() {
  const { state } = useStore()
  const rep = useMemo(() => knowledgeReport(state), []) // eslint-disable-line react-hooks/exhaustive-deps
  const [open, setOpen] = useState<KnowLevel | null>(null)
  return (
    <div className="grid gap-5">
      <Section title="Word knowledge">
        <p className="text-sm text-muted">Each level comes from a different kind of evidence. Time spent and flashcard ratings never raise a word above level 1.</p>
        <ol className="mt-4 grid gap-2">
          {([1, 2, 3, 4] as KnowLevel[]).map(l => (
            <li key={l} className="rounded-md border border-line">
              <button className="flex w-full flex-wrap items-center gap-3 px-3 py-2.5 text-left" aria-expanded={open === l} onClick={() => setOpen(open === l ? null : l)}>
                <span className="w-8 text-xl font-semibold tnum">{rep.counts[l]}</span>
                <span className="min-w-0 flex-1"><b>Level {l}: {KNOW_LABELS[l].en}</b> <span className="bn text-sm text-muted" lang="bn">{KNOW_LABELS[l].bn}</span><span className="block text-xs text-muted">Evidence: {KNOW_LABELS[l].basis}</span></span>
              </button>
              {open === l && <div className="border-t border-line px-3 py-2 text-sm">{rep.started.filter(r => r.level === l).map(r => r.w.word).join(', ') || 'None yet.'}</div>}
            </li>
          ))}
        </ol>
        <p className="mt-3 text-xs text-muted">Level 4 means the word appears in your own writing in a sentence with no detected error. Whether it was used well can only be judged by AI feedback or a teacher.</p>
      </Section>
      {rep.started.some(r => r.sentence) && (
        <Section title="Words you have used in your writing">
          <ul className="grid gap-2 text-sm">{rep.started.filter(r => r.sentence).slice(0, 12).map(r => <li key={r.w.word}><b>{r.w.word}</b>: <span className="font-display italic">“{r.sentence}”</span></li>)}</ul>
        </Section>
      )}
    </div>
  )
}

function Precision() {
  return (
    <div className="grid gap-4">
      <p className="text-muted">Advanced vocabulary is precise vocabulary. Each ladder runs from neutral to strong. Choose the word that matches your exact meaning, not the longest one.</p>
      <BnNote text="উন্নত শব্দভান্ডার মানে নির্ভুল শব্দ, কঠিন শব্দ নয়। অর্থ ও প্রেক্ষাপট অনুযায়ী শব্দ বেছে নিন।" />
      {PRECISION.map(p => (
        <Section key={p.words.join()}>
          <ol className="flex flex-wrap items-stretch gap-2">
            {p.words.map((w, i) => (
              <li key={w} className="flex min-w-[9rem] flex-1 flex-col rounded-md border border-line p-3" style={{ background: `rgb(var(--navy) / ${0.04 + i * 0.05})` }}>
                <span className="font-display text-lg font-semibold">{w}</span><span className="mt-1 text-xs text-muted">{p.notes[i]}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm">{p.context.en}</p><BnNote text={p.context.bn} />
        </Section>
      ))}
    </div>
  )
}

export default function Vocab() {
  const t = useT()
  const { state } = useStore()
  const [tab, setTab] = useState<typeof TABS[number]>('Review')
  const due = dueWords(state).length + dueNotebook(state).length
  const lastCheck = state.retentionChecks.slice(-1)[0]
  const selfRated = retention(state)
  return (
    <div className="fade-in">
      <PageHeader eyebrow="Module 3" title={t('vocab')} sub={`${VOCAB.length} exam-relevant words with Bangla meanings, collocations, common mistakes and exam contexts. Learn them in context, practise choosing and forming them correctly, and use them in your own writing.`}
        right={<div className="flex flex-wrap gap-2"><Pill tone="navy">{Object.keys(state.vocab).filter(k => !k.startsWith('col:')).length} in review</Pill>{due > 0 && <Pill tone="warn">{due} due</Pill>}
          {lastCheck ? <Pill tone="good">Retention check {Math.round((lastCheck.correct / Math.max(1, lastCheck.asked)) * 100)}%</Pill> : selfRated !== null ? <Pill>Self-rated recall {selfRated}%</Pill> : null}</div>} />
      <div className="mb-5 flex gap-1 overflow-x-auto border-b border-line" role="tablist">
        {TABS.map(x => <button key={x} role="tab" aria-selected={tab === x} onClick={() => setTab(x)} className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium ${tab === x ? 'border-navy text-navy' : 'border-transparent text-muted hover:text-ink'}`}>{x}</button>)}
      </div>
      {tab === 'Review' && <Review />}
      {tab === 'Word bank' && <Bank />}
      {tab === 'Practice' && <Practice />}
      {tab === 'Notebook' && <Notebook />}
      {tab === 'Revision' && <Revision />}
      {tab === 'My progress' && <MyProgress />}
      {tab === 'Precision' && <Precision />}
    </div>
  )
}
