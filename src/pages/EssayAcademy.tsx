import { useEffect, useMemo, useState } from 'react'
import { useStore } from '../store/store'
import { useT } from '../i18n'
import { href } from '../router'
import { BnNote, Empty, PageHeader, Pill, Section, uid } from '../components/ui'
import { Icon } from '../components/Icon'
import { AskClaude, bnInstruction } from '../components/AiAssist'
import { ESSAY_TOPICS, PARAGRAPH_TOPICS } from '../data/topics'
import { ModuleBlock } from './LearningPath'
import { MODULES } from '../data'
import type { EssayType, ExamTag, WritingDoc } from '../types'

const TYPE_GUIDE: Record<EssayType, { en: string; bn: string; shape: string }> = {
  Argumentative: { en: 'Take a clear position and defend it with reasons, evidence and a rebuttal of the strongest opposing view.', bn: 'একটি স্পষ্ট অবস্থান নিন এবং যুক্তি, প্রমাণ ও প্রতিপক্ষের যুক্তি খণ্ডন করে তা সমর্থন করুন।', shape: 'Intro + thesis → 2–3 reasons → counterargument + rebuttal → conclusion' },
  Analytical: { en: 'Break the issue into parts (causes, factors, effects) and explain how they interact. End with a judgement.', bn: 'বিষয়টিকে অংশে ভাগ করে (কারণ, প্রভাব) ব্যাখ্যা করুন এবং শেষে মূল্যায়ন দিন।', shape: 'Intro → factor 1 → factor 2 → factor 3 → interaction / judgement → conclusion' },
  Descriptive: { en: 'Paint a clear, organised picture of a place, event or institution, with precise detail and a point of view.', bn: 'নির্দিষ্ট বিবরণ ও দৃষ্টিভঙ্গিসহ কোনো স্থান, ঘটনা বা প্রতিষ্ঠানের সুসংগঠিত চিত্র তুলে ধরুন।', shape: 'Intro → aspect 1 → aspect 2 → aspect 3 → significance' },
  Expository: { en: 'Explain a concept or process clearly and objectively, with examples.', bn: 'উদাহরণসহ কোনো ধারণা বা প্রক্রিয়া স্পষ্ট ও বস্তুনিষ্ঠভাবে ব্যাখ্যা করুন।', shape: 'Intro + definition → how it works → examples → importance → conclusion' },
  Opinion: { en: 'State your personal view early and support it with reasons from experience and evidence.', bn: 'শুরুতেই নিজের মত বলুন এবং অভিজ্ঞতা ও প্রমাণ দিয়ে সমর্থন করুন।', shape: 'Intro + opinion → reason 1 → reason 2 → acknowledge other view → restate' },
  'Problem-Solution': { en: 'Define the problem and its causes precisely, then propose specific, feasible solutions.', bn: 'সমস্যা ও এর কারণ নির্দিষ্টভাবে চিহ্নিত করে বাস্তবসম্মত সমাধান প্রস্তাব করুন।', shape: 'Intro → problem & scale → causes → solutions (who, how) → conclusion' },
  'Compare-Contrast': { en: 'Compare two things point by point on the same criteria and reach a conclusion.', bn: 'একই মানদণ্ডে দুটি বিষয়ের তুলনা করে সিদ্ধান্তে পৌঁছান।', shape: 'Intro → criterion 1 (both) → criterion 2 (both) → criterion 3 (both) → verdict' },
  Discursive: { en: 'Present both sides of a question fairly, with reasons and examples, then give and justify your own judgement.', bn: 'একটি প্রশ্নের দুই দিক ন্যায্যভাবে কারণ ও উদাহরণসহ উপস্থাপন করুন, তারপর নিজের মূল্যায়ন দিন ও তার যৌক্তিকতা দেখান।', shape: 'Intro + question → view 1 → view 2 → your judgement → conclusion' },
  Academic: { en: 'Comment on data or a study objectively: describe the main pattern, compare, explain cautiously and state limits.', bn: 'তথ্য বা গবেষণা নিয়ে বস্তুনিষ্ঠ মন্তব্য করুন: প্রধান প্রবণতা বর্ণনা, তুলনা, সতর্ক ব্যাখ্যা ও সীমাবদ্ধতা উল্লেখ করুন।', shape: 'Intro (what the source shows) → main trend → comparison → cautious explanation → limits and conclusion' },
  'Cause-Effect': { en: 'Trace the chain of causes and their effects, separating immediate and underlying causes.', bn: 'তাৎক্ষণিক ও অন্তর্নিহিত কারণ আলাদা করে কারণ ও ফলের শৃঙ্খল ব্যাখ্যা করুন।', shape: 'Intro → causes (immediate, underlying) → effects (short, long term) → conclusion' },
}

const PESTLE = [
  ['Political', 'Government, policy, institutions'], ['Economic', 'Jobs, prices, growth, trade'], ['Social', 'Families, women, youth, inequality'],
  ['Technological', 'Digital tools, automation, innovation'], ['Legal', 'Laws, regulation, enforcement'], ['Environmental', 'Climate, pollution, resources'],
] as const

const STEPS = ['Understand', 'Brainstorm', 'Thesis', 'Outline', 'Write'] as const

interface Plan { notes: Record<string, string>; thesis: string; outline: string[] }
const loadPlan = (id: string): Plan => { try { const r = localStorage.getItem('wp-plan-' + id); if (r) return JSON.parse(r) } catch { /* ignore */ } return { notes: {}, thesis: '', outline: ['', '', '', '', ''] } }
const savePlan = (id: string, p: Plan) => { try { localStorage.setItem('wp-plan-' + id, JSON.stringify(p)) } catch { /* ignore */ } }

function Planner({ id }: { id: string }) {
  const { state, update } = useStore()
  const topic = ESSAY_TOPICS.find(t => t.id === id)
  const [step, setStep] = useState(0)
  const [plan, setPlan] = useState<Plan>(() => loadPlan(id))
  const [reveal, setReveal] = useState<Record<string, boolean>>({})
  useEffect(() => { savePlan(id, plan) }, [id, plan])
  if (!topic) return <Empty title="Topic not found"><a className="text-navy hover:underline" href={href('essay')}>Back to topics</a></Empty>
  const guide = TYPE_GUIDE[topic.type]
  const outlineLabels = ['Introduction (background → context → thesis)', 'Body paragraph 1', 'Body paragraph 2', 'Body paragraph 3', 'Counterargument + conclusion']
  const planText = () => `Thesis: ${plan.thesis}\n${plan.outline.map((o, i) => o && `${outlineLabels[i]}: ${o}`).filter(Boolean).join('\n')}`

  function startWriting() {
    const now = new Date().toISOString()
    const doc: WritingDoc = { id: uid(), kind: 'Essay', title: topic!.title, prompt: `${topic!.title}\n\nYour plan:\n${planText()}`, text: '', revisions: [], createdAt: now, updatedAt: now }
    update(s => { s.docs.unshift(doc) })
    location.hash = `practice-${doc.id}`
  }

  return (
    <div className="mx-auto max-w-3xl fade-in">
      <a href={href('essay')} className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><Icon name="left" size={15} />All topics</a>
      <PageHeader eyebrow={`${topic.type} essay · ${topic.exams.join(' / ')} · Original practice topic`} title={topic.title} />
      <nav className="mb-6 flex gap-1 overflow-x-auto border-b border-line" aria-label="Planning steps">
        {STEPS.map((s, i) => <button key={s} onClick={() => setStep(i)} className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium ${step === i ? 'border-navy text-navy' : 'border-transparent text-muted hover:text-ink'}`}><span className="mr-1.5 tnum text-faint">{i + 1}</span>{s}</button>)}
      </nav>

      {step === 0 && (
        <Section title="1. Understand the question">
          <p><b>Essay type:</b> {topic.type}. {guide.en}</p>
          <BnNote text={guide.bn} />
          <p className="mt-3 text-sm"><b>Shape:</b> {guide.shape}</p>
          <p className="mt-3 text-sm text-muted">A title-only question (common in BCS) expects analysis and your own position, supported with relevant Bangladeshi and international examples.</p>
          <div className="mt-4 flex justify-end"><button className="btn-primary" onClick={() => setStep(1)}>Brainstorm</button></div>
        </Section>
      )}

      {step === 1 && (
        <Section title="2. Brainstorm with PESTLE">
          <p className="mb-3 text-sm text-muted">Write keywords, not sentences. Spend about 5 minutes. Not every angle will fit; that is fine.</p>
          <BnNote text="প্রতিটি দিক থেকে মূল শব্দ লিখুন। সব দিক প্রাসঙ্গিক নাও হতে পারে।" />
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {PESTLE.map(([k, hint]) => (
              <label key={k} className="grid gap-1" htmlFor={`pestle-${k}`}><span className="text-sm font-medium">{k} <span className="font-normal text-faint">· {hint}</span></span>
                <textarea id={`pestle-${k}`} className="input text-sm" rows={2} value={plan.notes[k] ?? ''} onChange={e => setPlan(p => ({ ...p, notes: { ...p.notes, [k]: e.target.value } }))} /></label>
            ))}
          </div>
          {topic.angles && (
            <div className="mt-4">{reveal.angles ? (
              <div className="fade-in rounded-lg border border-navy/25 bg-navy-soft/40 p-4"><div className="eyebrow mb-1">Angles worth considering</div><ul className="list-disc pl-5 text-sm">{topic.angles.map(a => <li key={a}>{a}</li>)}</ul></div>
            ) : <button className="btn-ghost" onClick={() => setReveal(r => ({ ...r, angles: true }))} disabled={Object.values(plan.notes).join('').trim().length < 10}>Compare with suggested angles</button>}</div>
          )}
          <div className="mt-4"><AskClaude label="Ask Claude for brainstorming questions" prompt={() => `A Bangladeshi learner preparing for ${topic.exams.join('/')} exams is brainstorming the essay "${topic.title}". Their notes: ${JSON.stringify(plan.notes)}. Do NOT write the essay or a thesis. Ask 5 sharp questions that would push their thinking further, and name one Bangladeshi example and one international example they could research. ${bnInstruction(state.support)}`} /></div>
          <div className="mt-4 flex justify-end"><button className="btn-primary" onClick={() => setStep(2)}>Write a thesis</button></div>
        </Section>
      )}

      {step === 2 && (
        <Section title="3. Develop your central argument">
          <p className="text-sm text-muted">One or two sentences: arguable, specific, and previewing your main reasons. Not "has advantages and disadvantages".</p>
          <BnNote text="Thesis হলো প্রশ্নের উত্তর। এটি বিতর্কযোগ্য ও নির্দিষ্ট হবে এবং মূল কারণগুলোর ইঙ্গিত দেবে।" />
          <textarea id="thesis" className="input mt-3 font-display text-[1.05rem]" rows={3} value={plan.thesis} onChange={e => setPlan(p => ({ ...p, thesis: e.target.value }))} placeholder="Although…, … because…" />
          {topic.thesis && (reveal.thesis
            ? <div className="fade-in mt-3 rounded-lg border border-navy/25 bg-navy-soft/40 p-4"><div className="eyebrow mb-1">One possible thesis</div><p className="font-display">{topic.thesis}</p><p className="mt-2 text-sm text-muted">Yours can take a different position. Check: is yours arguable and specific?</p></div>
            : <button className="btn-ghost mt-3" disabled={plan.thesis.trim().length < 20} onClick={() => setReveal(r => ({ ...r, thesis: true }))}>Compare with a model thesis</button>)}
          <div className="mt-4"><AskClaude label="Ask Claude to critique my thesis" disabled={plan.thesis.trim().length < 20} prompt={() => `Essay topic: "${topic.title}". A learner's thesis: "${plan.thesis}". In under 120 words, judge whether it is arguable, specific and previews reasons; point out one weakness and ask one question to help them fix it. Do not rewrite it for them. ${bnInstruction(state.support)}`} /></div>
          <div className="mt-4 flex justify-end"><button className="btn-primary" onClick={() => setStep(3)}>Outline</button></div>
        </Section>
      )}

      {step === 3 && (
        <Section title="4. Outline">
          <div className="grid gap-3">
            {outlineLabels.map((l, i) => (
              <label key={l} className="grid gap-1" htmlFor={`ol-${i}`}><span className="text-sm font-medium">{l}</span>
                <input id={`ol-${i}`} className="input" value={plan.outline[i] ?? ''} onChange={e => setPlan(p => { const o = [...p.outline]; o[i] = e.target.value; return { ...p, outline: o } })} placeholder={i === 0 ? 'Opening fact → why it matters now → thesis' : 'Topic sentence + example'} /></label>
            ))}
          </div>
          {topic.outline && (reveal.outline
            ? <div className="fade-in mt-3 rounded-lg border border-navy/25 bg-navy-soft/40 p-4"><div className="eyebrow mb-1">Model outline</div><ol className="list-decimal pl-5 text-sm">{topic.outline.map(o => <li key={o}>{o}</li>)}</ol></div>
            : <button className="btn-ghost mt-3" disabled={plan.outline.filter(x => x.trim()).length < 3} onClick={() => setReveal(r => ({ ...r, outline: true }))}>Compare with a model outline</button>)}
          <div className="mt-4 flex justify-end"><button className="btn-primary" onClick={() => setStep(4)}>Write the essay</button></div>
        </Section>
      )}

      {step === 4 && (
        <Section title="5. Write independently">
          <p>Your plan goes with you into the Writing Studio, where you can write, save drafts, get feedback, and compare first and final drafts.</p>
          <pre className="mt-3 whitespace-pre-wrap rounded-md bg-sunken p-3 font-sans text-sm">{planText()}</pre>
          <p className="mt-3 text-sm text-muted">Exam timing guide: 5 min planning · 30–35 min writing · 5 min checking for errors you know you make.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="btn-primary" onClick={startWriting}><Icon name="essay" size={16} />Open in Writing Studio</button>
            <a className="btn-ghost" href={href('compose', id)}>Write it through the full process (7 saved stages)</a>
          </div>
        </Section>
      )}
    </div>
  )
}

export default function EssayAcademy({ param }: { param?: string }) {
  const t = useT()
  const [exam, setExam] = useState<ExamTag | 'All'>('All')
  const [type, setType] = useState<EssayType | 'All'>('All')
  const [q, setQ] = useState('')
  const [tab, setTab] = useState<'Topics' | 'Essay types' | 'Lessons' | 'Paragraph topics'>('Topics')
  const list = useMemo(() => ESSAY_TOPICS.filter(x => (exam === 'All' || x.exams.includes(exam)) && (type === 'All' || x.type === type) && (!q || x.title.toLowerCase().includes(q.toLowerCase()))), [exam, type, q])
  if (param) return <Planner id={param} />
  return (
    <div className="fade-in">
      <PageHeader eyebrow="Modules 4 and 5" title={t('essay')} sub="100 essay topics relevant to BCS, bank recruitment and IBA. Each opens a guided planner: understand → brainstorm → thesis → outline → write. All topics are original practice topics chosen around recurring exam themes." />
      <div className="mb-5 flex gap-1 overflow-x-auto border-b border-line" role="tablist">
        {(['Topics', 'Essay types', 'Lessons', 'Paragraph topics'] as const).map(x => <button key={x} role="tab" aria-selected={tab === x} onClick={() => setTab(x)} className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium ${tab === x ? 'border-navy text-navy' : 'border-transparent text-muted hover:text-ink'}`}>{x}</button>)}
      </div>

      {tab === 'Topics' && (
        <>
          <div className="mb-4 flex flex-wrap gap-3">
            <input id="topic-search" className="input max-w-xs" placeholder="Search topics" value={q} onChange={e => setQ(e.target.value)} aria-label="Search topics" />
            <select id="topic-exam" className="input w-auto" value={exam} onChange={e => setExam(e.target.value as ExamTag | 'All')} aria-label="Exam"><option value="All">All exams</option><option>BCS</option><option>Bank</option><option>IBA</option></select>
            <select id="topic-type" className="input w-auto" value={type} onChange={e => setType(e.target.value as EssayType | 'All')} aria-label="Essay type"><option value="All">All types</option>{Object.keys(TYPE_GUIDE).map(k => <option key={k}>{k}</option>)}</select>
            <span className="self-center text-sm tnum text-muted">{list.length} topics</span>
          </div>
          <ul className="grid gap-2 md:grid-cols-2">
            {list.map(x => (
              <li key={x.id}><a href={href('essay', x.id)} className="card flex h-full items-start gap-3 p-4 hover:border-navy/50">
                <span className="min-w-0 flex-1"><span className="block font-medium">{x.title}</span>
                  <span className="mt-1.5 flex flex-wrap gap-1.5"><Pill>{x.type}</Pill>{x.exams.map(e => <Pill key={e} tone="navy">{e}</Pill>)}{x.outline && <Pill tone="good">Fully guided</Pill>}</span></span>
                <Icon name="chevron" size={16} className="mt-1 text-faint" />
              </a></li>
            ))}
          </ul>
        </>
      )}

      {tab === 'Essay types' && (
        <div className="grid gap-3 md:grid-cols-2">
          {(Object.entries(TYPE_GUIDE) as [EssayType, typeof TYPE_GUIDE[EssayType]][]).map(([k, v]) => (
            <Section key={k} title={k}><p className="text-sm">{v.en}</p><BnNote text={v.bn} /><p className="mt-2 text-xs text-muted"><b>Shape:</b> {v.shape}</p></Section>
          ))}
        </div>
      )}

      {tab === 'Lessons' && <div className="grid gap-5">{MODULES.filter(m => m.id === 'm5' || m.id === 'm4').map(m => <ModuleBlock key={m.id} m={m} />)}</div>}

      {tab === 'Paragraph topics' && (
        <Section title="50 paragraph topics" right={<span className="text-xs text-muted">Bangladesh and international affairs</span>}>
          <p className="mb-3 text-sm text-muted">Pick one and write 150–200 words: topic sentence → explanation → example → concluding sentence.</p>
          <ul className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {PARAGRAPH_TOPICS.map((p, i) => <li key={p}><a className="flex gap-2 rounded-md px-2 py-1.5 hover:bg-sunken" href={href('practice', 'new-paragraph-' + i)}><span className="w-6 text-right text-faint tnum">{i + 1}.</span>{p}</a></li>)}
          </ul>
        </Section>
      )}
    </div>
  )
}
