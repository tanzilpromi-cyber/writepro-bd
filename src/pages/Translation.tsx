import { useMemo, useState } from 'react'
import { useStore, logAnswers, logWords } from '../store/store'
import { useT } from '../i18n'
import { BnNote, PageHeader, Pill, Section, gradeFix, normalise, wordCount } from '../components/ui'
import { Icon } from '../components/Icon'
import { AskClaude, bnInstruction } from '../components/AiAssist'
import { ModuleBlock } from './LearningPath'
import { MODULES } from '../data'
import { TRANSLATIONS } from '../data/practice'
import { currentLevel } from '../engine/learning'
import type { TranslationItem } from '../types'

const AREAS = ['All', 'Basic', 'Complex', 'Idiom', 'Formal', 'News', 'Economic', 'Political'] as const

function Practice() {
  const { state, update } = useStore()
  const [area, setArea] = useState<typeof AREAS[number]>('All')
  const [i, setI] = useState(0)
  const [text, setText] = useState('')
  const [res, setRes] = useState<null | 'exact' | 'punct' | 'wrong'>(null)
  const pool = TRANSLATIONS.filter(x => area === 'All' || x.area === area)
  const item = pool[i % pool.length]
  function check() {
    const g = gradeFix(text, item.right)
    setRes(g)
    update(s => { s.translationDone[item.id] = (s.translationDone[item.id] ?? 0) + 1; logWords(s, wordCount(text)); logAnswers(s, 1, g !== 'wrong' ? 1 : 0, g === 'wrong' ? [] : []) })
  }
  const next = () => { setI(i + 1); setText(''); setRes(null) }
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Type">{AREAS.map(a => <button key={a} onClick={() => { setArea(a); setI(0); setText(''); setRes(null) }} className={`chip ${area === a ? 'border-navy bg-navy text-navy-ink' : 'hover:border-navy/50'}`}>{a}</button>)}</div>
      <Section>
        <div className="flex flex-wrap items-center gap-2"><Pill tone="navy">{item.area}</Pill><Pill>Difficulty {item.level}</Pill><span className="ml-auto text-xs tnum text-muted">{(i % pool.length) + 1} / {pool.length}</span></div>
        <p className="bn mt-4 text-xl leading-relaxed" lang="bn">{item.bn}</p>
        <textarea id={`tr-${item.id}`} className="input mt-4 font-display text-[1.05rem]" rows={3} value={text} onChange={e => { setText(e.target.value); setRes(null) }} placeholder="Translate into natural English…" />
        <div className="mt-3 flex flex-wrap gap-2"><button className="btn-primary" disabled={wordCount(text) < 2} onClick={check}>Check</button><button className="btn-quiet" onClick={next}>Next <Icon name="chevron" size={15} /></button></div>
        {res && (
          <div className="fade-in mt-4 grid gap-3">
            <div className={`rounded-md border px-3 py-2.5 text-sm ${res === 'wrong' ? 'border-warn/30 bg-warn/5' : 'border-good/30 bg-good/5'}`}>
              {res === 'exact' && <b className="text-good">Matches an accepted translation.</b>}
              {res === 'punct' && <b className="text-good">Matches an accepted translation (check punctuation).</b>}
              {res === 'wrong' && <><b>Does not match the stored answers.</b> Many translations can be correct, so compare carefully below.</>}
            </div>
            <div className="grid gap-2 md:grid-cols-3">
              <div className="rounded-lg border border-line p-3"><div className="eyebrow mb-1">1. Original Bangla</div><p className="bn" lang="bn">{item.bn}</p></div>
              <div className="rounded-lg border border-bad/30 bg-bad/5 p-3"><div className="eyebrow mb-1">2. Common incorrect translation</div><p className="line-through decoration-bad/40">{item.wrong}</p></div>
              <div className="rounded-lg border border-good/30 bg-good/5 p-3"><div className="eyebrow mb-1">3. Natural English</div><p className="font-display">{item.right[0]}</p>{item.right.length > 1 && <p className="mt-1 text-xs text-muted">Also correct: {item.right.slice(1, 3).join(' / ')}</p>}</div>
            </div>
            <div className="rounded-md bg-sunken p-3 text-sm"><b>Why the incorrect version fails: </b>{item.why.en}<BnNote text={item.why.bn} force={res === 'wrong'} /></div>
            {res === 'wrong' && <AskClaude label="Ask Claude if my translation is acceptable" prompt={() => `Bangla: "${item.bn}". Learner's English translation: "${text}". Reference: "${item.right[0]}". In under 100 words: is the learner's version accurate and natural? If not, name the specific problem (word order, tense, article, idiom, register) and explain it. ${bnInstruction(state.support)}`} />}
          </div>
        )}
      </Section>
    </div>
  )
}

function shuffleWords(s: string) { const w = s.replace(/[.!?]$/, '').split(/\s+/); for (let i = w.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [w[i], w[j]] = [w[j], w[i]] } return w }

/** Bangla-to-English thinking trainer: rebuild English word order from shuffled chips. */
function Trainer() {
  const { state, update } = useStore()
  const level = currentLevel(state)
  const items = useMemo(() => TRANSLATIONS.filter(x => x.right[0].split(' ').length <= 14 && (x.area === 'Basic' || x.area === 'Complex')).sort((a, b) => a.level - b.level), [])
  const start = Math.max(0, items.findIndex(x => x.level >= Math.min(level, 3)))
  const [i, setI] = useState(start)
  const item: TranslationItem = items[i % items.length]
  const [chips, setChips] = useState(() => shuffleWords(item.right[0]))
  const [built, setBuilt] = useState<number[]>([])
  const [checked, setChecked] = useState<null | boolean>(null)
  const sentence = built.map(k => chips[k]).join(' ')
  function nextItem() { const n = i + 1; setI(n); setChips(shuffleWords(items[n % items.length].right[0])); setBuilt([]); setChecked(null) }
  return (
    <Section title="Bangla → English thinking trainer" right={<Pill>Word order</Pill>}>
      <p className="text-sm text-muted">Build the English sentence from the word chips. Notice how English order differs from Bangla: subject → verb → object → place → time.</p>
      <BnNote text="বাংলায় ক্রিয়া বাক্যের শেষে বসে, কিন্তু ইংরেজিতে কর্তার ঠিক পরে। সময় ও স্থান সাধারণত শেষে যায়। এই অনুশীলন আপনাকে সরাসরি ইংরেজিতে ভাবতে সাহায্য করবে।" />
      <p className="bn mt-4 text-xl" lang="bn">{item.bn}</p>
      <div className="mt-3 min-h-[52px] rounded-md border border-dashed border-line bg-sunken p-2 font-display text-lg">{sentence || <span className="text-faint">Tap the words below in order…</span>}</div>
      <div className="mt-3 flex flex-wrap gap-2">
        {chips.map((c, k) => <button key={k} disabled={built.includes(k)} onClick={() => { setBuilt(b => [...b, k]); setChecked(null) }} className="rounded-md border border-line bg-surface px-3 py-1.5 text-[0.95rem] hover:border-navy/50 disabled:opacity-30">{c}</button>)}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="btn-quiet" onClick={() => { setBuilt(b => b.slice(0, -1)); setChecked(null) }} disabled={!built.length}>Undo</button>
        <button className="btn-primary" disabled={built.length !== chips.length} onClick={() => { const ok = normalise(sentence) === normalise(item.right[0]) || item.right.some(r => normalise(r) === normalise(sentence)); setChecked(ok); update(s => logAnswers(s, 1, ok ? 1 : 0, ok ? [] : ['svo'])) }}>Check</button>
        <button className="btn-quiet" onClick={nextItem}>Next <Icon name="chevron" size={15} /></button>
      </div>
      {checked !== null && (
        <div className={`fade-in mt-3 rounded-md border px-3 py-2.5 text-sm ${checked ? 'border-good/30 bg-good/5' : 'border-warn/30 bg-warn/5'}`}>
          {checked ? 'Correct English order.' : <>Natural order: <b className="font-display">{item.right[0]}</b></>}
          <p className="mt-1">A word-for-word version would be: <span className="line-through decoration-bad/40">{item.wrong}</span></p>
          <BnNote text={item.why.bn} force={!checked} />
        </div>
      )}
    </Section>
  )
}

export default function Translation() {
  const t = useT()
  const [tab, setTab] = useState<'Practice' | 'Thinking trainer' | 'Lessons'>('Practice')
  return (
    <div className="fade-in">
      <PageHeader eyebrow="Module 7" title={t('translate')} sub="Translate meaning, not words. Every item shows the original Bangla, the common word-for-word mistake, and natural English, with the reason the mistake fails." />
      <div className="mb-5 flex gap-1 overflow-x-auto border-b border-line" role="tablist">
        {(['Practice', 'Thinking trainer', 'Lessons'] as const).map(x => <button key={x} role="tab" aria-selected={tab === x} onClick={() => setTab(x)} className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium ${tab === x ? 'border-navy text-navy' : 'border-transparent text-muted hover:text-ink'}`}>{x}</button>)}
      </div>
      {tab === 'Practice' && <Practice />}
      {tab === 'Thinking trainer' && <Trainer />}
      {tab === 'Lessons' && <ModuleBlock m={MODULES.find(m => m.id === 'm7')!} />}
    </div>
  )
}
