import { useStore } from '../store/store'
import { useT } from '../i18n'
import { href } from '../router'
import { Bar, BnNote, PageHeader, Pill } from '../components/ui'
import { Icon } from '../components/Icon'
import { currentLevel, moduleProgress, roadmap } from '../engine/learning'
import { lessonMonth, nextLesson, specializationUnlocked } from '../engine/adaptive'
import { mastery, MASTERY_LABEL } from '../engine/mastery'
import type { Module } from '../types'

export function ModuleBlock({ m, index }: { m: Module; index?: number }) {
  const t = useT()
  const { state } = useStore()
  const p = moduleProgress(state, m)
  const level = currentLevel(state)
  const rec = nextLesson(state)
  const locked = m.id === 'm9' && !specializationUnlocked(state)
  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line p-5">
        <div className="min-w-0 max-w-2xl">
          <div className="eyebrow">{index !== undefined ? `Step ${index + 1} · ` : ''}Module {m.num}</div>
          <h2 className="mt-1 font-display text-xl font-semibold">{m.title} <span className="bn text-base font-normal text-muted" lang="bn">· {m.titleBn}</span></h2>
          <p className="mt-1 text-sm text-muted">{m.summary.en}</p>
          <BnNote text={m.summary.bn} />
        </div>
        <div className="w-40 shrink-0 text-right">
          <div className="text-sm tnum text-muted">{p.done}/{p.total} {t('lessons')}</div>
          <Bar value={p.pct} className="mt-2" tone={p.pct === 100 ? 'good' : 'navy'} />
        </div>
      </div>
      {locked && <p className="border-b border-line bg-sunken px-5 py-3 text-sm text-muted"><Icon name="lock" size={15} className="mr-1 inline" />Opens after the common writing foundation (program Month 11), or earlier if a monthly exam demonstrates Level 5. You can read the lessons, but they are not yet part of your daily plan.</p>}
      <ol className="divide-y divide-line">
        {m.lessons.map((l, i) => {
          const lp = state.lessons[l.id]
          const isRec = rec?.lessonId === l.id
          const ms = mastery(state, l.id)
          const month = state.program ? lessonMonth(state, l.id) : undefined
          const future = !!(state.program && month && month > Math.min(12, Math.floor((state.program.day - 1) / 30) + 1))
          return (
            <li key={l.id}>
              <a href={href('lesson', l.id)} className={`flex items-center gap-3 px-5 py-3 transition-colors hover:bg-sunken ${isRec ? 'bg-navy-soft/50' : ''}`}>
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-xs font-semibold tnum ${ms.status === 'mastered' ? 'border-good bg-good text-white' : ms.status === 'review' ? 'border-warn text-warn' : 'border-line text-muted'}`}>
                  {ms.status === 'mastered' ? <Icon name="check" size={14} /> : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{l.title}</span>
                  <span className="block text-xs text-muted">Difficulty {l.level} · {l.minutes} {t('minutes')} · {MASTERY_LABEL[ms.status][state.uiLang === 'bn' ? 1 : 0]}{ms.score !== null ? ` ${ms.score}% (${ms.evidence} attempts)` : ''}{lp?.done && ms.status !== 'mastered' ? ' · test passed, not yet mastered' : ''}{month ? ` · Month ${month}` : ''}</span>
                </span>
                {isRec && <Pill tone="navy">Next</Pill>}
                {future && <span className="hidden text-xs text-faint sm:inline">Upcoming</span>}
                {!state.program && !lp?.done && l.level > level + 1 && <span className="hidden text-xs text-faint sm:inline">Above your level</span>}
                <Icon name="chevron" size={16} className="text-faint" />
              </a>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

function firstMonth(s: Parameters<typeof lessonMonth>[0], moduleId: string) {
  const ms = s.program ? MODULE_IDS[moduleId]?.map(id => lessonMonth(s, id)).filter((x): x is number => !!x) : []
  return ms && ms.length ? Math.min(...ms) : undefined
}
import { MODULES as ALL_MODULES } from '../data'
const MODULE_IDS: Record<string, string[]> = Object.fromEntries(ALL_MODULES.map(m => [m.id, m.lessons.map(l => l.id)]))

export default function LearningPath() {
  const t = useT()
  const { state } = useStore()
  const order = state.program ? [...roadmap(state)].sort((a, b) => (firstMonth(state, a.id) ?? 99) - (firstMonth(state, b.id) ?? 99)) : roadmap(state)
  return (
    <div className="fade-in">
      <PageHeader eyebrow={state.program ? `In the order of your 365-day program · proficiency Level ${currentLevel(state)}` : state.assessment ? `Personalised for proficiency Level ${currentLevel(state)} · goal: ${state.goal}` : 'Default order'} title={t('path')}
        sub={<>
          <p>Basic English → Correct Sentences → Strong Paragraphs → Structured Essays → Analytical Writing → Exam Excellence.</p>
          {!state.assessment && <p className="mt-1 text-sm">Take the <a className="font-medium text-navy hover:underline" href={href('assessment')}>assessment</a> to reorder modules around your weaknesses.</p>}
        </>} />
      <div className="grid gap-5">{order.map((m, i) => <ModuleBlock key={m.id} m={m} index={i} />)}</div>
    </div>
  )
}
