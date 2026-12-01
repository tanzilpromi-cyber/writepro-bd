import { useEffect, useMemo } from 'react'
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
import { errorRate, scoredFeedback } from '../engine/scoring'
import { growthReport, recordVocabSnapshot, TREND_LABEL, vocabCounts, weaknessTrends, MIN_WINDOW_WORDS } from '../engine/growth'
import { KNOW_LABELS } from '../engine/vocabKnowledge'

function weekStart(d: Date) { const x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return localDate(x) }

export default function Progress() {
  const t = useT()
  const { state, update } = useStore()
  const level = currentLevel(state)
  // M9: keep a weekly snapshot of vocabulary knowledge so growth can be shown over time.
  useEffect(() => { update(s => { recordVocabSnapshot(s) }) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const growth = useMemo(() => growthReport(state), [state.assessment, state.program?.monthly]) // eslint-disable-line react-hooks/exhaustive-deps
  const trends = useMemo(() => weaknessTrends(state.feedback), [state.feedback])
  const vNow = useMemo(() => vocabCounts(state), [state.vocab, state.wordEvidence, state.feedback]) // eslint-disable-line react-hooks/exhaustive-deps
  const vFirst = state.vocabHistory[0]

  const weeks = useMemo(() => {
    const out: { key: string; label: string; words: number; answered: number; correct: number; days: number; scores: number[]; grammar: number[]; errRate: number[] }[] = []
    for (let i = 7; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i * 7)
      const key = weekStart(d)
      out.push({ key, label: new Date(key).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), words: 0, answered: 0, correct: 0, days: 0, scores: [], grammar: [], errRate: [] })
    }
    const find = (date: string) => { const k = weekStart(new Date(date + 'T12:00:00')); return out.find(w => w.key === k) }
    for (const a of state.activity) { const w = find(a.date); if (w) { w.words += a.words; w.answered += a.answered; w.correct += a.correct; if (a.words || a.answered) w.days++ } }
    // Scores only from AI-marked feedback; detected-error rates from every check (a count, not a score).
    for (const f of state.feedback) { const w = find(localDate(new Date(f.at))); if (!w) continue; if (f.words >= 20) w.errRate.push(errorRate(f)); if (f.engine === 'ai' && typeof f.overall === 'number') { w.scores.push(f.overall); if (typeof f.categories.grammar === 'number') w.grammar.push(f.categories.grammar) } }
    return out
  }, [state.activity, state.feedback])

  const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null)
  const fb = scoredFeedback(state.feedback) as (typeof state.feedback[number] & { overall: number })[]
  const checked = state.feedback.filter(f => f.words >= 20)
  const ret = retention(state)
  const mistakes = Object.entries(state.mistakeTags).sort((a, b) => b[1] - a[1]).slice(0, 8)
  const maxMistake = mistakes[0]?.[1] ?? 1
  const thisW = weeks[weeks.length - 1], lastW = weeks[weeks.length - 2]

  // Is the learner actually improving? Compare first and latest thirds of writing scores.
  const third = Math.max(1, Math.floor(fb.length / 3))
  const early = avg(fb.slice(0, third).map(f => f.overall)), late = avg(fb.slice(-third).map(f => f.overall))
  const trend = fb.length >= 4 && early !== null && late !== null ? late - early : null
  // Detected-error rate trend across all checked writing (AI or rule check): first third vs latest third.
  const ct = Math.max(1, Math.floor(checked.length / 3))
  const rateNum = (xs: typeof checked) => (xs.length ? Math.round((xs.reduce((a, f) => a + errorRate(f), 0) / xs.length) * 10) / 10 : null)
  const rEarly = rateNum(checked.slice(0, ct)), rLate = rateNum(checked.slice(-ct))

  const report: string[] = []
  if (thisW.words || lastW.words) report.push(`You wrote ${thisW.words.toLocaleString()} words this week${lastW.words ? ` (${thisW.words >= lastW.words ? 'up' : 'down'} from ${lastW.words.toLocaleString()} last week)` : ''}.`)
  if (thisW.answered) report.push(`You answered ${thisW.answered} questions with ${Math.round((thisW.correct / thisW.answered) * 100)}% accuracy.`)
  if (checked.length >= 4 && rEarly !== null && rLate !== null) report.push(rLate < rEarly ? `Detectable errors in your writing fell from about ${rEarly} to ${rLate} per 100 words.` : `Detectable errors in your writing are about ${rLate} per 100 words (earlier: ${rEarly}). Target your most frequent mistake type below.`)
  if (trend !== null) report.push(trend > 3 ? `Your AI-marked writing scores are improving: from about ${early} to ${late}.` : trend < -3 ? `Your recent writing scores (${late}) are lower than your early ones (${early}). Slow down and apply your lesson feedback.` : `Your writing scores are stable at about ${late}. To move up, target your top mistake type below.`)
  if (mistakes[0]) report.push(`Your most frequent mistake type is ${lessonForTag(mistakes[0][0])?.area.toLowerCase() ?? mistakes[0][0]} (${mistakes[0][1]} times).`)
  if (!report.length) report.push('No activity yet. Complete a lesson or write a paragraph to start your report.')

  const lessonsDone = Object.values(state.lessons).filter(l => l.done).length
  const completingButNotImproving = lessonsDone >= 8 && trend !== null && trend <= 0

  return (
    <div className="grid gap-6 fade-in [&>*]:min-w-0">
      <PageHeader eyebrow={`Level ${level} · ${LEVELS[level - 1].name}`} title={t('progress')} sub="Measures whether you are actually improving, not just completing lessons." />

      <Section title="Weekly report" right={<span className="text-xs text-muted">Week of {thisW.label}</span>}>
        <ul className="grid gap-1.5">{report.map((r, i) => <li key={i} className="flex gap-2"><Icon name="info" size={16} className="mt-1 shrink-0 text-navy" />{r}</li>)}</ul>
        {completingButNotImproving && <p className="mt-3 rounded-md border border-warn/30 bg-warn/5 p-3 text-sm">You are completing lessons, but your writing scores are not rising. Spend more time on independent writing and feedback in the Writing Studio, and rewrite pieces after feedback; that is where improvement happens.</p>}
      </Section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ['Demonstrated level', `${level}`, 'from exams only, never from time spent'],
          ['Average AI-marked score', avg(fb.map(f => f.overall)) ?? '—', fb.length ? `${fb.length} AI-marked pieces` : 'no AI-marked writing yet'],
          ['Errors per 100 words', rLate ?? '—', checked.length ? `latest third of ${checked.length} checked pieces` : 'no writing checked yet'],
          ['Vocabulary retention', ret === null ? '—' : `${ret}%`, `${Object.keys(state.vocab).length} words in review`],
        ].map(([l, v, s]) => <div key={l as string} className="card p-4"><div className="text-xs font-medium text-muted">{l}</div><div className="mt-1 font-display text-2xl font-semibold tnum">{v}</div><div className="text-[11.5px] text-faint">{s}</div></div>)}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Words written per week"><BarChart data={weeks.map((w, i) => ({ label: w.label, value: w.words, highlight: i === weeks.length - 1 }))} /></Section>
        <Section title="Detectable errors per 100 words" right={rEarly !== null && checked.length >= 4 ? <Pill tone={(rLate ?? 0) <= (rEarly ?? 0) ? 'good' : 'warn'}>{rEarly} → {rLate}</Pill> : undefined}>
          <LineChart points={weeks.map(w => ({ label: w.label, value: w.errRate.length ? Math.round((w.errRate.reduce((a, b) => a + b, 0) / w.errRate.length) * 10) / 10 : null }))} unit="" />
          <p className="mt-1 text-xs text-muted">Lower is better. A count of errors the checker can detect, not a measure of overall quality.</p>
        </Section>
        <Section title="AI-marked writing score">
          <LineChart points={weeks.map(w => ({ label: w.label, value: w.scores.length ? avg(w.scores) : null }))} />
          <p className="mt-1 text-xs text-muted">{fb.length ? 'Only writing marked by AI against the rubric is shown here.' : 'No AI-marked writing yet. Without AI, writing is checked for errors but not scored.'}</p>
        </Section>
        <Section title="Answer accuracy per week">
          <LineChart points={weeks.map(w => ({ label: w.label, value: w.answered ? Math.round((w.correct / w.answered) * 100) : null }))} unit="%" />
        </Section>
      </div>

      <Section title="Growth since your baseline" right={<a className="text-sm font-medium text-navy hover:underline" href={href('levels')}>What each level looks like</a>}>
        {!growth ? <p className="text-sm text-muted">Take the placement assessment to set your baseline.</p> : (
          <>
            <p className="mb-3 text-sm">Baseline: placement assessment, {growth.baselineDate.slice(0, 10)} (level {growth.baselineLevel}). {growth.latestLabel ? <>Latest: {growth.latestLabel}, {growth.latestDate?.slice(0, 10)} (level {growth.latestLevel}).</> : 'No monthly proficiency exam yet: growth appears after your first one.'}</p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px] text-sm" aria-label="Growth since baseline">
                <thead><tr className="text-left text-muted"><th className="py-1 pr-3 font-medium">Skill</th><th className="pr-3 font-medium">Baseline</th><th className="pr-3 font-medium">Latest</th><th className="pr-3 font-medium">Change</th><th className="font-medium">Measured by</th></tr></thead>
                <tbody>{growth.rows.map(r => (
                  <tr key={r.key} className="border-t border-line align-top">
                    <td className="py-1.5 pr-3">{r.label}{r.note && <span className="block text-xs text-muted">{r.note}</span>}</td>
                    <td className="pr-3 tnum">{r.baseline ?? '—'}</td><td className="pr-3 tnum">{r.latest ?? '—'}</td>
                    <td className={`pr-3 tnum ${r.change === null ? 'text-muted' : r.change > 0 ? 'text-good' : r.change < 0 ? 'text-bad' : ''}`}>{r.change === null ? '—' : `${r.change > 0 ? '+' : ''}${r.change}`}</td>
                    <td className="text-muted">{r.basis}</td></tr>))}</tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-muted">Scores are percentages. Different exams use different items, so small changes (a few points) may not mean real growth.</p>
          </>
        )}
      </Section>

      <Section title="Weakness trends">
        {!trends ? <p className="text-sm text-muted">Trends appear once you have written at least {MIN_WINDOW_WORDS * 2} words of checked writing ({state.feedback.filter(f => f.words >= 20).reduce((a, f) => a + f.words, 0)} so far).</p> : (
          <>
            <p className="mb-3 text-sm text-muted">Detected errors per 1,000 words in your earlier writing ({trends.earlyWords.toLocaleString()} words) and your recent writing ({trends.recentWords.toLocaleString()} words). Only errors the checker can detect are counted.</p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px] text-sm" aria-label="Weakness trends">
                <thead><tr className="text-left text-muted"><th className="py-1 pr-3 font-medium">Error type</th><th className="pr-3 font-medium">Earlier</th><th className="pr-3 font-medium">Recent</th><th className="font-medium">Trend</th></tr></thead>
                <tbody>{trends.trends.slice(0, 10).map(t => { const l = lessonForTag(t.tag); return (
                  <tr key={t.tag} className="border-t border-line"><td className="py-1.5 pr-3">{l ? <a className="hover:underline" href={href('lesson', l.lesson)}>{l.area}</a> : t.tag}</td>
                    <td className="pr-3 tnum">{t.early}</td><td className="pr-3 tnum">{t.recent}</td><td><Pill tone={TREND_LABEL[t.status].tone}>{TREND_LABEL[t.status].en}</Pill></td></tr>) })}</tbody>
              </table>
            </div>
          </>
        )}
      </Section>

      <Section title="Vocabulary knowledge">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{([1, 2, 3, 4] as const).map((l, i) => (
          <div key={l} className="rounded-md border border-line p-3"><div className="text-xs text-muted">{KNOW_LABELS[l].en}</div>
            <div className="font-display text-2xl font-semibold tnum">{vNow[i]}</div>
            <div className="text-[11.5px] text-faint">{vFirst && vFirst.date !== state.vocabHistory[state.vocabHistory.length - 1]?.date ? `${vNow[i] - vFirst.counts[i] >= 0 ? '+' : ''}${vNow[i] - vFirst.counts[i]} since ${vFirst.date}` : KNOW_LABELS[l].basis}</div></div>))}</div>
        <p className="mt-2 text-xs text-muted">Each level needs its own evidence: recognition (flashcards, self-rated), understanding (meaning questions), controlled use (sentence items), productive use (the word in your own writing with no detected error).</p>
      </Section>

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
        </Section>
      </div>
    </div>
  )
}
