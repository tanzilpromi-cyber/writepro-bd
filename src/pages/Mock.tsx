import { useEffect, useState } from 'react'
import { useStore, logAnswers, logWords } from '../store/store'
import { useT } from '../i18n'
import { href } from '../router'
import { Bar, BnNote, Empty, PageHeader, Pill, Section, gradeFix, uid, wordCount, ModelNote } from '../components/ui'
import { Icon } from '../components/Icon'
import { aiName, useAiAvailable } from '../components/AiAssist'
import { EXAM_RULES, MOCK_EXAMS, type ExamTask, type MockExam } from '../data/exams'
import { BENCHMARK_NOTE } from '../data/examBenchmarks'
import { PLACEMENTS, measure, placementRange, type Placement } from '../engine/examCompare'
import { aiErrorMessage, aiJson, ruleEvaluate } from '../engine/coach'
import { markByRubric, type CriterionMark } from '../engine/examMarking'
import { EXAM_RUBRICS } from '../data/examRubrics'
import { DRILLS } from '../data/drills'
import { SentenceClinic } from '../components/SentenceClinic'
import { ModuleBlock } from './LearningPath'
import { MODULES } from '../data'
import type { MockAttempt } from '../types'

const PATHWAYS = [
  { key: 'BCS' as const, title: 'BCS Written English', bn: 'বিসিএস লিখিত ইংরেজি', desc: 'Official structure (Subject Code 003, 200 marks). Part A: comprehension (thematic 30 + grammar/usage 30), 100-word summary (20), letter to the editor (20). Part B: essay (50), translation Bangla→English (25) and English→Bangla (25).', modules: ['m6', 'm7', 'm5', 'm8'], source: 'BPSC syllabus for BCS (Written) Examination, English (Compulsory). Proposed reforms are not yet an official syllabus.' },
  { key: 'Bank' as const, title: 'Bank Recruitment', bn: 'ব্যাংক নিয়োগ পরীক্ষা', desc: 'Bangladesh Bank, state-owned and private bank written tests: essay, formal correspondence, report writing, summary, comprehension, sentence improvement, error correction and vocabulary in context. Many recent exams include an English "Focus Writing" task on a current issue (reported by secondary sources). Formats vary by recruiter.', modules: ['m8', 'm5', 'm2', 'm6'], source: 'Common written formats; check your recruitment circular.' },
  { key: 'IBA' as const, title: 'IBA MBA Admission', bn: 'আইবিএ এমবিএ ভর্তি', desc: 'English MCQ (sentence completion, correction, error finding, synonyms, antonyms, analogy, reading) and a writing section (composition, letter/application/report, sentence-making with given words). Emphasis on clear, logical, concise argument.', modules: ['m5', 'm3', 'm2', 'm8'], source: 'Official: IBA admission notice (English Language & Communication, Mathematics, Analytical Ability; qualifying requirement in each). Task types: MAKER\'S coaching syllabus (not official).' },
]

function TaskRunner({ task, answers, setAnswer }: { task: ExamTask; answers: Record<string, string>; setAnswer: (k: string, v: string) => void }) {
  if (task.kind === 'questions') return (
    <div className="grid gap-3">
      {task.questions.map((q, i) => (
        <div key={q.id} className="rounded-lg border border-line bg-surface p-4">
          <p className="mb-2 font-medium"><span className="mr-2 tnum text-muted">{i + 1}.</span>{q.prompt}</p>
          {q.kind === 'fix' && <p className="mb-2 rounded-md bg-sunken px-3 py-2 font-display italic">{q.source}</p>}
          {q.kind === 'mcq' ? (
            <div className="grid gap-1.5">{q.options.map((o, k) => (
              <label key={k} className={`flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2 text-[0.95rem] ${answers[`${task.id}:${q.id}`] === String(k) ? 'border-navy bg-navy-soft' : 'border-line'}`}>
                <input type="radio" name={`${task.id}-${q.id}`} className="accent-[rgb(var(--navy))]" checked={answers[`${task.id}:${q.id}`] === String(k)} onChange={() => setAnswer(`${task.id}:${q.id}`, String(k))} />{o}</label>))}
            </div>
          ) : <textarea id={`mq-${task.id}-${q.id}`} className="input" rows={2} value={answers[`${task.id}:${q.id}`] ?? ''} onChange={e => setAnswer(`${task.id}:${q.id}`, e.target.value)} aria-label="Answer" />}
        </div>
      ))}
    </div>
  )
  if (task.kind === 'short') return (
    <div className="grid gap-4">{task.items.map((it, i) => (
      <label key={i} className="grid gap-1.5" htmlFor={`ms-${task.id}-${i}`}><span className="font-medium"><span className="mr-2 tnum text-muted">{String.fromCharCode(97 + i)}.</span>{it.q} <span className="text-xs font-normal text-muted">({it.marks} marks)</span></span>
        <textarea id={`ms-${task.id}-${i}`} className="input font-display" rows={4} value={answers[`${task.id}:${i}`] ?? ''} onChange={e => setAnswer(`${task.id}:${i}`, e.target.value)} /></label>
    ))}</div>
  )
  const w = wordCount(answers[task.id] ?? '')
  return (
    <div className="grid gap-3">
      <div className={`rounded-md bg-sunken px-4 py-3 ${task.bangla ? 'font-display' : 'bn'} whitespace-pre-wrap text-[1.05rem]`} lang={task.source === 'Bangla → English' ? 'bn' : 'en'}>{task.prompt}</div>
      <textarea id={`mw-${task.id}`} className={`input min-h-[300px] text-[1.05rem] leading-relaxed ${task.bangla ? 'bn' : 'font-display'}`} value={answers[task.id] ?? ''} onChange={e => setAnswer(task.id, e.target.value)} placeholder={task.bangla ? 'বাংলায় অনুবাদ লিখুন…' : 'Write your answer…'} />
      <div className="flex justify-between text-sm tnum text-muted"><span>{w} words</span><span className={task.maxWords && w > task.maxWords ? 'text-bad' : task.minWords && w < task.minWords ? 'text-warn' : 'text-good'}>{task.minWords ? `min ${task.minWords}` : ''}{task.minWords && task.maxWords ? ' · ' : ''}{task.maxWords ? `max ${task.maxWords}` : ''}</span></div>
    </div>
  )
}

interface Marked { marks: number; feedback: string }

async function markWriting(task: Extract<ExamTask, { kind: 'write' }>, ans: string, apiKey?: string, useAi = true): Promise<Marked & { ai: boolean; criteria?: CriterionMark[] }> {
  const w = wordCount(ans)
  if (!w) return { marks: 0, feedback: 'No answer written.', ai: false }
  if (task.rubric) {
    const r = await markByRubric({ rubric: task.rubric, marks: task.marks, task: `${task.instructions} ${task.prompt}`, source: task.bangla ? task.prompt : undefined, answer: ans, minWords: task.minWords, maxWords: task.maxWords, kind: task.writeKind, useAi, apiKey })
    return { marks: r.total, feedback: r.feedback, ai: r.engine === 'ai', criteria: r.criteria }
  }
  if (useAi) {
    try {
      const r = await aiJson<{ marks: number; feedback: string }>(`You are a strict but fair examiner for the ${task.title} task of a Bangladeshi competitive exam (${task.marks} marks).
Task instructions: ${task.instructions}
Question/source: ${task.prompt}
${task.minWords || task.maxWords ? `Word guidance: ${task.minWords ?? ''}–${task.maxWords ?? ''} words. The candidate wrote ${w} words.` : ''}
Mark for accuracy, content, organisation and language as a BCS/bank/IBA examiner would. Do not penalise correct but simple English. ${task.bangla ? 'The answer is a Bangla translation: judge accuracy of meaning and natural, standard Bangla.' : ''}
Reply with only JSON: {"marks": <number 0-${task.marks}, half marks allowed>, "feedback": "<4-6 sentences: what earned marks, the main problems with examples from the answer, and the single most important improvement>"}
Candidate's answer:
"""${ans}"""`, apiKey)
      return { marks: Math.max(0, Math.min(task.marks, Number(r.marks) || 0)), feedback: String(r.feedback ?? ''), ai: true }
    } catch (e) { if ((e as { code?: string })?.code !== 'unavailable') console.warn(aiErrorMessage(e)) }
  }
  if (task.bangla) return { marks: -1, feedback: 'Bangla translations cannot be marked by the rule-based engine. Compare with the model answer and mark yourself.', ai: false }
  const ev = ruleEvaluate(ans, task.writeKind)
  const n = ev.detected.errors
  return { marks: -1, feedback: `Not marked: without AI, no one has read this answer for content, organisation or language, so no marks are given (the rule check found ${n} detectable error${n === 1 ? '' : 's'}). Compare your answer with the model answer below and award your own marks; they will be shown as self-marked.`, ai: false }
}

async function markShort(task: Extract<ExamTask, { kind: 'short' }>, answers: Record<string, string>, apiKey?: string, useAi = true): Promise<{ items: number[]; feedback: string; ai: boolean }> {
  const given = task.items.map((_, i) => answers[`${task.id}:${i}`] ?? '')
  if (useAi && given.some(g => g.trim())) {
    try {
      const r = await aiJson<{ marks: number[]; feedback: string }>(`You are marking reading-comprehension answers in a Bangladeshi competitive exam. For each question compare the candidate's answer with the model answer, giving credit for correct meaning expressed in the candidate's own words, and deducting for inaccuracy, copying without understanding, or poor English.
${task.items.map((it, i) => `Q${i + 1} (${it.marks} marks): ${it.q}\nModel: ${it.model}\nCandidate: ${given[i] || '(blank)'}`).join('\n\n')}
Reply with only JSON: {"marks": [${task.items.map(() => 'number').join(', ')}], "feedback": "<one short line per question>"}`, apiKey)
      return { items: task.items.map((it, i) => Math.max(0, Math.min(it.marks, Number(r.marks?.[i]) || 0))), feedback: String(r.feedback ?? ''), ai: true }
    } catch { /* fall through to self-marking */ }
  }
  return { items: task.items.map(() => -1), feedback: 'Compare each answer with the model and award your own marks below.', ai: false }
}

function Runner({ exam }: { exam: MockExam }) {
  const { state, update } = useStore()
  const ai = useAiAvailable()
  const active = state.mocks.find(m => m.examId === exam.id && !m.submitted)
  const [taskIdx, setTaskIdx] = useState(0)
  const [now, setNow] = useState(Date.now())
  const [marking, setMarking] = useState(false)
  const [err, setErr] = useState('')
  const [reviewId, setReviewId] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [readRules, setReadRules] = useState(false)
  const review = reviewId ? state.mocks.find(m => m.id === reviewId) : undefined
  useEffect(() => { if (!active) return; const h = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(h) }, [active])
  const left = active?.endsAt ? Math.max(0, Math.round((active.endsAt - now) / 1000)) : 0
  useEffect(() => { if (active && left === 0 && !marking) submit() }, [left]) // eslint-disable-line react-hooks/exhaustive-deps

  function start() {
    const a: MockAttempt = { id: uid(), examId: exam.id, at: new Date().toISOString(), answers: {}, endsAt: Date.now() + exam.minutes * 60_000 }
    update(s => { s.mocks.push(a) }); setTaskIdx(0)
  }
  function setAnswer(k: string, v: string) { update(s => { const a = s.mocks.find(m => m.id === active?.id); if (a) a.answers[k] = v }) }

  /** Items not yet answered, so the learner can decide whether to submit. */
  function unanswered(): number {
    if (!active) return 0
    let n = 0
    for (const t of exam.tasks) {
      if (t.kind === 'questions') n += t.questions.filter(q => !(active.answers[`${t.id}:${q.id}`] ?? '').trim()).length
      else if (t.kind === 'short') n += t.items.filter((_, i) => !(active.answers[`${t.id}:${i}`] ?? '').trim()).length
      else if (!(active.answers[t.id] ?? '').trim()) n++
    }
    return n
  }
  const totalItems = exam.tasks.reduce((a, t) => a + (t.kind === 'questions' ? t.questions.length : t.kind === 'short' ? t.items.length : 1), 0)

  async function submit() {
    if (!active) return
    setConfirming(false); setMarking(true); setErr('')
    const taskScores: Record<string, number> = {}, itemScores: Record<string, number> = {}, feedback: Record<string, string> = {}, criteria: Record<string, CriterionMark[]> = {}
    let usedAi = false, usedRule = false, answered = 0, correct = 0, words = 0
    for (const task of exam.tasks) {
      if (task.kind === 'questions') {
        let got = 0
        for (const q of task.questions) {
          const a = active.answers[`${task.id}:${q.id}`] ?? ''
          const ok = q.kind === 'mcq' ? a === String(q.answer) : gradeFix(a, q.accept) !== 'wrong'
          itemScores[`${task.id}:${q.id}`] = ok ? 1 : 0; if (ok) got++; answered++; if (ok) correct++
        }
        taskScores[task.id] = Math.round((got / task.questions.length) * task.marks * 2) / 2
      } else if (task.kind === 'short') {
        const r = await markShort(task, active.answers, state.apiKey, ai.available)
        r.items.forEach((m, i) => { itemScores[`${task.id}:${i}`] = m })
        taskScores[task.id] = r.items.some(m => m < 0) ? -1 : r.items.reduce((a, b) => a + b, 0)
        feedback[task.id] = r.feedback; if (r.ai) usedAi = true
        task.items.forEach((_, i) => { words += wordCount(active.answers[`${task.id}:${i}`] ?? '') })
      } else {
        const ans = active.answers[task.id] ?? ''
        words += wordCount(ans)
        const r = await markWriting(task, ans, state.apiKey, ai.available)
        taskScores[task.id] = r.marks; feedback[task.id] = r.feedback; if (r.criteria) criteria[task.id] = r.criteria; if (r.ai) usedAi = true; else usedRule = true
      }
    }
    const max = exam.tasks.reduce((a, t) => a + t.marks, 0)
    const known = Object.values(taskScores).filter(v => v >= 0).reduce((a, b) => a + b, 0)
    update(s => {
      const a = s.mocks.find(m => m.id === active.id); if (!a) return
      Object.assign(a, { submitted: true, taskScores, itemScores, feedback, criteria, score: known, maxScore: max, engine: usedAi && usedRule ? 'mixed' : usedAi ? 'ai' : 'rule' })
      logAnswers(s, answered, correct); logWords(s, words)
    })
    if (!usedAi && ai.available) setErr('AI marking was not available for some tasks. Those tasks are not marked: compare them with the model answers and mark them yourself.')
    setMarking(false); setReviewId(active.id)
  }

  function place(attemptId: string, taskId: string, p: Placement) {
    update(s => { const a = s.mocks.find(m => m.id === attemptId); if (a) (a.placement ??= {})[taskId] = p })
  }

  function selfMark(attemptId: string, key: string, taskId: string, val: number, task: ExamTask) {
    update(s => {
      const a = s.mocks.find(m => m.id === attemptId); if (!a) return
      if (task.kind === 'short') {
        a.itemScores![key] = val
        const items = task.items.map((_, i) => a.itemScores![`${taskId}:${i}`] ?? -1)
        a.taskScores![taskId] = items.some(x => x < 0) ? -1 : items.reduce((x, y) => x + y, 0)
      } else a.taskScores![taskId] = val
      a.score = Object.values(a.taskScores!).filter(v => v >= 0).reduce((x, y) => x + y, 0)
    })
  }

  // ── Review ──
  if (review) {
    const pending = exam.tasks.filter(t => (review.taskScores?.[t.id] ?? -1) < 0)
    return (
      <div className="fade-in">
        <a href={href('mock')} className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><Icon name="left" size={15} />All mock exams</a>
        <PageHeader eyebrow={`Result · ${new Date(review.at).toLocaleString()}`} title={exam.title} right={<Pill tone={review.engine === 'rule' ? 'warn' : 'navy'}>{review.engine === 'ai' ? 'Marked by AI' : review.engine === 'mixed' ? 'Claude + self-marking' : 'Self-marking (AI unavailable)'}</Pill>} />
        {err && <p className="mb-4 rounded-md border border-warn/30 bg-warn/5 px-3 py-2 text-sm">{err}</p>}
        <Section>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><div className="font-display text-4xl font-semibold tnum">{review.score} <span className="text-xl text-muted">/ {review.maxScore}</span></div>
              <p className="text-sm text-muted">{pending.length ? `${pending.length} task(s) still need your self-marking below; they are not counted yet.` : `${Math.round(((review.score ?? 0) / (review.maxScore || 1)) * 100)}% overall`}</p></div>
            <div className="grid w-full max-w-sm gap-1.5">{exam.tasks.map(t => { const v = review.taskScores?.[t.id] ?? -1; return <div key={t.id} className="grid grid-cols-[1fr_4rem] items-center gap-2 text-sm"><span className="truncate text-muted">{t.title}</span><span className="text-right tnum">{v < 0 ? '—' : v}/{t.marks}</span><Bar value={Math.max(0, v)} max={t.marks} className="col-span-2" /></div> })}</div>
          </div>
        </Section>
        <div className="mt-6 grid gap-6">
          {exam.tasks.map(task => (
            <Section key={task.id} title={`${task.title} · ${(review.taskScores?.[task.id] ?? -1) < 0 ? '—' : review.taskScores?.[task.id]}/${task.marks}`}>
              {review.feedback?.[task.id] && <p className="mb-3 whitespace-pre-wrap rounded-md bg-sunken p-3 text-sm">{review.feedback[task.id]}</p>}
              {review.criteria?.[task.id] && <CriteriaTable c={review.criteria[task.id]} source={task.kind === 'write' && task.rubric ? EXAM_RUBRICS[task.rubric].source : undefined} />}
              {task.kind === 'questions' && <ol className="grid gap-2">{task.questions.map((q, i) => { const ok = review.itemScores?.[`${task.id}:${q.id}`] === 1; const a = review.answers[`${task.id}:${q.id}`] ?? ''; return (
                <li key={q.id} className={`rounded-md border p-3 text-sm ${ok ? 'border-good/30' : 'border-bad/30'}`}><p className="font-medium">{i + 1}. {q.prompt} {q.kind === 'fix' && <i className="font-display font-normal">“{q.source}”</i>}</p>
                  <p className="mt-1">Your answer: <span className={ok ? 'text-good' : 'text-bad'}>{q.kind === 'mcq' ? (a ? q.options[Number(a)] : '(blank)') : a || '(blank)'}</span>{!ok && <> · Correct: <b>{q.kind === 'mcq' ? q.options[q.answer] : q.accept[0]}</b></>}</p>
                  <p className="mt-1 text-muted">{q.explain.en}</p><BnNote text={q.explain.bn} /></li>) })}</ol>}
              {task.kind === 'short' && <ol className="grid gap-3">{task.items.map((it, i) => { const k = `${task.id}:${i}`; const m = review.itemScores?.[k] ?? -1; return (
                <li key={i} className="rounded-md border border-line p-3 text-sm"><p className="font-medium">{String.fromCharCode(97 + i)}. {it.q}</p>
                  <p className="mt-1 whitespace-pre-wrap"><span className="eyebrow">Your answer</span><br />{review.answers[k] || '(blank)'}</p>
                  <div className="mt-2"><span className="eyebrow">Model answer</span><ModelNote /><p className="whitespace-pre-wrap text-good">{it.model}</p></div>
                  <SelfMark value={m} max={it.marks} onChange={v => selfMark(review.id, k, task.id, v, task)} /></li>) })}</ol>}
              {task.kind === 'write' && <WriteReview task={task} answer={review.answers[task.id] ?? ''} marks={review.taskScores?.[task.id] ?? -1} placement={review.placement?.[task.id]}
                onPlace={p => place(review.id, task.id, p)} onSelfMark={v => selfMark(review.id, task.id, task.id, v, task)} />}
            </Section>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-2"><button className="btn-primary" onClick={() => { setReviewId(null); start() }}>Try again</button><a className="btn-ghost" href={href('coach')}>Get detailed writing feedback</a></div>
      </div>
    )
  }

  // ── Intro ──
  if (!active) {
    const past = state.mocks.filter(m => m.examId === exam.id && m.submitted)
    return (
      <div className="mx-auto max-w-3xl fade-in">
        <a href={href('mock')} className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><Icon name="left" size={15} />All mock exams</a>
        <PageHeader eyebrow={`${exam.pathway} · ${exam.level} · ${exam.minutes} minutes · ${exam.tasks.reduce((a, t) => a + t.marks, 0)} marks`} title={exam.title} />
        <Section title="Instructions">
          <ul className="grid gap-1.5 text-sm">{exam.tasks.map(t => <li key={t.id} className="flex justify-between gap-3"><span>{t.title}</span><span className="tnum text-muted">{t.marks} marks</span></li>)}</ul>
          <ul className="mt-4 list-disc pl-5 text-sm text-muted">
            <li>The timer starts when you begin and continues even if you leave the page; the paper is submitted automatically when time runs out.</li>
            <li>Answers save automatically. Model answers appear only after you submit.</li>
            <li>{ai.available ? `Writing tasks will be marked by ${aiName(ai.via)} (AI). Grammar items are marked automatically.` : 'AI marking is not available here: grammar items are marked automatically; writing, comprehension and translation answers are not given estimated marks — you mark them yourself against the model answers, and they are labelled self-marked.'}</li>
          </ul>
          <h3 className="mt-4 text-sm font-semibold">Exam-day instructions</h3>
          <ol className="mt-1 list-decimal pl-5 text-sm">{EXAM_RULES[exam.pathway].map(r => <li key={r}>{r}</li>)}</ol>
          <p className="mt-1 text-xs text-muted">Typical instructions for this exam. On the day, the instructions printed on your question paper and admit card take precedence.</p>
          <p className="mt-3 text-sm text-muted">After you submit, each writing answer is shown beside a benchmark answer (a middle-band answer with its marks and the reasons) and the model answer.</p>
          <p className="mt-4 rounded-md bg-sunken p-3 text-xs text-muted"><b>About this paper:</b> {exam.basis}</p>
          <label className="mt-4 flex items-center gap-2 text-sm"><input type="checkbox" className="accent-[rgb(var(--navy))]" checked={readRules} onChange={e => setReadRules(e.target.checked)} />I have read the instructions.</label>
          <button className="btn-primary mt-3" disabled={!readRules} onClick={start}><Icon name="clock" size={16} />Start the exam</button>
        </Section>
        {past.length > 0 && <Section className="mt-6" title="Previous attempts"><ul className="grid gap-2">{[...past].reverse().map(p => <li key={p.id}><button className="flex w-full justify-between rounded-md border border-line px-3 py-2 text-sm hover:bg-sunken" onClick={() => setReviewId(p.id)}><span>{new Date(p.at).toLocaleString()}</span><span className="tnum">{p.score}/{p.maxScore}</span></button></li>)}</ul></Section>}
      </div>
    )
  }

  // ── In progress ──
  const task = exam.tasks[taskIdx]
  return (
    <div className="fade-in">
      <div className="sticky z-10 -mx-4 mb-5 flex flex-wrap items-center gap-3 border-b border-line bg-bg/95 px-4 py-2 backdrop-blur" style={{ top: 'calc(env(safe-area-inset-top, 0px) + 3.5rem)' }}>
        <span className="font-semibold">{exam.title}</span>
        <span className={`ml-auto rounded-md px-2.5 py-1 font-mono text-sm tnum ${left < 300 ? 'bg-bad/10 text-bad' : 'bg-sunken'}`} aria-live="polite">{Math.floor(left / 3600) ? `${Math.floor(left / 3600)}:` : ''}{String(Math.floor((left % 3600) / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}</span>
        <button className="btn-primary py-1.5" disabled={marking} onClick={() => setConfirming(true)}>{marking ? 'Marking…' : 'Submit'}</button>
      </div>
      {confirming && !marking && (
        <div role="alertdialog" aria-label="Submit the paper?" className="mb-5 rounded-lg border border-warn/40 bg-warn/5 p-4 text-sm">
          <p className="font-medium">Submit your paper now? You cannot change your answers afterwards.</p>
          <p className="mt-1 text-muted">{unanswered() ? `${unanswered()} of ${totalItems} item(s) are unanswered and will score nothing.` : 'Every item has an answer.'} Time left: {Math.floor(left / 60)} minute(s).</p>
          <div className="mt-3 flex flex-wrap gap-2"><button className="btn-primary" onClick={submit}>Submit now</button><button className="btn-ghost" onClick={() => setConfirming(false)}>Keep working</button></div>
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-[14rem_1fr]">
        <nav className="flex gap-2 overflow-x-auto lg:flex-col" aria-label="Tasks">
          {exam.tasks.map((t, i) => <button key={t.id} onClick={() => setTaskIdx(i)} className={`whitespace-nowrap rounded-md border px-3 py-2 text-left text-sm ${i === taskIdx ? 'border-navy bg-navy-soft font-semibold text-navy' : 'border-line hover:bg-sunken'}`}>{t.title}<span className="block text-xs font-normal text-muted">{t.marks} marks</span></button>)}
        </nav>
        <div className="min-w-0">
          {exam.passage && (task.kind === 'short' || task.id.startsWith('a') || task.id.startsWith('k')) && (
            <details className="card mb-4 p-4" open={task.kind === 'short'}><summary className="cursor-pointer font-medium">Passage: {exam.passage.title}</summary><div className="mt-3 whitespace-pre-wrap font-display leading-relaxed">{exam.passage.text}</div></details>
          )}
          <h2 className="font-display text-xl font-semibold">{task.title} <span className="text-sm font-normal text-muted">({task.marks} marks)</span></h2>
          <p className="mb-4 mt-1 text-sm text-muted">{task.instructions}</p>
          <TaskRunner task={task} answers={active.answers} setAnswer={setAnswer} />
          <div className="mt-5 flex justify-between">
            <button className="btn-quiet" disabled={taskIdx === 0} onClick={() => setTaskIdx(taskIdx - 1)}><Icon name="left" size={16} />Previous</button>
            {taskIdx < exam.tasks.length - 1 ? <button className="btn-primary" onClick={() => setTaskIdx(taskIdx + 1)}>Next task</button> : <button className="btn-primary" disabled={marking} onClick={() => { setConfirming(true); window.scrollTo({ top: 0 }) }}>{marking ? 'Marking… (up to a few minutes)' : 'Submit paper'}</button>}
          </div>
        </div>
      </div>
    </div>
  )
}

function WriteReview({ task, answer, marks, placement, onPlace, onSelfMark }: { task: Extract<ExamTask, { kind: 'write' }>; answer: string; marks: number; placement?: Placement; onPlace: (p: Placement) => void; onSelfMark: (v: number) => void }) {
  const b = task.benchmark
  const font = task.bangla ? 'bn' : 'font-display'
  const rows = [{ who: 'Your answer', m: measure(task, answer) }, ...(b ? [{ who: `Benchmark (${b.marks}/${task.marks})`, m: measure(task, b.text) }] : []), { who: 'Model', m: measure(task, task.model) }]
  const range = b && placement ? placementRange(placement, b.marks, task.marks) : null
  const yesNo = (x: boolean | null) => (x === null ? '—' : x ? 'yes' : 'no')
  return (
    <div className="grid gap-4" data-compare>
      <div className="grid gap-3 lg:grid-cols-3">
        <div className="min-w-0"><div className="eyebrow mb-1">Your answer · {rows[0].m.words} words{marks >= 0 ? ` · ${marks}/${task.marks}` : ''}</div>
          <p className={`whitespace-pre-wrap rounded-md border border-line p-3 text-[0.95rem] ${font}`}>{answer || '(blank)'}</p></div>
        {b && <div className="min-w-0"><div className="eyebrow mb-1">Benchmark answer · about {b.marks}/{task.marks}{b.excerpt ? ' · excerpt' : ''}</div>
          <p className={`whitespace-pre-wrap rounded-md border border-warn/30 bg-warn/5 p-3 text-[0.95rem] ${font}`}>{b.text}</p>
          <p className="mt-2 text-sm"><b>Why about {b.marks}:</b> {b.why}</p></div>}
        <div className="min-w-0"><div className="eyebrow mb-1">Model answer · top band</div><ModelNote />
          <p className={`whitespace-pre-wrap rounded-md border border-good/30 bg-good/5 p-3 text-[0.95rem] ${font}`}>{task.model}</p></div>
      </div>
      {b && <p className="text-[11px] text-faint">{BENCHMARK_NOTE}</p>}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] text-sm">
          <caption className="mb-1 text-left text-xs text-muted">Things that can be counted. These are not marks: content, argument and accuracy need a reader. The rule check misses many errors, including some that the benchmark's reasons point out.</caption>
          <thead><tr className="text-left text-muted"><th className="py-1 pr-2 font-medium"></th><th className="pr-2 font-medium">Words</th><th className="pr-2 font-medium">Within limit</th><th className="pr-2 font-medium">Detected errors</th><th className="pr-2 font-medium">Paragraphs</th>{rows[0].m.format.length > 0 && <th className="font-medium">Format parts</th>}</tr></thead>
          <tbody>{rows.map(r => (
            <tr key={r.who} className="border-t border-line align-top"><td className="py-1.5 pr-2 font-medium">{r.who}</td><td className="pr-2 tnum">{r.m.words}</td><td className="pr-2">{yesNo(r.m.withinLimit)}</td>
              <td className="pr-2 tnum">{r.m.errors === null ? 'not checked' : `${r.m.errors} (${r.m.per100} per 100 words)`}</td><td className="pr-2 tnum">{r.m.paragraphs}</td>
              {r.m.format.length > 0 && <td>{r.m.format.filter(f => f.ok).length}/{r.m.format.length}</td>}</tr>
          ))}</tbody>
        </table>
        {rows[0].m.format.some(f => !f.ok) && <p className="mt-1 text-xs text-warn">Missing from your answer: {rows[0].m.format.filter(f => !f.ok).map(f => f.label).join('; ')}.</p>}
        {task.bangla && <p className="mt-1 text-xs text-muted">Errors are not counted for Bangla answers: the rule check reads English only.</p>}
      </div>
      {b && answer.trim() && (
        <div className="rounded-md border border-line p-3">
          <p className="text-sm font-medium">Read the benchmark and its reasons. Where does your answer stand?</p>
          <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Compare with the benchmark">{PLACEMENTS.map(p => (
            <button key={p.id} role="radio" aria-checked={placement === p.id} onClick={() => onPlace(p.id)} className={`rounded-md border px-3 py-1.5 text-sm ${placement === p.id ? 'border-navy bg-navy-soft font-medium' : 'border-line hover:bg-sunken'}`}>{p.label}</button>
          ))}</div>
          {placement && marks >= 0 && <p className="mt-2 text-sm text-muted">{range && (marks < range[0] - 1 || marks > range[1] + 1) ? `Your marks (${marks}) and your own placement disagree. Read the benchmark's reasons again; one of them may be wrong.` : `Your marks (${marks}) agree with your placement.`}</p>}
        </div>
      )}
      {marks < 0 && <div>
        {range && <p className="text-sm text-muted">Your placement suggests about {range[0]}–{range[1]} of {task.marks} marks. Check each criterion before you decide.</p>}
        <SelfMark value={-1} max={task.marks} onChange={onSelfMark} />
      </div>}
    </div>
  )
}

function CriteriaTable({ c, source }: { c: CriterionMark[]; source?: string }) {
  return (
    <div className="mb-3 overflow-x-auto">
      <table className="w-full min-w-[320px] text-sm">
        <thead><tr className="text-left text-muted"><th className="py-1 font-medium">Exam criterion</th><th className="w-20 text-right font-medium">Marks</th></tr></thead>
        <tbody>{c.map(x => <tr key={x.name} className="border-t border-line align-top"><td className="py-1.5 pr-2">{x.name}{x.comment && <span className="block text-xs text-muted">{x.comment}</span>}</td><td className="py-1.5 text-right tnum">{x.marks < 0 ? "—" : x.marks} / {x.max}</td></tr>)}</tbody>
      </table>
      {source && <p className="mt-1 text-[11px] text-faint">{source}</p>}
    </div>
  )
}

function DrillRunner({ id }: { id: string }) {
  const { state, update } = useStore()
  const ai = useAiAvailable()
  const d = DRILLS.find(x => x.id === id)
  const n = state.drills[id]?.n ?? 0
  const [res, setRes] = useState<Awaited<ReturnType<typeof markByRubric>> | null>(null)
  // After submitting, the counter has moved on: keep showing the task (and model) that was answered.
  const item = d?.build(res ? Math.max(0, n - 1) : n)
  const [selfMarks, setSelfMarks] = useState<number[]>([])
  const [selfSaved, setSelfSaved] = useState(false)
  const [started, setStarted] = useState(false)
  const [text, setText] = useState('')
  const [left, setLeft] = useState((d?.minutes ?? 10) * 60)
  const [busy, setBusy] = useState(false)
  useEffect(() => { if (!started || res) return; const h = setInterval(() => setLeft(l => Math.max(0, l - 1)), 1000); return () => clearInterval(h) }, [started, res])
  useEffect(() => { if (started && left === 0 && !res && !busy) submit() }, [left]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!d || !item) return <Empty title="Drill not found" />
  async function submit() {
    setBusy(true)
    const r = await markByRubric({ rubric: d!.rubric, marks: d!.marks, task: item!.task, source: item!.source, answer: text, minWords: d!.minWords, maxWords: d!.maxWords, kind: d!.kind, useAi: ai.available, apiKey: state.apiKey })
    setRes(r); setBusy(false)
    update(s => { const e = (s.drills[d!.id] ??= { n: 0, scores: [] }); e.n++; if (r.total >= 0) e.scores.push({ at: new Date().toISOString(), total: r.total, max: r.max, engine: r.engine }); logWords(s, wordCount(text)) })
  }
  function saveSelf() {
    if (!res) return
    const total = Math.round(selfMarks.reduce((a, b) => a + b, 0) * 2) / 2
    update(s => { (s.drills[d!.id] ??= { n: 1, scores: [] }).scores.push({ at: new Date().toISOString(), total, max: res.max, engine: 'self' }) })
    setSelfSaved(true)
  }
  const w = wordCount(text)
  const past = state.drills[id]?.scores ?? []
  return (
    <div className="mx-auto max-w-3xl fade-in">
      <a href={href('mock')} className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><Icon name="left" size={15} />Exam preparation</a>
      <PageHeader eyebrow={`${d.pathway} · timed drill · ${d.minutes} min · ${d.marks} marks`} title={d.title} sub={EXAM_RUBRICS[d.rubric].source} />
      {!started ? (
        <Section title="Marking criteria">
          <ul className="grid gap-1.5 text-sm">{EXAM_RUBRICS[d.rubric].criteria.map(c => <li key={c.name} className="flex justify-between gap-3"><span><b>{c.name}.</b> <span className="text-muted">{c.descriptor}</span></span><span className="shrink-0 tnum">{Math.round(c.share * d.marks * 2) / 2}</span></li>)}</ul>
          {past.filter(p => p.engine !== 'rule').length > 0 && <p className="mt-3 text-sm text-muted">Previous marked attempts: {past.filter(p => p.engine !== 'rule').slice(-5).map(p => `${p.total}/${p.max}${p.engine === 'self' ? ' (self)' : ''}`).join(', ')}</p>}
          <button className="btn-primary mt-4" onClick={() => setStarted(true)}><Icon name="clock" size={16} />Start the {d.minutes}-minute drill</button>
        </Section>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          <div className="sticky z-10 -mx-4 flex items-center gap-3 border-b border-line bg-bg/95 px-4 py-2 backdrop-blur" style={{ top: 'calc(env(safe-area-inset-top, 0px) + 3.5rem)' }}>
            <b className="truncate">{d.title}</b><span className={`ml-auto rounded-md px-2.5 py-1 font-mono text-sm tnum ${left < 120 ? 'bg-bad/10 text-bad' : 'bg-sunken'}`}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
            {!res && <button className="btn-primary py-1.5" disabled={busy || !w} onClick={submit}>{busy ? 'Marking…' : 'Submit'}</button>}
          </div>
          <Section><p className="font-medium">{item.task}</p>
            {item.source && <div className={`mt-3 whitespace-pre-wrap rounded-md bg-sunken px-3 py-2 ${item.sourceLang === 'bn' ? 'bn' : 'font-display'}`} lang={item.sourceLang}>{item.source}</div>}
            <p className="mt-2 text-xs text-muted tnum">{d.minWords ? `At least ${d.minWords} words` : ''}{d.maxWords ? `, at most ${d.maxWords}` : ''}</p></Section>
          <textarea id="drill-text" className={`input min-h-[300px] text-[1.05rem] leading-relaxed ${d.rubric === 'bcs-translation-eb' ? 'bn' : 'font-display'}`} value={text} readOnly={!!res} onChange={e => setText(e.target.value)} onPaste={e => e.preventDefault()} />
          <p className="text-sm tnum text-muted">{w} words</p>
          {res && (
            <div className="fade-in grid grid-cols-1 gap-4">
              <Section title={res.total >= 0 ? `Score: ${res.total} / ${res.max}` : 'Not marked yet: mark it yourself'} right={<Pill tone={res.engine === 'ai' ? 'navy' : 'warn'}>{res.engine === 'ai' ? 'Marked by AI' : selfSaved ? 'Self-marked' : 'Not marked'}</Pill>}>
                <CriteriaTable c={res.criteria} source={EXAM_RUBRICS[d.rubric].source} />
                <p className="text-sm">{res.feedback}</p>
                {res.total < 0 && (
                  <div className="mt-4 grid gap-2 border-t border-line pt-3">
                    <p className="text-sm font-medium">Your marks for each criterion (compare with the model answer first):</p>
                    {res.criteria.map((c, i) => <div key={c.name} className="flex flex-wrap items-center justify-between gap-2 text-sm"><span>{c.name}</span><SelfMark value={selfMarks[i] ?? -1} max={c.max} onChange={v => setSelfMarks(m => { const n = [...m]; n[i] = v; return n })} /></div>)}
                    <div><button className="btn-primary" disabled={selfSaved || res.criteria.some((_, i) => !(selfMarks[i] >= 0))} onClick={saveSelf}>{selfSaved ? 'Saved as self-marked' : 'Save my marks'}</button></div>
                  </div>
                )}
              </Section>
              {d.rubric !== 'bcs-translation-eb' && <Section title="Sentence clinic: fix your errors yourself"><SentenceClinic r={res.rule} /></Section>}
              {item.model && <Section title="Model answer"><ModelNote /><p className={`whitespace-pre-wrap ${d.rubric === 'bcs-translation-eb' ? 'bn' : 'font-display'}`} lang={d.rubric === 'bcs-translation-eb' ? 'bn' : 'en'}>{item.model}</p></Section>}
              <div><button className="btn-primary" onClick={() => { setStarted(false); setText(''); setRes(null); setSelfMarks([]); setSelfSaved(false); setLeft(d.minutes * 60) }}>New drill (different task)</button></div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function SelfMark({ value, max, onChange }: { value: number; max: number; onChange: (v: number) => void }) {
  const [v, setV] = useState(value >= 0 ? String(value) : '')
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
      <span className="text-muted">{value >= 0 ? 'Marks:' : 'Your marks:'}</span>
      <input type="number" min={0} max={max} step={0.5} className="input w-20 py-1" value={v} onChange={e => setV(e.target.value)} aria-label="Marks" />
      <span className="text-muted">/ {max}</span>
      <button className="btn-ghost py-1" disabled={v === '' || Number(v) < 0 || Number(v) > max} onClick={() => onChange(Number(v))}>Save</button>
    </div>
  )
}

export default function Mock({ param }: { param?: string }) {
  const t = useT()
  const { state } = useStore()
  if (param?.startsWith('drill-')) return <DrillRunner key={param} id={param.slice(6)} />
  if (param) { const exam = MOCK_EXAMS.find(e => e.id === param); return exam ? <Runner key={exam.id} exam={exam} /> : <Empty title="Exam not found" /> }
  const ordered = [...PATHWAYS].sort((a, b) => (a.key === state.goal ? -1 : b.key === state.goal ? 1 : 0))
  return (
    <div className="fade-in">
      <PageHeader eyebrow="Exam preparation" title={t('mock')} sub="Three pathways with timed, exam-style papers. All passages and questions are original practice material, not previous-year questions; each paper states the source of its format." />
      <div className="grid gap-6">
        {ordered.map(p => {
          const exams = MOCK_EXAMS.filter(e => e.pathway === p.key)
          return (
            <section key={p.key} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 max-w-2xl"><div className="eyebrow">Pathway {p.key === 'BCS' ? 'A' : p.key === 'Bank' ? 'B' : 'C'}{state.goal === p.key ? ' · your goal' : ''}</div>
                  <h2 className="mt-1 font-display text-xl font-semibold">{p.title} <span className="bn text-base font-normal text-muted" lang="bn">· {p.bn}</span></h2>
                  <p className="mt-1 text-sm">{p.desc}</p><p className="mt-1 text-xs text-muted">Format source: {p.source}</p></div>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {exams.map(e => { const att = state.mocks.filter(m => m.examId === e.id && m.submitted); const best = att.length ? Math.max(...att.map(a => Math.round(((a.score ?? 0) / (a.maxScore || 1)) * 100))) : null; const running = state.mocks.some(m => m.examId === e.id && !m.submitted); return (
                  <a key={e.id} href={href('mock', e.id)} className="flex items-center gap-3 rounded-lg border border-line p-4 hover:border-navy/50">
                    <Icon name="mock" className="text-navy" />
                    <span className="min-w-0 flex-1"><span className="block font-medium">{e.title}</span><span className="block text-xs text-muted">{e.minutes} min · {e.tasks.reduce((a, t) => a + t.marks, 0)} marks · {e.tasks.length} tasks</span></span>
                    {running ? <Pill tone="warn">In progress</Pill> : best !== null ? <Pill tone="good">Best {best}%</Pill> : null}
                  </a>) })}
              </div>
              <h3 className="mt-5 text-sm font-semibold">Timed writing drills <span className="font-normal text-muted">· one task, exam timing, exam-specific rubric</span></h3>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">{DRILLS.filter(d => d.pathway === p.key).map(d => { const sc = state.drills[d.id]?.scores ?? []; const last = sc[sc.length - 1]; return (
                <a key={d.id} href={href('mock', 'drill-' + d.id)} className="flex items-center gap-3 rounded-md border border-line px-3 py-2.5 text-sm hover:border-navy/50">
                  <Icon name="clock" size={16} className="text-navy" /><span className="min-w-0 flex-1"><span className="block font-medium">{d.title}</span><span className="block text-xs text-muted">{d.minutes} min · {d.marks} marks</span></span>
                  {last && <span className="text-xs tnum text-muted">last {last.total}/{last.max}</span>}
                </a>) })}</div>
              <details className="mt-4"><summary className="cursor-pointer text-sm font-medium text-navy">Recommended lessons for this pathway</summary>
                <div className="mt-3 grid gap-4">{p.modules.slice(0, 2).map(id => <ModuleBlock key={id} m={MODULES.find(m => m.id === id)!} />)}</div></details>
            </section>
          )
        })}
      </div>
    </div>
  )
}
