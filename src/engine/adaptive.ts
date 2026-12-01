// Adaptive layer for the 365-day program: learner profile, time allocation,
// remedial / challenge / scaffold modes, and spaced review of grammar items.
import type { BlockId, CardState, LevelNum, Question, SessionRecord, UserState } from '../types'
import { ALL_LESSONS, lessonById } from '../data'
import { COLLOCATIONS } from '../data/program'
import { TRANSLATIONS } from '../data/practice'
import { LAB_EXERCISES, type LabOp } from '../data/sentenceLab'
import { lessonForTag } from './coach'
import { mastery, TAG_LESSON as M_TAG_LESSON } from './mastery'
import { scoredFeedback } from './scoring'
import { retention, reviewCard, newWords, dueWords } from './learning'
import { VOCAB } from '../data/vocab'
import { mcq } from '../data/helpers'
import { buildCurriculum, type DayPlan, TOTAL_DAYS } from './curriculum'
import { localDate, today } from '../store/store'

export const BLOCKS: { id: BlockId; title: string; bn: string; base: number; active: boolean }[] = [
  { id: 'grammar', title: 'Grammar & sentence construction', bn: 'ব্যাকরণ ও বাক্য গঠন', base: 10, active: true },
  { id: 'vocab', title: 'Vocabulary & collocations', bn: 'শব্দভান্ডার ও কলোকেশন', base: 10, active: true },
  { id: 'transform', title: 'Sentence transformation & translation', bn: 'বাক্য রূপান্তর ও অনুবাদ', base: 10, active: true },
  { id: 'reading', title: 'Reading & analytical thinking', bn: 'পঠন ও বিশ্লেষণী চিন্তা', base: 10, active: true },
  { id: 'writing', title: 'Independent writing', bn: 'স্বাধীন লেখা', base: 15, active: true },
  { id: 'feedback', title: 'AI feedback & correction', bn: 'ফিডব্যাক ও সংশোধন', base: 5, active: true },
]

// ───────────── Program helpers ─────────────

export const curriculumFor = (s: UserState) => buildCurriculum(s.program?.track ?? 'Mixed')
export const dayPlan = (s: UserState, day = s.program?.day ?? 1): DayPlan => curriculumFor(s)[Math.min(TOTAL_DAYS, Math.max(1, day)) - 1]
export const sessionsList = (s: UserState): SessionRecord[] => Object.values(s.program?.sessions ?? {}).sort((a, b) => a.day - b.day)

/** Can the learner start the next program day? Only on a later calendar date than the last completion. */
export function canAdvance(s: UserState) {
  const p = s.program; if (!p) return false
  const cur = p.sessions[p.day]
  return !!cur?.completedAt && localDate(new Date(cur.completedAt)) < today() && p.day < TOTAL_DAYS
}

// ───────────── Learner profile ─────────────

const TAG_LABEL: Record<string, string> = { svo: 'Word order (subject–verb–object)', reading: 'Reading comprehension', clause: 'Clauses and sentence types', fragment: 'Sentence fragments', voice: 'Active and passive voice', speech: 'Reported speech', conditional: 'Conditionals', relative: 'Relative clauses', participle: 'Participial phrases', parallel: 'Parallel structure', transform: 'Sentence transformation', gerund: 'Gerunds and infinitives', pronoun: 'Pronouns', translation: 'Translation', paraphrase: 'Paraphrasing', idiom: 'Idioms', paragraph: 'Paragraph structure', essay: 'Essay structure', precis: 'Précis', formal: 'Formal writing', advanced: 'Advanced patterns', grammar: 'Grammar', cliche: 'Clichés', partsofspeech: 'Parts of speech / word form', question: 'Questions and negatives', thereis: 'There is / there are', nounclause: 'Noun clauses', hedge: 'Hedging', trend: 'Describing trends and data', proofread: 'Proofreading', inflated: 'Inflated vocabulary', plural: 'Singular and plural nouns', determiner: 'Determiners and quantifiers', adjadv: 'Adjectives and adverbs', adverbial: 'Adverbial clauses', appositive: 'Appositives', combining: 'Sentence combining', inference: 'Inference', tone: 'Purpose and tone', factopinion: 'Fact and opinion', argument: 'Argument structure' }

export interface Profile {
  grammar: number | null
  vocabulary: number | null
  sentence: number | null
  fluency: number | null      // words per minute of active typing → 0–100
  wpm: number | null
  paragraph: number | null
  essay: number | null
  analytical: number | null
  timeManagement: number | null
  recurring: { tag: string; count: number; area: string; lesson?: string }[]
}

const pct = (c: number, t: number) => (t ? Math.round((c / t) * 100) : null)
const mean = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null)

export function profile(s: UserState): Profile {
  const recent = sessionsList(s).slice(-14)
  const sum = (b: BlockId) => recent.reduce((a, r) => { const x = r.blocks[b]; return x ? { c: a.c + x.correct, t: a.t + x.total } : a }, { c: 0, t: 0 })
  const g = sum('grammar'), tr = sum('transform'), rd = sum('reading')
  const writes = recent.map(r => r.writing).filter(Boolean) as NonNullable<SessionRecord['writing']>[]
  // Criterion scores only from AI-marked writing; rule-engine records (including older saved ones) carry none.
  const aiWrites = writes.filter(w => w.engine === 'ai')
  const cats = (k: string) => aiWrites.map(w => w.categories?.[k]).filter((x): x is number => typeof x === 'number')
  const fb = scoredFeedback(s.feedback).slice(-10)
  const grammarW = mean([...cats('grammar'), ...fb.map(f => f.categories.grammar).filter((x): x is number => typeof x === 'number')])
  const grammarQ = pct(g.c, g.t)
  const tSecs = writes.reduce((a, w) => a + w.typingSeconds, 0), tWords = writes.reduce((a, w) => a + w.words, 0)
  const wpm = tSecs > 60 ? Math.round((tWords / (tSecs / 60)) * 10) / 10 : null
  const stage3 = recent.filter(r => r.writing?.engine === 'ai' && (r.snapshot?.stage ?? dayPlan(s, r.day).phase.stage) >= 3).map(r => r.writing!.categories)
  const stage4 = recent.filter(r => r.writing?.engine === 'ai' && (r.snapshot?.stage ?? dayPlan(s, r.day).phase.stage) >= 4).map(r => r.writing!.categories)
  const since = new Date(); since.setDate(since.getDate() - 14)
  const counts: Record<string, number> = {}
  for (const m of s.mistakeLog) if (m.date >= localDate(since)) counts[m.tag] = (counts[m.tag] ?? 0) + 1
  return {
    grammar: grammarQ !== null && grammarW !== null ? Math.round(grammarQ * 0.5 + grammarW * 0.5) : grammarQ ?? grammarW,
    vocabulary: retention(s),
    sentence: mean([...(pct(tr.c, tr.t) !== null ? [pct(tr.c, tr.t)!] : []), ...cats('structure')]),
    fluency: wpm === null ? null : Math.min(100, Math.round((wpm / 18) * 100)), wpm,
    paragraph: mean(stage3.flatMap(c => (c ? [((c.organization ?? 0) + (c.coherence ?? 0) + (c.cohesion ?? 0)) / 3] : []))),
    essay: mean(stage4.flatMap(c => (c ? [((c.organization ?? 0) + (c.argument ?? 0)) / 2] : []))),
    analytical: mean([...(pct(rd.c, rd.t) !== null ? [pct(rd.c, rd.t)!] : []), ...cats('argument')]),
    timeManagement: writes.length ? Math.round((writes.filter(w => !w.overtime).length / writes.length) * 100) : null,
    recurring: Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([tag, count]) => ({ tag, count, area: lessonForTag(tag)?.area ?? TAG_LABEL[tag] ?? tag, lesson: lessonForTag(tag)?.lesson ?? M_TAG_LESSON[tag] })),
  }
}

// ───────────── Mode & allocation ─────────────

export type Mode = 'remedial' | 'challenge' | 'scaffold' | 'standard'
export interface SessionPlan {
  plan: DayPlan
  mode: Mode
  modeReason: string
  modeReasonBn: string
  remedialLesson?: string
  minutes: Record<BlockId, number>
  reasons: string[]
  minWords: number
}

export function sessionPlan(s: UserState, day = s.program?.day ?? 1): SessionPlan {
  const plan = dayPlan(s, day)
  const prof = profile(s)
  const last3 = sessionsList(s).filter(r => r.completedAt && r.day < day).slice(-3)
  const gAcc = last3.map(r => pct(r.blocks.grammar?.correct ?? 0, r.blocks.grammar?.total ?? 0)).filter((x): x is number => x !== null)
  const wScores = last3.filter(r => r.writing?.engine === 'ai').map(r => r.writing?.score).filter((x): x is number => typeof x === 'number')
  let mode: Mode = 'standard', modeReason = 'Following the planned curriculum.', modeReasonBn = 'পরিকল্পিত পাঠক্রম অনুযায়ী।', remedialLesson: string | undefined
  const rec = prof.recurring.find(r => r.count >= 3 && r.tag !== 'reading' && r.lesson && lessonById(r.lesson))
  const catchUp = plan.type !== 'exam' ? s.program?.catchUp?.find(id => lessonById(id)) : undefined
  if (catchUp) { mode = 'remedial'; remedialLesson = catchUp; modeReason = `Catch-up: the curriculum was updated, and "${lessonById(catchUp)!.title}" now comes before today in the plan. You have not met it yet, so today's grammar block starts with it.`; modeReasonBn = `পূর্বের পাঠ: পাঠক্রম হালনাগাদ হওয়ায় "${lessonById(catchUp)!.titleBn}" এখন আজকের আগের দিনে পড়েছে। আপনি এটি এখনও পড়েননি, তাই আজকের ব্যাকরণ অংশ এটি দিয়ে শুরু হবে।` }
  else if (rec) { mode = 'remedial'; remedialLesson = rec.lesson; modeReason = `Remedial: ${rec.count} ${rec.area.toLowerCase()} errors in the last 14 days. Today's grammar block starts with a targeted review lesson.`; modeReasonBn = `সংশোধনী পাঠ: গত ১৪ দিনে ${rec.area} বিষয়ে ${rec.count}টি ভুল হয়েছে। তাই আজকের ব্যাকরণ অংশ এই বিষয়ের পুনরালোচনা দিয়ে শুরু হবে।` }
  else {
    const weak = taughtLessons(s, day - 6).map(id => ({ id, m: mastery(s, id) })).find(x => x.m.status === 'review' || (x.m.evidence >= 4 && (x.m.score ?? 100) < 60))
    if (weak) { mode = 'remedial'; remedialLesson = weak.id; modeReason = `Foundation check: "${lessonById(weak.id)!.title}" is not yet mastered (${weak.m.score}% on your last ${Math.min(8, weak.m.evidence)} attempts). It is reviewed before new material so no foundation is skipped.`; modeReasonBn = `ভিত্তি যাচাই: "${lessonById(weak.id)!.title}" এখনও আয়ত্ত হয়নি (শেষ ${Math.min(8, weak.m.evidence)} চেষ্টায় ${weak.m.score}%)। নতুন বিষয়ের আগে এটি আবার অনুশীলন করা হবে, যাতে কোনো ভিত্তি বাদ না পড়ে।` }
  }
  if (mode !== 'standard') { /* already decided */ }
  else if (last3.length === 3 && wScores.length === 3 && wScores.every(x => x < 50)) { mode = 'scaffold'; modeReason = 'Your last three writing scores were below 50, so today\'s writing has more support: hints are open and the word target is lower.'; modeReasonBn = 'আপনার শেষ তিনটি লেখার নম্বর ৫০-এর নিচে, তাই আজ বেশি সহায়তা থাকবে: ইঙ্গিত খোলা থাকবে এবং শব্দসংখ্যার লক্ষ্য কম।' }
  else if (last3.length === 3 && gAcc.length === 3 && gAcc.every(x => x >= 90) && wScores.length && Math.min(...wScores) >= 75) { mode = 'challenge'; modeReason = 'You have shown mastery in your last three sessions, so today includes harder items and a stretch writing goal.'; modeReasonBn = 'শেষ তিনটি সেশনে আপনি দক্ষতা দেখিয়েছেন, তাই আজ কঠিন প্রশ্ন ও লেখার বাড়তি লক্ষ্য থাকবে।' }

  const minutes: Record<BlockId, number> = { grammar: 10, vocab: 10, transform: 10, reading: 10, writing: 15, feedback: 5 }
  const reasons: string[] = []
  // Shift 3 minutes from the strongest to the weakest practice skill.
  const skills: [BlockId, number | null][] = [['grammar', prof.grammar], ['vocab', prof.vocabulary], ['transform', prof.sentence], ['reading', prof.analytical]]
  const known = skills.filter((x): x is [BlockId, number] => x[1] !== null)
  if (known.length >= 2) {
    known.sort((a, b) => a[1] - b[1])
    const [weak, strong] = [known[0], known[known.length - 1]]
    if (strong[1] - weak[1] >= 10) { minutes[weak[0]] += 3; minutes[strong[0]] -= 3; reasons.push(`+3 min ${BLOCKS.find(b => b.id === weak[0])!.title.toLowerCase()} (your weakest area, ${weak[1]}); −3 min ${BLOCKS.find(b => b.id === strong[0])!.title.toLowerCase()} (${strong[1]}).`) }
  }
  if (mode === 'remedial') { minutes.grammar += 2; minutes.vocab -= 2; reasons.push('+2 min grammar for remedial review.') }
  // Longer timed writing in later phases is taken from transformation, never from feedback.
  const extra = Math.max(0, plan.writing.minutes - minutes.writing)
  if (extra) { minutes.writing += extra; const take = Math.min(extra, minutes.transform - 5); minutes.transform -= take; minutes.reading -= extra - take; reasons.push(`Writing extended to ${minutes.writing} min for timed exam-style practice.`) }
  if (plan.type === 'review') { reasons.push('Review day: spaced review of this week\'s errors replaces new content.') }
  // Daily time setting (post-M10): 30, 45, 60 or 90 minutes. Blocks are scaled in proportion; the
  // writing task itself is unchanged, so on short days it may take longer than its block.
  const target = s.sessionMinutes ?? 60
  if (target !== 60) {
    const f = target / 60
    for (const k of Object.keys(minutes) as BlockId[]) minutes[k] = Math.max(2, Math.round(minutes[k] * f))
    const diff = target - Object.values(minutes).reduce((a, b) => a + b, 0)
    minutes.writing = Math.max(2, minutes.writing + diff)
    reasons.push(target < 60 ? `Your daily time is ${target} minutes, so every block is shorter. The writing task is the same; finish it even if it takes longer.` : `Your daily time is ${target} minutes, so every block has more practice time.`)
  }
  let minWords = plan.writing.minWords
  if (mode === 'scaffold') minWords = Math.round(minWords * 0.8)
  if (mode === 'challenge') minWords = Math.round(minWords * 1.2)
  return { plan, mode, modeReason, modeReasonBn, remedialLesson, minutes, reasons, minWords }
}

// ───────────── Block content ─────────────

const GRAMMAR_POOL = () => ALL_LESSONS.filter(l => ['m1', 'm2', 'm7', 'm9', 'm10'].includes(l.moduleId)).flatMap(l => [...l.guided, ...l.test].map(q => ({ q, level: l.level })))
const FIX_TAGS = ['transform', 'runon', 'fragment', 'voice', 'speech', 'conditional', 'relative', 'participle', 'parallel', 'svo', 'conjunction', 'translation', 'redundancy', 'formality']
let _pool: { q: Question; level: LevelNum }[] | null = null
const pool = () => (_pool ??= GRAMMAR_POOL())
export const questionById = (id: string) => pool().find(x => x.q.id === id)?.q ?? ALL_LESSONS.flatMap(l => [...l.guided, ...l.test]).find(q => q.id === id)

export function dueItems(s: UserState, max = 3): Question[] {
  const t = today()
  return Object.entries(s.itemSrs).filter(([, c]) => c.due <= t).sort((a, b) => a[1].due.localeCompare(b[1].due)).slice(0, max).map(([id]) => questionById(id)).filter((q): q is Question => !!q)
}

/** Record a practice answer in the grammar-item spaced-repetition queue. */
export function recordItem(s: UserState, q: Question, ok: boolean) {
  const prev = s.itemSrs[q.id]
  if (!prev && ok) return // only items you have missed (or are reviewing) enter the queue
  const next = reviewCard(prev, ok ? 4 : 0)
  if (ok && next.interval > 60) { delete s.itemSrs[q.id]; return } // mastered: retire
  s.itemSrs[q.id] = next
}

function seeded(n: number) { let h = 2166136261 ^ n; return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296 } }

export interface GrammarContent { lessonId?: string; remedialId?: string; teach: boolean; questions: Question[]; reviewCount: number; adapt?: 'skip-teach' | 'reteach' }

export function grammarContent(s: UserState, sp: SessionPlan): GrammarContent {
  const { plan, mode, remedialLesson } = sp
  const r = seeded(plan.day * 7919)
  const level = (s.program ? Math.max(1, Math.min(6, plan.phase.stage)) : 1) as LevelNum
  const review = dueItems(s, plan.type === 'review' ? 8 : 3)
  const qs: Question[] = []
  let lessonId: string | undefined, teach = false
  let adapt: GrammarContent['adapt'] = undefined
  if (plan.focus && 'lesson' in plan.focus) {
    lessonId = plan.focus.lesson
    const l = lessonById(lessonId)!
    const m = mastery(s, lessonId)
    if (plan.type === 'learn' && m.status === 'mastered') { teach = false; adapt = 'skip-teach'; qs.push(...l.test) }
    else if (plan.type === 'apply' && m.evidence >= 3 && (m.score ?? 100) < 50) { teach = true; adapt = 'reteach'; qs.push(...l.guided, ...l.test) }
    else if (plan.type === 'apply' && (plan.focusDay ?? 1) >= 2) {
      // Extra timed-practice days (M2): fresh items on the lesson's skills, not the same test again.
      const tags = [...new Set([...l.test, ...l.guided].map(q => q.tag).filter(Boolean))] as string[]
      const own = new Set([...l.test, ...l.guided].map(q => q.id))
      const cand = pool().filter(x => x.q.tag && tags.includes(x.q.tag) && !own.has(x.q.id))
      const src = cand.length >= 3 ? cand : pool().filter(x => !own.has(x.q.id) && Math.abs(x.level - l.level) <= 1)
      const used = new Set<string>()
      while (qs.length < 4 && used.size < src.length) { const x = src[Math.floor(r() * src.length)]; if (!used.has(x.q.id)) { used.add(x.q.id); qs.push(x.q) } }
    }
    else { teach = plan.type === 'learn'; qs.push(...(plan.type === 'learn' ? l.guided : l.test)) }
    if (adapt === 'skip-teach') { const hard = pool().filter(x => x.level === Math.min(6, l.level + 1) && x.q.tag && l.test.some(t => t.tag === x.q.tag)); for (let i = 0; i < 2 && hard.length; i++) qs.push(hard[Math.floor(r() * hard.length)].q) }
  } else {
    const tags = plan.focus && 'unit' in plan.focus && plan.focus.unit.tags.length ? plan.focus.unit.tags : Object.entries(s.mistakeTags).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t]) => t)
    const cand = pool().filter(x => x.q.tag && tags.includes(x.q.tag) && Math.abs(x.level - level) <= 2)
    const src = cand.length >= 4 ? cand : pool().filter(x => Math.abs(x.level - level) <= 1)
    const used = new Set<string>()
    while (qs.length < 5 && used.size < src.length) { const x = src[Math.floor(r() * src.length)]; if (!used.has(x.q.id)) { used.add(x.q.id); qs.push(x.q) } }
  }
  if (mode === 'challenge') {
    const hard = pool().filter(x => x.level === Math.min(6, level + 1))
    for (let i = 0; i < 2 && hard.length; i++) qs.push(hard[Math.floor(r() * hard.length)].q)
  }
  const remedial = mode === 'remedial' && remedialLesson ? lessonById(remedialLesson) : undefined
  const all = [...(remedial ? remedial.guided.slice(0, 3) : []), ...qs, ...review.filter(q => !qs.includes(q))]
  return { lessonId, remedialId: remedial?.id, teach, adapt, questions: [...new Map(all.map(q => [q.id, q])).values()], reviewCount: review.length }
}

export interface VocabContent { due: import('../types').VocabWord[]; fresh: import('../types').VocabWord[]; colDue: typeof COLLOCATIONS; colNew: typeof COLLOCATIONS; apply: Question[]; /** Word behind each of the first apply items (M4 evidence). */ applyWords: string[] }
export const colKey = (phrase: string) => 'col:' + phrase

export function vocabContent(s: UserState, sp: SessionPlan): VocabContent {
  const t = today()
  const level = sp.plan.phase.stage
  const nNew = sp.plan.newWords + (sp.mode === 'challenge' ? 1 : 0)
  const colDue = COLLOCATIONS.filter(c => s.vocab[colKey(c.phrase)] && s.vocab[colKey(c.phrase)].due <= t).slice(0, 3)
  const colNew = sp.plan.newCollocations ? COLLOCATIONS.filter(c => !s.vocab[colKey(c.phrase)]).slice(0, sp.plan.newCollocations) : []
  const due = dueWords(s).slice(0, 5), fresh = nNew ? newWords(s, nNew, level) : []
  const applyW = [...fresh, ...due].slice(0, 3)
  return { due, fresh, colDue, colNew, apply: applicationItems(applyW, [...colNew, ...colDue].slice(0, 2)), applyWords: applyW.map(w => w.word) }
}

/** Lab operations practised in each phase (M3). Phase 1 uses the word-order trainer instead; exam phases mix everything. */
export const PHASE_LAB_OPS: Record<string, LabOp[]> = {
  sentence: ['combine', 'clause', 'transform', 'voice', 'expand'],
  paragraph: ['expand', 'precision', 'redundancy', 'compress', 'combine'],
  reading: ['paraphrase', 'compress', 'precision', 'clause'],
  composition: ['formalize', 'paraphrase', 'natural', 'precision', 'expand'],
}
/** The day's lab exercise: phase-appropriate, within reach of the stage, not yet completed if possible. */
export function labForDay(s: UserState, phaseKey: string, stage: number, idx: number) {
  const ops = PHASE_LAB_OPS[phaseKey]
  const all = LAB_EXERCISES.filter(x => !ops || ops.includes(x.op))
  const near = all.filter(x => x.level <= stage + 1)
  const pool = (near.length ? near : all).slice().sort((a, b) => a.level - b.level || a.id.localeCompare(b.id))
  for (let k = 0; k < pool.length; k++) { const x = pool[(idx + k) % pool.length]; if (!s.labDone[x.id]) return x }
  return pool[idx % pool.length]
}

export function transformContent(s: UserState, sp: SessionPlan) {
  const { plan } = sp
  const learnIdx = Math.max(0, plan.day - 1)
  const lvl = plan.phase.stage
  const trs = [...TRANSLATIONS].sort((a, b) => a.level - b.level)
  const fixes = pool().filter(x => x.q.kind === 'fix' && x.q.tag && FIX_TAGS.includes(x.q.tag) && Math.abs(x.level - lvl) <= 2).map(x => x.q)
  const usesTrainer = plan.month <= 2
  return {
    trainer: usesTrainer ? trs.filter(x => x.level <= 2)[learnIdx % trs.filter(x => x.level <= 2).length] : undefined,
    lab: usesTrainer ? undefined : labForDay(s, plan.phase.key, lvl, learnIdx),
    translation: usesTrainer ? trs.filter(x => x.level <= 2)[(learnIdx + 3) % trs.filter(x => x.level <= 2).length] : trs[(learnIdx * 3) % trs.length],
    fixes: [fixes[(learnIdx * 2) % fixes.length], fixes[(learnIdx * 2 + 1) % fixes.length]].filter(Boolean),
  }
}

/** Demonstrated level: from the latest proficiency evidence only (baseline or monthly/final exam). */
export function demonstratedLevel(s: UserState): { level: LevelNum; source: string; sourceBn: string } {
  const m = s.program?.monthly.slice(-1)[0]
  if (m) return { level: m.level, source: m.month === 12 ? 'final examination' : `Month ${m.month} proficiency exam`, sourceBn: m.month === 12 ? 'চূড়ান্ত পরীক্ষা' : `মাস ${m.month}-এর দক্ষতা পরীক্ষা` }
  if (s.assessment) return { level: s.assessment.level, source: 'baseline assessment', sourceBn: 'প্রারম্ভিক মূল্যায়ন' }
  return { level: 1, source: 'not yet assessed', sourceBn: 'এখনও মূল্যায়ন হয়নি' }
}

export const recommendedStartMonth = (level: LevelNum) => ({ 1: 1, 2: 1, 3: 3, 4: 5, 5: 7, 6: 9 } as Record<number, number>)[level] ?? 1

export function blankCard(): CardState { return { ease: 2.5, interval: 0, due: today(), reps: 0, lapses: 0 } }

/** Exam specialization opens after the common foundation (program month 11), or earlier
 *  only if an advanced level has been demonstrated in a monthly exam. */
export function specializationUnlocked(s: UserState) {
  const p = s.program
  if (!p) return false
  if (p.day >= 301) return true
  const last = p.monthly.slice(-1)[0]
  return !!last && last.level >= 5
}

/** Lessons taught in the program up to (and including) a given day, in teaching order. */
export function taughtLessons(s: UserState, uptoDay: number): string[] {
  const cur = curriculumFor(s)
  const start = ((s.program?.startMonth ?? 1) - 1) * 30
  const out: string[] = []
  for (const d of cur.slice(start, Math.max(start, uptoDay))) if (d.focus && 'lesson' in d.focus && !out.includes(d.focus.lesson)) out.push(d.focus.lesson)
  return out
}

/** The single source of truth for "what to study next", used by every screen. */
export function nextLesson(s: UserState): { lessonId: string; reason: string; kind: 'remedial' | 'today' | 'review' | 'next' } | null {
  if (s.program) {
    const sp = sessionPlan(s)
    if (sp.remedialLesson) return { lessonId: sp.remedialLesson, reason: sp.modeReason, kind: 'remedial' }
    if (sp.plan.focus && 'lesson' in sp.plan.focus) return { lessonId: sp.plan.focus.lesson, reason: `Today's ${sp.plan.type === 'learn' ? 'new lesson' : 'practice lesson'} (Day ${sp.plan.day}).`, kind: 'today' }
    const weak = taughtLessons(s, s.program.day).find(id => mastery(s, id).status !== 'mastered')
    if (weak) return { lessonId: weak, reason: 'Taught earlier but not yet mastered.', kind: 'review' }
    const upcoming = curriculumFor(s).slice(s.program.day).find(d => d.focus && 'lesson' in d.focus)
    if (upcoming && upcoming.focus && 'lesson' in upcoming.focus) return { lessonId: upcoming.focus.lesson, reason: `Coming up on Day ${upcoming.day}.`, kind: 'next' }
    return null
  }
  // Before the program starts: the earliest foundation lesson not yet mastered.
  const order = ['m1', 'm2', 'm7', 'm3', 'm4', 'm6', 'm5', 'm8']
  for (const mod of order) for (const l of ALL_LESSONS.filter(x => x.moduleId === mod)) if (mastery(s, l.id).status !== 'mastered') return { lessonId: l.id, reason: 'The earliest foundation lesson you have not yet mastered.', kind: 'next' }
  return null
}

/** Program month in which a lesson is taught (undefined if not part of the plan). */
export function lessonMonth(s: UserState, lessonId: string): number | undefined {
  return curriculumFor(s).find(d => d.focus && 'lesson' in d.focus && d.focus.lesson === lessonId)?.month
}

/** Application exercises: each word used in a real sentence context; each collocation's partner word. */
export function applicationItems(words: import('../types').VocabWord[], cols: typeof COLLOCATIONS): Question[] {
  const out: Question[] = []
  for (const w of words) {
    const stem = w.word.split(' ')[0]
    const re = new RegExp(stem.slice(0, Math.max(4, stem.length - 3)) + "[\\w-]*" + (w.word.includes(' ') ? ' ' + w.word.split(' ').slice(1).join(' ') + "\\w*" : ''), 'i')
    const blank = w.example.replace(re, '_____')
    // Distractors share the word's main part of speech ("verb/noun" → verb); other categories first.
    const main = (p: string) => p.split(/[/ ]/)[0]
    const same = VOCAB.filter(o => o.word !== w.word && !o.rare && main(o.pos) === main(w.pos)).sort((a, b) => a.word.localeCompare(b.word))
    const others = [...same.filter(o => o.cat !== w.cat), ...same.filter(o => o.cat === w.cat), ...VOCAB.filter(o => o.word !== w.word && !o.rare && main(o.pos) !== main(w.pos))].slice(0, 3)
    if (blank !== w.example && others.length === 3) out.push(mcq(`Use it in context: choose the word that fits. "${blank}"`, [w.word, ...others.map(o => o.word)], 0, `"${w.word}" fits: ${w.def}`, `${w.word} = ${w.bn}`, 'word-choice'))
    else out.push(mcq(`Which sentence uses "${w.word}" correctly?`, [w.example, ...others.slice(0, 3).map(o => o.example.replace(new RegExp(o.word.split(' ')[0], 'i'), w.word))], 0, `"${w.word}" means: ${w.def}`, `${w.word} = ${w.bn}`, 'word-choice'))
  }
  for (const c of cols) {
    const [first, ...rest] = c.phrase.split(' ')
    if (!rest.length) continue
    const firsts = [...new Set(COLLOCATIONS.map(x => x.phrase.split(' ')[0]).filter(f => f.toLowerCase() !== first.toLowerCase() && f.length > 2))]
    let h = 0; for (const ch of c.phrase) h = (h * 31 + ch.charCodeAt(0)) >>> 0
    const opts = [first, firsts[h % firsts.length], firsts[(h >> 3) % firsts.length], firsts[(h >> 6) % firsts.length]]
    if (new Set(opts).size < 4) continue
    out.push(mcq(`Collocation: which word naturally completes "___ ${rest.join(' ')}"?`, opts, 0, `The natural partner is "${c.phrase}". Example: ${c.example}`, `${c.phrase} = ${c.bn}`, 'word-choice'))
  }
  return out
}

// ───────────── Evidence-based skill report ─────────────

export interface SkillEvidence { key: string; label: string; labelBn: string; value: number | null; basis: string; need?: string; needBn?: string }

/** Skills reported only when there is enough evidence; each states what it is based on. */
export function evidenceSkills(s: UserState): SkillEvidence[] {
  const since = new Date(); since.setDate(since.getDate() - 28)
  const from = localDate(since)
  const acts = s.activity.filter(a => a.date >= from)
  const answered = acts.reduce((a, d) => a + d.answered, 0), correct = acts.reduce((a, d) => a + d.correct, 0)
  const fb = scoredFeedback(s.feedback).filter(f => f.at.slice(0, 10) >= from)
  const writings = sessionsList(s).filter(r => r.date >= from && r.writing?.text && r.writing.engine !== undefined)
  const texts = [...writings.map(r => r.writing!.text), ...s.docs.filter(d => d.updatedAt.slice(0, 10) >= from).map(d => d.text)].join(' \n ')
  const totalWords = texts.split(/\s+/).filter(Boolean).length
  const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null)
  const cat = (k: string) => fb.map(f => f.categories[k]).filter((x): x is number => typeof x === 'number')
  // Vocabulary usage: studied words and collocations that appear in the learner's own writing.
  const studied = VOCAB.filter(w => s.vocab[w.word])
  const studiedCols = COLLOCATIONS.filter(c => s.vocab[colKey(c.phrase)])
  const lower = texts.toLowerCase()
  const usedWords = studied.filter(w => new RegExp(`\\b${w.word.split(' ')[0].slice(0, Math.max(4, w.word.length - 2)).toLowerCase()}`).test(lower))
  const usedCols = studiedCols.filter(c => lower.includes(c.phrase.toLowerCase()))
  const vocabUse = studied.length + studiedCols.length >= 5 && totalWords >= 150 ? Math.min(100, Math.round(((usedWords.length + usedCols.length) / Math.max(5, (studied.length + studiedCols.length) * 0.5)) * 100)) : null
  const g = cat('grammar'), st = cat('structure'), org = fb.filter(f => f.words >= 80).map(f => Math.round(((f.categories.organization ?? 0) + (f.categories.coherence ?? 0) + (f.categories.cohesion ?? 0)) / 3))
  const ansAcc = answered >= 20 ? Math.round((correct / answered) * 100) : null
  return [
    { key: 'grammar', label: 'Grammar accuracy', labelBn: 'ব্যাকরণের নির্ভুলতা', value: g.length >= 3 ? (ansAcc !== null ? Math.round(avg(g)! * 0.6 + ansAcc * 0.4) : avg(g)) : ansAcc,
      basis: g.length >= 3 ? `${g.length} AI-marked writing sample(s)${ansAcc !== null ? ` and ${answered} practice answers (${ansAcc}% correct)` : ''}, last 28 days` : ansAcc !== null ? `${answered} practice answers only (${ansAcc}% correct), last 28 days; grammar in your own writing needs AI marking` : 'practice answers and AI-marked writing, last 28 days',
      need: g.length < 3 && ansAcc === null ? `${Math.max(0, 20 - answered)} more practice answers` : undefined, needBn: g.length < 3 && ansAcc === null ? `আরও ${Math.max(0, 20 - answered)}টি অনুশীলনের উত্তর` : undefined },
    { key: 'vocab', label: 'Vocabulary usage', labelBn: 'শব্দের ব্যবহার', value: vocabUse,
      basis: `${usedWords.length} of ${studied.length} studied words and ${usedCols.length} of ${studiedCols.length} collocations used in ${totalWords} words of your own writing`, need: vocabUse === null ? (totalWords < 150 ? `${150 - totalWords} more words of writing` : 'at least 5 studied words or collocations') : undefined, needBn: vocabUse === null ? (totalWords < 150 ? `আরও ${150 - totalWords} শব্দের লেখা` : 'অন্তত ৫টি শেখা শব্দ বা কলোকেশন') : undefined },
    { key: 'sentence', label: 'Sentence construction', labelBn: 'বাক্য গঠন', value: st.length >= 3 ? avg(st) : null,
      basis: `sentence control in ${st.length} AI-marked piece(s)`, need: st.length < 3 ? `${3 - st.length} more AI-marked writing sample(s)` : undefined, needBn: st.length < 3 ? `আরও ${3 - st.length}টি AI-মূল্যায়িত লেখা` : undefined },
    { key: 'paragraph', label: 'Paragraph organisation', labelBn: 'অনুচ্ছেদ সংগঠন', value: org.length >= 2 ? avg(org) : null,
      basis: `organisation, coherence and cohesion in ${org.length} AI-marked piece(s) of 80+ words`, need: org.length < 2 ? `${2 - org.length} more AI-marked piece(s) of 80+ words` : undefined, needBn: org.length < 2 ? `৮০+ শব্দের আরও ${2 - org.length}টি AI-মূল্যায়িত লেখা` : undefined },
  ]
}
