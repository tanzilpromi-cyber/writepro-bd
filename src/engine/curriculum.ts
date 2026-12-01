// The 365-day curriculum. Every day is generated deterministically from a structured
// specification: eight phases by day range (M2) → monthly exam rhythm → a focus (lesson or
// practice unit) → a phase-appropriate independent writing task, with five explicit parts. Practice items are drawn from the
// content banks without repetition on first pass; later revisits are spaced review.
import type { EssayType, LevelNum, Track } from '../types'
import { DAY_STEPS, stageMinWords } from './composition'
import { lessonById } from '../data'
import { CONNECTED_THEMES, INFORMAL_MESSAGES, MONTHLY_WRITING, PARAPHRASE_SOURCES, PRO_SCENARIOS, BN_PASSAGES, SENTENCE_THEMES, WEEKLY_TOPICS } from '../data/program'
import { ESSAY_TOPICS, PARAGRAPH_TOPICS } from '../data/topics'
import { ARGUMENTS, PASSAGES } from '../data/reading'
import { CRITICAL } from '../data/critical'
import { PRECIS_PASSAGES, SENTENCE_MAKING } from '../data/practice'
import { UNIT_CARDS, type UnitCard } from '../data/unitCards'

export const TOTAL_DAYS = 365

export interface Unit { title: string; objective: string; tags: string[]; writingNeed: string; card?: UnitCard }
/** A focus is taught for `span` learning days: a lesson defaults to 2 (learn + apply), a unit to 1. */
export type Focus = { lesson: string; need: string; span?: number } | { unit: Unit; span?: number }

export type PhaseKey = 'foundations' | 'sentence' | 'paragraph' | 'reading' | 'composition' | 'exam' | 'final'
/** The eight-phase plan (M2). Phase 3, vocabulary and natural expression, runs throughout the year
 *  in the daily vocabulary block, so it has no day range of its own. */
export interface Phase { n: number; key: PhaseKey; days: [number, number]; title: string; bn: string; stage: LevelNum; writingLabel: string }
export const PHASES: Phase[] = [
  { n: 1, key: 'foundations', days: [1, 60], title: 'English Foundations', bn: 'ইংরেজির ভিত্তি', stage: 1, writingLabel: 'Correct sentences to short paragraphs' },
  { n: 2, key: 'sentence', days: [61, 120], title: 'Sentence Mastery', bn: 'বাক্য গঠনে দক্ষতা', stage: 2, writingLabel: 'Accurate, flexible, natural sentences' },
  { n: 4, key: 'paragraph', days: [121, 165], title: 'Paragraph Mastery', bn: 'অনুচ্ছেদ রচনায় দক্ষতা', stage: 3, writingLabel: 'Independent paragraphs (80–200 words)' },
  { n: 5, key: 'reading', days: [166, 205], title: 'Reading and Critical Thinking', bn: 'পঠন ও বিশ্লেষণী চিন্তা', stage: 4, writingLabel: 'Summaries and critical responses' },
  { n: 6, key: 'composition', days: [206, 270], title: 'Advanced Composition', bn: 'উন্নত রচনা', stage: 5, writingLabel: 'Essays, reports and correspondence' },
  { n: 7, key: 'exam', days: [271, 335], title: 'Competitive Examination Excellence', bn: 'প্রতিযোগিতামূলক পরীক্ষার প্রস্তুতি', stage: 6, writingLabel: 'Exam-format timed writing' },
  { n: 8, key: 'final', days: [336, 365], title: 'Final Mastery and Simulation', bn: 'চূড়ান্ত দক্ষতা ও পূর্ণ অনুশীলন পরীক্ষা', stage: 6, writingLabel: 'Full timed simulations' },
]
export const VOCABULARY_PHASE = { n: 3, title: 'Vocabulary and Natural Expression', bn: 'শব্দভান্ডার ও স্বাভাবিক প্রকাশ', note: 'Runs throughout the year in the daily vocabulary block, with spaced review.' }
export const phaseOfDay = (d: number) => PHASES.find(p => d >= p.days[0] && d <= p.days[1]) ?? PHASES[PHASES.length - 1]
/** Phase in force at the start of a month (used for labels such as "next month"). */
export const phaseOfMonth = (m: number) => phaseOfDay((m - 1) * 30 + 1)

const U = (title: string, objective: string, tags: string[], writingNeed: string, span = 1): Focus => ({ unit: { title, objective, tags, writingNeed, card: UNIT_CARDS[title] }, span })
const Lz = (lesson: string, need: string, span = 2): Focus => ({ lesson, need, span })
export const focusSpan = (f: Focus) => f.span ?? ('lesson' in f ? 2 : 1)

const FOUNDATIONS: Focus[] = [
  Lz('m1-l19', 'Label the job of each word in two of your sentences (noun, verb, adjective, adverb).'),
  Lz('m1-l01', 'Every sentence must follow subject → verb → object order.'),
  Lz('m1-l03', 'Use only simple sentences, each with one clear subject and verb.'),
  Lz('m1-l23', 'Start every sentence with a capital letter and end it with a full stop or question mark.'),
  Lz('m1-l07', 'Use he/she/it/people/everyone as subjects and make every verb agree.'),
  Lz('m2-l01', 'Use the present simple for habits and the past simple for one past event.'),
  Lz('m1-l20', 'Write two questions and two negative sentences with the correct auxiliary (do/does/did).'),
  Lz('m1-l21', 'Use there is / there are correctly at least twice, with agreement.'),
  Lz('m2-l14', 'Use regular and irregular plurals correctly (children, people, women).'),
  Lz('m2-l02', 'Use a, an and the correctly; include one general idea with no article.'),
  Lz('m2-l15', 'Use this/these, some/any, much/many and each/every correctly.'),
  U('Sentence Expansion: Adding Detail', 'Grow a five-word sentence by adding when, where, why and how.', ['svo', 'preposition'], 'Expand each basic sentence with at least two details.'),
  Lz('m2-l03', 'Use the prepositions in, on and at correctly at least twice each.'),
  Lz('m2-l06', 'Make every pronoun point clearly to one noun.'),
  Lz('m2-l16', 'Use one adjective and one adverb correctly in each of three sentences.'),
  Lz('m1-l08', 'Keep one main tense; change it only when the time changes.'),
  Lz('m2-l05', 'Use information, advice and many/much correctly.'),
  Lz('m2-l10', 'Use should, must and could to give advice and possibility.'),
  Lz('m1-l04', 'Write at least three compound sentences using and, but or so.'),
  Lz('m2-l04', 'Use because, but, so and although correctly once each.'),
  Lz('m2-l07', 'Use one comparative and one superlative correctly.'),
  Lz('m2-l11', 'Punctuate introductory words and lists correctly.'),
  Lz('m2-l12', 'Avoid the common Bangladeshi-English errors from today\'s lesson.'),
  Lz('m7-l01', 'Write the sentences directly in English; check verb position.'),
  U('First Paragraphs: Connecting Sentences', 'Join five or six correct sentences into one short paragraph on one topic.', ['conjunction', 'pronoun'], 'Write one paragraph of 50–100 words that stays on one topic.'),
]

const SENTENCE: Focus[] = [
  Lz('m1-l02', 'Write at least one sentence with a clause and one with a phrase.'),
  Lz('m1-l05', 'Write at least three complex sentences with because, although or when.'),
  Lz('m1-l16', 'Check that every sentence is complete; no fragments.'),
  Lz('m1-l17', 'Avoid run-ons: join clauses with a conjunction or a full stop.'),
  Lz('m1-l06', 'Include one compound-complex sentence.'),
  Lz('m1-l12', 'Combine ideas with who, which and where.'),
  Lz('m1-l22', 'Use two noun clauses (that…, whether…, what…) as subjects or objects.'),
  Lz('m1-l24', 'Use three adverbial clauses of time, reason and contrast.'),
  Lz('m1-l11', 'Use first and second conditionals.'),
  Lz('m1-l09', 'Write two sentences in the passive voice where the doer is unimportant.'),
  Lz('m1-l10', 'Report what two people said using indirect speech.'),
  Lz('m2-l08', 'Use gerunds and infinitives correctly after verbs and prepositions.'),
  Lz('m1-l13', 'Open two sentences with participial phrases (no dangling modifiers).'),
  Lz('m1-l25', 'Add an appositive to identify or explain one noun.'),
  Lz('m1-l14', 'Use parallel structure in at least two lists.'),
  Lz('m1-l26', 'Combine short sentences into one or two precise sentences.'),
  Lz('m1-l18', 'Transform sentences between simple, complex and compound forms.'),
  Lz('m6-l03', 'Paraphrase without copying four or more consecutive words.'),
  Lz('m6-l05', 'Cut wordy phrases; every word must earn its place.'),
  Lz('m1-l15', 'Vary sentence length and openings; no two consecutive sentences start the same way.'),
  Lz('m2-l09', 'Make verbs agree with long, complex subjects.'),
  Lz('m2-l13', 'Use one cleft sentence and one inversion for emphasis.'),
  Lz('m7-l02', 'Translate the Bangla complex structure naturally (no "although…but").'),
  Lz('m10-l01', 'Draft directly in English; do not write Bangla first.'),
]

const PARAGRAPH: Focus[] = [
  Lz('m4-l01', 'Begin with a topic sentence that has a controlling idea.'),
  Lz('m4-l02', 'Follow the PEEL pattern.'),
  Lz('m4-l03', 'Explain one cause–effect link and give a specific example.'),
  Lz('m3-l01', 'Replace three vague words with precise ones.'),
  Lz('m4-l04', 'Order your ideas by one clear principle.'),
  Lz('m4-l05', 'Make every sentence serve the topic sentence.'),
  Lz('m4-l06', 'Link sentences with pronouns and "this + noun".'),
  U('Cohesion Across a Paragraph', 'Build a chain of known-to-new information.', ['transitions'], 'Begin each sentence with information from the previous one.'),
  Lz('m4-l07', 'End with a concluding sentence that draws an implication.'),
  Lz('m4-l08', 'Keep perfect unity: one idea only.'),
  Lz('m3-l02', 'Use at least three natural collocations.'),
  Lz('m4-l09', 'Use at least four different transitions correctly.'),
  Lz('m4-l10', 'Choose the paragraph type the topic needs.'),
  U('Descriptive Paragraphs', 'Describe a place or institution with precise, organised detail.', ['word-choice'], 'Organise details spatially or from general to specific.'),
  U('Narrative Paragraphs', 'Tell an event in time order with clear tense control.', ['tense'], 'Use past tenses consistently with time markers.'),
  U('Expository Paragraphs', 'Explain a process or concept clearly.', ['transitions'], 'Use sequence markers (first, then, finally).'),
  U('Argumentative Paragraphs', 'Make a claim and support it.', ['development'], 'State a claim and support it with a reason and example.'),
  U('Compare–Contrast Paragraphs', 'Compare two things point by point.', ['comparative', 'transitions'], 'Use whereas, similarly and in contrast.'),
  U('Cause–Effect Paragraphs', 'Trace causes and effects.', ['transitions'], 'Use as a result, consequently and because of.'),
  U('Problem–Solution Paragraphs', 'Define a problem precisely and propose a workable solution.', ['development', 'modal'], 'Name the problem, its cause, a solution and who should act.'),
  Lz('m3-l03', 'Write in a formal register: no contractions or slang.'),
  Lz('m7-l05', 'Choose a natural English subject instead of copying Bangla structure.'),
  U('Paragraph Expansion and Compression', 'Develop a thin paragraph and shorten a wordy one without losing meaning.', ['redundancy', 'development'], 'Expand one paragraph to about 180 words, or compress one to about half.'),
]

const READING: Focus[] = [
  U('Reading Strategy: Skimming and Scanning', 'Read for the gist first, then find specific information quickly.', ['reading'], 'State the gist in one sentence before answering anything.'),
  Lz('m6-l01', 'State the central idea in one sentence first.'),
  Lz('m10-l13', 'Draw one inference and quote the words that support it.'),
  Lz('m10-l14', 'Name the author\'s purpose and tone, with evidence from the text.'),
  Lz('m10-l15', 'Label two statements as fact, opinion or claim and explain why.'),
  Lz('m10-l16', 'Identify the conclusion, the reasons and the evidence of an argument.'),
  Lz('m10-l04', 'Name one assumption behind the argument.'),
  Lz('m10-l05', 'Explain the strength and limit of one piece of evidence.'),
  Lz('m10-l06', 'Identify one fallacy (hasty generalisation, false dilemma, weak analogy).'),
  U('Comparing Two Viewpoints', 'Compare how two writers treat the same issue.', ['development', 'comparative'], 'State where the two views agree and where they differ.'),
  Lz('m10-l02', 'Hedge one claim appropriately (may, tends to, suggests).'),
  Lz('m10-l03', 'Describe at least two trends accurately (rise by / rise to, sharply, steadily).'),
  U('Analytical Responses to Data', 'Interpret simple data in writing.', ['development'], 'Describe a trend and explain one cause cautiously.'),
  U('Critical Reading of News Reports', 'Separate what a report shows from what it implies.', ['reading'], 'List what is reported, what is claimed and what is missing.'),
  Lz('m6-l02', 'Remove examples, quotations and repetition.'),
  Lz('m6-l04', 'Keep the author\'s stance and certainty.'),
  Lz('m6-l06', 'Add a short accurate title.'),
  U('Summary Under Time Pressure', 'Summarise within a strict word limit.', ['redundancy'], 'Stay within the word limit exactly.'),
  U('Integrating Evidence', 'Introduce and explain evidence smoothly.', ['development'], 'Introduce one piece of evidence and explain it.'),
  U('Summarising Official Documents', 'Summarise circulars and notices accurately for colleagues.', ['precis', 'redundancy'], 'Keep every number, date and condition exact.'),
]

const COMPOSITION: Focus[] = [
  U('The Complete Writing Process', 'Move through brainstorm, outline, draft, evaluate, revise and proofread.', ['essay'], 'Keep your plan and your draft; revise one paragraph after evaluating it.'),
  Lz('m5-l01', 'Identify the topic, task word and scope before writing.'),
  Lz('m5-l02', 'Brainstorm with PESTLE before outlining.'),
  Lz('m5-l03', 'Write an arguable, specific thesis.'),
  Lz('m5-l04', 'Outline intro, three body points and conclusion.'),
  Lz('m5-l05', 'Introduction: background → context → thesis.'),
  Lz('m5-l06', 'Each body paragraph develops one reason from the thesis.'),
  Lz('m5-l07', 'Support claims with honest, defensible evidence.'),
  Lz('m5-l08', 'Explain every example: say what it proves.'),
  Lz('m5-l09', 'Present the strongest opposing view and rebut it.'),
  Lz('m5-l10', 'Conclude by synthesising, not repeating.'),
  Lz('m5-l11', 'Write bridge sentences between paragraphs.'),
  Lz('m5-l12', 'Avoid repeating words and ideas.'),
  Lz('m5-l13', 'Keep an objective, measured academic tone.'),
  U('Argumentative Essays', 'Defend a clear position.', ['development'], 'Take a clear position.'),
  U('Analytical Essays', 'Break an issue into factors and judge them.', ['development'], 'Analyse at least two factors and how they interact.'),
  U('Problem–Solution Essays', 'Define a problem precisely and propose feasible solutions.', ['development'], 'Name who should act and how.'),
  U('Opinion Essays', 'State and justify a personal view formally.', ['formality'], 'State your view early and justify it.'),
  U('Compare–Contrast and Cause–Effect Essays', 'Organise comparisons and causal chains at essay length.', ['transitions'], 'Use one organising principle throughout.'),
  U('Discursive Essays', 'Present several sides of an issue fairly before judging.', ['development', 'transitions'], 'Give each side a fair paragraph, then judge.'),
  U('Descriptive and Narrative Essays', 'Write vivid, well-organised descriptive and narrative essays.', ['tense', 'word-choice'], 'Keep one organising principle: place, time or impression.'),
  Lz('m10-l07', 'Name one trade-off explicitly.'),
  U('Academic Writing Conventions', 'Use cautious claims, reporting verbs and fair use of sources.', ['formality', 'hedge'], 'Use one reporting verb and one hedged claim.'),
  Lz('m8-l01', 'Use the correct formal letter layout.'),
  Lz('m8-l03', 'Write a specific subject line and a clear request.'),
  Lz('m8-l05', 'Use headings: purpose, findings, conclusions, recommendations.'),
  Lz('m8-l06', 'Lead with key findings and recommendations.'),
  Lz('m10-l08', 'Each recommendation names an action, an owner and a time frame.'),
  Lz('m8-l09', 'Write plain, professional English.'),
  U('Professional Tone Under Pressure', 'Handle complaints and bad news professionally.', ['formality'], 'Deliver bad news clearly and respectfully.'),
]

const BRIEFINGS: Focus[] = [
  U('Topic Briefing: Economy and Development', 'Analyse economic issues with accurate terms and balanced arguments.', ['word-choice', 'development'], 'Use two economic terms precisely and give one Bangladeshi example.'),
  U('Topic Briefing: Governance and Public Administration', 'Discuss governance issues through mechanisms, not slogans.', ['word-choice', 'development'], 'Connect each governance term to a concrete mechanism.'),
  U('Topic Briefing: Climate and Environment', 'Write about climate and environment with precise causes, effects and responses.', ['development'], 'Separate mitigation from adaptation.'),
  U('Topic Briefing: Technology and Society', 'Weigh the benefits and risks of technology fairly.', ['development'], 'Name who benefits and who is left out.'),
  U('Topic Briefing: Education, Youth and Employment', 'Analyse education and employment issues with clear causes and remedies.', ['development'], 'Link one cause to one feasible remedy.'),
  U('Topic Briefing: Bangladesh and the World', 'Discuss trade, migration and international relations with care.', ['development', 'formality'], 'Use neutral, accurate language about other countries.'),
]
const PRACTICE = (n: number) => Array.from({ length: n }, () => U('Timed Practice and Error Review', 'Write an exam-format answer under time, then correct it against your error list.', [], 'Finish within the time and correct three of your own errors.'))
const ECON = U('Economic and Policy Vocabulary', 'Use economic terms precisely.', ['word-choice'], 'Use three economic terms precisely.')
const GOV = U('Governance Vocabulary', 'Use governance terms precisely.', ['word-choice'], 'Use three governance terms precisely.')
const PLAIN = U('Plain English in Professional Writing', 'Replace fossil phrases with plain English.', ['redundancy', 'formality'], 'Use no outdated phrases (herewith, do the needful).')
const DATA = U('Data in Reports', 'Report findings objectively with numbers.', ['word-choice'], 'State findings objectively with figures.')
const REQUESTS = U('Writing Requests and Follow-ups', 'Request politely and follow up firmly.', ['formality'], 'Include one polite but firm follow-up line.')
const INTERNAL = U('Internal Communication', 'Write clear instructions to colleagues.', ['formality'], 'Make the required action unmistakable.')
const L1 = (id: string, need: string, span = 2) => Lz(id, need, span)

/** Phase 7 pathways. Track lessons get extra timed-practice days (span 4–5). */
export function trackFoci(track: Track): Focus[] {
  if (track === 'BCS') return [
    L1('m9-l01', 'Answer thematic questions in your own words with evidence from the passage.', 4), U('BCS: Passage-Based Grammar', 'Answer grammar and usage items from a passage.', ['transform', 'sva', 'voice'], 'Write full sentences for every transformation.'),
    L1('m9-l02', 'Summarise within 100 words in the third person.', 4), L1('m9-l03', 'Write a letter to the editor linked to the passage\'s theme.', 4),
    L1('m9-l04', 'Write an analytical essay on a contemporary issue within the word limit.', 5), U('BCS: Topical Analysis', 'Analyse contemporary issues with Bangladeshi examples.', ['development'], 'Use one Bangladeshi and one international example.'),
    L1('m9-l05', 'Translate both ways: natural English and fluent standard Bangla.', 4), L1('m7-l03', 'Translate idioms by meaning.'), L1('m7-l04', 'Translate formal and news Bangla accurately.'), U('Editorial Translation', 'Translate argument-heavy Bangla into formal English.', ['translation'], 'Preserve the argument, not the ornament.'),
    ...BRIEFINGS, ECON, GOV, L1('m8-l07', 'Include all essential facts in a notice.'), L1('m8-l08', 'Use the memo format: To, From, Date, Subject.'), L1('m8-l02', 'State the purpose of an application in the first sentence.'), L1('m8-l04', 'Write a complaint or reply that is courteous but firm.'), L1('m10-l09', 'End with a clear call to action.'),
    PLAIN, INTERNAL, REQUESTS, U('BCS: Planning the Full Paper', 'Plan your time and answer order across the whole paper.', [], 'Write a time plan before you start and keep to it.'), U('BCS: Common Mistakes in Answer Scripts', 'Avoid the errors that cost marks most often in BCS scripts.', ['article', 'sva', 'tense'], 'Check your answer for the five listed mistakes.'),
    ...PRACTICE(2),
  ]
  if (track === 'Bank') return [
    L1('m9-l06', 'Write a bank-exam essay with accurate economic and banking content.', 5), L1('m10-l12', 'Write a focused, structured answer on a current issue within the time limit.', 5),
    L1('m9-l07', 'Write accurate banking correspondence and short reports.', 4), U('Bank: Customer Letters', 'Write accurate customer letters.', ['formality'], 'Never promise unapproved outcomes.'), U('Customer Communication in Banks', 'Write accurate, compliant customer messages.', ['formality'], 'Give reference numbers, actions and deadlines.'),
    U('Bank: Reports Under Time', 'Write concise reports in 20 minutes.', ['formality'], 'Use numbered headings.'), L1('m9-l08', 'Correct sentences systematically: subject–verb, tense, prepositions.', 4), L1('m9-l09', 'Summarise briefly and choose word meanings from context.', 4),
    U('Bank: Banking Vocabulary', 'Use banking terms accurately.', ['word-choice'], 'Use three banking terms accurately.'), ECON, ...BRIEFINGS, GOV,
    L1('m8-l02', 'State the purpose of an application in the first sentence.'), L1('m8-l04', 'Write a complaint or reply that is courteous but firm.'), L1('m8-l07', 'Include all essential facts in a notice.'), L1('m8-l08', 'Use the memo format: To, From, Date, Subject.'), L1('m10-l09', 'End with a clear call to action.'),
    PLAIN, DATA, REQUESTS, INTERNAL, ...PRACTICE(5),
  ]
  if (track === 'IBA') return [
    U('IBA: Reading Comprehension Strategy', 'Answer comprehension questions accurately and quickly.', ['reading'], 'Find the line that supports every answer.', 2), L1('m9-l10', 'Write a clear, concise composition with a position in the first sentence.', 5),
    U('IBA: Sentence Correction Patterns', 'Recognise the error patterns most often tested.', ['sva', 'parallel', 'pronoun', 'modal'], 'Name the rule behind each correction.', 2), L1('m9-l11', 'Write sentences that show a word\'s meaning through context.', 4),
    U('IBA: Vocabulary in Context and Analogies', 'Work out meanings from context and see word relationships.', ['word-choice'], 'Explain each choice in one clause.', 2), L1('m9-l12', 'Evaluate arguments: conclusion, assumption, alternative explanation.', 5),
    U('IBA: Concise Argument', 'Argue clearly in 200 words.', ['redundancy'], 'Stay within 200 words.', 2), U('IBA: Evaluating Arguments', 'Write short evaluations of arguments.', ['development'], 'Name the conclusion, assumption and missing evidence.', 2), U('IBA: Letters and Reports', 'Write short formal pieces quickly.', ['formality'], 'Complete within 15 minutes.', 2),
    L1('m9-l08', 'Correct sentences systematically: subject–verb, tense, prepositions.', 3), L1('m9-l09', 'Summarise briefly and choose word meanings from context.', 3),
    ...BRIEFINGS, ECON, GOV, L1('m8-l02', 'State the purpose of an application in the first sentence.'), L1('m8-l04', 'Write a complaint or reply that is courteous but firm.'), L1('m10-l09', 'End with a clear call to action.'),
    PLAIN, DATA, REQUESTS, ...PRACTICE(4),
  ]
  return [
    L1('m9-l01', 'Answer thematic questions in your own words.'), L1('m9-l02', 'Summarise within 100 words.'), L1('m9-l03', 'Write a letter to the editor.'), L1('m9-l04', 'Write an analytical essay within the word limit.', 3), L1('m9-l05', 'Translate both ways naturally.'),
    L1('m9-l06', 'Write a bank-exam essay.', 3), L1('m9-l07', 'Write banking correspondence.'), L1('m10-l12', 'Write focused answers on current issues.', 3), L1('m9-l08', 'Correct sentences systematically.'), L1('m9-l09', 'Summarise briefly and use context for meaning.'),
    L1('m9-l10', 'Write a concise composition.', 3), L1('m9-l11', 'Make sentences that show meaning.'), L1('m9-l12', 'Evaluate arguments in writing.', 3),
    ...BRIEFINGS, ECON, GOV, L1('m7-l04', 'Translate formal and news Bangla accurately.'), L1('m8-l02', 'State the purpose in the first sentence.'), L1('m8-l07', 'Include all essential facts in a notice.'), PLAIN, DATA,
    U('BCS: Topical Analysis', 'Analyse contemporary issues with Bangladeshi examples.', ['development'], 'Use one Bangladeshi and one international example.'), ...PRACTICE(5),
  ]
}

const FINAL: Focus[] = [
  Lz('m10-l11', 'Plan for five minutes before writing.'),
  U('Exam Strategy: Time Allocation', 'Divide exam time across tasks deliberately.', [], 'Finish within the time limit.'),
  U('Full Simulation and Debrief', 'Sit a full paper under exam conditions and analyse the result.', [], 'Complete every task within the time; then list your three costliest errors.', 4),
  Lz('m10-l10', 'Proofread for five minutes using your error list.'),
  U('Exam Strategy: Error Checklist', 'Proofread systematically for your error types.', [], 'Proofread against your personal checklist.'),
  U('Personal Weakness Elimination', 'Target your most frequent error types until they disappear from your writing.', [], 'Write a piece with zero errors of your top two types.', 3),
  U('Exam Strategy: Answering the Question Asked', 'Address every part of the task.', [], 'Underline the task words before writing.'),
  U('Advanced Essay Challenge', 'Write an essay on an unfamiliar, demanding topic with nuance and control.', ['development'], 'Take a nuanced position and handle one trade-off.', 3),
  U('Précis and Translation Under Exam Conditions', 'Summarise and translate accurately under time.', ['precis', 'translation'], 'Stay within the word limit; keep the meaning exact.', 2),
  U('Concise Analytical Expression', 'Express complex ideas clearly and briefly.', ['redundancy'], 'Cut 10% of your words in revision.'),
  U('Integrated Writing Review', 'Combine paragraph, essay and formal skills.', [], 'Apply everything you have learnt this year.', 2),
]

/** Ordered foci for each phase; a phase's learning days take them in order, `span` days each. */
export function phaseFoci(key: PhaseKey, track: Track): Focus[] {
  return key === 'foundations' ? FOUNDATIONS : key === 'sentence' ? SENTENCE : key === 'paragraph' ? PARAGRAPH : key === 'reading' ? READING : key === 'composition' ? COMPOSITION : key === 'exam' ? trackFoci(track) : FINAL
}
/** Filler for any learning days left after a phase's foci (kept small and tested). */
export const PHASE_FILLER = (key: PhaseKey) => U(`Phase Review: ${PHASES.find(p => p.key === key)!.title}`, 'Apply this phase\'s skills to a new task and fix your recurring errors.', [], 'Use at least three skills from this phase and check your error list.')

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
  /** M6: this day is one step of a process composition (topic, composition week, weekday step 1–6). */
  composition?: { topicId: string; week: number; day: number }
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
  /** 0 = first day of the focus (learn); 1 = apply; 2+ = extra timed-practice days. */
  focusDay?: number
  focusTitle: string
  writing: WritingTask
  reading: { kind: 'passage' | 'argument' | 'critical'; id: string; task: 'questions' | 'summary' | 'evaluate' | 'linking' | 'response' }
  newWords: number
  newCollocations: number
  mock?: string
  parts: DayParts
}

const monthStart = (m: number) => (m - 1) * 30 + 1
export const monthOfDay = (d: number) => Math.min(12, Math.floor((d - 1) / 30) + 1)
export const lastDayOfMonth = (m: number) => (m === 12 ? TOTAL_DAYS : m * 30)

function focusTitle(f: Focus) { return 'lesson' in f ? (lessonById(f.lesson)?.title ?? f.lesson) : f.unit.title }
function focusNeed(f: Focus) { return 'lesson' in f ? f.need : f.unit.writingNeed }

const DAILY_PASSAGES = PASSAGES.filter(p => !p.examOnly).sort((a, b) => a.level - b.level)
const ARGS = [...ARGUMENTS].sort((a, b) => a.level - b.level)

/** The five parts every day must have (M2): what it is for, how it teaches, guided practice,
 *  independent writing, and how performance is assessed. */
export interface DayParts { objective: string; teaching: string; guided: string; independent: string; assessment: string }

/** Writing task for a given day. Pools are consumed through counters, so tasks do not repeat. */
function writingFor(day: number, month: number, dow: number, type: DayPlan['type'], f: Focus | undefined, track: Track, phase: Phase, weekIndexInPhase: number, nx: (key: string, len: number) => number): WritingTask {
  const need = f ? focusNeed(f) : ''
  const stage = phase.stage
  const k = day - phase.days[0] // index within the phase
  if (type === 'exam') { const m = MONTHLY_WRITING[month - 1]; return { stage, kind: 'Exam', prompt: m.prompt, requirement: 'Unseen proficiency task.', minWords: m.minWords, minutes: m.minutes, hints: [], coachKind: m.kind === 'Free' ? 'Free' : m.kind } }
  if (type === 'review') {
    const topic = WEEKLY_TOPICS[(Math.ceil(day / 7) - 1) % WEEKLY_TOPICS.length]
    const spec: Record<PhaseKey, [string, number, number, WritingTask['coachKind']]> = {
      foundations: day <= 28 ? [`Write 6–8 correct, separate sentences about ${topic}. Use this week's grammar.`, 50, 15, 'Free'] : [`Write one paragraph of 60–90 words about ${topic}, with a clear first sentence.`, 55, 15, 'Paragraph'],
      sentence: [`Write 8–10 connected sentences about ${topic}. Use at least three linking words and one complex sentence.`, 90, 15, 'Paragraph'],
      paragraph: [`Write one well-organised paragraph (130–180 words) on ${topic}.`, 125, 18, 'Paragraph'],
      reading: [`Write a critical response (150–180 words) on ${topic}: state the issue, evaluate one common argument about it, and reach a reasoned conclusion.`, 145, 20, 'Essay'],
      composition: [`Write a short essay (250–300 words) on ${topic}, with an introduction, body and conclusion.`, 240, 25, 'Essay'],
      exam: [`Exam conditions: write a timed answer (300–350 words) on ${topic}. Plan briefly, then write and check.`, 290, 30, 'Essay'],
      final: [`Exam conditions: write a timed answer (300–350 words) on ${topic}. Plan briefly, then write and check.`, 290, 30, 'Essay'],
    }
    const [prompt, minWords, minutes, coachKind] = spec[phase.key]
    return { stage, kind: 'Exam', prompt: `Weekly writing assessment: ${prompt}`, requirement: 'Assessment conditions: no hints, timed, marked against the course rubric (by AI, or by you when AI is unavailable).', minWords, minutes, hints: [], coachKind }
  }
  if (type === 'consolidate') return { stage, kind: stage >= 4 ? 'Essay' : stage === 3 ? 'Paragraph' : 'Connected', prompt: `Month ${month} consolidation: write on "${CONNECTED_THEMES[(month * 7) % CONNECTED_THEMES.length]}" using as many of this month's skills as you can.`, requirement: 'Show this month\'s structures and vocabulary accurately.', minWords: [0, 50, 80, 120, 220, 170, 280][stage], minutes: 15, hints: ['List three skills from this month before writing.', 'Plan your first and last sentence.', 'Check your personal error list at the end.'], coachKind: stage >= 4 ? 'Essay' : 'Paragraph' }

  if (phase.key === 'foundations') {
    // Five-word sentences → sentence expansion → connected sentences → 50–100-word paragraphs.
    const theme = SENTENCE_THEMES[nx('theme', SENTENCE_THEMES.length)]
    if (k < 14) return { stage, kind: 'Sentences', prompt: `Write 5 separate sentences about ${theme}. Each sentence must have at least five words.`, requirement: need, minWords: 25, minutes: 15, hints: ['Start each sentence with a clear subject (I, my…, the…).', 'Put the verb straight after the subject; time words usually go at the end.', `Example opening: "${theme.startsWith('your') ? 'My' : 'The'} …"`], coachKind: 'Free' }
    if (k < 28) return { stage, kind: 'Sentences', prompt: `Sentence expansion: write 3 short sentences (about five words each) about ${theme}. Then expand each one by adding when, where, why or how.`, requirement: need, minWords: 45, minutes: 15, hints: ['Write the short sentence first: "My father works hard."', 'Add one detail at a time: "…in a garment factory in Gazipur."', 'Add a reason with because: "…because he supports our family."'], coachKind: 'Free' }
    if (k < 42) return { stage, kind: 'Connected', prompt: `Write 5–6 connected sentences about ${theme}. Join some of them with and, but, so or because.`, requirement: need, minWords: 50, minutes: 15, hints: ['Start with one sentence that says what you will write about.', 'Use "because" for a reason and "so" for a result.', 'Check that every sentence has a subject and a verb.'], coachKind: 'Paragraph' }
    return { stage, kind: 'Paragraph', prompt: `Write one paragraph of 60–90 words about ${theme}: a first sentence that states the main point, then 4–5 sentences that support it.`, requirement: need, minWords: 55, maxWords: 110, minutes: 15, hints: ['First sentence = your main point.', 'Each next sentence adds a reason, a detail or an example.', 'Stay on one topic.'], coachKind: 'Paragraph' }
  }
  if (phase.key === 'sentence') {
    const r = dow % 4
    if (r === 1) { const th = CONNECTED_THEMES[nx('connected', CONNECTED_THEMES.length)]; return { stage, kind: 'Connected', prompt: `Write 7–9 connected sentences on ${th}.`, requirement: need + ' Link sentences with at least three different connectors.', minWords: 90, minutes: 15, hints: ['Begin with one sentence that states your main point.', 'Use because, however, for example and as a result.', 'End with a sentence that sums up.'], coachKind: 'Paragraph' } }
    if (r === 2) { const src = PARAPHRASE_SOURCES[nx('para', PARAPHRASE_SOURCES.length)]; return { stage, kind: 'Paraphrase', prompt: 'Paraphrase the sentence below in two different ways, then expand it into 4–5 connected sentences of your own.', requirement: need, source: src, sourceLang: 'en', minWords: 70, minutes: 15, hints: ['Change the sentence structure, not just single words.', 'Try making the cause the subject.', 'For the expansion, add a reason and an example.'], coachKind: 'Free' } }
    if (r === 3) { const lo = BN_PASSAGES.filter(p => p.level <= 4); const bp = lo[nx('bnlo', lo.length)]; return { stage, kind: 'Translation', prompt: 'Translate the Bangla passage into natural English, then write two sentences of your own on the same topic.', requirement: need, source: bp.bn, sourceLang: 'bn', model: bp.en, minWords: 40, minutes: 15, hints: ['Read the whole passage first and decide the main tense.', 'Translate meaning, not words; move the verb after the subject.', 'Check articles (a/an/the) at the end.'], coachKind: 'Translation' } }
    const msg = INFORMAL_MESSAGES[nx('informal', INFORMAL_MESSAGES.length)]
    return { stage, kind: 'Formal rewrite', prompt: 'Rewrite this informal message as a short formal email (5–7 sentences), adding any necessary details.', requirement: need, source: msg, sourceLang: 'en', minWords: 70, minutes: 15, hints: ['Start with your purpose: "I am writing to…"', 'Replace slang, abbreviations and contractions.', 'End with a clear, polite request.'], coachKind: 'Letter' }
  }
  if (phase.key === 'paragraph') {
    // Paragraph length grows from about 80 to about 180–200 words across the phase.
    const target = 80 + Math.round((k / (phase.days[1] - phase.days[0])) * 100)
    if (dow === 6) {
      const p = DAILY_PASSAGES[nx('precis', DAILY_PASSAGES.length)]
      return { stage, kind: 'Précis', prompt: `Paragraph compression: rewrite "${p.title}" as one paragraph of about half its length, keeping every main point.`, requirement: need, source: p.text, sourceLang: 'en', model: p.summary, minWords: Math.round(p.text.split(/\s+/).length / 3), maxWords: Math.round(p.text.split(/\s+/).length / 1.8), minutes: 15, hints: ['Find the main point of each sentence.', 'Remove examples and repetition first.', 'Use your own words.'], coachKind: 'Précis' }
    }
    const topic = PARAGRAPH_TOPICS[nx('paragraph', PARAGRAPH_TOPICS.length)]
    if (dow === 3) return { stage, kind: 'Paragraph', prompt: `Paragraph expansion: write one sentence that states your point about "${topic}". Then develop it into a paragraph of about ${target + 20} words with an explanation, a specific example and a link back.`, requirement: need, minWords: target, maxWords: target + 70, minutes: 15, hints: ['Point → explain (why/how) → example → link.', 'Make the example specific: a place, a group or a situation.', 'Do not repeat the topic sentence in other words.'], coachKind: 'Paragraph' }
    return { stage, kind: 'Paragraph', prompt: `Write a paragraph of about ${target}–${target + 40} words on "${topic}".`, requirement: need, minWords: target - 10, maxWords: target + 60, minutes: 15, hints: ['Write a topic sentence with a controlling idea.', 'Explain, give one specific example, then link back.', 'Finish with a sentence that draws an implication.'], coachKind: 'Paragraph' }
  }
  if (phase.key === 'reading') {
    if (dow === 1 || dow === 4) {
      const idx = nx('precis', DAILY_PASSAGES.length + PRECIS_PASSAGES.length)
      if (idx < DAILY_PASSAGES.length) { const p = DAILY_PASSAGES[idx]; return { stage, kind: 'Précis', prompt: `Summarise "${p.title}" in about one-third of its length, with a title.`, requirement: need, source: p.text, sourceLang: 'en', model: p.summary, minWords: Math.round(p.text.split(/\s+/).length / 4), maxWords: Math.round(p.text.split(/\s+/).length / 2.5), minutes: 15, hints: ['Write the central idea in one sentence first.', 'Remove examples and repetition.', 'Use your own words; do not copy phrases of four or more words.'], coachKind: 'Précis' } }
      const pp = PRECIS_PASSAGES[idx - DAILY_PASSAGES.length]
      return { stage, kind: 'Précis', prompt: `Write a précis of "${pp.title}" in about ${pp.targetWords} words, with a title.`, requirement: need, source: pp.passage, sourceLang: 'en', model: pp.model, minWords: pp.targetWords - 15, maxWords: pp.targetWords + 15, minutes: 15, hints: ['Find the central idea.', 'List 3–4 essential points.', 'Draft from your notes, not from the passage.'], coachKind: 'Précis' }
    }
    const a = ARGS[ARGS.length - 1 - nx('evalw', 40)]
    if (dow === 2 || dow === 5) return { stage, kind: 'Evaluation', prompt: 'Evaluate this argument in 90–120 words: identify the conclusion, the key assumption, one weakness and the evidence that would strengthen it.', requirement: need, source: a.text, sourceLang: 'en', minWords: 85, minutes: 15, hints: ['Start: "The argument concludes that…"', 'Ask: what must be true for the conclusion to follow?', 'Suggest a comparison or data that would test it.'], coachKind: 'Free' }
    return { stage, kind: 'Evaluation', prompt: 'Critical response (120–150 words): explain the claim below in your own words, say how far you agree, and support your judgement with a reason and an example.', requirement: need, source: a.text, sourceLang: 'en', minWords: 110, minutes: 15, hints: ['First restate the claim fairly.', 'Give your judgement: agree, disagree, or agree in part.', 'Support it with a reason and a specific example.'], coachKind: 'Free' }
  }
  if (phase.key === 'composition') {
    const professional = f && ('lesson' in f ? /^m8-|^m10-l0[89]/.test(f.lesson) : PROFESSIONAL_UNITS.includes(f.unit.title))
    if (professional) {
      // Every third professional day is an executive summary, so the phase always includes them (M6).
      const nPro = nx('pro-count', 100000)
      const pool = nPro % 3 === 2 ? PRO_SCENARIOS.filter(x => x.kind === 'Executive summary') : PRO_SCENARIOS.filter(x => x.kind !== 'Executive summary')
      const sc = pool[nx('pro', pool.length)]
      return { stage, kind: 'Professional', prompt: `${sc.kind}: ${sc.task}`, requirement: need, minWords: sc.kind === 'Notice' ? 70 : sc.kind === 'Executive summary' ? 80 : 130, minutes: 15, hints: ['State the purpose in your first sentence.', 'Give specific details: names, dates, reference numbers.', 'End with the action you need and a deadline.'], coachKind: sc.kind === 'Report' || sc.kind === 'Executive summary' ? 'Report' : 'Letter' }
    }
    // One composition per week through the seven-stage process (M6). The weekly type rotates so the
    // phase covers discursive, descriptive, academic and argumentative writing.
    const type = COMPOSITION_ROTATION[weekIndexInPhase % COMPOSITION_ROTATION.length]
    const ofType = ESSAY_TOPICS.filter(t => t.type === type)
    // Each occurrence of a type in the rotation takes the next topic of that type, so no week repeats.
    const R = COMPOSITION_ROTATION.length, pos = weekIndexInPhase % R
    const occurrence = COMPOSITION_ROTATION.slice(0, pos).filter(x => x === type).length + Math.floor(weekIndexInPhase / R) * COMPOSITION_ROTATION.filter(x => x === type).length
    const topic = ofType[occurrence % ofType.length]
    const ds = DAY_STEPS[(dow - 1) % 6]
    const full = stageMinWords(topic, 'draft')
    const minW = ds.stages.includes('draft') ? Math.round(full * (ds.draftTarget ?? 1)) : ds.stages[0] === 'brainstorm' ? 50 : ds.stages[0] === 'evaluate' ? Math.round(full * 0.9) : Math.round(full * 0.9)
    return { stage, kind: dow === 6 ? 'Essay' : 'Essay part', prompt: `${type} composition of the week: "${topic.title}". Step ${dow} of 6 — ${ds.label}.`, requirement: need, minWords: minW, minutes: dow === 4 || dow === 6 ? 20 : 15, hints: [TYPE_HINT[type] ?? 'Plan before you write.', 'Earlier stages are shown above the editor; build on them rather than starting again.'], coachKind: type === 'Academic' ? 'Report' : 'Essay', source: topic.source, sourceLang: topic.source ? 'en' : undefined, composition: { topicId: topic.id, week: weekIndexInPhase, day: dow } }
  }
  if (phase.key === 'final' && dow === 5) {
    const topic = ESSAY_TOPICS[60 + nx('challenge', Math.max(1, ESSAY_TOPICS.length - 60))]
    return { stage, kind: 'Essay', prompt: `Advanced essay challenge (40 minutes, 450–550 words): "${topic.title}". Take a nuanced position and handle at least one trade-off.`, requirement: need, minWords: 430, maxWords: 600, minutes: 40, hints: ['Plan for five minutes: thesis, three points, one trade-off.', 'Concede what is true in the other side, then judge.', 'Keep five minutes to proofread.'], coachKind: 'Essay' }
  }
  const t = examTaskFor(track, k, dow, need, stage, nx)
  return phase.key === 'final' ? { ...t, prompt: `Final simulation — ${t.prompt}`, minutes: t.minutes + 5, hints: [] } : t
}

/** M6: weekly composition types in the composition phase. */
export const COMPOSITION_ROTATION: EssayType[] = ['Discursive', 'Descriptive', 'Academic', 'Argumentative', 'Discursive', 'Analytical', 'Academic', 'Descriptive', 'Problem-Solution']
const TYPE_HINT: Partial<Record<EssayType, string>> = {
  Discursive: 'Present both views fairly, then give and justify your own judgement.',
  Descriptive: 'Organise details by aspect and keep a clear point of view.',
  Academic: 'Describe the main pattern, compare, explain cautiously ("may", "suggests") and state a limitation.',
  Argumentative: 'Take a clear position and answer the strongest opposing view.',
  Analytical: 'Break the issue into factors and explain how they interact.',
  'Problem-Solution': 'Define the problem and its causes before proposing specific solutions.',
}
const PROFESSIONAL_UNITS = ['Professional Tone Under Pressure', 'Customer Communication in Banks', 'Internal Communication', 'Writing Requests and Follow-ups', 'Plain English in Professional Writing', 'Data in Reports']

/** Exam-format tasks (phases 7–8), by track. */
function examTaskFor(track: Track, k: number, dow: number, need: string, stage: LevelNum, nx: (key: string, len: number) => number): WritingTask {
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

/** Phase 5 (M5): each Critical Reading passage takes two learning days — the seven skill
 *  questions, then the written response — in level order. */
export function criticalFor(phaseLearnIndex: number): DayPlan['reading'] {
  const p = CRITICAL[Math.floor(phaseLearnIndex / 2) % CRITICAL.length]
  return { kind: 'critical', id: p.id, task: phaseLearnIndex % 2 === 0 ? 'questions' : 'response' }
}

const cache = new Map<string, DayPlan[]>()

/** Expand a phase's foci into learning-day slots: each focus fills `span` consecutive slots. */
function phaseSlots(key: PhaseKey, track: Track) {
  return phaseFoci(key, track).flatMap(f => Array.from({ length: focusSpan(f) }, (_, i) => ({ focus: f, idx: i })))
}

function dayParts(plan: Omit<DayPlan, 'parts'>): DayParts {
  const { type, focus, writing } = plan
  const independent = writing.prompt
  if (type === 'exam') return { objective: plan.objective, teaching: 'After the exam: a report on every skill with your personalised roadmap for next month.', guided: 'Objective section: grammar, sentence and vocabulary items marked by answer keys.', independent, assessment: 'Monthly proficiency examination on unseen tasks; your level changes only through results like this.' }
  if (type === 'review') return { objective: plan.objective, teaching: 'Error review: the rule behind each of your most frequent recent mistakes, with links to the lessons.', guided: 'Spaced review of practice items you answered wrongly earlier.', independent, assessment: 'Weekly timed writing assessment, marked against the course rubric.' }
  if (type === 'consolidate') return { objective: plan.objective, teaching: `Month ${plan.month} recap: the key rule from each lesson taught this month.`, guided: 'Mixed practice items drawn from this month\'s lessons and your mistakes.', independent, assessment: 'Self-check of the month\'s skills before the proficiency exam.' }
  const title = plan.focusTitle
  if (focus && 'lesson' in focus) {
    const l = lessonById(focus.lesson)!
    if (type === 'learn') return { objective: plan.objective, teaching: `Lesson "${title}": explanation in English and Bangla, worked examples and common mistakes.`, guided: `${l.guided.length} guided exercises with immediate feedback.`, independent, assessment: 'Every exercise is checked against its answer key and counts toward mastery; your writing is checked for errors.' }
    if ((plan.focusDay ?? 1) === 1) return { objective: plan.objective, teaching: `Recap of "${title}": a worked example and the most common mistake.`, guided: `${l.test.length} test exercises on the lesson.`, independent, assessment: 'Lesson test (answer keys) counts toward mastery; your writing is checked for the lesson\'s point.' }
    return { objective: plan.objective, teaching: `Technique recap of "${title}" before a timed task.`, guided: 'Practice exercises on the same skills, chosen for your level.', independent, assessment: 'Timed exam-format task, marked against the exam rubric.' }
  }
  const u = focus && 'unit' in focus ? focus.unit : undefined
  const tags = u?.tags.length ? u.tags.join(', ') : 'your own recent mistakes'
  if (type === 'learn') return { objective: plan.objective, teaching: `Teaching card "${title}": explanation in English and Bangla, a weak and a strong example, and why the strong one works.`, guided: `Practice exercises on ${tags}.`, independent, assessment: 'Exercises are checked against answer keys; your writing is checked against the unit\'s requirement.' }
  return { objective: plan.objective, teaching: `Recap card: "${title}".`, guided: `Practice exercises on ${tags}.`, independent, assessment: 'Exercises (answer keys) and the writing task, checked against the requirement.' }
}

/** M8: plan mock days rotate through every practice paper of the track (Mixed alternates tracks). */
const MOCK_ROTATION: Record<'BCS' | 'Bank' | 'IBA', string[]> = {
  BCS: ['bcs-a', 'bcs-b', 'bcs-a2', 'bcs-b2', 'bcs-a3', 'bcs-b3'],
  Bank: ['bank-1', 'bank-2', 'bank-3'],
  IBA: ['iba-1', 'iba-2', 'iba-3'],
}
export function mockFor(track: string, n: number): string {
  if (track === 'Mixed') { const t = (['BCS', 'Bank', 'IBA'] as const)[n % 3], xs = MOCK_ROTATION[t]; return xs[Math.floor(n / 3) % xs.length] }
  const xs = MOCK_ROTATION[track as 'BCS' | 'Bank' | 'IBA'] ?? MOCK_ROTATION.BCS
  return xs[n % xs.length]
}

export function buildCurriculum(track: Track): DayPlan[] {
  if (cache.has(track)) return cache.get(track)!
  const days: DayPlan[] = []
  let learnIndex = 0
  let readingPhaseIndex = 0
  let mockIndex = 0
  const counters: Record<string, number> = {}
  const nx = (key: string, len: number) => { const i = counters[key] ?? 0; counters[key] = i + 1; return i % len }
  const slotsUsed: Partial<Record<PhaseKey, number>> = {}
  const slots: Partial<Record<PhaseKey, ReturnType<typeof phaseSlots>>> = {}
  for (let day = 1; day <= TOTAL_DAYS; day++) {
    const month = monthOfDay(day)
    const phase = phaseOfDay(day)
    const inMonth = day - monthStart(month) + 1
    const last = lastDayOfMonth(month)
    const week = Math.ceil(day / 7)
    const dow = ((inMonth - 1) % 7) + 1
    const weekIndexInPhase = Math.floor((day - phase.days[0]) / 7)
    let type: DayPlan['type']
    let focus: Focus | undefined
    let focusDay: number | undefined
    if (day === last) type = 'exam'
    else if (day === last - 1 || (month === 12 && day > 361)) type = 'consolidate'
    else if (dow === 7) type = 'review'
    else {
      const seq = (slots[phase.key] ??= phaseSlots(phase.key, track))
      const n = slotsUsed[phase.key] ?? 0
      slotsUsed[phase.key] = n + 1
      const entry = seq[n] ?? { focus: PHASE_FILLER(phase.key), idx: 0 }
      focus = entry.focus; focusDay = entry.idx
      type = entry.idx === 0 ? 'learn' : 'apply'
    }
    const ft = focus ? focusTitle(focus) : type === 'review' ? 'Weekly review' : type === 'exam' ? (day === TOTAL_DAYS ? 'Final proficiency examination' : `Month ${month} proficiency examination`) : `Month ${month} consolidation`
    const objective = focus
      ? (type === 'learn' ? `Learn: ${'lesson' in focus ? lessonById(focus.lesson)?.objectives[0] ?? ft : focus.unit.objective}` : (focusDay ?? 1) >= 2 ? `Timed practice: ${focusNeed(focus)}` : `Apply in writing: ${focusNeed(focus)}`)
      : type === 'review' ? 'Weekly review: spaced review of this week\'s mistakes, then a timed weekly writing assessment.'
      : type === 'exam' ? 'Demonstrate your current writing proficiency on unseen tasks.' : 'Consolidate the month\'s skills before the proficiency exam.'
    const isMockDay = phase.n >= 7 && dow === 6 && type !== 'exam'
    const writing = writingFor(day, month, dow, type, focus, track, phase, weekIndexInPhase, nx)
    const learning = type === 'learn' || type === 'apply'
    const base: Omit<DayPlan, 'parts'> = {
      day, month, week, dow, phase, type, objective, focus, focusDay, focusTitle: ft, writing,
      reading: phase.key === 'reading' && learning ? criticalFor(readingPhaseIndex) : readingFor(learnIndex),
      // Vocabulary runs throughout (phase 3): new words on learning days to day 270, two on some early days.
      newWords: learning && day <= 270 ? 1 + (day <= 120 && dow % 3 === 0 ? 1 : 0) : 0,
      newCollocations: learning && day >= 61 && day <= 335 && dow % 2 === 1 ? 1 : 0,
      mock: isMockDay ? mockFor(track, mockIndex++) : undefined,
    }
    if (learning) learnIndex++
    if (learning && phase.key === 'reading') readingPhaseIndex++
    days.push({ ...base, parts: dayParts(base) })
  }
  cache.set(track, days)
  return days
}

/** How many learning days each phase has, how many its foci need, and how many are fillers (tested). */
export function phaseCapacity(track: Track) {
  const plan = buildCurriculum(track)
  return PHASES.map(ph => {
    const learning = plan.filter(d => d.phase.key === ph.key && (d.type === 'learn' || d.type === 'apply'))
    return { key: ph.key, capacity: learning.length, needed: phaseSlots(ph.key, track).length, fillers: learning.filter(d => d.focus && 'unit' in d.focus && d.focus.unit.title.startsWith('Phase Review')).length }
  })
}

export const monthlyWritingTask = (month: number) => MONTHLY_WRITING[month - 1]
