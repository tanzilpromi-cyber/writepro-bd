// M9: proficiency benchmark sets — what writing at each of the six levels looks like, for eight
// task types, with scores and reasons. Learners compare two levels side by side.
import { useState } from 'react'
import { useStore } from '../store/store'
import { PageHeader, Pill, Section } from '../components/ui'
import { LEVELS } from '../data/assessment'
import { BENCHMARK_SETS, BENCHMARK_SET_NOTE, LEVEL_BANDS } from '../data/levelBenchmarks'
import { currentLevel } from '../engine/learning'
import type { LevelNum } from '../types'

export default function Levels({ param }: { param?: string }) {
  const { state } = useStore()
  const mine = currentLevel(state)
  const [setId, setSetId] = useState(BENCHMARK_SETS.some(b => b.id === param) ? param! : BENCHMARK_SETS[0].id)
  const [pair, setPair] = useState<[LevelNum, LevelNum]>([mine, Math.min(6, mine + 1) as LevelNum])
  const set = BENCHMARK_SETS.find(b => b.id === setId)!
  const script = (l: LevelNum) => set.scripts.find(x => x.level === l)!
  const textClass = 'whitespace-pre-wrap font-display text-[0.98rem] leading-relaxed'
  return (
    <div className="fade-in">
      <PageHeader eyebrow="Proficiency benchmarks" title="Writing levels" sub="What writing looks like at each of the six course levels, for eight kinds of task. Compare your writing with the level you are at and the level above it." />
      <p className="mb-4 rounded-md border border-warn/30 bg-warn/5 px-4 py-3 text-sm">{BENCHMARK_SET_NOTE} Scores use the course's 0–100 rubric; levels are bands of that score ({LEVEL_BANDS.map(([l, lo, hi]) => `L${l} ${lo}–${hi}`).join(', ')}).</p>
      <div className="mb-5 flex gap-1 overflow-x-auto border-b border-line" role="tablist" aria-label="Task type">
        {BENCHMARK_SETS.map(b => <button key={b.id} role="tab" aria-selected={b.id === setId} onClick={() => setSetId(b.id)} className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium ${b.id === setId ? 'border-navy text-navy' : 'border-transparent text-muted hover:text-ink'}`}>{b.type}</button>)}
      </div>
      <Section title="Task">
        <p className="font-medium">{set.task}</p>
        {set.source && <p className={`mt-2 rounded-md bg-sunken px-3 py-2 ${/[ঀ-৿]/.test(set.source) ? 'bn' : 'font-display'}`} lang={/[ঀ-৿]/.test(set.source) ? 'bn' : 'en'}>{set.source}</p>}
        {set.excerpt && <p className="mt-2 text-xs text-muted">The scripts are the introduction and first body paragraph only.</p>}
      </Section>

      <Section title="Compare two levels" className="mt-4">
        <div className="mb-3 flex flex-wrap gap-4 text-sm">
          {[0, 1].map(side => (
            <label key={side} className="flex items-center gap-2">{side === 0 ? 'Left' : 'Right'}
              <select className="input w-auto py-1" value={pair[side]} aria-label={side === 0 ? 'Left level' : 'Right level'}
                onChange={e => setPair(p => { const n = [...p] as [LevelNum, LevelNum]; n[side] = Number(e.target.value) as LevelNum; return n })}>
                {LEVELS.map(l => <option key={l.n} value={l.n}>Level {l.n}: {l.name}</option>)}
              </select></label>
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2" data-compare-levels>
          {pair.map((l, i) => { const sc = script(l); return (
            <div key={i} className="min-w-0 rounded-lg border border-line p-4">
              <div className="mb-2 flex flex-wrap items-center gap-2"><Pill tone={l === mine ? 'navy' : 'neutral'}>Level {l}{l === mine ? ' · your level' : ''}</Pill><span className="text-sm text-muted">{LEVELS[l - 1].name} · score {sc.score}</span></div>
              <p className={textClass}>{sc.text}</p>
              <p className="mt-3 text-sm"><b>Why level {l}:</b> {sc.why}</p>
            </div>) })}
        </div>
      </Section>

      <Section title="All six levels" className="mt-4">
        <ol className="grid gap-3">{set.scripts.map(sc => (
          <li key={sc.level}><details className="rounded-lg border border-line p-3" open={sc.level === mine}>
            <summary className="cursor-pointer text-sm font-medium">Level {sc.level}: {LEVELS[sc.level - 1].name} · score {sc.score}{sc.level === mine ? ' · your level' : ''}</summary>
            <p className={`mt-2 ${textClass}`}>{sc.text}</p>
            <p className="mt-2 text-sm text-muted">{sc.why}</p>
          </details></li>
        ))}</ol>
      </Section>
    </div>
  )
}
