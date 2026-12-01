import { useMemo, useState } from 'react'
import { useStore, logAnswers, today } from '../store/store'
import { useT } from '../i18n'
import { BnNote, Empty, PageHeader, Pill, QuestionCard, Section } from '../components/ui'
import { Icon } from '../components/Icon'
import { PRECISION, VOCAB, VOCAB_CATEGORIES } from '../data/vocab'
import { currentLevel, dueWords, newWords, retention, reviewCard, vocabKey } from '../engine/learning'
import { mcq } from '../data/helpers'
import type { VocabWord } from '../types'

const TABS = ['Review', 'Word bank', 'Precision', 'Quiz'] as const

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
      {!compact && (
        <dl className="grid gap-1.5 text-sm sm:grid-cols-2">
          {w.syn.length > 0 && <div><dt className="eyebrow">Synonyms</dt><dd>{w.syn.join(', ')}</dd></div>}
          {w.ant.length > 0 && <div><dt className="eyebrow">Antonyms</dt><dd>{w.ant.join(', ')}</dd></div>}
          <div className="sm:col-span-2"><dt className="eyebrow">Collocations</dt><dd>{w.colloc.join(' · ')}</dd></div>
          <div className="sm:col-span-2"><dt className="eyebrow">In exam writing</dt><dd>{w.usage}</dd></div>
        </dl>
      )}
    </div>
  )
}

function Review() {
  const { state, update } = useStore()
  const level = currentLevel(state)
  const queue = useMemo(() => [...dueWords(state), ...newWords(state, 5, level)], []) // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const w = queue[i]
  if (!queue.length) return <Empty title="Nothing to review right now">Every word you have learnt is scheduled for later. Browse the word bank to add more.</Empty>
  if (!w) return <Empty title="Session complete">You reviewed {queue.length} words. Come back tomorrow; spaced repetition schedules each word just before you are likely to forget it.</Empty>
  const isNew = !state.vocab[vocabKey(w)]
  function grade(g: 0 | 3 | 4 | 5) {
    update(s => { s.vocab[vocabKey(w)] = reviewCard(s.vocab[vocabKey(w)], g); logAnswers(s, 1, g >= 3 ? 1 : 0) })
    setFlipped(false); setI(i + 1)
  }
  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-3 flex items-center justify-between text-sm text-muted"><span className="tnum">Card {i + 1} of {queue.length}</span>{isNew ? <Pill tone="navy">New word</Pill> : <Pill tone="warn">Due for review</Pill>}</div>
      <div className="card min-h-[260px] p-6">
        {!flipped ? (
          <div className="grid place-items-center gap-4 py-8 text-center">
            <span className="font-display text-4xl font-semibold">{w.word}</span>
            <span className="text-muted">Do you know what it means and how to use it?</span>
            <button className="btn-primary" onClick={() => setFlipped(true)}>Show meaning</button>
          </div>
        ) : <WordCard w={w} />}
      </div>
      {flipped && (
        <div className="mt-3 grid grid-cols-4 gap-2">
          {([[0, 'Again', 'bad'], [3, 'Hard', 'warn'], [4, 'Good', 'navy'], [5, 'Easy', 'good']] as const).map(([g, l]) => (
            <button key={g} className="btn-ghost flex-col py-2.5" onClick={() => grade(g)}><span className="font-semibold">{l}</span></button>
          ))}
        </div>
      )}
      <p className="mt-3 text-center text-xs text-muted">Be honest: "Again" brings the word back tomorrow; "Easy" pushes it weeks ahead.</p>
    </div>
  )
}

function Bank() {
  const { state, update } = useStore()
  const [cat, setCat] = useState<string>('All')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<string | null>(null)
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
          return (
            <li key={w.word} className="card overflow-hidden">
              <button className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-sunken" onClick={() => setOpen(open === w.word ? null : w.word)} aria-expanded={open === w.word}>
                <span className="min-w-0 flex-1"><span className="font-semibold">{w.word}</span> <span className="bn text-sm text-muted" lang="bn">· {w.bn}</span><span className="block truncate text-xs text-faint">{w.def}</span></span>
                <span className="hidden text-xs text-faint sm:inline">{w.cat} · L{w.level}</span>
                {inReview && <Icon name="check" size={16} className="text-good" />}
                <Icon name="chevron" size={16} className={`text-faint transition-transform ${open === w.word ? 'rotate-90' : ''}`} />
              </button>
              {open === w.word && (
                <div className="fade-in border-t border-line p-4">
                  <WordCard w={w} />
                  {!inReview && <button className="btn-ghost mt-3" onClick={() => update(s => { s.vocab[vocabKey(w)] = { ease: 2.5, interval: 0, due: today(), reps: 0, lapses: 0 } })}>Add to my review queue</button>}
                </div>
              )}
            </li>
          )
        })}
      </ul>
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

function Quiz() {
  const [round, setRound] = useState(0)
  const qs = useMemo(() => {
    const pick = [...VOCAB].sort(() => Math.random() - 0.5).slice(0, 8)
    return pick.map((w, i) => {
      const others = VOCAB.filter(o => o.word !== w.word && o.pos === w.pos).sort(() => Math.random() - 0.5).slice(0, 3)
      const blank = w.example.replace(new RegExp(w.word.split(' ')[0].slice(0, Math.max(4, w.word.split(' ')[0].length - 3)) + '[\\w-]*' + (w.word.includes(' ') ? ' ' + w.word.split(' ').slice(1).join(' ') + '\\w*' : ''), 'i'), '_____')
      if (i % 2 === 0 || blank === w.example) {
        const opts = [w.def, ...others.map(o => o.def)].sort(() => Math.random() - 0.5)
        return mcq(`What does "${w.word}" mean?`, opts, opts.indexOf(w.def), `${w.word}: ${w.def} Example: ${w.example}`, `${w.word} = ${w.bn}`, 'word-choice')
      }
      const opts = [w.word, ...others.map(o => o.word)].sort(() => Math.random() - 0.5)
      return mcq(`Complete the sentence: "${blank}"`, opts, opts.indexOf(w.word), `"${w.word}" fits: ${w.def}`, `${w.word} = ${w.bn}`, 'word-choice')
    })
  }, [round])
  return (
    <div className="grid gap-3">
      {qs.map((q, i) => <QuestionCard key={`${round}-${i}`} q={q} index={i} compact />)}
      <div><button className="btn-primary" onClick={() => setRound(r => r + 1)}><Icon name="refresh" size={16} />New quiz</button></div>
    </div>
  )
}

export default function Vocab() {
  const t = useT()
  const { state } = useStore()
  const [tab, setTab] = useState<typeof TABS[number]>('Review')
  const due = dueWords(state).length
  const ret = retention(state)
  return (
    <div className="fade-in">
      <PageHeader eyebrow="Module 3" title={t('vocab')} sub="120 exam-relevant words with Bangla meanings, collocations and exam usage. Learn them in context and review them with spaced repetition."
        right={<div className="flex gap-2"><Pill tone="navy">{Object.keys(state.vocab).length} in review</Pill>{due > 0 && <Pill tone="warn">{due} due</Pill>}{ret !== null && <Pill tone="good">Retention {ret}%</Pill>}</div>} />
      <div className="mb-5 flex gap-1 overflow-x-auto border-b border-line" role="tablist">
        {TABS.map(x => <button key={x} role="tab" aria-selected={tab === x} onClick={() => setTab(x)} className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium ${tab === x ? 'border-navy text-navy' : 'border-transparent text-muted hover:text-ink'}`}>{x}</button>)}
      </div>
      {tab === 'Review' && <Review />}
      {tab === 'Word bank' && <Bank />}
      {tab === 'Precision' && <Precision />}
      {tab === 'Quiz' && <Quiz />}
    </div>
  )
}
