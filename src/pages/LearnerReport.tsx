// Printable progress report (M1-R, P0-6). Every figure states where it comes from: answer keys,
// AI marking, self-assessment, or a count of detected errors. Nothing is estimated.
import { useStore } from '../store/store'
import { href } from '../router'
import { ALL_LESSONS } from '../data'
import { LEVELS } from '../data/assessment'
import { demonstratedLevel } from '../engine/adaptive'
import { mastery } from '../engine/mastery'
import { retention } from '../engine/learning'
import { KNOW_LABELS, knowledgeReport } from '../engine/vocabKnowledge'
import { skillReport } from '../engine/readingSkills'
import { READ_SKILLS } from '../data/readingCritical'
import { errorRate } from '../engine/scoring'
import { CURRICULUM_VERSION } from '../engine/versioning'
import { inFrame } from '../lib/exportData'
import { MOCK_EXAMS } from '../data/exams'
import { DRILLS } from '../data/drills'
import type { SkillScores } from '../types'
import { growthReport, TREND_LABEL, weaknessTrends } from '../engine/growth'
import { lessonForTag } from '../engine/coach'

const SK: [keyof SkillScores, string][] = [['grammar', 'Grammar'], ['sentence', 'Sentences'], ['vocabulary', 'Vocabulary'], ['paragraph', 'Paragraph'], ['reading', 'Reading'], ['essay', 'Writing']]
const basisText = (b?: string, engine?: string) => (b === 'ai' || (!b && engine === 'ai') ? 'AI-marked' : b === 'self' ? 'self-assessed' : b === 'pending' ? 'not marked' : 'estimate (earlier version)')

export default function LearnerReport() {
  const { state } = useStore()
  const p = state.program
  const dl = demonstratedLevel(state)
  const ret = retention(state)
  const know = knowledgeReport(state)
  const readSkills = skillReport(state)
  const checked = state.feedback.filter(f => f.words >= 20)
  const third = Math.max(1, Math.floor(checked.length / 3))
  const rate = (xs: typeof checked) => (xs.length ? Math.round((xs.reduce((a, f) => a + errorRate(f), 0) / xs.length) * 10) / 10 : null)
  const ms = ALL_LESSONS.map(l => mastery(state, l.id).status)
  const count = (st: string) => ms.filter(x => x === st).length
  const mocks = state.mocks.filter(m => m.submitted)
  const drills = Object.entries(state.drills).flatMap(([id, d]) => d.scores.filter(x => x.engine !== 'rule').map(x => ({ id, ...x })))
  const canPrint = !inFrame()
  const growth = growthReport(state)
  const trends = weaknessTrends(state.feedback)
  const td = 'py-1 pr-3 align-top'
  return (
    <div className="mx-auto grid max-w-3xl gap-6 fade-in print:max-w-none">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">WritePro BD · learner progress report</p>
          <h1 className="font-display text-3xl font-semibold">{state.name || 'Learner'}</h1>
          <p className="text-sm text-muted">Generated {new Date().toLocaleString()} · goal: {state.goal}{p ? ` · ${p.track} track · day ${p.day} of 365 · curriculum version ${p.contentVersion ?? CURRICULUM_VERSION}` : ''}</p>
        </div>
        <div className="flex gap-2 print:hidden">
          {canPrint && <button className="btn-primary" onClick={() => window.print()}>Print or save as PDF</button>}
          <a className="btn-ghost" href={href('preferences')}>Back</a>
        </div>
      </div>
      {!canPrint && <p className="text-sm text-muted print:hidden">Printing is not available inside this viewer. Open the installed app or website version to print, or export your progress from Settings.</p>}

      <section className="card p-5">
        <h2 className="font-semibold">How to read this report</h2>
        <p className="mt-1 text-sm text-muted">Levels change only through assessments. Writing scores appear only when the writing was marked by AI or self-assessed against the rubric (labelled). Without marking, the app reports counts of detectable errors, which are not quality scores. Time spent is not used as evidence of ability.</p>
      </section>

      <section className="card p-5">
        <h2 className="font-semibold">Demonstrated level</h2>
        <p className="mt-1"><b>Level {dl.level}: {LEVELS[dl.level - 1].name}</b> <span className="text-sm text-muted">— source: {dl.source}{p?.monthly.slice(-1)[0]?.provisional ? ' (provisional)' : ''}</span></p>
      </section>

      <section className="card overflow-x-auto p-5" tabIndex={0} aria-label="Assessments table">
        <h2 className="mb-2 font-semibold">Assessments</h2>
        <table className="w-full min-w-[520px] text-sm">
          <thead><tr className="text-left text-muted"><th className={td}>Assessment</th><th className={td}>Date</th><th className={td}>Level</th>{SK.map(([, l]) => <th key={l} className={td}>{l}</th>)}<th className={td}>Writing marked by</th></tr></thead>
          <tbody>
            {state.assessment && <tr className="border-t border-line"><td className={td}>Baseline</td><td className={td}>{new Date(state.assessment.date).toLocaleDateString()}</td><td className={td}>{state.assessment.level}</td>{SK.map(([k]) => <td key={k} className={`${td} tnum`}>{state.assessment!.scores[k] ?? '—'}</td>)}<td className={td}>{basisText(state.assessment.writingBasis, state.feedback.find(f => f.id.startsWith('assess-'))?.engine)}</td></tr>}
            {p?.monthly.map(m => <tr key={m.month} className="border-t border-line"><td className={td}>Month {m.month}</td><td className={td}>{new Date(m.date).toLocaleDateString()}</td><td className={td}>{m.level}{m.provisional ? '*' : ''}</td>{SK.map(([k]) => <td key={k} className={`${td} tnum`}>{(k === 'essay' || k === 'paragraph') && !m.writingBasis && m.engine === 'rule' ? '—' : m.scores[k] ?? '—'}</td>)}<td className={td}>{basisText(m.writingBasis, m.engine)}</td></tr>)}
          </tbody>
        </table>
        {!state.assessment && !p?.monthly.length && <p className="text-sm text-muted">No assessments yet.</p>}
        <p className="mt-2 text-xs text-muted">* Provisional: writing not independently marked. Grammar, sentence, vocabulary and reading figures come from answer keys (combined with marked writing where it exists).</p>
      </section>

      {growth && growth.latestLabel && (
        <section className="card p-5">
          <h2 className="mb-2 font-semibold">Growth since the baseline</h2>
          <p className="text-sm text-muted">Placement assessment (level {growth.baselineLevel}) → {growth.latestLabel} (level {growth.latestLevel}). Changes are shown only between results measured the same way.</p>
          <ul className="mt-2 grid gap-1 text-sm">{growth.rows.map(r => <li key={r.key} className="flex justify-between gap-3"><span>{r.label} <span className="text-muted">({r.basis})</span></span><span className="tnum">{r.change === null ? 'not compared' : `${r.baseline} → ${r.latest} (${r.change > 0 ? '+' : ''}${r.change})`}</span></li>)}</ul>
        </section>)}

      {trends && (
        <section className="card p-5">
          <h2 className="mb-2 font-semibold">Weakness trends</h2>
          <p className="text-sm text-muted">Detected errors per 1,000 words: earlier writing ({trends.earlyWords} words) → recent writing ({trends.recentWords} words).</p>
          <ul className="mt-2 grid gap-1 text-sm">{trends.trends.slice(0, 8).map(t => <li key={t.tag} className="flex justify-between gap-3"><span>{lessonForTag(t.tag)?.area ?? t.tag}</span><span className="tnum">{t.early} → {t.recent} · {TREND_LABEL[t.status].en}</span></li>)}</ul>
        </section>)}

      {p && p.weekly.length > 0 && (
        <section className="card p-5">
          <h2 className="mb-2 font-semibold">Weekly timed writing</h2>
          <ul className="grid gap-1 text-sm">{p.weekly.map(w => <li key={w.week} className="flex justify-between gap-3"><span>Week {w.week} · {w.words} words</span><span className="tnum">{w.engine === 'ai' && typeof w.score === 'number' ? `${w.score} (AI)` : w.selfScore !== undefined ? `${w.selfScore} (self)` : `not marked${typeof w.errorsPer100 === 'number' ? ` · ${w.errorsPer100} errors/100 words` : ''}`}</span></li>)}</ul>
        </section>)}

      <section className="card p-5">
        <h2 className="mb-2 font-semibold">Accuracy in own writing</h2>
        {checked.length ? <p className="text-sm">Detectable errors per 100 words: <b className="tnum">{rate(checked.slice(0, third))}</b> in the first third of {checked.length} checked pieces → <b className="tnum">{rate(checked.slice(-third))}</b> in the latest third. <span className="text-muted">A count of errors the checker can detect; it does not measure organisation, argument or word choice.</span></p> : <p className="text-sm text-muted">No writing checked yet.</p>}
      </section>

      <section className="card p-5">
        <h2 className="mb-2 font-semibold">Lessons, vocabulary and reading</h2>
        <p className="text-sm">Lessons mastered (at least 80% on recent evidence): <b className="tnum">{count('mastered')}</b> · learning: {count('learning')} · needs review: {count('review')} · not started: {count('new')} (of {ALL_LESSONS.length}).</p>
        <p className="mt-1 text-sm">Vocabulary in spaced review: <b className="tnum">{Object.keys(state.vocab).filter(k => !k.startsWith('col:')).length}</b> · self-rated recall at last review: {ret === null ? '—' : `${ret}%`} (your own flashcard ratings).</p>
        <p className="mt-1 text-sm">Word knowledge (answer keys and your writing): {([1, 2, 3, 4] as const).map(l => `${KNOW_LABELS[l].en} ${know.counts[l]}`).join(' · ')}.</p>
        <p className="mt-1 text-sm">Critical reading (first answers, answer keys): {readSkills.filter(r => r.total).map(r => `${READ_SKILLS[r.skill].en} ${r.ok}/${r.total}`).join(' · ') || 'no passages answered yet'}.</p>
        <p className="mt-1 text-sm">Retention checks (words studied a month or more earlier): {state.retentionChecks.length ? state.retentionChecks.map(c => `${c.date}: ${c.correct}/${c.asked}`).join(' · ') : 'none taken yet'}.</p>
      </section>

      {(mocks.length > 0 || drills.length > 0) && (
        <section className="card p-5">
          <h2 className="mb-2 font-semibold">Exam practice</h2>
          <ul className="grid gap-1 text-sm">
            {mocks.map(m => { const unmarked = Object.values(m.taskScores ?? {}).filter(v => v < 0).length; return <li key={m.id} className="flex justify-between gap-3"><span>{MOCK_EXAMS.find(e => e.id === m.examId)?.title ?? m.examId} · {new Date(m.at).toLocaleDateString()}</span><span className="tnum">{m.score ?? 0} / {m.maxScore}{unmarked ? ` (${unmarked} task(s) unmarked)` : ''} · {m.engine === 'ai' ? 'AI' : m.engine === 'mixed' ? 'AI + self' : 'self'}</span></li> })}
            {drills.map((d, i) => <li key={i} className="flex justify-between gap-3"><span>{DRILLS.find(x => x.id === d.id)?.title ?? d.id} · {new Date(d.at).toLocaleDateString()}</span><span className="tnum">{d.total} / {d.max} · {d.engine === 'ai' ? 'AI' : 'self'}</span></li>)}
          </ul>
        </section>)}

      {p?.versionLog && p.versionLog.length > 0 && <p className="text-xs text-muted">Curriculum updates during the program: {p.versionLog.map(v => `v${v.from}→v${v.to} on day ${v.day} (${v.added.length} catch-up lesson(s))`).join('; ')}.</p>}
    </div>
  )
}
