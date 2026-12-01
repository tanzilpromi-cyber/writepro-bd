// The 365-day curriculum. Every day is generated deterministically from a structured
// specification: month phases → weekly rhythm → a focus (lesson or practice unit) →
// a stage-appropriate independent writing task. Practice items are drawn from the
// content banks without repetition on first pass; later revisits are spaced review.
import type { LevelNum, Track } from '../types'
import { lessonById } from '../data'
import { CONNECTED_THEMES, INFORMAL_MESSAGES, MONTHLY_WRITING, PARAPHRASE_SOURCES, PRO_SCENARIOS, BN_PASSAGES, SENTENCE_THEMES, WEEKLY_TOPICS } from '../data/program'
import { ESSAY_TOPICS, PARAGRAPH_TOPICS } from '../data/topics'
import { ARGUMENTS, PASSAGES } from '../data/reading'
import { PRECIS_PASSAGES, SENTENCE_MAKING } from '../data/practice'
import { TRACK_LESSONS } from '../data/module9'
import { UNIT_CARDS, type UnitCard } from '../data/unitCards'

export const TOTAL_DAYS = 365

export interface Unit { title: string; objective: string; tags: string[]; writingNeed: string; card?: UnitCard }
export type Focus = { lesson: string; need: string } | { unit: Unit }

export interface Phase { months: [number, number]; title: string; bn: string; stage: LevelNum; writingLabel: string }
export const PHASES: Phase[] = [
  { months: [1, 2], title: 'Foundation', bn: 'ভিত্তি', stage: 1, writingLabel: 'Correct individual sentences' },
  { months: [3, 4], title: 'Sentence Mastery & Natural Expression', bn: 'বাক্যে দক্ষতা ও স্বাভাবিক প্রকাশ', stage: 2, writingLabel: 'Connected sentences' },
  { months: [5, 6], title: 'Paragraphs, Cohesion & Précis', bn: 'অনুচ্ছেদ, সংযুক্তি ও সারাংশ', stage: 3, writingLabel: 'Paragraphs and summaries' },
  { months: [7, 8], title: 'Essays, Argument & Critical Thinking', bn: 'রচনা, যুক্তি ও বিশ্লেষণ', stage: 4, writingLabel: 'Structured essays' },
  { months: [9, 10], title: 'Professional & Formal Writing', bn: 'পেশাগত ও দাপ্তরিক লেখা', stage: 5, writingLabel: 'Formal and analytical writing' },
  { months: [11, 12], title: 'Exam Specialization', bn: 'পরীক্ষাভিত্তিক প্রস্তুতি', stage: 6, writingLabel: 'Timed exam-style writing' },
]
export const phaseOfMonth = (m: number) => PHASES.find(p => m >= p.months[0] && m <= p.months[1])!

const U = (title: string, objective: string, tags: string[], writingNeed: string): Focus => ({ unit: { title, objective, tags, writingNeed, card: UNIT_CARDS[title] } })
const Lz = (lesson: string, need: string): Focus => ({ lesson, need })

/** Twelve foci per month; each is taught on a "learn" day and practised on an "apply" day. */
export const MONTH_FOCI: Record<number, Focus[]> = {
  // Months 1–4 were reordered after the Milestone 2 audit so that prerequisites come first:
  // parts of speech → simple sentences → agreement → tense → articles before compound/complex
  // sentences, and agreement with complex subjects only after relative clauses.
  1: [Lz('m1-l19', 'Label the job of each word in two of your sentences (noun, verb, adjective, adverb).'), Lz('m1-l01', 'Every sentence must follow subject → verb → object order.'), Lz('m1-l03', 'Use only simple sentences, each with one clear subject and verb.'), Lz('m1-l07', 'Use he/she/it/people/everyone as subjects and make every verb agree.'),
    Lz('m2-l01', 'Use the present simple for habits and the past simple for one past event.'), Lz('m1-l20', 'Write two questions and two negative sentences with the correct auxiliary (do/does/did).'), Lz('m1-l21', 'Use there is / there are correctly at least twice, with agreement.'), Lz('m2-l02', 'Use a, an and the correctly; include one general idea with no article.'),
    Lz('m2-l03', 'Use the prepositions in, on and at correctly at least twice each.'), Lz('m7-l01', 'Write the sentences directly in English; check verb position.'), Lz('m1-l04', 'Write at least three compound sentences using and, but or so.'), Lz('m1-l08', 'Keep one main tense; change it only when the time changes.')],
  2: [Lz('m1-l02', 'Write at least one sentence with a clause and one with a phrase.'), Lz('m1-l05', 'Write at least three complex sentences with because, although or when.'), Lz('m1-l16', 'Check that every sentence is complete; no fragments.'), Lz('m1-l17', 'Avoid run-ons: join clauses with a conjunction or a full stop.'),
    Lz('m1-l06', 'Include one compound-complex sentence.'), Lz('m1-l09', 'Write two sentences in the passive voice where the doer is unimportant.'), Lz('m2-l04', 'Use although, despite and however correctly once each.'), Lz('m2-l05', 'Use information, advice and many/much correctly.'),
    Lz('m2-l06', 'Make every pronoun point clearly to one noun.'), Lz('m2-l07', 'Use one comparative and one superlative correctly.'), Lz('m2-l10', 'Use should, must and could to give advice and possibility.'), Lz('m2-l11', 'Punctuate introductory words and lists correctly.')],
  3: [Lz('m2-l12', 'Avoid the common Bangladeshi-English errors from today\'s lesson.'), Lz('m3-l03', 'Write in a formal register: no contractions or slang.'), Lz('m7-l02', 'Translate the Bangla complex structure naturally (no "although…but").'), Lz('m1-l10', 'Report what two people said using indirect speech.'),
    Lz('m1-l11', 'Use first and second conditionals.'), Lz('m1-l12', 'Combine ideas with who, which and where.'), Lz('m1-l13', 'Open two sentences with participial phrases (no dangling modifiers).'), Lz('m1-l14', 'Use parallel structure in at least two lists.'),
    Lz('m1-l15', 'Vary sentence length and openings; no two consecutive sentences start the same way.'), Lz('m2-l08', 'Use gerunds and infinitives correctly after verbs and prepositions.'), Lz('m2-l09', 'Make verbs agree with long, complex subjects.'), Lz('m1-l22', 'Use two noun clauses (that…, whether…, what…) as subjects or objects.')],
  4: [Lz('m3-l01', 'Replace three vague words with precise ones.'), Lz('m3-l02', 'Use at least three natural collocations.'), Lz('m7-l03', 'Translate idioms by meaning.'), Lz('m6-l03', 'Paraphrase without copying four or more consecutive words.'),
    Lz('m1-l18', 'Transform sentences between simple, complex and compound forms.'), Lz('m2-l13', 'Use one cleft sentence and one inversion for emphasis.'), Lz('m7-l04', 'Use formal news-style English.'), Lz('m7-l05', 'Choose a natural English subject instead of copying Bangla structure.'),
    Lz('m6-l05', 'Cut wordy phrases; every word must earn its place.'), Lz('m10-l01', 'Draft directly in English; do not write Bangla first.'), Lz('m10-l02', 'Hedge one claim appropriately (may, tends to, suggests).'), Lz('m10-l03', 'Describe at least two trends accurately (rise by / rise to, sharply, steadily).')],
  5: [Lz('m4-l01', 'Begin with a topic sentence that has a controlling idea.'), Lz('m4-l02', 'Follow the PEEL pattern.'), Lz('m4-l03', 'Explain one cause–effect link and give a specific example.'), Lz('m4-l04', 'Order your ideas by one clear principle.'),
    Lz('m4-l05', 'Make every sentence serve the topic sentence.'), Lz('m4-l06', 'Link sentences with pronouns and "this + noun".'), U('Descriptive Paragraphs', 'Describe a place or institution with precise, organised detail.', ['word-choice'], 'Organise details spatially or from general to specific.'), U('Narrative Paragraphs', 'Tell an event in time order with clear tense control.', ['tense'], 'Use past tenses consistently with time markers.'),
    U('Expository Paragraphs', 'Explain a process or concept clearly.', ['transitions'], 'Use sequence markers (first, then, finally).'), U('Argumentative Paragraphs', 'Make a claim and support it.', ['development'], 'State a claim and support it with a reason and example.'), U('Compare–Contrast Paragraphs', 'Compare two things point by point.', ['comparative', 'transitions'], 'Use whereas, similarly and in contrast.'), U('Cause–Effect Paragraphs', 'Trace causes and effects.', ['transitions'], 'Use as a result, consequently and because of.')],
  6: [Lz('m4-l07', 'End with a concluding sentence that draws an implication.'), Lz('m4-l08', 'Keep perfect unity: one idea only.'), Lz('m4-l09', 'Use at least four different transitions correctly.'), Lz('m4-l10', 'Choose the paragraph type the topic needs.'),
    Lz('m6-l01', 'State the central idea in one sentence first.'), Lz('m6-l02', 'Remove examples, quotations and repetition.'), Lz('m6-l04', 'Keep the author\'s stance and certainty.'), Lz('m6-l06', 'Add a short accurate title.'),
    U('Cohesion Across a Paragraph', 'Build a chain of known-to-new information.', ['transitions'], 'Begin each sentence with information from the previous one.'), U('Summary Under Time Pressure', 'Summarise within a strict word limit.', ['redundancy'], 'Stay within the word limit exactly.'), U('Paragraph Revision', 'Revise a paragraph for unity, cohesion and precision.', [], 'After writing, revise for unity and cohesion.'), U('Integrating Evidence', 'Introduce and explain evidence smoothly.', ['development'], 'Introduce one piece of evidence and explain it.')],
  7: [Lz('m5-l01', 'Identify the topic, task word and scope before writing.'), Lz('m5-l02', 'Brainstorm with PESTLE before outlining.'), Lz('m5-l03', 'Write an arguable, specific thesis.'), Lz('m5-l04', 'Outline intro, three body points and conclusion.'),
    Lz('m5-l05', 'Introduction: background → context → thesis.'), Lz('m5-l06', 'Each body paragraph develops one reason from the thesis.'), Lz('m5-l07', 'Support claims with honest, defensible evidence.'), U('Argumentative Essays', 'Defend a clear position.', ['development'], 'Take a clear position.'),
    U('Analytical Essays', 'Break an issue into factors and judge them.', ['development'], 'Analyse at least two factors and how they interact.'), U('Problem–Solution Essays', 'Define a problem precisely and propose feasible solutions.', ['development'], 'Name who should act and how.'), U('Opinion Essays', 'State and justify a personal view formally.', ['formality'], 'State your view early and justify it.'), U('Compare–Contrast and Cause–Effect Essays', 'Organise comparisons and causal chains at essay length.', ['transitions'], 'Use one organising principle throughout.')],
  8: [Lz('m5-l08', 'Explain every example: say what it proves.'), Lz('m5-l09', 'Present the strongest opposing view and rebut it.'), Lz('m5-l10', 'Conclude by synthesising, not repeating.'), Lz('m5-l11', 'Write bridge sentences between paragraphs.'),
    Lz('m5-l12', 'Avoid repeating words and ideas.'), Lz('m5-l13', 'Keep an objective, measured academic tone.'), Lz('m10-l04', 'Name one assumption behind your own argument.'), Lz('m10-l05', 'Explain the strength and limit of one piece of evidence.'),
    Lz('m10-l06', 'Check your argument for one fallacy (hasty generalisation, false dilemma, weak analogy).'), Lz('m10-l07', 'Name one trade-off explicitly.'), U('Concise Analytical Expression', 'Express complex ideas clearly and briefly.', ['redundancy'], 'Cut 10% of your words in revision.'), Lz('m10-l11', 'Plan for five minutes before writing.')],
  9: [Lz('m8-l01', 'Use the correct formal letter layout.'), Lz('m8-l02', 'State the purpose in the first sentence.'), Lz('m8-l03', 'Write a specific subject line and a clear request.'), Lz('m8-l04', 'Stay courteous but firm.'),
    Lz('m8-l05', 'Use headings: purpose, findings, conclusions, recommendations.'), U('Customer Communication in Banks', 'Write accurate, compliant customer messages.', ['formality'], 'Give reference numbers, actions and deadlines.'), U('Internal Communication', 'Write clear instructions to colleagues.', ['formality'], 'Make the required action unmistakable.'), U('Writing Requests and Follow-ups', 'Request politely and follow up firmly.', ['formality'], 'Include one polite but firm follow-up line.'),
    U('Plain English in Professional Writing', 'Replace fossil phrases with plain English.', ['redundancy', 'formality'], 'Use no outdated phrases (herewith, do the needful).'), U('Data in Reports', 'Report findings objectively with numbers.', ['word-choice'], 'State findings objectively with figures.'), Lz('m10-l08', 'Each recommendation names an action, an owner and a time frame.'), U('Professional Tone Under Pressure', 'Handle complaints and bad news professionally.', ['formality'], 'Deliver bad news clearly and respectfully.')],
  10: [Lz('m8-l06', 'Lead with key findings and recommendations.'), Lz('m8-l07', 'Include all essential facts in a notice.'), Lz('m8-l08', 'Use the memo format: To, From, Date, Subject.'), Lz('m8-l09', 'Write plain, professional English.'),
    U('Summarising Official Documents', 'Summarise circulars and notices accurately for colleagues.', ['precis', 'redundancy'], 'Keep every number, date and condition exact.'), U('Economic and Policy Vocabulary', 'Use economic terms precisely.', ['word-choice'], 'Use three economic terms precisely.'), U('Governance Vocabulary', 'Use governance terms precisely.', ['word-choice'], 'Use three governance terms precisely.'), U('Editorial Translation', 'Translate argument-heavy Bangla into formal English.', ['translation'], 'Preserve the argument, not the ornament.'),
    U('Analytical Responses to Data', 'Interpret simple data in writing.', ['development'], 'Describe a trend and explain one cause.'), Lz('m10-l09', 'End with a clear call to action.'), Lz('m10-l10', 'Proofread for five minutes using your error list.'), U('Integrated Writing Review', 'Combine paragraph, essay and formal skills.', [], 'Apply everything you have learnt this phase.')],
}

/** Months 11–12: track-specific foci (12 per month). */
function examFoci(track: Track, month: 11 | 12): Focus[] {
  const L = (ids: readonly string[]) => ids.map(id => Lz(id, lessonById(id)?.objectives[0] ?? ''))
  const bcs = [...L(TRACK_LESSONS.BCS), U('BCS: Passage-Based Grammar', 'Answer grammar and usage items from a passage.', ['transform', 'sva', 'voice'], 'Write full sentences for every transformation.'), U('BCS: Topical Analysis', 'Analyse contemporary issues with Bangladeshi examples.', ['development'], 'Use one Bangladeshi and one international example.')]
  const bank = [...L(TRACK_LESSONS.Bank), Lz('m10-l12', 'Write a focused, structured answer on a current issue within the time limit.'), U('Bank: Reports Under Time', 'Write concise reports in 20 minutes.', ['formality'], 'Use numbered headings.'), U('Bank: Banking Vocabulary', 'Use banking terms accurately.', ['word-choice'], 'Use three banking terms accurately.'), U('Bank: Customer Letters', 'Write accurate customer letters.', ['formality'], 'Never promise unapproved outcomes.')]
  const iba = [...L(TRACK_LESSONS.IBA), U('IBA: Concise Argument', 'Argue clearly in 200 words.', ['redundancy'], 'Stay within 200 words.'), U('IBA: Letters and Reports', 'Write short formal pieces quickly.', ['formality'], 'Complete within 15 minutes.'), U('IBA: Evaluating Arguments', 'Write short evaluations of arguments.', ['development'], 'Name the conclusion, assumption and missing evidence.')]
  const pool = track === 'BCS' ? [...bcs, ...bcs.slice(0, 2)] : track === 'Bank' ? [...bank, ...bank.slice(0, 2)] : track === 'IBA' ? [...iba, ...iba.slice(0, 3)] : [...L(TRACK_LESSONS.BCS), ...L(TRACK_LESSONS.Bank), ...L(TRACK_LESSONS.IBA)]
  const strategy = [U('Exam Strategy: Time Allocation', 'Divide exam time across tasks deliberately.', [], 'Finish within the time limit.'), U('Exam Strategy: Error Checklist', 'Proofread systematically for your error types.', [], 'Proofread against your personal checklist.'), U('Exam Strategy: Answering the Question Asked', 'Address every part of the task.', [], 'Underline the task words before writing.')]
  const all = [...pool, ...strategy]
  return month === 11 ? all.slice(0, 12) : [...all.slice(12), ...strategy, ...pool].slice(0, 12)
}

export interface WritingTask {
  stage: LevelNum
  kind: 'Sentences' | 'Connected' | 'Paraphrase' | 'Translation' | 'Formal rewrite' | 'Paragraph' | 'Précis' | 'Essay part' | 'Essay' | 'Professional' | 'Evaluation' | 'Exam' | 'Revision'
  prompt: string
  requirement: string
  minWords: number
  maxWords?: number
  minutes: number
  hints: string[]
  source?: string
  sourceLang?: 'bn' | 'en'
  model?: string
  coachKind: 'Free' | 'Paragraph' | 'Essay' | 'Précis' | 'Translation' | 'Letter' | 'Report'
}

export interface DayPlan {
  day: number
  month: number
  week: number
  dow: number
  phase: Phase
  type: 'learn' | 'apply' | 'review' | 'consolidate' | 'exam'
  objective: string
  focus?: Focus
  focusTitle: string
  writing: WritingTask
  reading: { kind: 'passage' | 'argument'; id: string; task: 'questions' | 'summary' | 'evaluate' | 'linking' }
  newWords: number
  newCollocations: number
  mock?: string
}

const monthStart = (m: number) => (m - 1) * 30 + 1
export const monthOfDay = (d: number) => Math.min(12, Math.floor((d - 1) / 30) + 1)
export const lastDayOfMonth = (m: number) => (m === 12 ? TOTAL_DAYS : m * 30)

function focusTitle(f: Focus) { return 'lesson' in f ? (lessonById(f.lesson)?.title ?? f.lesson) : f.unit.title }
function focusNeed(f: Focus) { return 'lesson' in f ? f.need : f.unit.writingNeed }

const DAILY_PASSAGES = PASSAGES.filter(p => !p.examOnly).sort((a, b) => a.level - b.level)
const ARGS = [...ARGUMENTS].sort((a, b) => a.level - b.level)

/** Writing task for a given day. Each pool index is derived from the day, so no task repeats. */
function writingFor(day: number, month: number, dow: number, type: DayPlan['type'], f: Focus | undefined, track: Track, weekIndexInPhase: number, nx: (key: string, len: number) => number): WritingTask {
  const need = f ? focusNeed(f) : ''
  const stage = phaseOfMonth(month).stage
  const k = day - monthStart(phaseOfMonth(month).months[0]) // index within the phase
  if (type === 'exam') { const m = MONTHLY_WRITING[month - 1]; return { stage, kind: 'Exam', prompt: m.prompt, requirement: 'Unseen proficiency task.', minWords: m.minWords, minutes: m.minutes, hints: [], coachKind: m.kind === 'Free' ? 'Free' : m.kind } }
  if (type === 'review') {
    const topic = WEEKLY_TOPICS[(Math.ceil(day / 7) - 1) % WEEKLY_TOPICS.length]
    const spec: Record<number, [string, number, number, WritingTask['coachKind']]> = {
      1: [`Write 6–8 correct, separate sentences about ${topic}. Use this week's grammar.`, 50, 15, 'Free'],
      2: [`Write 8–10 connected sentences about ${topic}. Use at least three linking words.`, 90, 15, 'Paragraph'],
      3: [`Write one well-organised paragraph (130–160 words) on ${topic}.`, 125, 18, 'Paragraph'],
      4: [`Write a short essay (250–300 words) on ${topic}, with an introduction, body and conclusion.`, 240, 25, 'Essay'],
      5: [`Write a formal letter to the editor (150–180 words) about ${topic}.`, 140, 22, 'Letter'],
      6: [`Exam conditions: write a timed answer (300–350 words) on ${topic}. Plan briefly, then write and check.`, 290, 30, 'Essay'],
    }
    const [prompt, minWords, minutes, coachKind] = spec[stage]
    return { stage, kind: 'Exam', prompt: `Weekly writing assessment: ${prompt}`, requirement: 'Assessment conditions: no hints, timed, marked against the course rubric (by AI, or by you when AI is unavailable).', minWords, minutes, hints: [], coachKind }
  }
  if (type === 'consolidate') return { stage, kind: stage >= 4 ? 'Essay' : stage === 3 ? 'Paragraph' : 'Connected', prompt: `Month ${month} consolidation: write on "${CONNECTED_THEMES[(month * 7) % CONNECTED_THEMES.length]}" using as many of this month's skills as you can.`, requirement: 'Show this month\'s structures and vocabulary accurately.', minWords: [0, 50, 80, 120, 220, 170, 280][stage], minutes: 15, hints: ['List three skills from this month before writing.', 'Plan your first and last sentence.', 'Check your personal error list at the end.'], coachKind: stage >= 4 ? 'Essay' : 'Paragraph' }

  if (stage === 1) {
    const theme = SENTENCE_THEMES[nx('theme', SENTENCE_THEMES.length)]
    const n = month === 1 ? 5 : 6
    return { stage, kind: 'Sentences', prompt: `Write ${n} separate sentences about ${theme}.`, requirement: need, minWords: n * 6, minutes: 15, hints: ['Start each sentence with a clear subject (I, my…, the…).', 'Put the verb straight after the subject; time words usually go at the end.', `Example opening: "${theme.startsWith('your') ? 'My' : 'The'} …"`], coachKind: 'Free' }
  }
  if (stage === 2) {
    const r = dow % 4
    if (r === 1) { const th = CONNECTED_THEMES[nx('connected', CONNECTED_THEMES.length)]; return { stage, kind: 'Connected', prompt: `Write 7–9 connected sentences on ${th}.`, requirement: need + ' Link sentences with at least three different connectors.', minWords: 90, minutes: 15, hints: ['Begin with one sentence that states your main point.', 'Use because, however, for example and as a result.', 'End with a sentence that sums up.'], coachKind: 'Paragraph' } }
    if (r === 2) { const src = PARAPHRASE_SOURCES[nx('para', PARAPHRASE_SOURCES.length)]; return { stage, kind: 'Paraphrase', prompt: 'Paraphrase the sentence below in two different ways, then expand it into 4–5 connected sentences of your own.', requirement: need, source: src, sourceLang: 'en', minWords: 70, minutes: 15, hints: ['Change the sentence structure, not just single words.', 'Try making the cause the subject.', 'For the expansion, add a reason and an example.'], coachKind: 'Free' } }
    if (r === 3) { const lo = BN_PASSAGES.filter(p => p.level <= 4); const bp = lo[nx('bnlo', lo.length)]; return { stage, kind: 'Translation', prompt: 'Translate the Bangla passage into natural English, then write two sentences of your own on the same topic.', requirement: need, source: bp.bn, sourceLang: 'bn', model: bp.en, minWords: 40, minutes: 15, hints: ['Read the whole passage first and decide the main tense.', 'Translate meaning, not words; move the verb after the subject.', 'Check articles (a/an/the) at the end.'], coachKind: 'Translation' } }
    const msg = INFORMAL_MESSAGES[nx('informal', INFORMAL_MESSAGES.length)]
    return { stage, kind: 'Formal rewrite', prompt: 'Rewrite this informal message as a short formal email (5–7 sentences), adding any necessary details.', requirement: need, source: msg, sourceLang: 'en', minWords: 70, minutes: 15, hints: ['Start with your purpose: "I am writing to…"', 'Replace slang, abbreviations and contractions.', 'End with a clear, polite request.'], coachKind: 'Letter' }
  }
  if (stage === 3) {
    if (dow === 3 || dow === 6) {
      const idx = nx('precis', DAILY_PASSAGES.length + PRECIS_PASSAGES.length)
      if (idx < DAILY_PASSAGES.length) { const p = DAILY_PASSAGES[idx]; return { stage, kind: 'Précis', prompt: `Summarise "${p.title}" in about one-third of its length, with a title.`, requirement: need, source: p.text, sourceLang: 'en', model: p.summary, minWords: Math.round(p.text.split(/\s+/).length / 4), maxWords: Math.round(p.text.split(/\s+/).length / 2.5), minutes: 15, hints: ['Write the central idea in one sentence first.', 'Remove examples and repetition.', 'Use your own words; do not copy phrases of four or more words.'], coachKind: 'Précis' } }
      const pp = PRECIS_PASSAGES[idx - DAILY_PASSAGES.length]
      return { stage, kind: 'Précis', prompt: `Write a précis of "${pp.title}" in about ${pp.targetWords} words, with a title.`, requirement: need, source: pp.passage, sourceLang: 'en', model: pp.model, minWords: pp.targetWords - 15, maxWords: pp.targetWords + 15, minutes: 15, hints: ['Find the central idea.', 'List 3–4 essential points.', 'Draft from your notes, not from the passage.'], coachKind: 'Précis' }
    }
    const topic = PARAGRAPH_TOPICS[nx('paragraph', PARAGRAPH_TOPICS.length)]
    return { stage, kind: 'Paragraph', prompt: `Write a paragraph (130–170 words) on "${topic}".`, requirement: need, minWords: 120, maxWords: 190, minutes: 15, hints: ['Write a topic sentence with a controlling idea.', 'Explain, give one specific example, then link back.', 'Finish with a sentence that draws an implication.'], coachKind: 'Paragraph' }
  }
  if (stage === 4) {
    // One essay is built across each week: outline → intro → body → counter → conclusion → full draft.
    const topic = ESSAY_TOPICS[weekIndexInPhase % ESSAY_TOPICS.length]
    const parts: [string, number, string][] = [
      ['Write a thesis statement and an outline (introduction, three body points, counterargument, conclusion).', 70, 'Make the thesis arguable and specific.'],
      ['Write the introduction (background → context → thesis).', 90, 'Avoid clichés; open with a specific fact or tension.'],
      ['Write the first body paragraph: one reason, explained, with evidence and a link to the thesis.', 120, 'Topic sentence → explanation → evidence → link.'],
      ['Write the counterargument paragraph: present the strongest opposing view fairly, then rebut it.', 120, 'Use "Critics argue…" then "However…".'],
      ['Write the conclusion: restate, synthesise and end with an implication.', 80, 'No new evidence.'],
      ['Assemble and complete the full essay (about 300 words), improving earlier parts with this week\'s feedback.', 280, 'Add bridge sentences between paragraphs.'],
    ]
    const [p, w, hint] = parts[(dow - 1) % 6]
    return { stage, kind: dow === 6 ? 'Essay' : 'Essay part', prompt: `Essay of the week: "${topic.title}" (${topic.type}). ${p}`, requirement: need, minWords: w, minutes: dow === 6 ? 25 : 15, hints: [hint, topic.angles ? `Angles to consider: ${topic.angles.slice(0, 2).join('; ')}` : 'Brainstorm with PESTLE: political, economic, social, technological, legal, environmental.', 'Use one Bangladeshi example.'], coachKind: 'Essay' }
  }
  if (stage === 5) {
    if (dow === 3) { const a = ARGS[ARGS.length - 1 - nx('evalw', 40)]; return { stage, kind: 'Evaluation', prompt: 'Evaluate this argument in 90–120 words: identify the conclusion, the key assumption, one weakness and the evidence that would strengthen it.', requirement: need, source: a.text, sourceLang: 'en', minWords: 85, minutes: 15, hints: ['Start: "The argument concludes that…"', 'Ask: what must be true for the conclusion to follow?', 'Suggest a comparison or data that would test it.'], coachKind: 'Free' } }
    const sc = PRO_SCENARIOS[nx('pro', PRO_SCENARIOS.length)]
    return { stage, kind: 'Professional', prompt: `${sc.kind}: ${sc.task}`, requirement: need, minWords: sc.kind === 'Notice' ? 70 : sc.kind === 'Executive summary' ? 80 : 130, minutes: 15, hints: ['State the purpose in your first sentence.', 'Give specific details: names, dates, reference numbers.', 'End with the action you need and a deadline.'], coachKind: sc.kind === 'Report' || sc.kind === 'Executive summary' ? 'Report' : 'Letter' }
  }
  // Stage 6: exam-track tasks.
  const t = track === 'Mixed' ? (['BCS', 'Bank', 'IBA'] as const)[k % 3] : track
  const r = (k + dow) % 5
  if (t === 'BCS') {
    if (r === 0) { const p = DAILY_PASSAGES[nx('bcs-sum', DAILY_PASSAGES.length)]; return { stage, kind: 'Exam', prompt: `BCS Part A practice: write a summary of "${p.title}" in your own words within 100 words.`, requirement: need, source: p.text, sourceLang: 'en', model: p.summary, minWords: 60, maxWords: 100, minutes: 15, hints: ['Central idea first.', 'Third person; no examples or opinion.', 'Count your words.'], coachKind: 'Précis' } }
    if (r === 1) { const p = DAILY_PASSAGES[DAILY_PASSAGES.length - 1 - nx('bcs-let', DAILY_PASSAGES.length)]; return { stage, kind: 'Exam', prompt: `BCS Part A practice: write a letter to the editor of an English daily on the issue raised in "${p.title}".`, requirement: need, source: p.text, sourceLang: 'en', minWords: 150, minutes: 20, hints: ['The Editor → subject → request to publish.', 'Problem → impact → 2–3 solutions naming who should act.', '"Yours faithfully".'], coachKind: 'Letter' } }
    if (r === 2) {
      if (nx('bcs-dir', 1000) % 2 === 1) { const p = DAILY_PASSAGES[nx('bcs-eb', DAILY_PASSAGES.length)]; return { stage, kind: 'Exam', prompt: 'BCS Part B practice: translate the English passage into standard Bangla.', requirement: 'Fluent standard Bangla; translate meaning, not words.', source: p.text, sourceLang: 'en', minWords: 40, minutes: 15, hints: ['পুরো অনুচ্ছেদ পড়ে মূলভাব বুঝুন।', 'শব্দে শব্দে নয়, অর্থ অনুবাদ করুন।', 'প্রমিত চলিত বাংলা ব্যবহার করুন।'], coachKind: 'Translation' } }
      const hi = BN_PASSAGES.filter(p => p.level >= 4); const bp = hi[nx('bcs-be', hi.length)]; return { stage, kind: 'Exam', prompt: 'BCS Part B practice: translate into English.', requirement: need, source: bp.bn, sourceLang: 'bn', model: bp.en, minWords: 30, minutes: 15, hints: ['Decide the main tense first.', 'Use standard terms (export earnings, monetary policy).', 'Restructure for natural English.'], coachKind: 'Translation' }
    }
    const pool = ESSAY_TOPICS.filter(x => x.exams.includes('BCS')).slice(12); const topic = pool[nx('bcs-essay', pool.length)]
    return { stage, kind: 'Exam', prompt: r === 3 ? `BCS essay: "${topic.title}". Write a headed outline and the full introduction and first section.` : `BCS essay under time: "${topic.title}". Write as much of the full essay as you can in 25 minutes.`, requirement: need, minWords: r === 3 ? 200 : 350, minutes: r === 3 ? 15 : 25, hints: ['10% planning time: thesis + headings.', 'Each heading = a developed paragraph with an example.', 'Keep 3 minutes to proofread.'], coachKind: 'Essay' }
  }
  if (t === 'Bank') {
    if (r === 0 || r === 3) { const pool = ESSAY_TOPICS.filter(x => x.exams.includes('Bank')).slice(12); const topic = pool[nx('bank-essay', pool.length)]; return { stage, kind: 'Exam', prompt: `Bank exam essay (250–300 words): "${topic.title}".`, requirement: need, minWords: 240, maxWords: 330, minutes: 25, hints: ['Clear thesis in the introduction.', 'Use accurate banking/economic terms.', 'One concrete Bangladeshi example.'], coachKind: 'Essay' } }
    if (r === 1) { const sc = PRO_SCENARIOS[PRO_SCENARIOS.length - 1 - nx('bank-letter', PRO_SCENARIOS.length)]; return { stage, kind: 'Exam', prompt: `Bank exam correspondence (20 minutes): ${sc.task} (Write it as a bank officer, adapting the details.)`, requirement: need, minWords: 130, minutes: 20, hints: ['Purpose first.', 'Never promise unapproved outcomes.', 'Action + deadline + contact.'], coachKind: 'Letter' } }
    // Alternate summaries with focus writing on a current issue (reported in many recent bank written exams).
    if (nx('bank-r2', 1000) % 2 === 1) { const pool = ESSAY_TOPICS.filter(x => !x.exams.includes('Bank')); const topic = pool[nx('bank-focus', pool.length)]; return { stage, kind: 'Exam', prompt: `Bank exam focus writing (200–300 words, 25 minutes): "${topic.title}".`, requirement: need, minWords: 200, maxWords: 320, minutes: 25, hints: ['Position in the first two sentences.', 'Two or three focused points, each with a reason or example.', 'Acknowledge one limitation; end with a practical conclusion.'], coachKind: 'Essay' } }
    const p = DAILY_PASSAGES[nx('bank-sum', DAILY_PASSAGES.length)]
    return { stage, kind: 'Exam', prompt: `Bank exam summary: summarise "${p.title}" in about 60 words.`, requirement: need, source: p.text, sourceLang: 'en', model: p.summary, minWords: 45, maxWords: 75, minutes: 15, hints: ['Central idea first.', 'Accurate, brief, objective.', 'No examples.'], coachKind: 'Précis' }
  }
  if (r === 0 || r === 3) { const pool = ESSAY_TOPICS.filter(x => x.exams.includes('IBA')).slice(8); const topic = pool[nx('iba-essay', pool.length)]; return { stage, kind: 'Exam', prompt: `IBA composition (about 200 words): "${topic.title}" — take a clear position.`, requirement: need, minWords: 180, maxWords: 240, minutes: 20, hints: ['Position in 1–2 sentences.', 'Two reasons with examples.', 'Concede and rebut once.'], coachKind: 'Essay' } }
  if (r === 1) { const start = nx('iba-words', 1000) * 5; const words = [0, 1, 2, 3, 4].map(i => SENTENCE_MAKING[(start + i) % SENTENCE_MAKING.length].word); return { stage, kind: 'Exam', prompt: `IBA sentence making: write one meaningful sentence with each word: ${words.join(', ')}.`, requirement: 'Each sentence must show the meaning through context.', minWords: 50, minutes: 10, hints: ['Check the part of speech of each word.', 'Use a natural collocation.', 'Make the context show the meaning.'], coachKind: 'Free' } }
  const a = ARGS[ARGS.length - 41 - nx('iba-arg', 39)]
  return { stage, kind: 'Exam', prompt: 'IBA critical reasoning in writing: evaluate the argument in 80–100 words.', requirement: need, source: a.text, sourceLang: 'en', minWords: 75, minutes: 12, hints: ['Conclusion → assumption → alternative explanation → evidence needed.'], coachKind: 'Free' }
}

/** Reading-block assignment: one new item every three learning days (level order), then two
 *  deep-reading tasks on it (structure/summary for passages, written evaluation for arguments). */
const READING_SEQ: { kind: 'passage' | 'argument'; id: string; level: number }[] = [
  ...DAILY_PASSAGES.map(p => ({ kind: 'passage' as const, id: p.id, level: p.level })),
  ...ARGS.map(a => ({ kind: 'argument' as const, id: a.id, level: a.level + 0.5 })),
].sort((a, b) => a.level - b.level)
export const READING_SEQUENCE_LENGTH = READING_SEQ.length

function readingFor(learnIndex: number): DayPlan['reading'] {
  const item = READING_SEQ[Math.floor(learnIndex / 3) % READING_SEQ.length]
  const step = learnIndex % 3
  if (step === 0) return { kind: item.kind, id: item.id, task: 'questions' }
  if (item.kind === 'argument') return { kind: item.kind, id: item.id, task: 'evaluate' }
  return { kind: item.kind, id: item.id, task: step === 1 ? 'linking' : 'summary' }
}

const cache = new Map<string, DayPlan[]>()

export function buildCurriculum(track: Track): DayPlan[] {
  if (cache.has(track)) return cache.get(track)!
  const days: DayPlan[] = []
  let learnIndex = 0
  const counters: Record<string, number> = {}
  const nx = (key: string, len: number) => { const i = counters[key] ?? 0; counters[key] = i + 1; return i % len }
  for (let day = 1; day <= TOTAL_DAYS; day++) {
    const month = monthOfDay(day)
    const phase = phaseOfMonth(month)
    const inMonth = day - monthStart(month) + 1
    const last = lastDayOfMonth(month)
    const week = Math.ceil(day / 7)
    const dow = ((inMonth - 1) % 7) + 1
    const foci = month >= 11 ? examFoci(track, month as 11 | 12) : MONTH_FOCI[month]
    const weekIndexInPhase = Math.floor((day - monthStart(phase.months[0])) / 7)
    let type: DayPlan['type']
    let focus: Focus | undefined
    if (day === last) type = 'exam'
    else if (day === last - 1 || (month === 12 && day > 361)) type = 'consolidate'
    else if (dow === 7) type = 'review'
    else {
      const learningOrdinal = Math.floor((inMonth - 1) / 7) * 6 + (dow - 1) // 0..23 (more in month 12)
      focus = foci[Math.floor(learningOrdinal / 2) % foci.length]
      type = learningOrdinal % 2 === 0 ? 'learn' : 'apply'
    }
    const ft = focus ? focusTitle(focus) : type === 'review' ? 'Weekly review' : type === 'exam' ? (day === TOTAL_DAYS ? 'Final proficiency examination' : `Month ${month} proficiency examination`) : `Month ${month} consolidation`
    const objective = focus
      ? (type === 'learn' ? `Learn: ${'lesson' in focus ? lessonById(focus.lesson)?.objectives[0] ?? ft : focus.unit.objective}` : `Apply in writing: ${focusNeed(focus)}`)
      : type === 'review' ? 'Weekly review: spaced review of this week\'s mistakes, then a timed weekly writing assessment.'
      : type === 'exam' ? 'Demonstrate your current writing proficiency on unseen tasks.' : 'Consolidate the month\'s skills before the proficiency exam.'
    const isMockDay = month >= 11 && dow === 6 && type !== 'exam'
    const writing = writingFor(day, month, dow, type, focus, track, weekIndexInPhase, nx)
    const plan: DayPlan = {
      day, month, week, dow, phase, type, objective, focus, focusTitle: ft, writing,
      reading: readingFor(learnIndex),
      newWords: month <= 4 ? (type === 'learn' || type === 'apply' ? 1 : 0) + (dow % 3 === 0 ? 1 : 0) : 0,
      newCollocations: month >= 3 && month <= 10 && (type === 'learn' || type === 'apply') && dow % 2 === 1 ? 1 : 0,
      mock: isMockDay ? (track === 'Bank' ? 'bank-1' : track === 'IBA' ? 'iba-1' : month === 11 ? 'bcs-a' : 'bcs-b') : undefined,
    }
    if (type === 'learn' || type === 'apply') learnIndex++
    days.push(plan)
  }
  cache.set(track, days)
  return days
}

export const monthlyWritingTask = (month: number) => MONTHLY_WRITING[month - 1]
