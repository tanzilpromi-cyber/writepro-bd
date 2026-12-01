// M6 Composition page: write any essay or academic task through the seven-stage process outside
// the daily plan, and see compositions in progress or submitted.
import { useState } from 'react'
import { useStore } from '../store/store'
import { useT } from '../i18n'
import { href } from '../router'
import { PageHeader, Pill, Section } from '../components/ui'
import { Icon } from '../components/Icon'
import { CompositionWorkspace } from '../components/CompositionWorkspace'
import { ESSAY_TOPICS } from '../data/topics'
import { STAGES, STAGE_INFO, nextStage } from '../engine/composition'
import type { EssayType } from '../types'

const FEATURED: EssayType[] = ['Discursive', 'Descriptive', 'Academic', 'Argumentative', 'Analytical', 'Problem-Solution']

export default function Composition({ param }: { param?: string }) {
  const t = useT()
  const { state } = useStore()
  const [type, setType] = useState<EssayType>('Discursive')
  const topic = param ? ESSAY_TOPICS.find(x => x.id === param) : undefined
  if (topic) return (
    <div className="fade-in">
      <a href={href('compose')} className="btn-quiet mb-3 inline-flex"><Icon name="left" size={15} />All compositions</a>
      <CompositionWorkspace key={topic.id} topic={topic} />
    </div>
  )
  const mine = Object.values(state.compositions).sort((a, b) => (b.submittedAt ?? b.createdAt).localeCompare(a.submittedAt ?? a.createdAt))
  const list = ESSAY_TOPICS.filter(x => x.type === type)
  return (
    <div className="fade-in">
      <PageHeader eyebrow="Phase 6" title={t('compose')} sub="Write through the full process: brainstorm, outline, draft, evaluate, revise, proofread and submit. Each stage is saved, and the next one opens only when the one before it is done." />
      {mine.length > 0 && (
        <Section title="My compositions">
          <ul className="grid gap-2">{mine.map(p => {
            const tp = ESSAY_TOPICS.find(x => x.id === p.topicId); const nx = nextStage(p)
            return <li key={p.id}><a className="card flex flex-wrap items-center gap-3 px-4 py-3 hover:bg-sunken" href={p.week === undefined ? href('compose', p.topicId) : href('today')}>
              <span className="min-w-0 flex-1"><span className="font-semibold">{tp?.title ?? p.topicId}</span><span className="block text-xs text-muted">{tp?.type}{p.week !== undefined ? ' · from your daily plan' : ''}</span></span>
              <Pill tone={nx ? 'warn' : 'good'}>{nx ? `Next: ${STAGE_INFO[nx].en} (${STAGES.indexOf(nx) + 1}/7)` : `Submitted ${p.submittedAt}`}</Pill></a></li>
          })}</ul>
        </Section>
      )}
      <div className="my-5 flex flex-wrap gap-2" role="group" aria-label="Composition type">
        {FEATURED.map(x => <button key={x} aria-pressed={type === x} onClick={() => setType(x)} className={`chip ${type === x ? 'border-navy bg-navy text-navy-ink' : 'hover:border-navy/50'}`}>{x}</button>)}
      </div>
      <ul className="grid gap-2">{list.map(x => (
        <li key={x.id}><a href={href('compose', x.id)} className="card flex items-center gap-3 px-4 py-3 hover:bg-sunken"><span className="min-w-0 flex-1"><span className="font-semibold">{x.title}</span><span className="block text-xs text-muted">{x.theme} · {x.exams.join(', ')}</span></span>{state.compositions[`free-${x.id}`] && <Pill>Started</Pill>}<Icon name="chevron" size={16} className="text-faint" /></a></li>
      ))}</ul>
    </div>
  )
}
