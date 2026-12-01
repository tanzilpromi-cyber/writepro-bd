import { useState } from 'react'
import { useL } from '../i18n'
import { CATEGORIES, type CoachResult } from '../engine/coach'
import { lessonById } from '../data'
import { href } from '../router'
import { Bar, BnNote, Pill, Ring, Section } from './ui'
import { DiffView } from './DiffView'
import { Icon } from './Icon'

const KIND_LABEL = {
  grammar: { en: 'Grammar mistakes', bn: 'ব্যাকরণগত ভুল', tone: 'bad' as const },
  vocabulary: { en: 'Vocabulary mistakes', bn: 'শব্দ ব্যবহারের ভুল', tone: 'warn' as const },
  structure: { en: 'Sentence structure problems', bn: 'বাক্য গঠনের সমস্যা', tone: 'warn' as const },
  style: { en: 'Stylistic improvements (optional)', bn: 'লেখার মান উন্নত করার পরামর্শ', tone: 'navy' as const },
}

export function FeedbackReport({ r }: { r: CoachResult }) {
  const L = useL()
  const [view, setView] = useState<'corrected' | 'improved' | 'original'>('corrected')
  const errors = r.errors.filter(e => e.severity === 'error')
  const suggestions = r.errors.filter(e => e.severity === 'suggestion')
  const groups = (['grammar', 'vocabulary', 'structure'] as const).map(k => ({ k, items: errors.filter(e => e.kind === k) })).filter(g => g.items.length)
  const styleItems = [...errors.filter(e => e.kind === 'style'), ...suggestions]

  return (
    <div className="grid gap-6 fade-in">
      <div className={`rounded-lg border px-4 py-3 text-sm ${r.engine === 'ai' ? 'border-navy/30 bg-navy-soft/50' : 'border-warn/30 bg-warn/5'}`}>
        <div className="mb-1 flex items-center gap-2 font-semibold">{r.engine === 'ai' ? <><Icon name="sparkle" size={16} />AI evaluation</> : <><Icon name="info" size={16} />Rule-based estimate (not AI)</>}</div>
        {r.engineNote}
      </div>

      <Section>
        <div className="grid items-center gap-6 md:grid-cols-[auto_1fr]">
          <div className="flex flex-col items-center gap-2"><Ring value={r.overall} label={String(r.overall)} sub="out of 100" />
            <span className="text-xs text-muted">{r.overall >= 85 ? 'Strong exam answer' : r.overall >= 70 ? 'Solid, competent writing' : r.overall >= 55 ? 'Developing' : 'Needs focused work'}</span></div>
          <div className="grid gap-2 sm:grid-cols-2">
            {CATEGORIES.map(([k, label]) => (
              <div key={k} className="grid grid-cols-[1fr_2.2rem] items-center gap-x-3 gap-y-1">
                <span className="text-sm text-muted">{label}</span><span className="text-right text-sm font-medium tnum">{r.categories[k]}</span>
                <Bar value={r.categories[k]} tone={r.categories[k] >= 75 ? 'good' : r.categories[k] >= 55 ? 'navy' : 'warn'} className="col-span-2" />
              </div>
            ))}
          </div>
        </div>
        {r.stats && <p className="mt-4 text-xs text-muted tnum">{r.stats.words} words · {r.stats.sentences} sentences · {r.stats.paragraphs} paragraph(s) · average sentence {r.stats.avgLen.toFixed(1)} words · {Math.round(r.stats.complexShare * 100)}% complex sentences · {r.stats.transitions.length} different linking words</p>}
      </Section>

      <Section title={L('A–C. Your writing', 'ক–গ. আপনার লেখা')} right={
        <div className="flex rounded-md border border-line p-0.5 text-xs" role="tablist">
          {([['original', L('A. Original', 'ক. মূল')], ['corrected', L('B. Corrected', 'খ. সংশোধিত')], ['improved', L('C. Improved', 'গ. উন্নত')]] as const).map(([k, l]) => <button key={k} role="tab" aria-selected={view === k} onClick={() => setView(k)} className={`rounded px-2.5 py-1 font-medium ${view === k ? 'bg-navy text-navy-ink' : 'text-muted'}`}>{l}</button>)}
        </div>}>
        {view === 'original' && <p className="whitespace-pre-wrap font-display text-[1.03rem] leading-relaxed">{r.original}</p>}
        {view === 'corrected' && <><p className="mb-2 text-xs text-muted">Only real errors are corrected; your words and meaning are kept. <del className="bg-bad/10 text-bad">Removed</del> · <ins className="bg-good/15 text-good no-underline">added</ins></p><DiffView from={r.original} to={r.corrected} /></>}
        {view === 'improved' && <><p className="mb-2 text-xs text-muted">{r.improvedNote}</p><DiffView from={r.corrected} to={r.improved} /></>}
      </Section>

      <Section title={L('D. Error analysis', 'ঘ. ভুল বিশ্লেষণ')}>
        {groups.length === 0 ? <p className="text-good">No errors were found. {r.engine === 'rule' && 'The rule engine checks common patterns only; AI evaluation may find more.'}</p> : (
          <div className="grid gap-5">
            {groups.map(g => (
              <div key={g.k}>
                <h3 className="mb-2 flex items-center gap-2 font-semibold"><Pill tone={KIND_LABEL[g.k].tone}>{g.items.length}</Pill>{KIND_LABEL[g.k].en} <span className="bn text-sm font-normal text-muted" lang="bn">({KIND_LABEL[g.k].bn})</span></h3>
                <ul className="grid gap-2">
                  {g.items.map((e, i) => (
                    <li key={i} className="rounded-lg border border-line p-3">
                      <p className="text-[0.97rem]"><span className="text-bad line-through decoration-bad/40">{e.original}</span>{e.correction && <> <Icon name="chevron" size={14} className="inline text-faint" /> <span className="font-medium text-good">{e.correction}</span></>}</p>
                      <p className="mt-1 text-sm">{e.explain.en}</p>
                      <BnNote text={e.explain.bn} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
        {styleItems.length > 0 && (
          <div className="mt-5">
            <h3 className="mb-2 flex items-center gap-2 font-semibold"><Pill tone="navy">{styleItems.length}</Pill>{KIND_LABEL.style.en} <span className="bn text-sm font-normal text-muted" lang="bn">({KIND_LABEL.style.bn})</span></h3>
            <p className="mb-2 text-xs text-muted">These are not errors and do not lower your grammar score. Use them if they suit your meaning.</p>
            <ul className="grid gap-2">{styleItems.map((e, i) => <li key={i} className="rounded-lg border border-dashed border-line p-3 text-sm"><span className="font-medium">“{e.original}”</span>{e.correction && <> → {e.correction}</>}<span className="text-muted"> — {e.explain.en}</span><BnNote text={e.explain.bn} /></li>)}</ul>
          </div>
        )}
      </Section>

      {r.vocabulary.length > 0 && (
        <Section title={L('E. Vocabulary enhancement', 'ঙ. শব্দভান্ডার উন্নয়ন')}>
          <p className="mb-3 text-xs text-muted">Optional alternatives. Your original word may be perfectly correct.</p>
          <ul className="grid gap-2">{r.vocabulary.map((v, i) => <li key={i} className="grid gap-1 rounded-md border border-line p-3 sm:grid-cols-[minmax(0,12rem)_1fr] sm:gap-4"><span><span className="text-muted">{v.from}</span> → <b>{v.to}</b></span><span className="text-sm">{v.note.en}<BnNote text={v.note.bn} /></span></li>)}</ul>
        </Section>
      )}

      {r.sentences.length > 0 && (
        <Section title={L('F. Sentence improvement', 'চ. বাক্যের উন্নয়ন')}>
          <ul className="grid gap-3">{r.sentences.map((s, i) => <li key={i} className="rounded-lg border border-line p-3"><p className="text-muted">{s.before}</p><p className="mt-1 font-display text-[1.03rem]">→ {s.after}</p><p className="mt-2 text-sm">{s.why.en}</p><BnNote text={s.why.bn} /></li>)}</ul>
        </Section>
      )}

      <Section title={L('G. Personal recommendations', 'ছ. ব্যক্তিগত পরামর্শ')}>
        {r.strengths.length > 0 && <div className="mb-4"><div className="eyebrow mb-1">What you did well</div><ul className="grid gap-1 text-sm">{r.strengths.map((s, i) => <li key={i} className="flex gap-2"><Icon name="check" size={15} className="mt-0.5 shrink-0 text-good" />{s}</li>)}</ul></div>}
        {r.weaknesses.length ? (
          <ol className="grid gap-3">
            {r.weaknesses.map((w, i) => {
              const l = w.lessonTag ? lessonById(w.lessonTag) : undefined
              return (
                <li key={i} className="flex gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-navy text-xs font-semibold text-navy-ink">{i + 1}</span>
                  <div className="min-w-0"><b>{w.area}</b><p className="text-sm">{w.detail.en}</p><BnNote text={w.detail.bn} />
                    {l && <a href={href('lesson', l.id)} className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-navy hover:underline">Lesson: {l.title}<Icon name="chevron" size={14} /></a>}</div>
                </li>
              )
            })}
          </ol>
        ) : <p className="text-sm text-muted">No major recurring weakness was detected in this piece.</p>}
      </Section>
    </div>
  )
}
