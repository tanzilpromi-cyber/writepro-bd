// Self-marking against the rubric, used when AI marking is unavailable. The result is always
// labelled "self-assessed" and can support a level of at most 4 (see LEVEL_CAP_BY_BASIS).
import { useState } from 'react'
import { BENCHMARKS, BENCHMARK_PROMPT, BANDS, RUBRIC } from '../data/rubric'
import { SELF_CRITERIA, selfScore } from '../engine/scoring'
import { useL } from '../i18n'
import { BnNote } from './ui'

export const BENCHMARK_REVIEW_NOTE = 'These sample answers and their scores were written by the course authors and have not yet been reviewed by an independent teacher. Use them as a guide, not as official standards.'

export function SampleAnswers() {
  return (
    <details className="rounded-md border border-line p-3 text-sm">
      <summary className="cursor-pointer font-medium">Compare with sample answers at four levels</summary>
      <p className="mt-2 text-xs text-muted">{BENCHMARK_REVIEW_NOTE}</p>
      <p className="mt-2 text-xs text-muted">Task: {BENCHMARK_PROMPT}</p>
      <ol className="mt-2 grid gap-3">{BENCHMARKS.map(b => (
        <li key={b.score} className="rounded-md bg-sunken p-3">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Sample scored {b.score}</p>
          <p className="font-display">{b.text}</p>
          <p className="mt-1 text-xs text-muted">Why: {b.why}</p>
        </li>))}</ol>
    </details>
  )
}

export function SelfMarkWriting({ initial, onSave, saved }: { initial?: Record<string, number>; onSave: (bands: Record<string, number>, score: number) => void; saved?: boolean }) {
  const L = useL()
  const [bands, setBands] = useState<Record<string, number>>(initial ?? {})
  const score = selfScore(bands)
  return (
    <div className="grid gap-4 text-sm">
      <div>
        <p>{L('Mark your writing yourself. For each criterion, choose the description that honestly fits your answer best. Read the sample answers first.', 'নিজের লেখা নিজে মূল্যায়ন করুন। প্রতিটি মানদণ্ডে যে বর্ণনাটি আপনার উত্তরের সঙ্গে সবচেয়ে বেশি মেলে, সেটি সৎভাবে বেছে নিন। আগে নমুনা উত্তরগুলো পড়ুন।')}</p>
        <p className="mt-1 text-xs text-muted">{L('A self-assessed score is labelled as such and can support a level of at most 4. Levels 5–6 need independent (AI) marking.', 'স্ব-মূল্যায়িত নম্বর আলাদাভাবে চিহ্নিত থাকে এবং সর্বোচ্চ লেভেল ৪ পর্যন্ত গণ্য হয়। লেভেল ৫–৬-এর জন্য স্বাধীন (AI) মূল্যায়ন প্রয়োজন।')}</p>
      </div>
      <SampleAnswers />
      {SELF_CRITERIA.map(([k, en, bn]) => (
        <fieldset key={k} className="grid gap-1.5">
          <legend className="mb-1 font-medium">{L(en, bn)}</legend>
          {RUBRIC[k].map((d, i) => (
            <label key={i} className={`flex cursor-pointer gap-2 rounded-md border p-2 ${bands[k] === i ? 'border-navy bg-navy-soft/60' : 'border-line'}`}>
              <input type="radio" name={`self-${k}`} className="mt-1" checked={bands[k] === i} onChange={() => setBands(b => ({ ...b, [k]: i }))} />
              <span><span className="mr-1 text-xs font-semibold text-muted">{BANDS[i].label}</span>{d}</span>
            </label>))}
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn-primary" disabled={score === null} onClick={() => score !== null && onSave(bands, score)}>{L('Save my self-assessment', 'স্ব-মূল্যায়ন সংরক্ষণ করুন')}</button>
        {score !== null && <span className="tnum">{L('Self-assessed score', 'স্ব-মূল্যায়িত নম্বর')}: <b>{score}</b></span>}
        {saved && <span className="text-good">{L('Saved.', 'সংরক্ষিত।')}</span>}
      </div>
      <BnNote text="নিজেকে বেশি নম্বর দিলে আপনার পরিকল্পনা ভুল লেভেলে চলবে। সৎ মূল্যায়নই উন্নতির পথ।" />
    </div>
  )
}
