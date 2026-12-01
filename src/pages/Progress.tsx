import { useMemo } from 'react'
import { useStore, localDate } from '../store/store'
import { useT } from '../i18n'
import { href } from '../router'
import { Bar, Empty, PageHeader, Pill, Section } from '../components/ui'
import { BarChart, LineChart } from '../components/Charts'
import { Icon } from '../components/Icon'
import { MODULES } from '../data'
import { currentLevel, moduleProgress, retention } from '../engine/learning'
import { lessonForTag } from '../engine/coach'
import { LEVELS } from '../data/assessment'

function weekStart(d: Date) { const x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return localDate(x) }

export default function Progress() {
  const t = useT()
  const { state } = useStore()
  const level = currentLevel(state)

  const weeks = useMemo(() => {
    const out: { key: string; label: string; words: number; answered: number; correct: number; days: number; scores: number[]; grammar: number[] }[] = []
    for (let i = 7; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i * 7)
      const key = weekStart(d)
      out.push({ key, label: new Date(key).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), words: 0, answered: 0, correct: 0, days: 0, scores: [], grammar: [] })
    }
    const find = (date: string) => { const k = weekStart(new Date(date + 'T12:00:00')); return out.find(w => w.key === k) }
    for (const a of state.activity) { const w = find(a.date); if (w) { w.words += a.words; w.answered += a.answered; w.correct += a.correct; if (a.words || a.answered) w.days++ } }
    for (const f of state.feedback) { const w = find(localDate(new Date(f.at))); if (w) { w.scores.push(f.overall); w.grammar.push(f.categories.grammar ?? 0) } }
    return out
  }, [state.activity, state.feedback])

  const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null)
  const fb = state.feedback
  const complexity = fb.length ? avg(fb.map(f => f.categories.structure ?? 0)) : null
  const ret = retention(state)
  const mistakes = Object.entries(state.mistakeTags).sort((a, b) => b[1] - a[1]).slice(0, 8)
  const maxMistake = mistakes[0]?.[1] ?? 1
  const thisW = weeks[weeks.length - 1], lastW = weeks[weeks.length - 2]
  const consistency = weeks.slice(-4).reduce((a, w) => a + w.days, 0)

  // Is the learner actually improving? Compare first and latest thirds of writing scores.
  const third = Math.max(1, Math.floor(fb.length / 3))
  const early = avg(fb.slice(0, third).map(f => f.overall)), late = avg(fb.slice(-third).map(f => f.overall))
  const trend = fb.length >= 4 && early !== null && late !== null ? late - early : null
  const gEarly = avg(fb.slice(0, third).map(f => f.categories.grammar ?? 0)), gLate = avg(fb.slice(-third).map(f => f.categories.grammar ?? 0))

  const mockPct = state.mocks.filter(m => m.submitted && m.maxScore).map(m => ((m.score ?? 0) / (m.maxScore || 1)) * 100)
  const readiness = Math.round(Math.min(100,
    (late ?? 0) * 0.35 + (mockPct.length ? avg(mockPct)! : 0) * 0.3 + (level / 6) * 100 * 0.2 + Math.min(100, consistency * 5) * 0.15))

  const report: string[] = []
  if (thisW.words || lastW.words) report.push(`You wrote ${thisW.words.toLocaleString()} words this week${lastW.words ? ` (${thisW.words >= lastW.words ? 'up' : 'down'} from ${lastW.words.toLocaleString()} last week)` : ''}.`)
  if (thisW.answered) report.push(`You answered ${thisW.answered} questions with ${Math.round((thisW.correct / thisW.answered) * 100)}% accuracy.`)
  if (trend !== null) report.push(trend > 3 ? `Your writing scores are improving: from about ${early} to ${late}.` : trend < -3 ? `Your recent writing scores (${late}) are lower than your early ones (${early}). Slow down and apply your lesson feedback.` : `Your writing scores are stable at about ${late}. To move up, target your top mistake type below.`)
  if (mistakes[0]) report.push(`Your most frequent mistake type is ${lessonForTag(mistakes[0][0])?.area.toLowerCase() ?? mistakes[0][0]} (${mistakes[0][1]} times).`)
  if (!report.length) report.push('No activity yet. Complete a lesson or write a paragraph to start your report.')

  const lessonsDone = Object.values(state.lessons).filter(l => l.done).length
  const completingButNotImproving = lessonsDone >= 8 && trend !== null && trend <= 0

  return (
    <div className="grid gap-6 fade-in">
      <PageHeader eyebrow={`Level ${level} · ${LEVELS[level - 1].name}`} title={t('progress')} sub="Measures whether you are actually improving, not just completing lessons." />

      <Section title="Weekly report" right={<span className="text-xs text-muted">Week of {thisW.label}</span>}>
        <ul className="grid gap-1.5">{report.map((r, i) => <li key={i} className="flex gap-2"><Icon name="info" size={16} className="mt-1 shrink-0 text-navy" />{r}</li>)}</ul>
        {completingButNotImproving && <p className="mt-3 rounded-md border border-warn/30 bg-warn/5 p-3 text-sm">You are completing lessons, but your writing scores are not rising. Spend more time on independent writing and feedback in the Writing Studio, and rewrite pieces after feedback; that is where improvement happens.</p>}
      </Section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ['Exam readiness', `${readiness}%`, 'writing scores, mocks, level, consistency'],
          ['Average essay score', avg(fb.map(f => f.overall)) ?? '—', `${fb.length} feedback reports`],
          ['Vocabulary retention', ret === null ? '—' : `${ret}%`, `${Object.keys(state.vocab).length} words in review`],
          ['Writing consistency', `${consistency}/28`, 'active days in last 4 weeks'],
        ].map(([l, v, s]) => <div key={l as string} className="card p-4"><div className="text-xs font-medium text-muted">{l}</div><div className="mt-1 font-display text-2xl font-semibold tnum">{v}</div><div className="text-[11.5px] text-faint">{s}</div></div>)}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Words written per week"><BarChart data={weeks.map((w, i) => ({ label: w.label, value: w.words, highlight: i === weeks.length - 1 }))} /></Section>
        <Section title="Grammar accuracy over time" right={gEarly !== null && fb.length >= 4 ? <Pill tone={(gLate ?? 0) >= (gEarly ?? 0) ? 'good' : 'warn'}>{gEarly} → {gLate}</Pill> : undefined}>
          <LineChart points={weeks.map(w => ({ label: w.label, value: w.grammar.length ? avg(w.grammar) : null }))} unit="" />
          <p className="mt-1 text-xs text-muted">Grammar category from writing feedback, averaged per week.</p>
        </Section>
        <Section title="Average writing score">
          <LineChart points={weeks.map(w => ({ label: w.label, value: w.scores.length ? avg(w.scores) : null }))} />
        </Section>
        <Section title="Answer accuracy per week">
          <LineChart points={weeks.map(w => ({ label: w.label, value: w.answered ? Math.round((w.correct / w.answered) * 100) : null }))} unit="%" />
        </Section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Most common mistakes">
          {mistakes.length ? <ul className="grid gap-2.5">{mistakes.map(([tag, n]) => { const l = lessonForTag(tag); return (
            <li key={tag} className="grid grid-cols-[1fr_2.5rem] items-center gap-x-3 gap-y-1 text-sm">
              {l ? <a className="hover:underline" href={href('lesson', l.lesson)}>{l.area}</a> : <span>{tag}</span>}<span className="text-right tnum">{n}</span>
              <Bar value={n} max={maxMistake} tone="warn" className="col-span-2" /></li>) })}</ul>
            : <Empty title="No mistakes recorded yet" />}
        </Section>
        <Section title="Module completion">
          <ul className="grid gap-2.5">{MODULES.map(m => { const p = moduleProgress(state, m); return (
            <li key={m.id} className="grid grid-cols-[1fr_3rem] items-center gap-x-3 gap-y-1 text-sm"><span className="truncate">{m.num}. {m.title}</span><span className="text-right tnum text-muted">{p.done}/{p.total}</span><Bar value={p.pct} tone={p.pct === 100 ? 'good' : 'navy'} className="col-span-2" /></li>) })}</ul>
          {complexity !== null && <p className="mt-4 text-sm text-muted">Average sentence-structure score across your writing: <b className="text-ink tnum">{complexity}</b> (variety and complexity of your sentences).</p>}
        </Section>
      </div>
    </div>
  )
}
