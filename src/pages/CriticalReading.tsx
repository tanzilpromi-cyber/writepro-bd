// M5 Critical Reading library: all passages by topic and level, per-skill accuracy from
// answer-keyed questions (first attempt only), and each passage with its written response.
import { useMemo, useState } from 'react'
import { useStore } from '../store/store'
import { useT } from '../i18n'
import { href } from '../router'
import { BnNote, PageHeader, Pill, Section } from '../components/ui'
import { Icon } from '../components/Icon'
import { CriticalReadingCard } from '../components/CriticalReadingCard'
import { CRITICAL, criticalById } from '../data/critical'
import { READ_SKILLS, READ_TOPICS } from '../data/readingCritical'
import { passagesDone, skillReport, weakestSkill } from '../engine/readingSkills'

export default function CriticalReading({ param }: { param?: string }) {
  const t = useT()
  const { state } = useStore()
  const [topic, setTopic] = useState<string>('All')
  const report = useMemo(() => skillReport(state), [state.criticalDone]) // eslint-disable-line react-hooks/exhaustive-deps
  const weak = weakestSkill(state)
  const open = param ? criticalById(param) : undefined
  if (open) return (
    <div className="fade-in">
      <a href={href('reading')} className="btn-quiet mb-3 inline-flex"><Icon name="left" size={15} />All passages</a>
      <CriticalReadingCard key={open.id} p={open} />
    </div>
  )
  const list = CRITICAL.filter(p => topic === 'All' || p.topic === topic)
  return (
    <div className="fade-in">
      <PageHeader eyebrow="Phase 5" title={t('reading')} sub={`${CRITICAL.length} original passages across ${READ_TOPICS.length} topic areas. Each trains seven skills (main idea, inference, purpose, tone, fact or opinion, assumption, weak argument) and ends with a written response.`}
        right={<Pill tone="navy">{passagesDone(state)}/{CRITICAL.length} passages completed</Pill>} />
      <Section title="Your reading skills">
        <p className="text-sm text-muted">From your first answer to each question (answer keys only). A percentage appears after three answers.</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {report.map(r => (
            <li key={r.skill} className="flex items-center justify-between gap-3 rounded-md border border-line px-3 py-2 text-sm">
              <span><b>{READ_SKILLS[r.skill].en}</b> <span className="bn text-xs text-muted" lang="bn">{READ_SKILLS[r.skill].bn}</span></span>
              <span className="tnum text-muted">{r.pct !== null ? `${r.pct}% (${r.ok}/${r.total})` : r.total ? `${r.ok}/${r.total}` : '—'}</span>
            </li>
          ))}
        </ul>
        {weak && weak.pct !== null && weak.pct < 70 && (
          <div className="mt-4 rounded-md border border-warn/30 bg-warn/5 px-3 py-2 text-sm">
            <b>Focus next: {READ_SKILLS[weak.skill].en}.</b> {READ_SKILLS[weak.skill].how.en}<BnNote text={READ_SKILLS[weak.skill].how.bn} />
          </div>
        )}
      </Section>
      <div className="my-5 flex flex-wrap items-center gap-3">
        <label htmlFor="cr-topic" className="text-sm font-medium">Topic</label>
        <select id="cr-topic" className="input w-auto" value={topic} onChange={e => setTopic(e.target.value)}><option>All</option>{READ_TOPICS.map(x => <option key={x}>{x}</option>)}</select>
        <span className="text-sm tnum text-muted">{list.length} passages</span>
      </div>
      <ul className="grid gap-2">
        {list.map(p => {
          const r = state.criticalDone[p.id]
          const n = Object.keys(r?.skills ?? {}).length
          const ok = Object.values(r?.skills ?? {}).filter(Boolean).length
          return (
            <li key={p.id}>
              <a href={href('reading', p.id)} className="card flex flex-wrap items-center gap-3 px-4 py-3 hover:bg-sunken">
                <span className="min-w-0 flex-1"><span className="font-semibold">{p.title}</span><span className="block text-xs text-muted">{p.topic} · {p.genre} · Level {p.level}</span></span>
                {n > 0 && <span className="text-xs tnum text-muted">{ok}/{n} correct</span>}
                {r?.response && <Pill tone={r.response.ok ? 'good' : 'warn'}>Response {r.response.by === 'ai' ? 'AI' : 'self'}-checked</Pill>}
                <Icon name="chevron" size={16} className="text-faint" />
              </a>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
