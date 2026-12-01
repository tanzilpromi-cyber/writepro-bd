import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore, logWords } from '../store/store'
import { useT } from '../i18n'
import { href } from '../router'
import { BnNote, Empty, PageHeader, Pill, Section, uid, wordCount } from '../components/ui'
import { Icon } from '../components/Icon'
import { DiffView } from '../components/DiffView'
import { sendToCoach } from '../lib/handoff'
import { ESSAY_TOPICS, PARAGRAPH_TOPICS } from '../data/topics'
import { PRECIS_PASSAGES, TRANSLATIONS } from '../data/practice'
import type { WritingDoc } from '../types'

type Kind = WritingDoc['kind']
const KINDS: Kind[] = ['Essay', 'Paragraph', 'Précis', 'Translation', 'Report', 'Letter', 'Free']
const STARTERS: Record<Kind, () => { title: string; prompt: string }> = {
  Essay: () => { const t = ESSAY_TOPICS[Math.floor(Math.random() * ESSAY_TOPICS.length)]; return { title: t.title, prompt: `Essay (${t.type}): ${t.title}` } },
  Paragraph: () => { const p = PARAGRAPH_TOPICS[Math.floor(Math.random() * PARAGRAPH_TOPICS.length)]; return { title: p, prompt: `Write a paragraph (150–200 words) on "${p}".` } },
  Précis: () => { const p = PRECIS_PASSAGES[Math.floor(Math.random() * PRECIS_PASSAGES.length)]; return { title: `Précis: ${p.title}`, prompt: `PRECIS:${p.id}` } },
  Translation: () => { const xs = TRANSLATIONS.filter(x => x.level >= 3).sort(() => Math.random() - 0.5).slice(0, 3); return { title: 'Translation practice', prompt: `Translate into English:\n${xs.map(x => x.bn).join(' ')}` } },
  Report: () => ({ title: 'Report: customer waiting times', prompt: 'Write a short report (150–200 words) to your manager on long customer queues at your branch: purpose, findings, conclusions, recommendations.' }),
  Letter: () => ({ title: 'Letter to the editor', prompt: 'Write a letter to the editor of an English daily about waterlogging in your area after rain (about 150 words).' }),
  Free: () => ({ title: 'Free writing', prompt: '' }),
}

function newDoc(kind: Kind, title: string, prompt: string): WritingDoc {
  const now = new Date().toISOString()
  return { id: uid(), kind, title, prompt, text: '', revisions: [], createdAt: now, updatedAt: now }
}

function Editor({ doc }: { doc: WritingDoc }) {
  const { update } = useStore()
  const [text, setText] = useState(doc.text)
  const [title, setTitle] = useState(doc.title)
  const [focus, setFocus] = useState(false)
  const [saved, setSaved] = useState<'saved' | 'saving'>('saved')
  const [panel, setPanel] = useState<'none' | 'history' | 'compare' | 'model'>('none')
  const [timer, setTimer] = useState<{ end: number; mins: number } | null>(null)
  const [now, setNow] = useState(Date.now())
  const baseWords = useRef(wordCount(doc.text))
  const precis = doc.prompt?.startsWith('PRECIS:') ? PRECIS_PASSAGES.find(p => p.id === doc.prompt!.slice(7)) : undefined
  const words = wordCount(text)

  // Autosave 1.2 s after typing stops; snapshot a revision at most every 3 minutes.
  useEffect(() => {
    if (text === doc.text && title === doc.title) return
    setSaved('saving')
    const h = setTimeout(() => {
      const added = Math.max(0, wordCount(text) - baseWords.current)
      baseWords.current = Math.max(baseWords.current, wordCount(text))
      update(s => {
        const d = s.docs.find(x => x.id === doc.id); if (!d) return
        const last = d.revisions[d.revisions.length - 1]
        if (d.text.trim() && (!last || Date.now() - Date.parse(last.at) > 180_000) && d.text !== last?.text) d.revisions.push({ at: new Date().toISOString(), text: d.text })
        if (d.revisions.length > 30) d.revisions = d.revisions.slice(-30)
        d.text = text; d.title = title; d.updatedAt = new Date().toISOString()
        logWords(s, added)
      })
      setSaved('saved')
    }, 1200)
    return () => clearTimeout(h)
  }, [text, title]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (!timer) return; const h = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(h) }, [timer])
  const left = timer ? Math.max(0, Math.round((timer.end - now) / 1000)) : 0

  function snapshot() {
    update(s => { const d = s.docs.find(x => x.id === doc.id); if (d && text.trim()) { d.revisions.push({ at: new Date().toISOString(), text }); d.text = text } })
  }

  return (
    <div className={focus ? 'fixed inset-0 z-50 overflow-y-auto bg-bg' : ''} style={focus ? { padding: 'calc(env(safe-area-inset-top, 0px) + 1rem) max(16px, env(safe-area-inset-right, 0px)) calc(env(safe-area-inset-bottom, 0px) + 1rem) max(16px, env(safe-area-inset-left, 0px))' } : undefined}>
      <div className="mx-auto max-w-3xl">
        {!focus && <a href={href('practice')} className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><Icon name="left" size={15} />Notebook</a>}
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Pill tone="navy">{doc.kind}</Pill>
          <span className="text-xs text-muted">{saved === 'saving' ? 'Saving…' : 'Saved'}</span>
          <span className="flex-1" />
          {timer ? <span className={`rounded-md px-2.5 py-1 font-mono text-sm tnum ${left === 0 ? 'bg-bad/10 text-bad' : left < 300 ? 'bg-warn/10 text-warn' : 'bg-sunken'}`}>{left === 0 ? "Time's up" : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}</span>
            : <select id="timer" className="input w-auto py-1 text-sm" defaultValue="" onChange={e => { const m = Number(e.target.value); if (m) setTimer({ end: Date.now() + m * 60_000, mins: m }) }} aria-label="Timed writing"><option value="">Timed writing…</option>{[10, 20, 30, 40, 60].map(m => <option key={m} value={m}>{m} minutes</option>)}</select>}
          {timer && <button className="btn-quiet px-2 text-xs" onClick={() => setTimer(null)}>Stop timer</button>}
          <button className="btn-ghost px-3 py-1.5" onClick={() => setFocus(!focus)}>{focus ? 'Exit focus' : 'Focus mode'}</button>
        </div>
        <input id="doc-title" className="mb-3 w-full bg-transparent font-display text-2xl font-semibold text-ink outline-none placeholder:text-faint" value={title} onChange={e => setTitle(e.target.value)} placeholder="Title" aria-label="Title" />
        {precis ? (
          <details className="mb-3 rounded-lg border border-line bg-surface p-4" open>
            <summary className="cursor-pointer text-sm font-medium">Passage: {precis.title} · write about {precis.targetWords} words with a title</summary>
            <p className="mt-3 font-display leading-relaxed">{precis.passage}</p>
            <p className="mt-2 text-xs text-muted tnum">Passage length: {wordCount(precis.passage)} words</p>
          </details>
        ) : doc.prompt && <p className="mb-3 whitespace-pre-wrap rounded-md bg-sunken px-3 py-2 text-sm">{doc.prompt}</p>}
        <textarea id="doc-text" className="input min-h-[55vh] resize-y border-transparent bg-surface font-display text-[1.1rem] leading-[1.8] shadow-card" value={text} onChange={e => setText(e.target.value)} placeholder="Start writing…" spellCheck={false} />
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
          <span className="tnum text-muted">{words} words · {text.length} characters{precis ? ` · target ${precis.targetWords}` : ''}</span>
          <span className="flex-1" />
          <button className="btn-quiet px-2" onClick={snapshot} disabled={!text.trim()}>Save revision</button>
          <button className="btn-quiet px-2" onClick={() => setPanel(panel === 'history' ? 'none' : 'history')}>History ({doc.revisions.length})</button>
          {doc.firstDraft && <button className="btn-quiet px-2" onClick={() => setPanel(panel === 'compare' ? 'none' : 'compare')}>First vs current</button>}
          {precis && <button className="btn-quiet px-2" disabled={words < 30} onClick={() => setPanel(panel === 'model' ? 'none' : 'model')}>Model précis</button>}
          <button className="btn-primary" disabled={words < 5} onClick={() => { snapshot(); sendToCoach(text, doc.kind === 'Précis' ? 'Précis' : doc.kind === 'Free' ? 'Free' : doc.kind, precis ? `Précis of "${precis.title}" in about ${precis.targetWords} words. Passage: ${precis.passage}` : doc.prompt, doc.id) }}><Icon name="coach" size={16} />Get feedback</button>
        </div>
        {panel === 'history' && (
          <Section className="mt-4" title="Revision history">
            {doc.revisions.length ? <ul className="grid gap-2">{[...doc.revisions].reverse().map((r, i) => (
              <li key={r.at + i} className="rounded-md border border-line p-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-muted">{new Date(r.at).toLocaleString()} · {wordCount(r.text)} words</span>
                  <button className="text-sm font-medium text-navy hover:underline" onClick={() => setText(r.text)}>Restore this version</button></div>
                <p className="mt-1 line-clamp-2 text-muted">{r.text}</p>
              </li>))}</ul> : <p className="text-sm text-muted">Revisions are saved automatically every few minutes while you write, and when you request feedback.</p>}
          </Section>
        )}
        {panel === 'compare' && doc.firstDraft && <Section className="mt-4" title="First draft → current draft"><p className="mb-2 text-xs text-muted">The first draft is the version you first sent for feedback. <del className="bg-bad/10 text-bad">Removed</del> · <ins className="bg-good/15 text-good no-underline">added</ins></p><DiffView from={doc.firstDraft} to={text} /></Section>}
        {panel === 'model' && precis && (
          <Section className="mt-4" title={`Model précis: ${precis.modelTitle}`}>
            <p className="font-display leading-relaxed">{precis.model}</p>
            <p className="mt-2 text-xs tnum text-muted">{wordCount(precis.model)} words · central idea: {precis.centralIdea}</p>
            <p className="mt-3 text-sm">{precis.notes.en}</p><BnNote text={precis.notes.bn} />
          </Section>
        )}
      </div>
    </div>
  )
}

export default function Practice({ param }: { param?: string }) {
  const t = useT()
  const { state, update } = useStore()
  const [filter, setFilter] = useState<Kind | 'All'>('All')

  // Deep links that create a new piece: practice-new-paragraph-<i>, practice-new-precis-<id>, practice-new-<kind>
  useEffect(() => {
    if (!param?.startsWith('new-')) return
    const rest = param.slice(4)
    let d: WritingDoc
    if (rest.startsWith('paragraph-')) { const p = PARAGRAPH_TOPICS[Number(rest.slice(10))] ?? PARAGRAPH_TOPICS[0]; d = newDoc('Paragraph', p, `Write a paragraph (150–200 words) on "${p}".`) }
    else if (rest.startsWith('precis-')) { const p = PRECIS_PASSAGES.find(x => x.id === rest.slice(7)) ?? PRECIS_PASSAGES[0]; d = newDoc('Précis', `Précis: ${p.title}`, `PRECIS:${p.id}`) }
    else { const k = (KINDS.find(k => k.toLowerCase().replace('é', 'e') === rest.toLowerCase()) ?? 'Free'); const s = STARTERS[k](); d = newDoc(k, s.title, s.prompt) }
    update(s => { s.docs.unshift(d) })
    location.replace('#practice-' + d.id)
  }, [param]) // eslint-disable-line react-hooks/exhaustive-deps

  const doc = param && !param.startsWith('new-') ? state.docs.find(d => d.id === param) : undefined
  const scored = state.docs.filter(d => d.score !== undefined && d.scoreBy === 'ai')
  const stats = useMemo(() => ({
    pieces: state.docs.filter(d => d.text.trim()).length,
    words: state.docs.reduce((a, d) => a + wordCount(d.text), 0),
    avg: scored.length ? Math.round(scored.reduce((a, d) => a + (d.score ?? 0), 0) / scored.length) : null,
    revised: state.docs.filter(d => d.firstDraft && d.firstDraft !== d.text).length,
  }), [state.docs]) // eslint-disable-line react-hooks/exhaustive-deps

  if (param && !param.startsWith('new-')) return doc ? <Editor key={doc.id} doc={doc} /> : <Empty title="This piece was not found"><a className="text-navy hover:underline" href={href('practice')}>Back to notebook</a></Empty>
  if (param) return null

  const list = state.docs.filter(d => filter === 'All' || d.kind === filter)
  return (
    <div className="fade-in">
      <PageHeader eyebrow="Writing studio" title={t('practice')} sub="A distraction-free editor with autosave, revision history and timed writing. Your notebook keeps every piece; compare first drafts with final drafts to see your progress." />
      <section className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[['Pieces written', stats.pieces], ['Words in notebook', stats.words.toLocaleString()], ['Average feedback score', stats.avg ?? '—'], ['Pieces revised after feedback', stats.revised]].map(([l, v]) => (
          <div key={l as string} className="card p-4"><div className="text-xs font-medium text-muted">{l}</div><div className="mt-1 font-display text-2xl font-semibold tnum">{v}</div></div>
        ))}
      </section>
      <Section title="Start a new piece">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {KINDS.map(k => <a key={k} href={href('practice', 'new-' + k.toLowerCase().replace('é', 'e'))} className="btn-ghost justify-start">{k}</a>)}
        </div>
        <p className="mt-3 text-xs text-muted">Essay and paragraph pieces start with a random topic from the banks; précis pieces include an original passage with a model answer. For a guided essay plan, start from the <a className="text-navy hover:underline" href={href('essay')}>Essay Academy</a>.</p>
        <div className="mt-3 flex flex-wrap gap-2">{PRECIS_PASSAGES.map(p => <a key={p.id} href={href('practice', 'new-precis-' + p.id)} className="chip hover:border-navy/50">Précis: {p.title} · L{p.level}</a>)}</div>
      </Section>
      <div className="mb-3 mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-semibold">My writing notebook</h2>
        <select id="nb-filter" className="input w-auto" value={filter} onChange={e => setFilter(e.target.value as Kind | 'All')} aria-label="Filter"><option>All</option>{KINDS.map(k => <option key={k}>{k}</option>)}</select>
      </div>
      {list.length ? (
        <ul className="grid gap-2">
          {list.map(d => (
            <li key={d.id} className="card flex items-center gap-3 p-4">
              <a href={href('practice', d.id)} className="min-w-0 flex-1">
                <span className="block truncate font-medium">{d.title || 'Untitled'}</span>
                <span className="block text-xs text-muted">{d.kind} · {wordCount(d.text)} words · edited {new Date(d.updatedAt).toLocaleDateString()}{d.revisions.length ? ` · ${d.revisions.length} revisions` : ''}</span>
              </a>
              {d.score !== undefined && d.scoreBy === 'ai' && <Pill tone={d.score >= 75 ? 'good' : d.score >= 55 ? 'navy' : 'warn'}>{d.score}</Pill>}
              <DeleteDoc id={d.id} />
            </li>
          ))}
        </ul>
      ) : <Empty title="Your notebook is empty">Start a piece above. Everything you write here is saved automatically.</Empty>}
    </div>
  )
}

function DeleteDoc({ id }: { id: string }) {
  const { update } = useStore()
  const [confirm, setConfirm] = useState(false)
  if (confirm) return <span className="flex items-center gap-1 text-xs"><button className="rounded px-2 py-1 font-medium text-bad hover:bg-bad/10" onClick={() => update(s => { s.docs = s.docs.filter(d => d.id !== id) })}>Delete</button><button className="rounded px-2 py-1 text-muted hover:bg-sunken" onClick={() => setConfirm(false)}>Keep</button></span>
  return <button className="rounded p-1.5 text-faint hover:bg-sunken hover:text-bad" onClick={() => setConfirm(true)} aria-label="Delete piece"><Icon name="trash" size={16} /></button>
}
