import { useEffect, useState } from 'react'
import { useStore, logWords } from '../store/store'
import { useT } from '../i18n'
import { href } from '../router'
import { BiText, BnNote, Empty, PageHeader, Pill, QuestionCard, Section, wordCount, ModelNote } from '../components/ui'
import { Icon } from '../components/Icon'
import { lessonById, moduleById } from '../data'
import { sendToCoach } from '../lib/handoff'
import type { ExamplePair, Lesson as LessonT, WriteTask } from '../types'

const STEPS = ['Learn', 'Guided practice', 'Independent practice', 'Short test'] as const

function Pair({ p, mistake }: { p: ExamplePair; mistake?: boolean }) {
  return (
    <div className="rounded-lg border border-line p-4">
      {p.wrong && <p className="flex gap-2 text-[0.97rem]"><Icon name="x" size={16} className="mt-1 shrink-0 text-bad" /><span className="text-bad/90 line-through decoration-bad/40">{p.wrong}</span></p>}
      <p className="mt-1 flex gap-2 font-display text-[1.05rem]"><Icon name="check" size={16} className="mt-1.5 shrink-0 text-good" /><span>{p.right}</span></p>
      <div className="mt-2 border-t border-line pt-2 text-sm text-muted">{mistake && <span className="mr-1 font-semibold text-ink">Why:</span>}{p.why.en}</div>
      <BnNote text={p.why.bn} />
    </div>
  )
}

function Independent({ task, lesson }: { task: WriteTask; lesson: LessonT }) {
  const { update } = useStore()
  const [text, setText] = useState('')
  const [shown, setShown] = useState(false)
  const w = wordCount(text)
  return (
    <div className="grid gap-3">
      <p className="font-medium">{task.prompt}</p>
      {task.hint && <div className="text-sm text-muted"><span className="font-semibold">Hint:</span> {task.hint.en}<BnNote text={task.hint.bn} /></div>}
      <textarea id={`ind-${task.id}`} className="input min-h-[160px] font-display text-[1.02rem] leading-relaxed" value={text} onChange={e => setText(e.target.value)} placeholder="Write your answer here. Try before looking at the model." />
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-auto text-sm tnum text-muted">{w} words{task.minWords ? ` · aim for ${task.minWords}+` : ''}</span>
        <button className="btn-ghost" disabled={w < 3} onClick={() => sendToCoach(text, lesson.moduleId === 'm4' ? 'Paragraph' : lesson.moduleId === 'm5' ? 'Essay' : lesson.moduleId === 'm8' ? 'Letter' : 'Free', task.prompt)}><Icon name="coach" size={16} />Get feedback</button>
        <button className="btn-primary" disabled={w < 3} onClick={() => { setShown(true); update(s => logWords(s, w)) }}>{shown ? 'Model shown' : 'Compare with model'}</button>
      </div>
      {shown && (
        <div className="fade-in rounded-lg border border-navy/25 bg-navy-soft/40 p-4">
          <div className="eyebrow mb-1">Model answer</div>
          <ModelNote />
          <p className="whitespace-pre-wrap font-display text-[1.02rem] leading-relaxed">{task.model}</p>
          <p className="mt-3 text-sm text-muted">Compare structure first: does your answer do the same job (reason, example, link)? Your wording can be different and still be excellent.</p>
          <BnNote text="মডেলটি মুখস্থ করবেন না। দেখুন এর গঠন কীভাবে কাজ করছে, তারপর নিজের ভাষায় আবার লিখুন।" />
        </div>
      )}
    </div>
  )
}

export default function Lesson({ id }: { id?: string }) {
  const t = useT()
  const { state, update } = useStore()
  const lesson = id ? lessonById(id) : undefined
  const [step, setStep] = useState(0)
  const [testResults, setTestResults] = useState<Record<string, boolean>>({})
  const [round, setRound] = useState(0)
  useEffect(() => { setStep(0); setTestResults({}) }, [id])
  if (!lesson) return <Empty title="Lesson not found"><a className="text-navy hover:underline" href={href('path')}>Back to the learning path</a></Empty>
  const mod = moduleById(lesson.moduleId)!
  const idx = mod.lessons.findIndex(l => l.id === lesson.id)
  const next = mod.lessons[idx + 1]
  const lp = state.lessons[lesson.id]
  const answered = Object.keys(testResults).length
  const testDone = answered === lesson.test.length
  const score = answered ? Math.round((Object.values(testResults).filter(Boolean).length / lesson.test.length) * 100) : 0

  function recordTest(qid: string, ok: boolean) {
    const n = { ...testResults, [qid]: ok }
    setTestResults(n)
    if (Object.keys(n).length === lesson!.test.length) {
      const sc = Math.round((Object.values(n).filter(Boolean).length / lesson!.test.length) * 100)
      update(s => {
        const old = s.lessons[lesson!.id]
        s.lessons[lesson!.id] = { done: (old?.done ?? false) || sc >= 60, best: Math.max(old?.best ?? 0, sc), attempts: (old?.attempts ?? 0) + 1, lastAt: new Date().toISOString() }
      })
    }
  }

  return (
    <div className="mx-auto max-w-3xl fade-in">
      <a href={href('path')} className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><Icon name="left" size={15} />Module {mod.num}: {mod.title}</a>
      <PageHeader eyebrow={`Lesson ${idx + 1} of ${mod.lessons.length} · Difficulty ${lesson.level} · ${lesson.minutes} ${t('minutes')}`} title={lesson.title}
        sub={lesson.titleBn && <span className="bn" lang="bn">{lesson.titleBn}</span>} right={lp?.done && <Pill tone="good"><Icon name="check" size={13} />{t('completed')} · best {lp.best}%</Pill>} />

      <nav className="sticky z-10 -mx-4 mb-6 overflow-x-auto border-b border-line bg-bg/95 px-4 backdrop-blur" style={{ top: 'calc(env(safe-area-inset-top, 0px) + 3.5rem)' }} aria-label="Lesson steps">
        <ol className="flex min-w-max gap-1">
          {STEPS.map((s, i) => (
            <li key={s}><button onClick={() => setStep(i)} aria-current={step === i ? 'step' : undefined}
              className={`border-b-2 px-3 py-3 text-sm font-medium ${step === i ? 'border-navy text-navy' : 'border-transparent text-muted hover:text-ink'}`}>
              <span className="mr-1.5 tnum text-faint">{i + 1}</span>{s}</button></li>
          ))}
        </ol>
      </nav>

      {step === 0 && (
        <div className="grid gap-6">
          <Section title={t('objectives')}>
            <ul className="grid gap-1.5">{lesson.objectives.map(o => <li key={o} className="flex gap-2"><Icon name="target" size={16} className="mt-1 shrink-0 text-navy" />{o}</li>)}</ul>
          </Section>
          <Section title={t('explanation')}>
            <div className="grid gap-4 text-[1rem] leading-relaxed">{lesson.explain.map((b, i) => <BiText key={i} bi={b} />)}</div>
          </Section>
          {lesson.sources?.length ? (
            <Section title="References">
              <p className="mb-2 text-xs text-muted">Where the same topic is taught in reference books. The explanations and exercises in this lesson are original; nothing is copied. These are supplementary textbooks, not official examination material.</p>
              <ul className="grid gap-2 text-sm">{lesson.sources.map(r => (
                <li key={r.source + r.unit}><span className="font-medium">{r.source}</span>, {r.unit}, pp. {r.pages}
                  <span className={`ml-2 rounded px-1.5 py-0.5 text-xs ${r.relation === 'differs' ? 'bg-warn/10 text-warn' : 'bg-good/10 text-good'}`}>{r.relation === 'differs' ? 'differs from this lesson' : 'consistent with this lesson'}</span>
                  {r.note && <span className="mt-0.5 block text-muted">{r.note}</span>}</li>))}</ul>
            </Section>
          ) : null}
          {lesson.ladder && (
            <Section title="From basic to advanced">
              <ol className="grid gap-3">
                {([['Basic', lesson.ladder.basic], ['Improved', lesson.ladder.improved], ['Advanced', lesson.ladder.advanced]] as const).map(([k, v], i) => (
                  <li key={k} className="grid gap-1 sm:grid-cols-[6.5rem_1fr] sm:gap-4">
                    <span className={`eyebrow pt-1 ${i === 2 ? 'text-navy' : ''}`}>{k}</span>
                    <p className={`font-display text-[1.07rem] ${i === 0 ? 'text-muted' : ''}`}>{v}</p>
                  </li>
                ))}
              </ol>
              <div className="mt-4 rounded-md bg-sunken p-3 text-sm"><span className="font-semibold">Why the later versions are better: </span>{lesson.ladder.why.en}<BnNote text={lesson.ladder.why.bn} /></div>
            </Section>
          )}
          {lesson.examples.length > 0 && <Section title={t('examples')}><div className="grid gap-3">{lesson.examples.map((p, i) => <Pair key={i} p={p} />)}</div></Section>}
          {lesson.mistakes.length > 0 && <Section title={<>{t('commonMistakes')} <span className="text-sm font-normal text-muted">· frequent among Bangladeshi learners</span></>}><div className="grid gap-3">{lesson.mistakes.map((p, i) => <Pair key={i} p={p} mistake />)}</div></Section>}
          <div className="flex justify-end"><button className="btn-primary" onClick={() => setStep(1)}>Practise with guidance <Icon name="chevron" size={16} /></button></div>
        </div>
      )}

      {step === 1 && (
        <div className="grid gap-4">
          <p className="text-muted">Answer each question. You will see the explanation straight away. Bangla help is available under each answer.</p>
          {lesson.guided.map((q, i) => <QuestionCard key={q.id} q={q} index={i} />)}
          <div className="flex justify-between"><button className="btn-quiet" onClick={() => setStep(0)}><Icon name="left" size={16} />Review</button><button className="btn-primary" onClick={() => setStep(2)}>Next: write on your own</button></div>
        </div>
      )}

      {step === 2 && (
        <div className="grid gap-4">
          <Section title={t('independent')}>
            {lesson.independent.map(tk => <Independent key={tk.id} task={tk} lesson={lesson} />)}
          </Section>
          <div className="flex justify-between"><button className="btn-quiet" onClick={() => setStep(1)}><Icon name="left" size={16} />Guided practice</button><button className="btn-primary" onClick={() => setStep(3)}>Take the short test</button></div>
        </div>
      )}

      {step === 3 && (
        <div className="grid gap-4">
          <p className="text-muted">Score 60% or more to complete the lesson. Your best score is kept.</p>
          {lesson.test.map((q, i) => <QuestionCard key={`${q.id}-${round}`} q={q} index={i} onResult={ok => recordTest(q.id, ok)} />)}
          {testDone && (
            <div className={`fade-in card flex flex-wrap items-center justify-between gap-4 p-5 ${score >= 60 ? 'border-good/40' : 'border-warn/40'}`}>
              <div>
                <div className="font-display text-2xl font-semibold tnum">{score}%</div>
                <p className="text-sm text-muted">{score >= 60 ? 'Lesson complete. Well done.' : 'Not yet. Review the explanation and try again; mistakes you repeat are tracked so the app can help.'}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {score < 60 && <button className="btn-ghost" onClick={() => { setTestResults({}); setRound(r => r + 1); setStep(0) }}>Review lesson</button>}
                <button className="btn-ghost" onClick={() => { setTestResults({}); setRound(r => r + 1) }}><Icon name="refresh" size={16} />Retake</button>
                {next ? <a className="btn-primary" href={href('lesson', next.id)}>Next lesson</a> : <a className="btn-primary" href={href('path')}>Back to path</a>}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
