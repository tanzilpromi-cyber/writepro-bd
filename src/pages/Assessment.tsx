import { useState } from 'react'
import { useStore, logWords } from '../store/store'
import { ASSESSMENT, ASSESS_ESSAY_PROMPT, LEVELS, levelFromScores } from '../data/assessment'
import { Bar, PageHeader, Pill, Section, gradeFix, wordCount } from '../components/ui'
import { Radar } from '../components/Charts'
import { Icon } from '../components/Icon'
import { aiErrorMessage, aiEvaluate, getSample, ruleEvaluate, type CoachResult } from '../engine/coach'
import { SelfMarkWriting } from '../components/SelfMarkWriting'
import { roadmap } from '../engine/learning'
import { href } from '../router'
import type { AssessmentResult, Question, SkillScores } from '../types'

const SKILL_LABEL: Record<keyof SkillScores, string> = { sentence: 'Sentences', grammar: 'Grammar', vocabulary: 'Vocabulary', paragraph: 'Paragraphs', reading: 'Reading', essay: 'Essay' }

function AssessItem({ q, i, value, onChange }: { q: Question; i: number; value: string; onChange: (v: string) => void }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <p className="mb-3 font-medium"><span className="mr-2 text-muted tnum">{i + 1}.</span>{q.prompt}</p>
      {q.kind === 'fix' && <p className="mb-2 rounded-md bg-sunken px-3 py-2 font-display italic">{q.source}</p>}
      {q.kind === 'mcq' ? (
        <div className="grid gap-2">
          {q.options.map((o, k) => (
            <label key={k} className={`flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2 text-[0.95rem] ${value === String(k) ? 'border-navy bg-navy-soft' : 'border-line hover:border-navy/50'}`}>
              <input type="radio" name={q.id} className="accent-[rgb(var(--navy))]" checked={value === String(k)} onChange={() => onChange(String(k))} />{o}
            </label>
          ))}
        </div>
      ) : <textarea id={`as-${q.id}`} className="input" rows={2} value={value} onChange={e => onChange(e.target.value)} placeholder="Write your sentence" aria-label="Your answer" />}
    </div>
  )
}

function weakKeys(scores: SkillScores) {
  return (Object.keys(scores) as (keyof SkillScores)[]).filter(k => typeof scores[k] === 'number').sort((a, b) => (scores[a] as number) - (scores[b] as number)).filter(k => (scores[k] as number) < 80).slice(0, 3)
}

export default function Assessment() {
  const { state, update } = useStore()
  const [step, setStep] = useState(0) // 0 intro, 1..5 sections, 6 essay, 7 result
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [essay, setEssay] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const [essayResult, setEssayResult] = useState<CoachResult | null>(null)
  const [result, setResult] = useState<AssessmentResult | null>(state.assessment ?? null)
  const total = ASSESSMENT.length + 2

  async function finish() {
    setBusy(true); setNote('')
    const scores = {} as SkillScores
    for (const sec of ASSESSMENT) {
      let ok = 0
      for (const q of sec.questions) {
        const a = answers[q.id] ?? ''
        if (q.kind === 'mcq' ? a === String(q.answer) : gradeFix(a, q.accept) !== 'wrong') ok++
      }
      scores[sec.key] = Math.round((ok / sec.questions.length) * 100)
    }
    let ev: CoachResult = ruleEvaluate(essay, 'Paragraph')
    if (await getSample() || state.apiKey) {
      try { ev = await aiEvaluate(essay, 'Paragraph', { task: `${ASSESS_ESSAY_PROMPT} (Word guidance: about 100–150 words. Judge task completion, including length, as part of the overall score.)`, bangla: state.support !== 'advanced', apiKey: state.apiKey }) }
      catch (e) { setNote(aiErrorMessage(e)) }
    }
    const w = wordCount(essay)
    // The essay is scored only when it has been read: by AI now, or by the learner (self-assessment) on the result page.
    const basis = ev.engine === 'ai' && ev.overall !== null ? 'ai' as const : 'pending' as const
    scores.essay = basis === 'ai' ? ev.overall : null
    const level = levelFromScores(scores, basis)
    const weaknesses = weakKeys(scores)
    const res: AssessmentResult = { date: new Date().toISOString(), scores, level, weaknesses, essayWords: w, essayText: essay, writingBasis: basis }
    setEssayResult(ev)
    setResult(res)
    update(s => {
      s.assessment = res
      logWords(s, w)
      s.feedback.push({ id: 'assess-' + Date.now(), at: res.date, engine: ev.engine, words: w, overall: ev.overall, categories: ev.categories as Record<string, number>, errorsPer100: ev.detected.per100, errorTags: ev.errors.filter(e => e.severity === 'error').map(e => e.tag) })
      for (const e of ev.errors) if (e.severity === 'error') s.mistakeTags[e.tag] = (s.mistakeTags[e.tag] ?? 0) + 1
      if (level >= 5 && s.support === 'beginner') s.support = 'intermediate'
    })
    setBusy(false); setStep(total)
  }

  if (step === total && result) {
    const lvl = LEVELS[result.level - 1]
    const keys = (Object.keys(SKILL_LABEL) as (keyof SkillScores)[]).filter(k => typeof result.scores[k] === 'number')
    const sc = (k: keyof SkillScores) => result.scores[k] as number
    const legacy = !result.writingBasis && state.feedback.find(f => f.id.startsWith('assess-'))?.engine === 'rule'
    const basis = result.writingBasis ?? 'ai'
    function saveSelf(bands: Record<string, number>, score: number) {
      const scores = { ...result!.scores, essay: score }
      const next: AssessmentResult = { ...result!, scores, level: levelFromScores(scores, 'self'), weaknesses: weakKeys(scores), writingBasis: 'self', selfBands: bands }
      setResult(next); update(s => { s.assessment = next })
    }
    return (
      <div className="grid gap-6 fade-in">
        <PageHeader eyebrow="Assessment result" title={`Level ${result.level}: ${lvl.name}`} sub={<><p>{lvl.desc}</p><p className="bn" lang="bn">আপনার লেভেল: {lvl.bn}</p></>}
          right={<a className="btn-primary" href={href('path')}>View my roadmap</a>} />
        {note && <div className="rounded-lg border border-warn/30 bg-warn/5 px-4 py-3 text-sm">{note}</div>}
        {(basis !== 'ai' || legacy) && <div className="rounded-lg border border-warn/40 bg-warn/5 px-4 py-3 text-sm">{legacy ? <><b>Estimated essay score.</b> This result was produced by an earlier version that estimated your essay score from text features. Retake the assessment, or treat the essay figure with caution.</> : basis === 'self' ? <><b>Self-assessed essay.</b> Your level includes your own marking of the essay, which can support a level of at most 4.</> : <><b>Provisional level.</b> Your short essay has not been marked (AI is not available here), so your level comes from the objective parts only and cannot be higher than 3. Mark your essay yourself below to complete your placement.</>}</div>}
        <div className="grid gap-6 lg:grid-cols-2">
          <Section title="Skill profile">
            <Radar values={keys.map(sc)} labels={keys.map(k => SKILL_LABEL[k])} />
            <div className="mt-4 grid gap-2">
              {keys.map(k => <div key={k} className="grid grid-cols-[7rem_1fr_3rem] items-center gap-3 text-sm"><span className="text-muted">{SKILL_LABEL[k]}</span><Bar value={sc(k)} tone={sc(k) >= 70 ? 'good' : sc(k) >= 50 ? 'navy' : 'warn'} /><span className="text-right tnum">{sc(k)}</span></div>)}
              {result.scores.essay === null && <p className="text-sm text-muted">{SKILL_LABEL.essay}: not marked yet.</p>}
            </div>
          </Section>
          <Section title="What to work on first">
            {result.weaknesses.length ? (
              <ol className="grid gap-3">
                {result.weaknesses.map((w, i) => <li key={w} className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-navy-soft text-xs font-semibold text-navy">{i + 1}</span><div><b>{SKILL_LABEL[w]}</b> <span className="text-muted">({result.scores[w] ?? '—'}/100)</span></div></li>)}
              </ol>
            ) : <p>Your skills are balanced. Focus on timed essay practice and mock exams.</p>}
            <p className="mt-4 text-sm text-muted">Your level weighs grammar, sentence construction and essay writing most heavily. A strong vocabulary score alone does not raise your level.</p>
            <h3 className="mt-5 font-semibold">Your roadmap</h3>
            <ol className="mt-2 grid gap-1.5 text-sm">{roadmap(state).map((m, i) => <li key={m.id} className="flex gap-2"><span className="w-5 text-right tnum text-faint">{i + 1}.</span>Module {m.num}: {m.title}</li>)}</ol>
          </Section>
        </div>
        {essayResult && (
          <Section title="Your short essay" right={<Pill tone={essayResult.engine === 'ai' ? 'navy' : 'neutral'}>{essayResult.engine === 'ai' ? 'AI evaluation' : 'Rule check (not scored)'}</Pill>}>
            <p className="mb-3 text-xs text-muted">{essayResult.engineNote}</p>
            <p className="whitespace-pre-wrap rounded-md bg-sunken p-3 text-sm">{essayResult.original || '(no essay written)'}</p>
            {essayResult.errors.filter(e => e.severity === 'error').slice(0, 5).map((e, i) => (
              <div key={i} className="mt-2 text-sm"><span className="text-bad line-through">{e.original}</span>{e.correction && <> → <span className="font-medium text-good">{e.correction}</span></>}<span className="text-muted"> — {e.explain.en}</span></div>
            ))}
            <a href={href('coach')} className="btn-ghost mt-4">Get full feedback in the AI Writing Coach</a>
          </Section>
        )}
        {basis === 'pending' && !legacy && result.essayText && (
          <Section title="Mark your short essay yourself">
            <p className="mb-3 whitespace-pre-wrap rounded-md bg-sunken p-3 text-sm">{result.essayText}</p>
            <SelfMarkWriting onSave={saveSelf} />
          </Section>
        )}
        <div><button className="btn-quiet" onClick={() => { setStep(0); setAnswers({}); setEssay(''); setEssayResult(null) }}><Icon name="refresh" size={16} />Retake the assessment</button></div>
      </div>
    )
  }

  if (step === 0) return (
    <div className="mx-auto max-w-2xl fade-in">
      <PageHeader eyebrow="Initial assessment" title="Find your writing level" sub="Six short parts: sentence construction, grammar, vocabulary, paragraph organisation, reading, and a short essay. You will see results only at the end, so answer honestly; guessing will place you at the wrong level." />
      <p className="bn mb-4 text-muted" lang="bn">মোট ছয়টি অংশ। শেষে ফলাফল দেখানো হবে। সঠিক লেভেল পেতে অনুমান না করে নিজে উত্তর দিন।</p>
      {state.assessment && <p className="mb-4 rounded-md border border-line bg-sunken px-3 py-2 text-sm">You last took the assessment on {new Date(state.assessment.date).toLocaleDateString()} (Level {state.assessment.level}). Retaking it will replace that result. <button className="font-medium text-navy hover:underline" onClick={() => setStep(total)}>See last result</button></p>}
      <button className="btn-primary" onClick={() => setStep(1)}>Begin <Icon name="chevron" size={16} /></button>
    </div>
  )

  if (step <= ASSESSMENT.length) {
    const sec = ASSESSMENT[step - 1]
    const answeredAll = sec.questions.every(q => (answers[q.id] ?? '').trim())
    return (
      <div className="mx-auto max-w-3xl fade-in">
        <div className="mb-4 flex items-center gap-3 text-sm text-muted"><span className="tnum">Part {step} of {total - 1}</span><Bar value={step - 1} max={total - 1} className="max-w-xs" /></div>
        <PageHeader title={sec.title} sub={<><span>{sec.intro}</span> <span className="bn" lang="bn">({sec.titleBn})</span></>} />
        {sec.passage && <article className="card mb-4 p-5 font-display text-[1.05rem] leading-relaxed">{sec.passage}</article>}
        <div className="grid gap-3">
          {sec.questions.map((q, i) => <AssessItem key={q.id} q={q} i={i} value={answers[q.id] ?? ''} onChange={v => setAnswers(a => ({ ...a, [q.id]: v }))} />)}
        </div>
        <div className="mt-5 flex items-center justify-between gap-3">
          <button className="btn-quiet" onClick={() => setStep(step - 1)}><Icon name="left" size={16} />Back</button>
          <div className="flex items-center gap-3">{!answeredAll && <span className="text-xs text-muted">Answer every question to continue</span>}<button className="btn-primary" disabled={!answeredAll} onClick={() => setStep(step + 1)}>Next</button></div>
        </div>
      </div>
    )
  }

  const w = wordCount(essay)
  return (
    <div className="mx-auto max-w-3xl fade-in">
      <div className="mb-4 flex items-center gap-3 text-sm text-muted"><span className="tnum">Part {total - 1} of {total - 1}</span><Bar value={total - 2} max={total - 1} className="max-w-xs" /></div>
      <PageHeader title="F. Short essay" sub={ASSESS_ESSAY_PROMPT} />
      <p className="bn -mt-3 mb-3 text-sm text-muted" lang="bn">১২০–১৮০ শব্দে আপনার মতামত ও অন্তত দুটি কারণ লিখুন। অভিধান বা অনুবাদ সফটওয়্যার ব্যবহার করবেন না।</p>
      <textarea id="assess-essay" className="input min-h-[260px] font-display text-[1.05rem] leading-relaxed" value={essay} onChange={e => setEssay(e.target.value)} placeholder="Start writing here…" />
      <div className="mt-2 flex justify-between text-sm text-muted"><span className="tnum">{w} words</span><span>{w < 120 ? `${120 - w} more to reach 120` : w > 180 ? 'Over 180 words' : 'Within range'}</span></div>
      <div className="mt-5 flex items-center justify-between gap-3">
        <button className="btn-quiet" onClick={() => setStep(step - 1)}><Icon name="left" size={16} />Back</button>
        <button className="btn-primary" disabled={busy || w < 20} onClick={finish}>{busy ? 'Evaluating… this can take up to a minute' : 'Finish and see my level'}</button>
      </div>
    </div>
  )
}
