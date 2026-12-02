import { useMemo, useState } from 'react'
import { useStore } from '../store/store'
import { useT } from '../i18n'
import { href } from '../router'
import { BnNote, Empty, PageHeader, Pill, QuestionCard, Section } from '../components/ui'
import { Icon } from '../components/Icon'
import { ModuleBlock } from './LearningPath'
import { ALL_LESSONS, MODULES } from '../data'
import { lessonForTag } from '../engine/coach'
import type { Question } from '../types'
import { ERROR_BANK } from '../data/practicePack'

const TAG_NAMES: Record<string, string> = {
  sva: 'Subject–verb agreement', tense: 'Tenses', verbform: 'Verb forms', article: 'Articles', preposition: 'Prepositions', conjunction: 'Conjunctions',
  countable: 'Countable/uncountable', runon: 'Run-ons & comma splices', fragment: 'Fragments', punctuation: 'Punctuation', voice: 'Active/passive',
  conditional: 'Conditionals', relative: 'Relative clauses', participle: 'Participial phrases', parallel: 'Parallel structure', transform: 'Transformation',
  comparative: 'Comparatives', modal: 'Modals', gerund: 'Gerunds & infinitives', pronoun: 'Pronouns', speech: 'Reported speech', svo: 'Word order',
  clause: 'Clauses', redundancy: 'Redundancy', 'word-choice': 'Word choice', formality: 'Formal tone', spelling: 'Spelling', capital: 'Capitalisation',
  partsofspeech: 'Parts of speech', 'word-form': 'Word forms', collocation: 'Collocations', question: 'Questions & negatives', plural: 'Singular & plural', determiner: 'Determiners', adjadv: 'Adjectives & adverbs', adverbial: 'Adverbial clauses', appositive: 'Appositives', combining: 'Sentence combining', thereis: 'There is / there are', nounclause: 'Noun clauses',
}

function shuffle<T>(a: T[]) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }

export default function GrammarLab() {
  const t = useT()
  const { state } = useStore()
  const pool = useMemo(() => [...ALL_LESSONS.filter(l => l.moduleId === 'm1' || l.moduleId === 'm2').flatMap(l => [...l.guided, ...l.test]), ...ERROR_BANK], [])
  const tags = useMemo(() => [...new Set(pool.map(q => q.tag).filter(Boolean))] as string[], [pool])
  const [focus, setFocus] = useState<string>('mine')
  const [drill, setDrill] = useState<Question[] | null>(null)
  const [round, setRound] = useState(0)
  const [score, setScore] = useState({ n: 0, ok: 0 })
  const mistakes = Object.entries(state.mistakeTags).sort((a, b) => b[1] - a[1])

  function startDrill() {
    let qs = pool
    if (focus === 'mine') {
      const weak = mistakes.slice(0, 4).map(([k]) => k)
      const targeted = pool.filter(q => q.tag && weak.includes(q.tag))
      qs = targeted.length >= 5 ? targeted : pool
    } else if (focus !== 'all') qs = pool.filter(q => q.tag === focus)
    setDrill(shuffle(qs).slice(0, 10)); setRound(r => r + 1); setScore({ n: 0, ok: 0 })
  }

  return (
    <div className="grid gap-6 fade-in">
      <PageHeader eyebrow="Modules 1 and 2" title={t('grammar')} sub="Grammar for writing, not grammar for its own sake. Drill the patterns you actually get wrong." />

      <div className="grid gap-6 lg:grid-cols-5">
        <Section className="lg:col-span-2" title="My mistake bank">
          {mistakes.length ? (
            <ul className="grid gap-2">
              {mistakes.slice(0, 8).map(([tag, n]) => {
                const l = lessonForTag(tag)
                return (
                  <li key={tag} className="rounded-md border border-line p-3">
                    <div className="flex items-center justify-between gap-2"><span className="font-medium">{TAG_NAMES[tag] ?? l?.area ?? tag}</span><Pill tone={n >= 5 ? 'bad' : n >= 3 ? 'warn' : 'neutral'}>{n}×</Pill></div>
                    {l && <><p className="mt-1 text-sm text-muted">{l.detail.en}</p><BnNote text={l.detail.bn} force={n >= 3} /><a className="mt-1 inline-block text-sm font-medium text-navy hover:underline" href={href('lesson', l.lesson)}>Review the lesson</a></>}
                  </li>
                )
              })}
            </ul>
          ) : <Empty title="No mistakes recorded yet">Mistakes from lessons, drills and writing feedback appear here, grouped by type. When a type repeats three times, its Bangla explanation opens automatically.</Empty>}
        </Section>

        <Section className="lg:col-span-3" title="Targeted drill">
          <div className="flex flex-wrap items-end gap-3">
            <label className="grid gap-1 text-sm" htmlFor="drill-focus"><span className="font-medium">Focus</span>
              <select id="drill-focus" className="input w-64 max-w-full" value={focus} onChange={e => setFocus(e.target.value)}>
                <option value="mine">My weakest areas</option><option value="all">Mixed (all topics)</option>
                {tags.map(tg => <option key={tg} value={tg}>{TAG_NAMES[tg] ?? tg}</option>)}
              </select></label>
            <button className="btn-primary" onClick={startDrill}><Icon name="bolt" size={16} />{drill ? 'New drill' : 'Start 10-question drill'}</button>
            {drill && <span className="text-sm tnum text-muted">{score.ok}/{score.n} correct</span>}
          </div>
          {drill ? <div className="mt-4 grid gap-3">{drill.map((q, i) => <QuestionCard key={`${round}-${q.id}`} q={q} index={i} compact onResult={ok => setScore(s => ({ n: s.n + 1, ok: s.ok + (ok ? 1 : 0) }))} />)}</div>
            : <p className="mt-4 text-sm text-muted">Questions come from the Module 1 and 2 banks and the common-errors bank ({ERROR_BANK.length} corrections). "My weakest areas" uses your mistake history.</p>}
        </Section>
      </div>

      {MODULES.filter(m => m.id === 'm1' || m.id === 'm2').map(m => <ModuleBlock key={m.id} m={m} />)}
    </div>
  )
}
