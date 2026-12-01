import { useEffect, useMemo, useState } from 'react'
import { useStore, streak, localDate } from '../store/store'
import { useL, useT } from '../i18n'
import { href } from '../router'
import { Bar, BnNote, Pill, Section } from '../components/ui'
import { BarChart } from '../components/Charts'
import { Icon } from '../components/Icon'
import { LEVELS } from '../data/assessment'
import { lessonById } from '../data'
import { BLOCKS, canAdvance, demonstratedLevel, evidenceSkills, nextLesson, profile, sessionPlan } from '../engine/adaptive'
import { mastery, MASTERY_LABEL } from '../engine/mastery'
import { TOTAL_DAYS, lastDayOfMonth } from '../engine/curriculum'
import type { Goal } from '../types'

const fmtMin = (m: number) => (m > 0 && m < 1 ? '<1' : String(Math.round(m)))

const GOALS: { g: Goal; label: string }[] = [
  { g: 'BCS', label: 'BCS written exam' }, { g: 'Bank', label: 'Bank recruitment' }, { g: 'IBA', label: 'IBA MBA admission' },
  { g: 'University', label: 'University study' }, { g: 'Job', label: 'Job / workplace' }, { g: 'General', label: 'General improvement' },
]

function Welcome() {
  const { update } = useStore()
  const [name, setName] = useState('')
  const [goal, setGoal] = useState<Goal>('BCS')
  return (
    <div className="mx-auto max-w-2xl fade-in">
      <div className="eyebrow mb-2">Welcome</div>
      <h1 className="font-display text-3xl font-semibold leading-tight md:text-4xl">One hour a day. Twelve months. Measured progress.</h1>
      <p className="mt-3 text-muted">WritePro BD is a daily writing training system for BCS, bank and IBA candidates: a structured daily session (30–90 minutes, your choice), monthly proficiency exams, and a level that changes only when you demonstrate improvement.</p>
      <p className="bn mt-2 text-muted" lang="bn">প্রতিদিন ৬০ মিনিট, বারো মাস, প্রমাণভিত্তিক অগ্রগতি। শুরুতে একটি মূল্যায়ন আপনার অবস্থান নির্ধারণ করবে।</p>
      <form className="card mt-6 grid gap-4 p-5" onSubmit={e => { e.preventDefault(); update(s => { s.name = name.trim() || 'Learner'; s.goal = goal }); location.hash = 'assessment' }}>
        <label className="grid gap-1.5" htmlFor="w-name"><span className="text-sm font-medium">Your name</span>
          <input id="w-name" className="input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Nusrat" autoComplete="given-name" /></label>
        <fieldset><legend className="mb-2 text-sm font-medium">What are you preparing for?</legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {GOALS.map(o => (
              <label key={o.g} className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm ${goal === o.g ? 'border-navy bg-navy-soft text-navy' : 'border-line'}`}>
                <input type="radio" name="goal" className="accent-[rgb(var(--navy))]" checked={goal === o.g} onChange={() => setGoal(o.g)} />{o.label}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-wrap items-center gap-3">
          <button className="btn-primary" type="submit">Take the baseline assessment <Icon name="chevron" size={16} /></button>
          <button type="button" className="btn-quiet" onClick={() => update(s => { s.name = name.trim() || 'Learner'; s.goal = goal })}>Skip for now</button>
        </div>
        <p className="text-xs text-muted">The baseline takes about 15 minutes. Every monthly report compares you with it.</p>
      </form>
    </div>
  )
}

export default function Dashboard() {
  const t = useT()
  const L = useL()
  const { state, update } = useStore()
  const p = state.program
  useEffect(() => { if (p && canAdvance(state)) update(s => { s.program!.day++ }) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const lvl = demonstratedLevel(state)
  const st = streak(state)
  const prof = useMemo(() => profile(state), [state.activity, state.program?.sessions, state.mistakeLog]) // eslint-disable-line react-hooks/exhaustive-deps
  const sp = useMemo(() => (p ? sessionPlan(state, p.day) : null), [p?.day, p?.track]) // eslint-disable-line react-hooks/exhaustive-deps
  const rec = p?.sessions[p.day]

  const week = useMemo(() => {
    const days: { label: string; value: number; highlight?: boolean; mins: number; iw: number; im: number }[] = []
    const sessions = Object.values(state.program?.sessions ?? {})
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i)
      const key = localDate(d)
      const act = state.activity.find(a => a.date === key)
      const mins = (act?.typingSeconds ?? 0) / 60
      const indep = sessions.filter(s => s.date === key && s.writing)
      days.push({ label: d.toLocaleDateString('en-GB', { weekday: 'short' }), value: act?.words ?? 0, highlight: i === 0, mins, iw: indep.reduce((a, s) => a + (s.writing?.words ?? 0), 0), im: indep.reduce((a, s) => a + (s.writing?.typingSeconds ?? 0), 0) / 60 })
    }
    return days
  }, [state.activity, state.program?.sessions])
  const weekWords = week.reduce((a, d) => a + d.value, 0), weekMins = week.reduce((a, d) => a + d.mins, 0), indepWords = week.reduce((a, d) => a + d.iw, 0), indepMins = week.reduce((a, d) => a + d.im, 0)

  if (!state.name && !state.assessment) return <Welcome />

  const nextExamDay = p ? lastDayOfMonth(sp!.plan.month) : null
  const lastExam = p?.monthly.slice(-1)[0]
  const nl = nextLesson(state)
  const next = nl ? { lesson: lessonById(nl.lessonId)!, reason: nl.reason, kind: nl.kind, m: mastery(state, nl.lessonId) } : null
  const spent = rec ? BLOCKS.reduce((a, b) => a + (rec.blocks[b.id]?.seconds ?? 0), 0) : 0
  const doneBlocks = rec ? BLOCKS.filter(b => rec.blocks[b.id]?.done).length : 0

  return (
    <div className="grid gap-6 fade-in">
      {(() => { const log = p?.versionLog?.slice(-1)[0]; if (!log || log.seen) return null; return (
        <div className="rounded-lg border border-navy/30 bg-navy-soft/40 p-4 text-sm" role="status">
          <b>{L('The curriculum was updated.', 'পাঠক্রম হালনাগাদ করা হয়েছে।')}</b>{' '}
          {L(`Nothing you have done was removed. ${log.added.length} lesson(s) that now come before Day ${log.day} and that you have not met will be taught as catch-up in your next sessions. ${log.alreadyMet.length} later lesson(s) you have already met will be treated as review.`, `আপনার কোনো কাজ মুছে যায়নি। দিন ${log.day}-এর আগে এখন থাকা যে ${log.added.length}টি পাঠ আপনি পড়েননি, সেগুলো পরের সেশনগুলোতে আগে পড়ানো হবে। পরে থাকা যে ${log.alreadyMet.length}টি পাঠ আপনি আগে পড়েছেন, সেগুলো পুনরালোচনা হিসেবে আসবে।`)}
          <button className="btn-quiet ml-2 py-1" onClick={() => update(s => { const l = s.program?.versionLog?.slice(-1)[0]; if (l) l.seen = true })}>{L('OK', 'ঠিক আছে')}</button>
        </div>) })()}
      {/* Today's 60-minute plan */}
      {p && sp ? (
        <section className="card overflow-hidden">
          <div className="border-b border-line p-5 md:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="eyebrow">{L(`Day ${p.day} of ${TOTAL_DAYS} · Month ${sp.plan.month} · ${sp.plan.phase.title}`, `দিন ${p.day}/${TOTAL_DAYS} · মাস ${sp.plan.month} · ${sp.plan.phase.bn}`)}</div>
                <h1 className="mt-1 font-display text-[1.6rem] font-semibold leading-tight md:text-[2rem]">{L(`Today's ${state.sessionMinutes ?? 60}-minute plan`, `আজকের ${state.sessionMinutes ?? 60} মিনিটের পরিকল্পনা`)}</h1>
                <p className="mt-1 text-muted">{sp.plan.objective}</p>{state.uiLang === 'bn' && <p className="bn mt-1 text-sm text-faint" lang="bn">আজকের লক্ষ্য (অনুশীলন ইংরেজিতে)</p>}
              </div>
              <div className="flex flex-col items-end gap-1"><Pill tone="navy">{L('Level', 'লেভেল')} {lvl.level} · {L(LEVELS[lvl.level - 1].name, LEVELS[lvl.level - 1].bn)}</Pill><span className="text-[11px] text-faint">{L(`demonstrated in your ${lvl.source}`, `প্রমাণিত: ${lvl.sourceBn}`)}</span></div>
            </div>
            {sp.mode !== 'standard' && <p className={`mt-3 rounded-md px-3 py-2 text-sm ${sp.mode === 'remedial' ? 'bg-warn/10' : sp.mode === 'challenge' ? 'bg-good/10' : 'bg-navy-soft'}`}>{L(sp.modeReason, sp.modeReasonBn)}</p>}
          </div>
          {sp.plan.type === 'exam' ? (
            <div className="p-5 md:p-6"><p className="mb-3">Today is your {sp.plan.month === 12 ? 'final' : `Month ${sp.plan.month}`} proficiency examination.</p><a className="btn-primary px-6 py-3 uppercase tracking-wide" href={href('exam', String(sp.plan.month))}><Icon name="mock" size={16} />Begin the exam</a></div>
          ) : (
            <>
              <ol className="divide-y divide-line">
                {BLOCKS.map(b => { const r = rec?.blocks[b.id]; return (
                  <li key={b.id} className="flex items-center gap-3 px-5 py-2.5 md:px-6">
                    {r?.done ? <span className="grid h-6 w-6 place-items-center rounded-full bg-good text-white"><Icon name="check" size={14} /></span> : <span className="h-6 w-6 rounded-full border-2 border-line" />}
                    <span className="min-w-0 flex-1"><span className="block text-[0.95rem] font-medium">{L(b.title, b.bn)}</span>
                      {b.id === 'writing' && <span className="block truncate text-xs text-muted">{sp.plan.writing.kind}: {sp.plan.writing.prompt}</span>}
                      {b.id === 'grammar' && <span className="block truncate text-xs text-muted">{sp.plan.focusTitle}</span>}</span>
                    <span className="text-sm tnum text-muted">{sp.minutes[b.id]} {L('min', 'মিনিট')}</span>
                  </li>) })}
              </ol>
              <div className="flex flex-wrap items-center gap-4 border-t border-line p-5 md:p-6">
                {rec?.completedAt ? <span className="flex items-center gap-2 font-medium text-good"><Icon name="check" />{L(`Session complete. Day ${p.day + 1} unlocks tomorrow.`, `সেশন সম্পন্ন। দিন ${p.day + 1} আগামীকাল খুলবে।`)}</span>
                  : <a href={href('today')} className="btn-primary px-6 py-3 text-[0.95rem] uppercase tracking-wide"><Icon name="play" size={16} />{doneBlocks ? L('Continue session', 'সেশন চালিয়ে যান') : t('continue')}</a>}
                <div className="min-w-[10rem] flex-1"><div className="mb-1 flex justify-between text-xs text-muted tnum"><span>{doneBlocks}/6 {L('blocks', 'অংশ')}</span><span>{Math.round(spent / 60)} / 60 {L('min active', 'মিনিট সক্রিয়')}</span></div><Bar value={spent} max={3600} /></div>
              </div>
            </>
          )}
        </section>
      ) : (
        <section className="card p-6 md:p-8">
          <div className="eyebrow">Level {lvl.level} · {LEVELS[lvl.level - 1].name} ({lvl.source})</div>
          <h1 className="mt-1 font-display text-[1.8rem] font-semibold leading-tight">Start your 365-day writing program</h1>
          <p className="mt-2 max-w-2xl text-muted">A structured daily session (30–90 minutes, your choice), monthly proficiency exams, and a level based only on demonstrated writing.</p>
          <div className="mt-4 flex flex-wrap gap-3">{!state.assessment && <a className="btn-ghost" href={href('assessment')}>Take the baseline first</a>}<a className="btn-primary px-6 py-3" href={href('program')}><Icon name="play" size={16} />Set up my program</a></div>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Section className="lg:col-span-2" title={L('Daily writing challenge', 'আজকের লেখার চ্যালেঞ্জ')} right={sp && <Pill>{L('Stage', 'ধাপ')} {sp.plan.writing.stage}</Pill>}>
          {sp ? (<>
            <p className="font-medium">{sp.plan.writing.prompt}</p>
            {sp.plan.writing.requirement && <p className="mt-1 text-sm text-muted">{sp.plan.writing.requirement}</p>}
            <p className="mt-2 text-xs text-muted tnum">{sp.plan.writing.hints.length ? L(`Target ${sp.minWords}+ words · ${sp.minutes.writing} minutes · hints before solutions; the model appears only after your own correction.`, `লক্ষ্য ${sp.minWords}+ শব্দ · ${sp.minutes.writing} মিনিট · সমাধানের আগে ইঙ্গিত; নিজে সংশোধনের পরেই নমুনা উত্তর দেখানো হবে।`) : L(`Assessment: ${sp.minWords}+ words in ${sp.minutes.writing} minutes, no hints, marked against the course rubric.`, `মূল্যায়ন: ${sp.minutes.writing} মিনিটে ${sp.minWords}+ শব্দ, কোনো ইঙ্গিত নেই, কোর্সের রুব্রিকে নম্বর।`)}</p>
            <BnNote text="প্রতিদিন নিজের ভাষায় মৌলিক লেখা লিখুন। এআই আপনার হয়ে লিখবে না, কেবল ভুল দেখিয়ে শেখাবে।" />
          </>) : <p className="text-sm text-muted">Your daily writing task appears here once your program starts.</p>}
        </Section>
        <Section title={L('Streak', 'ধারাবাহিকতা')}>
          <div className="flex items-center gap-3"><Icon name="flame" size={28} className={st ? 'text-gold' : 'text-faint'} /><span className="font-display text-4xl font-semibold tnum">{st}</span><span className="text-muted">{L(st === 1 ? 'day' : 'days', 'দিন')}</span></div>
          <p className="mt-2 text-xs text-muted">{L('A day counts when you practise or write. Consistency matters more than long, occasional sessions.', 'অনুশীলন বা লেখা করলে দিনটি গণনা হয়। মাঝে মাঝে দীর্ঘ সময়ের চেয়ে নিয়মিত অনুশীলন বেশি কার্যকর।')}</p>
        </Section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title={L('Weekly writing progress', 'সাপ্তাহিক লেখার অগ্রগতি')}>
          <div className="mb-3 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-md bg-sunken p-3"><div className="text-xs text-muted">{L('All writing practice', 'সব লেখার অনুশীলন')}</div><div className="font-display text-xl font-semibold tnum">{weekWords.toLocaleString()} <span className="text-sm font-normal text-muted">{L('words', 'শব্দ')}</span></div><div className="text-xs tnum text-muted">{fmtMin(weekMins)} {L('min of typing', 'মিনিট টাইপিং')}</div></div>
            <div className="rounded-md bg-sunken p-3"><div className="text-xs text-muted">{L('Independent writing', 'স্বাধীন লেখা')}</div><div className="font-display text-xl font-semibold tnum">{indepWords.toLocaleString()} <span className="text-sm font-normal text-muted">{L('words', 'শব্দ')}</span></div><div className="text-xs tnum text-muted">{fmtMin(indepMins)} {L('min of typing', 'মিনিট টাইপিং')}</div></div>
          </div>
          <BarChart data={week} />
          <p className="mt-1 text-xs text-muted">{L('Bars: words you typed yourself each day. Typing time counts only seconds in which you were actually typing.', 'প্রতিদিন নিজে টাইপ করা শব্দ। শুধু সত্যিকারের টাইপিংয়ের সময় গণনা হয়।')}</p>
        </Section>
        <Section title={L('Monthly assessment', 'মাসিক মূল্যায়ন')}>
          {p && nextExamDay ? (<>
            <p>{sp!.plan.type === 'exam' ? <b>{L('Today.', 'আজ।')}</b> : L(`Next: Day ${nextExamDay} (${nextExamDay - p.day} session${nextExamDay - p.day === 1 ? '' : 's'} away).`, `পরবর্তী: দিন ${nextExamDay} (আর ${nextExamDay - p.day}টি সেশন পরে)।`)}</p>
            {lastExam ? <div className="mt-3 rounded-md border border-line p-3 text-sm"><div className="flex justify-between"><span>Month {lastExam.month} result</span><a className="font-medium text-navy hover:underline" href={href('report', String(lastExam.month))}>Report</a></div>
              <p className="mt-1 tnum">Level {lastExam.level}{lastExam.provisional ? ' (provisional)' : ''} · writing {typeof lastExam.writingScore === 'number' && (lastExam.writingBasis || lastExam.engine === 'ai') ? `${lastExam.writingScore}${lastExam.writingBasis === 'self' ? ' (self)' : ''}` : 'not marked'}{state.assessment ? ` · grammar ${lastExam.scores.grammar} (baseline ${state.assessment.scores.grammar})` : ''}</p></div>
              : <p className="mt-2 text-sm text-muted">{L('Your first monthly exam will be compared with your baseline.', 'প্রথম মাসিক পরীক্ষার ফল আপনার প্রারম্ভিক মূল্যায়নের সঙ্গে তুলনা করা হবে।')}</p>}
          </>) : <p className="text-sm text-muted">Monthly exams start once your program begins.</p>}
        </Section>
      </div>

      <Section title={L('Your writing skills (evidence-based)', 'আপনার লেখার দক্ষতা (প্রমাণভিত্তিক)')}>
        <ul className="grid gap-3 sm:grid-cols-2">{evidenceSkills(state).map(k => (
          <li key={k.key} className="min-w-0">
            <div className="flex items-baseline justify-between gap-2"><span className="font-medium">{L(k.label, k.labelBn)}</span><span className="font-display text-lg font-semibold tnum">{k.value ?? '—'}</span></div>
            {k.value !== null && <Bar value={k.value} className="mt-1" tone={k.value >= 75 ? 'good' : k.value >= 55 ? 'navy' : 'warn'} />}
            <p className="mt-1 text-[11.5px] leading-snug text-muted">{k.value === null ? L(`Not enough evidence yet: needs ${k.need}.`, `এখনও যথেষ্ট প্রমাণ নেই; প্রয়োজন ${k.needBn}।`) : `${L('Based on', 'ভিত্তি')}: ${k.basis}.`}</p>
          </li>))}</ul>
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title={L('Recurring mistakes (last 14 days)', 'বারবার হওয়া ভুল (গত ১৪ দিন)')}>
          {prof.recurring.length ? <ul className="grid gap-2">{prof.recurring.map(r => (
            <li key={r.tag} className="flex items-center gap-3 text-sm"><Pill tone={r.count >= 3 ? 'warn' : 'neutral'}>{r.count}×</Pill><span className="min-w-0 flex-1">{r.area}</span>{r.lesson && <a className="text-navy hover:underline" href={href('lesson', r.lesson)}>{L('Review', 'পুনরায় দেখুন')}</a>}</li>))}</ul>
            : <p className="text-sm text-muted">{L('No recurring mistakes recorded recently. Mistakes repeated 3+ times trigger a remedial lesson automatically.', 'সম্প্রতি কোনো ভুল বারবার হয়নি। একই ভুল ৩ বার হলে স্বয়ংক্রিয়ভাবে সংশোধনী পাঠ যুক্ত হয়।')}</p>}
        </Section>
        <Section title={t('recommended')}>
          {next ? (<>
            <div className="eyebrow">{next.kind === 'remedial' ? L('Remedial · ', 'সংশোধনী · ') : ''}{L('Difficulty', 'কাঠিন্য')} {next.lesson.level} · {next.lesson.minutes} {L('min', 'মিনিট')} · {MASTERY_LABEL[next.m.status][state.uiLang === 'bn' ? 1 : 0]}{next.m.score !== null ? ` ${next.m.score}%` : ''}</div>
            <a className="mt-1 block font-display text-lg font-semibold hover:underline" href={href('lesson', next.lesson.id)}>{next.lesson.title}</a>
            {next.lesson.titleBn && <p className="bn text-sm text-muted" lang="bn">{next.lesson.titleBn}</p>}
            <p className="mt-1 text-sm">{next.kind === 'remedial' && sp ? L(sp.modeReason, sp.modeReasonBn) : next.reason}</p>
          </>) : <p className="text-sm text-muted">All lessons complete.</p>}
        </Section>
      </div>
    </div>
  )
}
