import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore, logWords, today } from '../store/store'
import { useL } from '../i18n'
import { href } from '../router'
import { Bar, BnNote, Empty, PageHeader, QuestionCard, Section, wordCount } from '../components/ui'
import { Icon } from '../components/Icon'
import { FeedbackReport } from '../components/FeedbackReport'
import { LineChart } from '../components/Charts'
import { useAiAvailable } from '../components/AiAssist'
import { LEVELS } from '../data/assessment'
import { PHASES, TOTAL_DAYS, VOCABULARY_PHASE, buildCurriculum, lastDayOfMonth, monthOfDay, phaseOfMonth } from '../engine/curriculum'
import { canAdvance, demonstratedLevel, profile, recommendedStartMonth, specializationUnlocked } from '../engine/adaptive'
import { CURRICULUM_VERSION } from '../engine/versioning'
import { applySelfMarkToMonthly, baselineComplexity, buildMonthlyExam, examPassage, scoreMonthly } from '../engine/monthly'
import { SelfMarkWriting } from '../components/SelfMarkWriting'
import { aiErrorMessage, aiEvaluate, ruleEvaluate, type CoachResult } from '../engine/coach'
import { retention } from '../engine/learning'
import type { LevelNum, MonthlyResult, SkillScores, Track } from '../types'

const SKILLS: [keyof SkillScores, string][] = [['grammar', 'Grammar'], ['sentence', 'Sentence construction'], ['vocabulary', 'Vocabulary'], ['paragraph', 'Paragraph organisation'], ['reading', 'Reading & analysis'], ['essay', 'Writing quality']]
const TRACKS: { t: Track; label: string; desc: string }[] = [
  { t: 'BCS', label: 'BCS written exam', desc: 'Official BPSC English format: comprehension, 100-word summary, letter to the editor, essay, two-way translation.' },
  { t: 'Bank', label: 'Bank recruitment', desc: 'Focus writing on current issues, essays, correspondence, reports, summaries, error correction (formats vary by recruiter).' },
  { t: 'IBA', label: 'IBA MBA admission', desc: 'Official areas: English Language & Communication and Analytical Ability. Practice: composition, letters/reports, sentence-making, critical reasoning (task types from coaching materials).' },
  { t: 'Mixed', label: 'Not decided yet', desc: 'Rotate all three in months 11–12. You can choose a track any time before Month 11.' },
]

const HONEST = 'Twelve months of daily practice can produce substantial, measurable improvement, but no course can guarantee a particular level. WritePro BD reports only what you demonstrate: your baseline, monthly exams and final unseen writing tasks decide your level, never time spent or lessons completed.'

function Setup() {
  const { state, update } = useStore()
  const lvl = demonstratedLevel(state)
  const [track, setTrack] = useState<Track>(state.goal === 'BCS' || state.goal === 'Bank' || state.goal === 'IBA' ? state.goal : 'Mixed')
  const rec = recommendedStartMonth(lvl.level)
  const [start, setStart] = useState(rec)
  return (
    <div className="mx-auto max-w-2xl fade-in">
      <PageHeader eyebrow="The daily system" title="Start your 365-day writing program" sub="One structured session every day (60 minutes by design; 30, 45 or 90 in Settings): grammar, vocabulary, transformation and translation, reading and analysis, independent writing, then feedback and correction." />
      <p className="bn -mt-3 mb-5 text-sm text-muted" lang="bn">প্রতিদিন প্রায় ৬০ মিনিটের একটি পরিকল্পিত সেশন। মাস শেষে দক্ষতা পরীক্ষা; লেভেল নির্ধারিত হয় প্রমাণিত দক্ষতায়, সময় বা পাঠ শেষ করায় নয়।</p>
      {!state.assessment && <div className="mb-4 rounded-lg border border-warn/30 bg-warn/5 px-4 py-3 text-sm">Take the <a className="font-medium text-navy hover:underline" href={href('assessment')}>baseline assessment</a> first. Monthly progress is measured against it, and it decides where you should start.</div>}
      <Section title="1. Choose your exam track (months 11–12)">
        <div className="grid gap-2">{TRACKS.map(o => (
          <label key={o.t} className={`flex cursor-pointer gap-3 rounded-lg border p-3 ${track === o.t ? 'border-navy bg-navy-soft/60' : 'border-line'}`}>
            <input type="radio" name="track" className="mt-1 accent-[rgb(var(--navy))]" checked={track === o.t} onChange={() => setTrack(o.t)} />
            <span><span className="font-medium">{o.label}</span><span className="block text-sm text-muted">{o.desc}</span></span>
          </label>))}</div>
        <p className="mt-2 text-xs text-muted">Specialization begins only after the common writing foundation (Month 11), unless a monthly exam demonstrates Level 5 earlier.</p>
      </Section>
      <Section className="mt-4" title="2. Starting point">
        <p className="text-sm">Your demonstrated level is <b>Level {lvl.level} ({LEVELS[lvl.level - 1].name})</b>, from your {lvl.source}. Recommended start: <b>Month {rec}</b> ({phaseOfMonth(rec).title}).</p>
        <label className="mt-3 grid gap-1 text-sm" htmlFor="start-month"><span className="font-medium">Start at</span>
          <select id="start-month" className="input w-auto" value={start} onChange={e => setStart(Number(e.target.value))}>
            {[1, 3, 5, 7, 9].filter(m => m <= rec).map(m => <option key={m} value={m}>Month {m} (day {(m - 1) * 30 + 1}): {phaseOfMonth(m).title}{m === rec ? ' (recommended)' : ''}</option>)}
          </select></label>
        <p className="mt-2 text-xs text-muted">You cannot start above your demonstrated level: foundations you have not shown cannot be skipped. Retake the baseline later if you have improved.</p>
      </Section>
      <Section className="mt-4" title="3. Honest expectations">
        <p className="text-sm">{HONEST}</p>
      </Section>
      <button className="btn-primary mt-5 px-6 py-3" onClick={() => update(s => { s.program = { contentVersion: CURRICULUM_VERSION, startedAt: new Date().toISOString(), startMonth: start, track, day: (start - 1) * 30 + 1, sessions: {}, monthly: [], weekly: [] } })}>
        <Icon name="play" size={16} />Begin Day {(start - 1) * 30 + 1}
      </button>
    </div>
  )
}

function Overview() {
  const { state, update } = useStore()
  const L = useL()
  const p = state.program!
  const cur = buildCurriculum(p.track)
  const month = monthOfDay(p.day)
  const lvl = demonstratedLevel(state)
  const prof = profile(state)
  const [viewMonth, setViewMonth] = useState(month)
  const mStart = (viewMonth - 1) * 30 + 1, mEnd = lastDayOfMonth(viewMonth)
  const done = Object.values(p.sessions).filter(r => r.completedAt).length
  return (
    <div className="grid grid-cols-1 gap-6 fade-in">
      <PageHeader eyebrow={`Track: ${p.track} · started ${new Date(p.startedAt).toLocaleDateString()}`} title={L('My 365-day program', 'আমার ৩৬৫ দিনের প্রোগ্রাম')}
        sub={<p>Day <b className="tnum">{p.day}</b> of {TOTAL_DAYS} · Month {month}: {cur[p.day - 1].phase.title}. {done} sessions completed.</p>}
        right={<a className="btn-primary" href={href('today')}><Icon name="play" size={16} />{L("Today's session", 'আজকের সেশন')}</a>} />

      <Section title={L('The year at a glance', 'এক নজরে পুরো বছর')}>
        <ol className="grid grid-cols-6 gap-1.5 md:grid-cols-12">
          {Array.from({ length: 12 }, (_, i) => i + 1).map(m => {
            const res = p.monthly.find(r => r.month === m)
            const status = res ? 'done' : m === month ? 'now' : m < month ? 'missed' : 'future'
            return (
              <li key={m}><button onClick={() => setViewMonth(m)} className={`flex w-full flex-col items-center rounded-md border px-1 py-2 text-xs ${viewMonth === m ? 'ring-2 ring-navy/40' : ''} ${status === 'done' ? 'border-good/40 bg-good/10' : status === 'now' ? 'border-navy bg-navy-soft' : 'border-line'}`}>
                <span className="font-semibold">M{m}</span><span className="tnum text-muted">{res ? `L${res.level}` : m < p.startMonth ? 'skipped' : '·'}</span>
              </button></li>)
          })}
        </ol>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">{PHASES.map(ph => <span key={ph.title}>Phase {ph.n} · days {ph.days[0]}–{ph.days[1]}: {ph.title}</span>)}<span>Phase {VOCABULARY_PHASE.n} · {VOCABULARY_PHASE.title}: {VOCABULARY_PHASE.note.toLowerCase()}</span></div>
      </Section>

      <Section title={`Month ${viewMonth}: ${cur[mStart - 1].phase.title}`} right={p.monthly.find(r => r.month === viewMonth) && <a className="text-sm font-medium text-navy hover:underline" href={href('report', String(viewMonth))}>Monthly report</a>}>
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: mEnd - mStart + 1 }, (_, i) => mStart + i).map(d => {
            const plan = cur[d - 1], r = p.sessions[d]
            const st = r?.completedAt ? 'done' : d === p.day ? 'today' : d < p.day ? (r ? 'partial' : 'missed') : 'future'
            return (
              <div key={d} title={`Day ${d}: ${plan.focusTitle}`} className={`flex aspect-square min-w-0 flex-col items-center justify-center rounded-md border text-[11px] ${st === 'done' ? 'border-good/40 bg-good/15' : st === 'today' ? 'border-navy bg-navy text-navy-ink' : st === 'partial' ? 'border-warn/40 bg-warn/10' : 'border-line'} ${plan.type === 'exam' ? 'font-bold' : ''}`}>
                <span className="tnum">{d}</span><span className="hidden text-[9px] opacity-70 sm:block">{plan.type === 'exam' ? 'EXAM' : plan.type === 'review' ? 'review' : plan.type === 'consolidate' ? 'consol.' : plan.type}</span>
              </div>)
          })}
        </div>
        <ul className="mt-4 grid gap-1 text-sm">
          {cur.slice(mStart - 1, mEnd).filter(d => d.type === 'learn').map(d => <li key={d.day} className="flex gap-2"><span className="w-14 shrink-0 tnum text-faint">Day {d.day}</span><span className="min-w-0">{d.focusTitle}</span></li>)}
        </ul>
      </Section>

      <Section title={L('Weekly writing assessments', 'সাপ্তাহিক লেখার মূল্যায়ন')} right={<span className="text-xs text-muted">{L('Every 7th day, timed, no hints', 'প্রতি ৭ম দিন, সময়বদ্ধ, ইঙ্গিত ছাড়া')}</span>}>
        {p.weekly.length ? (<>
          <LineChart points={p.weekly.slice(-12).map(w => ({ label: `W${w.week}`, value: w.engine === 'ai' ? w.score : w.selfScore ?? null }))} />
          <p className="mt-1 text-xs text-muted">{L('AI-marked scores, or your self-assessed score where AI was unavailable. Unmarked weeks are left blank.', 'AI-মূল্যায়িত নম্বর, বা AI না থাকলে আপনার স্ব-মূল্যায়ন। মূল্যায়নহীন সপ্তাহ ফাঁকা থাকে।')}</p>
          <ul className="mt-3 grid grid-cols-1 gap-1 text-sm">{p.weekly.slice(-4).reverse().map(w => <li key={w.week} className="flex justify-between gap-3"><span className="min-w-0 truncate">{L('Week', 'সপ্তাহ')} {w.week}: {w.prompt.replace('Weekly writing assessment: ', '')}</span><span className="shrink-0 tnum">{w.engine === 'ai' ? `${w.score} · AI` : w.selfScore !== undefined ? `${w.selfScore} · ${L('self', 'স্ব')}` : L('not marked', 'মূল্যায়ন হয়নি')}</span></li>)}</ul>
        </>) : <p className="text-sm text-muted">{L('Your first weekly assessment is on the next 7th day of the program. Scores use the same rubric every week, so the trend is comparable.', 'প্রথম সাপ্তাহিক মূল্যায়ন প্রোগ্রামের পরবর্তী ৭ম দিনে। প্রতি সপ্তাহে একই রুব্রিক ব্যবহৃত হয়, তাই অগ্রগতি তুলনাযোগ্য।')}</p>}
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title={L('Demonstrated level', 'প্রমাণিত লেভেল')}>
          <div className="font-display text-3xl font-semibold">Level {lvl.level} · {LEVELS[lvl.level - 1].name}</div>
          <p className="mt-1 text-sm text-muted">Source: {lvl.source}. Levels change only through monthly and final exams.</p>
          <ul className="mt-3 grid gap-1.5 text-sm">{p.monthly.map(r => <li key={r.month} className="flex justify-between gap-2"><a className="hover:underline" href={href('report', String(r.month))}>Month {r.month} exam</a><span className="tnum">L{r.level} · writing {r.writingScore}</span></li>)}</ul>
          {!p.monthly.length && <p className="mt-3 text-sm text-muted">Your first monthly exam is on Day {lastDayOfMonth(month)}.</p>}
        </Section>
        <Section title={L('Learner profile used for planning (last 14 days)', 'পরিকল্পনার জন্য শিক্ষার্থী প্রোফাইল (গত ১৪ দিন)')}>
          <ul className="grid gap-2 text-sm">
            {([['Grammar accuracy', prof.grammar], ['Vocabulary retention', prof.vocabulary], ['Sentence construction', prof.sentence], ['Writing fluency', prof.fluency], ['Paragraph structure', prof.paragraph], ['Essay organisation', prof.essay], ['Analytical reasoning', prof.analytical], ['Time management', prof.timeManagement]] as const).map(([l, v]) => (
              <li key={l} className="grid grid-cols-[1fr_3rem] items-center gap-x-3 gap-y-1"><span>{l}{l === 'Writing fluency' && prof.wpm !== null ? <span className="text-xs text-muted"> ({prof.wpm} words/min)</span> : null}</span><span className="text-right tnum">{v ?? '—'}</span>{v !== null && <Bar value={v} className="col-span-2" tone={v >= 75 ? 'good' : v >= 55 ? 'navy' : 'warn'} />}</li>))}
          </ul>
        </Section>
      </div>

      <Section title={L('Track and settings', 'ট্র্যাক ও সেটিংস')}>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <label htmlFor="trk" className="font-medium">Exam track</label>
          <select id="trk" className="input w-auto" value={p.track} onChange={e => update(s => { s.program!.track = e.target.value as Track })}>{TRACKS.map(o => <option key={o.t} value={o.t}>{o.label}</option>)}</select>
          <span className="text-muted">{specializationUnlocked(state) ? 'Specialization is unlocked.' : 'Specialization unlocks in Month 11 (or after demonstrating Level 5).'}</span>
        </div>
        <p className="mt-3 text-xs text-muted">{HONEST}</p>
      </Section>
    </div>
  )
}

function ExamRunner({ month }: { month: number }) {
  const { state, update } = useStore()
  const ai = useAiAvailable()
  const p = state.program
  const exam = useMemo(() => buildMonthlyExam(state, month), [month]) // eslint-disable-line react-hooks/exhaustive-deps
  const passage = examPassage(exam)
  const [started, setStarted] = useState(false)
  const [answers, setAnswers] = useState<Record<string, boolean>>({})
  const [readOk, setReadOk] = useState<Record<string, boolean>>({})
  const [text, setText] = useState('')
  const [left, setLeft] = useState(exam.minutes * 60)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const [ev, setEv] = useState<CoachResult | null>(null)
  const submitted = useRef(false)
  useEffect(() => { if (!started) return; const h = setInterval(() => setLeft(l => Math.max(0, l - 1)), 1000); return () => clearInterval(h) }, [started])
  useEffect(() => { if (started && left === 0 && !submitted.current) submit() }, [left]) // eslint-disable-line react-hooks/exhaustive-deps
  const existing = p?.monthly.find(r => r.month === month)
  if (!p) return <Empty title="Set up your program first"><a className="btn-primary mt-3" href={href('program')}>Set up</a></Empty>
  if (existing && !ev) return <Empty title={`Month ${month} exam already taken`}><a className="btn-primary mt-3" href={href('report', String(month))}>View the report</a></Empty>
  const isDue = p.day >= lastDayOfMonth(month)
  if (!isDue) return <Empty title={`The Month ${month} exam opens on Day ${lastDayOfMonth(month)}`}>Proficiency exams are taken on their scheduled day, after the month's lessons, so that your level reflects what you have actually learnt. You are on Day {p.day}.<div className="mt-3"><a className="btn-primary" href={href('today')}>Go to today's session</a></div></Empty>
  async function submit() {
    if (submitted.current) return
    submitted.current = true; setBusy(true); setNote('')
    let r: CoachResult | null = null
    const kind = exam.writing.kind === 'Free' ? 'Free' : exam.writing.kind
    if (ai.available && wordCount(text) >= 5) { try { r = await aiEvaluate(text, kind, { task: `${exam.writing.prompt} (Word guidance: at least ${exam.writing.minWords} words. Judge task completion, including length, as part of the overall score.)`, bangla: state.support !== 'advanced', apiKey: state.apiKey }) } catch (e) { setNote(aiErrorMessage(e)) } }
    if (!r) r = ruleEvaluate(text || '.', kind)
    const result = scoreMonthly(state, exam, answers, Object.values(readOk).filter(Boolean).length, r, text)
    setEv(r); setBusy(false)
    update(s => {
      const pr = s.program!
      pr.monthly = [...pr.monthly.filter(m => m.month !== month), result].sort((a, b) => a.month - b.month)
      const day = lastDayOfMonth(month)
      if (pr.day === day) pr.sessions[day] = { day, date: today(), blocks: {}, completedAt: new Date().toISOString() }
      logWords(s, wordCount(text))
    })
    setTimeout(() => { location.hash = `report-${month}` }, 50)
  }
  if (!started) return (
    <div className="mx-auto max-w-2xl fade-in">
      <PageHeader eyebrow={month === 12 ? 'Final proficiency examination' : `Month ${month} proficiency examination`} title="Demonstrate your writing" sub={`About ${exam.minutes} minutes: A) ${exam.objective.length + exam.vocab.length} objective items, B) an unseen reading passage, C) an unseen timed writing task. Results are compared with your baseline.`} />
      <ul className="mb-4 list-disc pl-5 text-sm text-muted"><li>No hints, no model answers until afterwards. Pasting is disabled in the writing task.</li><li>{ai.available ? 'Writing is marked by Claude against the course rubric.' : 'AI marking is unavailable here, so your writing is not given an estimated score: you mark it yourself against the rubric (labelled self-assessed), and your level is provisional until it is marked.'}</li><li>The writing task and reading passage are held out: they never appear in daily practice.</li></ul>
      <button className="btn-primary" onClick={() => setStarted(true)}><Icon name="clock" size={16} />Start the exam</button>
    </div>
  )
  const objAll = [...exam.objective, ...exam.vocab]
  return (
    <div className="fade-in">
      <div className="sticky z-10 -mx-4 mb-5 flex items-center gap-3 border-b border-line bg-bg/95 px-4 py-2 backdrop-blur" style={{ top: 'calc(env(safe-area-inset-top, 0px) + 3.5rem)' }}>
        <b>Month {month} exam</b><span className={`ml-auto rounded-md px-2.5 py-1 font-mono text-sm tnum ${left < 300 ? 'bg-bad/10 text-bad' : 'bg-sunken'}`}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
        <button className="btn-primary py-1.5" disabled={busy} onClick={submit}>{busy ? 'Marking…' : 'Submit'}</button>
      </div>
      <Section title="A. Grammar, sentences and vocabulary">
        <p className="mb-3 text-xs text-muted">Each item shows its explanation after you answer, as in practice; your score is recorded from your first answer.</p>
        <div className="grid gap-3">{objAll.map((q, i) => <QuestionCard key={q.id} q={q} index={i} compact onResult={ok => setAnswers(a => ({ ...a, [q.id]: ok }))} />)}</div>
      </Section>
      <Section className="mt-6" title={`B. Reading: ${passage.title}`}>
        <p className="mb-3 font-display text-[1.05rem] leading-relaxed">{passage.text}</p>
        <div className="grid gap-3">{passage.qs.map((q, i) => <QuestionCard key={q.id} q={q} index={i} compact onResult={ok => setReadOk(a => ({ ...a, [q.id]: ok }))} />)}</div>
      </Section>
      <Section className="mt-6" title="C. Unseen writing task">
        <p className="font-medium">{exam.writing.prompt}</p>
        {month === 6 && <p className="mt-1 text-xs text-muted">"The exam passage" is the passage in Section B.</p>}
        <p className="mt-1 text-xs text-muted tnum">At least {exam.writing.minWords} words · suggested time {exam.writing.minutes} minutes</p>
        <textarea id="mx-text" className="input mt-3 min-h-[300px] font-display text-[1.05rem] leading-relaxed" value={text} onChange={e => setText(e.target.value)} onPaste={e => e.preventDefault()} />
        <div className="mt-2 flex items-center gap-3"><span className="text-sm tnum text-muted">{wordCount(text)} words</span><span className="flex-1" /><button className="btn-primary" disabled={busy} onClick={submit}>{busy ? 'Marking… up to a minute' : 'Submit the exam'}</button></div>
        {note && <p className="mt-2 text-sm text-warn">{note}</p>}
      </Section>
      {ev && <div className="mt-6"><FeedbackReport r={ev} /></div>}
    </div>
  )
}

function Delta({ v, base }: { v: number | null; base?: number | null }) {
  if (v === null) return <span className="text-xs text-muted">not marked</span>
  if (base === undefined || base === null) return <span className="tnum">{v}</span>
  const d = v - base
  return <span className="tnum">{v} <span className={`text-xs ${d > 0 ? 'text-good' : d < 0 ? 'text-bad' : 'text-muted'}`}>({d > 0 ? '+' : ''}{d})</span></span>
}

function Report({ month }: { month: number }) {
  const { state, update } = useStore()
  const r = state.program?.monthly.find(m => m.month === month)
  if (!r) return <Empty title="No report for this month yet"><a className="text-navy hover:underline" href={href('program')}>Back to program</a></Empty>
  const prev: MonthlyResult | undefined = state.program!.monthly.filter(m => m.month < month).slice(-1)[0]
  const base = state.assessment?.scores
  const bc = baselineComplexity(state)
  const lvl = LEVELS[r.level - 1]
  const ret = retention(state)
  const isFinal = month === 12
  // Results saved before M1-R have no writingBasis; their rule-engine writing figures were estimates.
  const legacy = !r.writingBasis && r.engine === 'rule'
  const basis = r.writingBasis ?? (r.engine === 'ai' ? 'ai' : 'pending')
  const basisLabel = legacy ? 'writing: estimate from an earlier version (not a reliable score)' : basis === 'ai' ? 'writing marked by Claude' : basis === 'self' ? 'writing self-assessed' : 'writing not marked yet'
  const wNum = (v: number | null | undefined) => (typeof v === 'number' && !legacy ? v : null)
  return (
    <div className="grid grid-cols-1 gap-6 fade-in">
      <PageHeader eyebrow={`${isFinal ? 'Final' : `Month ${month}`} proficiency report · ${new Date(r.date).toLocaleDateString()} · ${basisLabel}`}
        title={`Level ${r.level}: ${lvl.name}`} sub={<><p>{lvl.desc}</p><p className="bn" lang="bn">প্রমাণিত লেভেল: {lvl.bn}</p></>} right={<a className="btn-ghost" href={href('program')}>Program</a>} />
      {(r.provisional || legacy) && <div className="rounded-lg border border-warn/40 bg-warn/5 p-4 text-sm"><b>{legacy ? 'Estimated result.' : basis === 'self' ? 'Self-assessed result.' : 'Provisional level.'}</b> {legacy ? 'This report was produced by an earlier version that estimated writing scores from text features (sentence length, word counts). Those figures are not reliable measures of writing quality and are not shown as scores below.' : basis === 'self' ? 'Your writing was marked by you against the rubric. Self-assessment can support a level of at most 4; levels 5–6 need independent (AI) marking.' : 'Your writing has not been marked, so this level comes from the objective sections only and cannot be higher than 3 (it never lowers a level you have already shown). Mark your writing below to complete the result.'}</div>}
      {isFinal && <div className="rounded-lg border border-navy/30 bg-navy-soft/40 p-4 text-sm"><b>Final classification.</b> This classification is based on your performance on unseen tasks in the final examination, compared with your baseline. {r.level >= 6 ? 'You demonstrated competitive-exam-ready writing.' : `You have not yet demonstrated Level 6; continue timed practice and retake mock exams. Progress measured from your baseline is shown below.`}</div>}

      <Section title="Skills compared with baseline and last month">
        <div className="overflow-x-auto"><table className="w-full min-w-[420px] text-sm">
          <thead><tr className="text-left text-muted"><th className="py-1.5 font-medium">Skill</th><th className="font-medium">Baseline</th><th className="font-medium">{prev ? `Month ${prev.month}` : 'Previous'}</th><th className="font-medium">This exam</th></tr></thead>
          <tbody>{SKILLS.map(([k, l]) => { const wk = k === 'essay' || k === 'paragraph'; const cur = wk && legacy ? null : r.scores[k]; return <tr key={k} className="border-t border-line"><td className="py-1.5">{l}</td><td className="tnum text-muted">{base?.[k] ?? '—'}</td><td className="tnum text-muted">{prev?.scores[k] ?? '—'}</td><td><Delta v={cur} base={base?.[k]} /></td></tr> })}</tbody>
        </table></div>
        <p className="mt-2 text-xs text-muted">Differences in brackets are relative to your baseline assessment.</p>
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Monthly writing report">
          {basis === 'pending' && !legacy ? (
            <SelfMarkWriting onSave={(bands, score) => update(s => applySelfMarkToMonthly(s, month, bands, score))} />
          ) : (<>
            <p className="text-sm">Unseen task score: <b className="tnum">{wNum(r.writingScore) ?? '—'}</b>{basis === 'self' && ' (self-assessed)'}{prev && wNum(prev.writingScore) !== null ? <> (last month {prev.writingScore})</> : null}. Words written: {r.complexity.words}.</p>
            {!legacy && <ul className="mt-3 grid gap-1.5 text-sm">{Object.entries(r.writingCategories).filter(([k]) => k !== 'effectiveness').map(([k, v]) => <li key={k} className="grid grid-cols-[9rem_1fr_2.5rem] items-center gap-2"><span className="capitalize text-muted">{k}</span><Bar value={v} tone={v >= 75 ? 'good' : v >= 55 ? 'navy' : 'warn'} /><span className="text-right tnum">{v}</span></li>)}</ul>}
          </>)}
          {typeof r.errorsPer100 === 'number' && <p className="mt-3 text-xs text-muted tnum">Detectable errors found by the rule check: {r.errorsPer100} per 100 words (a count, not a quality score).</p>}
        </Section>
        <Section title="Grammar development">
          <p className="text-sm">Grammar skill: <b className="tnum">{r.scores.grammar}</b>{base ? <> (baseline {base.grammar})</> : null}. Objective section: {r.objective.correct}/{r.objective.total} correct.</p>
          {wNum(r.writingCategories.grammar) !== null && <p className="mt-2 text-sm">Grammar in your writing{basis === 'self' ? ' (self-assessed)' : ''}: <b className="tnum">{r.writingCategories.grammar}</b>.</p>}
          <p className="mt-2 text-xs text-muted">{wNum(r.writingCategories.grammar) !== null ? 'Grammar combines objective accuracy (60%) with marked accuracy in your own unseen writing (40%).' : 'Grammar here comes from the objective section only, because your writing has not been marked.'}</p>
        </Section>
        <Section title="Vocabulary retention">
          <p className="text-sm">Spaced-repetition retention: <b className="tnum">{ret ?? '—'}{ret !== null ? '%' : ''}</b> · {Object.keys(state.vocab).filter(k => !k.startsWith('col:')).length} words and {Object.keys(state.vocab).filter(k => k.startsWith('col:')).length} collocations in review.</p>
          <p className="mt-2 text-sm">Vocabulary skill in this exam: <b className="tnum">{r.scores.vocabulary}</b>.</p>
        </Section>
        <Section title="Sentence statistics (descriptive, not a score)">
          <ul className="grid gap-1 text-sm tnum">
            <li>Average sentence length: {r.complexity.avgLen} words{bc ? ` (baseline ${bc.avgLen})` : ''}</li>
            <li>Complex sentences: {Math.round(r.complexity.complexShare * 100)}%{bc ? ` (baseline ${Math.round(bc.complexShare * 100)}%)` : ''}</li>
            <li>Different linking words: {r.complexity.transitions}{bc ? ` (baseline ${bc.transitions})` : ''}</li>
          </ul>
          <p className="mt-2 text-xs text-muted">Healthy exam writing usually averages 14–24 words per sentence with roughly a third complex sentences. Longer is not automatically better.</p>
        </Section>
        <Section title="Paragraph and essay quality">
          {wNum(r.scores.essay) === null ? <p className="text-sm text-muted">Not marked. Paragraph and essay quality need a reader who understands the writing: AI marking or your own marking against the rubric.</p>
            : <p className="text-sm">Paragraph organisation: <b className="tnum">{r.scores.paragraph ?? '—'}</b> · overall writing: <b className="tnum">{r.scores.essay}</b>{basis === 'self' ? ' (self-assessed)' : ''}{r.writingCategories.argument !== undefined ? <> · organisation {r.writingCategories.organization}, coherence {r.writingCategories.coherence}, argument {r.writingCategories.argument}</> : null}.</p>}
        </Section>
        <Section title="Weaknesses identified">
          {r.weaknesses.length ? <ul className="list-disc pl-5 text-sm">{r.weaknesses.map(w => <li key={w}>{w}</li>)}</ul> : <p className="text-sm text-good">No major weakness identified.</p>}
        </Section>
      </div>

      <Section title={isFinal ? 'Next steps' : `Next month's personalised roadmap (Month ${Math.min(12, month + 1)})`}>
        <ol className="grid gap-2 text-sm">{r.roadmap.map((x, i) => <li key={i} className="flex gap-2"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-navy text-[11px] font-semibold text-navy-ink">{i + 1}</span>{x}</li>)}</ol>
        <BnNote text="পরের মাসের দৈনিক সেশন এই দুর্বলতা অনুযায়ী স্বয়ংক্রিয়ভাবে সময় ভাগ করবে।" />
      </Section>
      <Section title="Your unseen writing"><p className="whitespace-pre-wrap font-display leading-relaxed">{r.writingText || '(nothing written)'}</p></Section>
    </div>
  )
}

export default function Program({ page, param }: { page: 'program' | 'exam' | 'report'; param?: string }) {
  const { state, update } = useStore()
  useEffect(() => { if (state.program && canAdvance(state)) update(s => { s.program!.day++ }) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  if (page === 'exam') return <ExamRunner month={Math.max(1, Math.min(12, Number(param) || 1))} />
  if (page === 'report') return <Report month={Math.max(1, Math.min(12, Number(param) || 1))} />
  return state.program ? <Overview /> : <Setup />
}

export type { LevelNum }
