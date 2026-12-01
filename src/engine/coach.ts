// Writing evaluation: one result shape, two engines.
//  • RuleEngine  — always available, transparent, clearly labelled as rule-based.
//  • ClaudeEngine — real AI evaluation, via the claude.ai artifact runtime (`sample`)
//                   or, when self-hosted, an Anthropic API key the learner provides.
import { analyse, applyFixes, type Analysis, type Issue, type IssueKind } from './rules'
import type { Bi } from '../types'
import { rubricForPrompt } from '../data/rubric'
import type AnthropicT from '@anthropic-ai/sdk'

export const CATEGORIES = [
  ['grammar', 'Grammar accuracy'], ['vocabulary', 'Vocabulary usage'], ['structure', 'Sentence structure'], ['clarity', 'Clarity'],
  ['coherence', 'Coherence'], ['cohesion', 'Cohesion'], ['argument', 'Argument development'], ['organization', 'Organization'],
  ['formality', 'Formality'], ['effectiveness', 'Overall effectiveness'],
] as const
export type CategoryKey = typeof CATEGORIES[number][0]

export type WritingKind = 'Essay' | 'Paragraph' | 'Précis' | 'Translation' | 'Letter' | 'Report' | 'Free'

export interface CoachError {
  kind: IssueKind               // grammar | vocabulary | structure | style
  severity: 'error' | 'suggestion'
  original: string
  correction?: string
  explain: Bi
  tag: string
  sentence?: string             // the learner's full sentence containing the error
  correctedSentence?: string    // that sentence with real errors fixed
  improvedSentence?: string     // a more natural, precise version
}

export interface CoachResult {
  engine: 'rule' | 'ai'
  engineNote: string
  overall: number
  categories: Record<CategoryKey, number>
  original: string
  corrected: string
  improved: string
  improvedNote: string
  errors: CoachError[]
  vocabulary: { from: string; to: string; note: Bi }[]
  sentences: { before: string; after: string; why: Bi }[]
  weaknesses: { area: string; detail: Bi; lessonTag: string }[]
  strengths: string[]
  stats?: Pick<Analysis, 'words' | 'sentences' | 'paragraphs' | 'avgLen' | 'complexShare' | 'transitions' | 'academic'>
}

const clamp = (n: number, lo = 0, hi = 100) => Math.round(Math.max(lo, Math.min(hi, n)))

// ───────────── Rule engine ─────────────

function scoreRule(a: Analysis, kind: WritingKind): Record<CategoryKey, number> {
  const per100 = (n: number) => (a.words ? (n / a.words) * 100 : 0)
  const err = (k: IssueKind) => a.issues.filter(i => i.severity === 'error' && i.kind === k).length
  const grammarErr = per100(err('grammar'))
  const essayLike = kind === 'Essay' || kind === 'Report'
  const grammar = clamp(98 - grammarErr * 11, 25)
  // Plain-but-correct vocabulary sits in the 60s–70s; it is never punished for being simple. The engine
  // cannot tell whether academic words are used precisely, so their count earns only a small bonus.
  const inflated = a.issues.filter(i => i.tag === 'inflated').length
  const vocabulary = clamp(62 + Math.min(8, a.academic.length * 1.2) + (a.ttr - 0.45) * 40 - per100(err('vocabulary')) * 8 - Math.max(0, per100(a.vague) - 4) * 2 - inflated * 4, 35, 95)
  const lenScore = a.avgLen < 8 ? 55 : a.avgLen < 12 ? 68 : a.avgLen <= 24 ? 82 : a.avgLen <= 30 ? 70 : 58
  const structure = clamp(lenScore + Math.min(12, a.lenStd * 1.6) + Math.min(10, a.complexShare * 18) - per100(err('structure')) * 10, 30, 95)
  const clarity = clamp(88 - a.longSentences.length * 6 - Math.max(0, per100(a.passive) - 3) * 3 - Math.max(0, per100(a.vague) - 4) * 2 - grammarErr * 3, 35, 95)
  const expectedParas = a.words > 250 ? 4 : a.words > 150 ? 3 : 1
  const organization = clamp(kind === 'Paragraph' || kind === 'Précis' || kind === 'Translation'
    ? (a.paragraphs <= 2 ? 80 : 65) + (a.sentences >= 5 ? 8 : 0)
    : 50 + Math.min(30, (a.paragraphs / expectedParas) * 30) + (a.transitions.some(t => ['in conclusion', 'to sum up', 'in short'].includes(t)) ? 10 : 0), 35, 95)
  const cohesion = clamp(52 + Math.min(30, a.transitions.length * 5) + (a.words > 80 && a.transitions.length === 0 ? -10 : 0), 35, 95)
  const coherence = clamp((organization + cohesion + clarity) / 3, 35, 95)
  const argument = clamp(essayLike || kind === 'Free'
    ? 45 + Math.min(18, a.reasoning * 3.5) + Math.min(15, a.examples * 6) + Math.min(12, a.evidence * 3) + Math.min(10, a.counter * 4)
    : 60 + Math.min(20, a.reasoning * 4) + Math.min(10, a.examples * 5), 35, 95)
  const cliches = a.issues.filter(i => i.tag === 'cliche').length
  const formality = clamp(92 - a.issues.filter(i => i.tag === 'formality').length * 5 - a.issues.filter(i => i.tag === 'word-choice').length * 3 - cliches * 4, 40, 98)
  // The rule engine cannot judge meaning, so its overall score is capped at 85 (see engineNote).
  const effectiveness = clamp(grammar * 0.3 + vocabulary * 0.1 + structure * 0.12 + clarity * 0.1 + coherence * 0.1 + cohesion * 0.08 + argument * 0.12 + organization * 0.05 + formality * 0.03 - cliches * 3, 0, 85)
  return { grammar, vocabulary, structure, clarity, coherence, cohesion, argument, organization, formality, effectiveness }
}

const TAG_TO_LESSON: Record<string, { area: string; lesson: string; detail: Bi }> = {
  sva: { area: 'Subject–verb agreement', lesson: 'm1-l07', detail: { en: 'Match every verb to its subject: singular subject + singular verb.', bn: 'প্রতিটি verb-কে তার subject-এর সঙ্গে মেলান: একবচন subject হলে একবচন verb।' } },
  verbform: { area: 'Verb forms', lesson: 'm2-l01', detail: { en: 'Check the verb form after auxiliaries (did/does/can) and avoid "is + verb".', bn: 'did/does/can-এর পরে verb-এর মূল রূপ বসে; "is + verb" গঠন এড়িয়ে চলুন।' } },
  tense: { area: 'Tense consistency', lesson: 'm1-l08', detail: { en: 'Choose the tense that matches the time of the action and keep it consistent.', bn: 'কাজের সময় অনুযায়ী tense বেছে নিন এবং পুরো লেখায় তা বজায় রাখুন।' } },
  article: { area: 'Articles', lesson: 'm2-l02', detail: { en: 'Review a/an (sound rule) and when to leave out "the".', bn: 'a/an উচ্চারণের নিয়ম এবং কখন "the" লাগে না, তা আবার দেখুন।' } },
  countable: { area: 'Countable and uncountable nouns', lesson: 'm2-l05', detail: { en: 'Learn which nouns are uncountable (information, advice) and use many/much, fewer/less correctly.', bn: 'কোন noun অগণনীয় (information, advice) তা শিখুন এবং many/much ঠিকভাবে ব্যবহার করুন।' } },
  preposition: { area: 'Prepositions and verb patterns', lesson: 'm2-l03', detail: { en: 'Some verbs take a direct object with no preposition: discuss, mention, emphasize, lack.', bn: 'কিছু verb-এর পরে সরাসরি object বসে, preposition নয়: discuss, mention, emphasize, lack।' } },
  redundancy: { area: 'Concise expression', lesson: 'm1-l15', detail: { en: 'Remove words that repeat a meaning already present (return back, repeat again).', bn: 'একই অর্থ দুবার প্রকাশ করে এমন শব্দ বাদ দিন।' } },
  conjunction: { area: 'Conjunctions', lesson: 'm2-l04', detail: { en: 'Do not pair "although" with "but". One contrast word per clause pair.', bn: '"although" ও "but" একসঙ্গে ব্যবহার করবেন না।' } },
  runon: { area: 'Run-on sentences', lesson: 'm1-l17', detail: { en: 'Join complete sentences correctly: full stop, semicolon, or a conjunction.', bn: 'দুটি পূর্ণ বাক্য full stop, semicolon বা conjunction দিয়ে যুক্ত করুন।' } },
  punctuation: { area: 'Punctuation', lesson: 'm2-l11', detail: { en: 'Commas after introductory words, spacing, and end punctuation.', bn: 'Transition word-এর পরে comma, সঠিক spacing ও বাক্যশেষে দাঁড়ি।' } },
  capital: { area: 'Capitalisation', lesson: 'm2-l11', detail: { en: 'Capitalise "I" and the first word of each sentence.', bn: '"I" এবং প্রতিটি বাক্যের প্রথম শব্দ বড় হাতের অক্ষরে লিখুন।' } },
  comparative: { area: 'Comparatives', lesson: 'm2-l07', detail: { en: 'Use either "-er" or "more", never both.', bn: '"-er" অথবা "more" — যেকোনো একটি ব্যবহার করুন।' } },
  modal: { area: 'Modal verbs', lesson: 'm2-l10', detail: { en: 'Modal + base verb: "can do", "should improve".', bn: 'Modal-এর পরে verb-এর মূল রূপ বসে।' } },
  spelling: { area: 'Spelling', lesson: 'm2-l12', detail: { en: 'Keep a personal list of words you misspell and review it weekly.', bn: 'ভুল বানানের একটি ব্যক্তিগত তালিকা রাখুন এবং সাপ্তাহিক রিভিউ করুন।' } },
  formality: { area: 'Formal tone', lesson: 'm8-l09', detail: { en: 'Use full forms and precise, neutral words in exam and official writing.', bn: 'পরীক্ষা ও দাপ্তরিক লেখায় পূর্ণ রূপ ও নির্দিষ্ট শব্দ ব্যবহার করুন।' } },
  'word-choice': { area: 'Precise word choice', lesson: 'm3-l01', detail: { en: 'Replace vague words (good, big, things) with precise ones.', bn: 'অস্পষ্ট শব্দের (good, big, things) বদলে নির্দিষ্ট শব্দ ব্যবহার করুন।' } },
  transitions: { area: 'Linking ideas', lesson: 'm4-l09', detail: { en: 'Use transition words to show how each sentence connects to the last.', bn: 'বাক্যগুলোর সম্পর্ক বোঝাতে transition word ব্যবহার করুন।' } },
  variety: { area: 'Sentence variety', lesson: 'm1-l15', detail: { en: 'Mix short and long sentences, and use some complex sentences (because, although, which).', bn: 'ছোট ও বড় বাক্য মিশিয়ে লিখুন; because, although, which দিয়ে complex sentence তৈরি করুন।' } },
  development: { area: 'Supporting ideas', lesson: 'm5-l07', detail: { en: 'Support each claim with a reason and a concrete example.', bn: 'প্রতিটি দাবির পক্ষে কারণ ও বাস্তব উদাহরণ দিন।' } },
  organization: { area: 'Paragraphing', lesson: 'm5-l04', detail: { en: 'Divide longer writing into introduction, body paragraphs and conclusion.', bn: 'দীর্ঘ লেখাকে ভূমিকা, মূল অনুচ্ছেদ ও উপসংহারে ভাগ করুন।' } },
}
export const lessonForTag = (tag: string) => TAG_TO_LESSON[tag]

const UPGRADES: [RegExp, string, Bi][] = [
  [/\ba lot of\b/gi, 'a large number of', { en: 'More formal for countable nouns; use "a great deal of" for uncountable ones.', bn: 'গণনাযোগ্যের জন্য আরও আনুষ্ঠানিক রূপ।' }],
  [/\bkids\b/gi, 'children', { en: 'Formal equivalent.', bn: 'আনুষ্ঠানিক সমার্থক শব্দ।' }],
  [/\bvery important\b/gi, 'crucial', { en: 'One precise word instead of an intensifier + adjective.', bn: 'intensifier-এর বদলে একটি নির্দিষ্ট শব্দ।' }],
  [/\bvery big\b/gi, 'major', { en: 'More precise and formal.', bn: 'আরও নির্দিষ্ট ও আনুষ্ঠানিক।' }],
  [/\bvery bad\b/gi, 'severe', { en: 'States how bad, not just that it is bad.', bn: 'কতটা খারাপ তা প্রকাশ করে।' }],
  [/\bshow\b/gi, 'demonstrate', { en: 'Optional: "demonstrate" suits evidence and results. "Show" is perfectly correct.', bn: 'ঐচ্ছিক: প্রমাণ বা ফলাফলের ক্ষেত্রে "demonstrate" মানানসই।' }],
  [/\bhelp\b/gi, 'facilitate', { en: 'Optional: "facilitate" means "make easier" in formal contexts. Do not overuse it.', bn: 'ঐচ্ছিক: আনুষ্ঠানিক প্রেক্ষাপটে "facilitate"; অতিরিক্ত ব্যবহার করবেন না।' }],
  [/\bget\b/gi, 'obtain / gain', { en: 'Optional: "get" is vague; choose the exact meaning (obtain, gain, receive, become).', bn: 'ঐচ্ছিক: "get" অস্পষ্ট; নির্দিষ্ট অর্থ বেছে নিন।' }],
  [/\bbig\b/gi, 'significant / major', { en: 'Optional: more precise in formal writing.', bn: 'ঐচ্ছিক: আনুষ্ঠানিক লেখায় বেশি নির্দিষ্ট।' }],
  [/\bthings\b/gi, '(name the specific items)', { en: '"Things" tells the reader nothing. Name what you mean.', bn: '"things" দিয়ে কিছুই নির্দিষ্ট বোঝায় না; কী বোঝাচ্ছেন তা লিখুন।' }],
]

export function ruleEvaluate(text: string, kind: WritingKind): CoachResult {
  const a = analyse(text)
  const categories = scoreRule(a, kind)
  const corrected = applyFixes(text, a.issues, i => i.severity === 'error')
  let improved = applyFixes(text, a.issues, () => true)
  for (const [re, to] of UPGRADES.slice(0, 5)) improved = improved.replace(re, m => (m[0] === m[0].toUpperCase() ? to[0].toUpperCase() + to.slice(1) : to))

  const errors: CoachError[] = a.issues.map((i: Issue) => {
    const inSentence = a.issues.filter(j => j.sentence === i.sentence && j.severity === 'error')
    let corrected: string | undefined, improved: string | undefined
    if (i.sentence && i.severity === 'error') {
      const off = text.indexOf(i.sentence)
      const local = inSentence.map(j => ({ ...j, start: j.start - off, end: j.end - off })).filter(j => j.start >= 0)
      corrected = applyFixes(i.sentence, local, j => j.severity === 'error').trim()
      improved = corrected
      for (const [re, to] of UPGRADES.slice(0, 5)) improved = improved.replace(re, m => (m[0] === m[0].toUpperCase() ? to[0].toUpperCase() + to.slice(1) : to))
    }
    return { kind: i.kind, severity: i.severity, original: i.original, correction: i.replacement, explain: i.explain, tag: i.tag, sentence: i.sentence, correctedSentence: corrected, improvedSentence: improved }
  })
  const vocabulary: CoachResult['vocabulary'] = []
  for (const [re, to, note] of UPGRADES) {
    const m = text.match(re)
    if (m && vocabulary.length < 6) vocabulary.push({ from: m[0], to, note })
  }

  // Sentence improvement: point to the shortest adjacent simple sentences and show a combining pattern.
  const sentences: CoachResult['sentences'] = []
  const parts = text.split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(Boolean)
  for (let i = 0; i + 1 < parts.length && sentences.length < 2; i++) {
    const w1 = parts[i].split(/\s+/).length, w2 = parts[i + 1].split(/\s+/).length
    if (w1 <= 9 && w2 <= 9) {
      sentences.push({ before: `${parts[i]} ${parts[i + 1]}`, after: `${parts[i].replace(/[.!?]$/, '')}, because / which / so … ${parts[i + 1][0].toLowerCase()}${parts[i + 1].slice(1)}`,
        why: { en: 'Two short sentences in a row. Ask how they are related (reason, result, contrast, extra detail) and join them with the matching word. The rule engine shows the pattern; you choose the connector.', bn: 'পরপর দুটি ছোট বাক্য। এদের সম্পর্ক কী (কারণ, ফলাফল, বৈপরীত্য) তা ভেবে উপযুক্ত connector দিয়ে যুক্ত করুন।' } })
      i++
    }
  }

  // Weaknesses: most frequent error tags, then structural signals.
  const counts: Record<string, number> = {}
  for (const i of a.issues) if (i.severity === 'error') counts[i.tag] = (counts[i.tag] ?? 0) + 1
  const ranked = Object.entries(counts).sort((x, y) => y[1] - x[1]).map(([t]) => t)
  if (a.words > 80 && a.transitions.length < 2) ranked.push('transitions')
  if (a.sentences > 4 && a.complexShare < 0.2) ranked.push('variety')
  if ((kind === 'Essay' || kind === 'Free') && a.words > 120 && a.examples + a.evidence === 0) ranked.push('development')
  if (kind === 'Essay' && a.words > 180 && a.paragraphs < 3) ranked.push('organization')
  const weaknesses = [...new Set(ranked)].filter(t => TAG_TO_LESSON[t]).slice(0, 3).map(t => ({ area: TAG_TO_LESSON[t].area, detail: TAG_TO_LESSON[t].detail, lessonTag: TAG_TO_LESSON[t].lesson }))

  const strengths: string[] = []
  if (categories.grammar >= 85) strengths.push('Few grammatical errors were detected.')
  if (a.transitions.length >= 4) strengths.push(`Good use of linking words (${a.transitions.slice(0, 4).join(', ')}).`)
  if (a.complexShare >= 0.35) strengths.push('A healthy share of complex sentences.')
  if (a.examples + a.evidence >= 2) strengths.push('You support points with examples or evidence.')
  if (a.academic.length >= 5) strengths.push(`Precise formal vocabulary (${a.academic.slice(0, 4).join(', ')}).`)

  return {
    engine: 'rule',
    engineNote: 'Rule-based engine: checks common grammar patterns and measures text features (sentence length, linking words, examples, paragraphing). It cannot understand your meaning or judge how convincing your argument is, so treat the argument and coherence scores as rough indicators only, and its overall score is capped at 85. For full, rubric-based feedback, use AI evaluation.',
    overall: categories.effectiveness, categories, original: text, corrected, improved,
    improvedNote: 'Corrections plus a few safe formal-tone substitutions. The rule engine does not rewrite your ideas; AI evaluation produces a fully polished version.',
    errors, vocabulary, sentences, weaknesses, strengths,
    stats: { words: a.words, sentences: a.sentences, paragraphs: a.paragraphs, avgLen: a.avgLen, complexShare: a.complexShare, transitions: a.transitions, academic: a.academic },
  }
}

// ───────────── Claude engine ─────────────

type SampleFn = ((input: string, opts?: Record<string, unknown>) => Promise<{ text: string }>) & { json: <T>(input: string, opts?: Record<string, unknown>) => Promise<T> }

let samplePromise: Promise<SampleFn | null> | null = null
export function getSample(): Promise<SampleFn | null> {
  if (!samplePromise) samplePromise = (async () => {
    try { return (await window.claude?.use('sample')) as SampleFn | null ?? null } catch { return null }
  })()
  return samplePromise
}

export type AiAvailability = 'runtime' | 'apikey' | 'none'

function buildPrompt(text: string, kind: WritingKind, task: string | undefined, bangla: boolean) {
  return `You are an expert English writing examiner and teacher for Bangladeshi learners preparing for BCS, bank recruitment and IBA MBA exams.
Evaluate the learner's ${kind.toLowerCase()} below. Be accurate, fair and encouraging, and teach rather than just rewrite.

Rules:
- Distinguish real grammatical errors (kind "grammar", severity "error") from vocabulary misuse ("vocabulary"), sentence-structure problems ("structure"), and optional stylistic improvements ("style", severity "suggestion").
- Never mark correct-but-simple English as an error. Plain, correct English deserves good grammar and clarity scores.
- Only report something as an error if a careful native-speaker examiner would mark it wrong. If a sentence is correct, do not "correct" it; if you are unsure, treat it as a style suggestion, not an error. Accept both British and American spelling, and accept the singular "they".
- Preserve the learner's meaning. Never change facts, numbers, names, the writer's position or how certain the writer is (e.g. do not turn "may" into "will").
- Do not reward difficult or rare vocabulary for its own sake. Rare words used imprecisely lower the vocabulary score; plain, precise words should score as well as or better than inflated ones. Do not recommend unnecessarily complicated vocabulary. Favour precision and natural tone.
- Score what is on the page: do not raise scores for length, ambition or effort, and do not lower them for simplicity when the task is answered clearly and correctly.
- "corrected" must fix only real errors and keep the learner's own words and meaning, changing as few words as possible.
- "improved" is a polished, natural, exam-appropriate version that keeps the learner's ideas.
- Explain WHY each error is wrong in simple terms; in \"bn\" use simple, natural, standard Bangla (not machine-like), keeping English grammar terms like subject or verb in English.
- Watch for Bangla-influenced errors (direct translation, word order, articles, "discuss about", "informations", "although…but").
- Scores are integers 0–100 on the rubric below. Judge the writing against the task and the expected stage; do not inflate scores for effort.
${rubricForPrompt()}
- ${bangla ? 'Give every explanation in simple English ("en") AND natural, standard Bangla ("bn").' : 'Give explanations in simple English ("en"); set "bn" to a short Bangla explanation only for errors.'}
- Error tags must be one of: sva, verbform, tense, article, countable, preposition, redundancy, conjunction, runon, punctuation, capital, comparative, modal, spelling, formality, word-choice, transitions, variety, development, organization, other.
- weaknesses: the learner's 3 most important weaknesses; lessonTag must be one of the tags above.
${task ? `\nThe task the learner was answering: "${task}"\n` : ''}
Reply with only JSON of this shape:
{"categories":{"grammar":0,"vocabulary":0,"structure":0,"clarity":0,"coherence":0,"cohesion":0,"argument":0,"organization":0,"formality":0,"effectiveness":0},
"overall":0,
"corrected":"",
"improved":"",
"errors":[{"kind":"grammar","severity":"error","original":"<the wrong words>","correction":"<the fix>","sentence":"<the learner's full sentence>","corrected_sentence":"<that sentence with only real errors fixed>","improved_sentence":"<a more natural, precise version of that sentence>","explain":{"en":"<why it is wrong, in simple English>","bn":"<the same in simple, natural Bangla>"},"tag":"sva"}],
"vocabulary":[{"from":"","to":"","note":{"en":"","bn":""}}],
"sentences":[{"before":"","after":"","why":{"en":"","bn":""}}],
"weaknesses":[{"tag":"","area":"","detail":{"en":"","bn":""}}],
"strengths":[""]}

Learner's text:
"""
${text}
"""`
}

interface RawAi {
  categories?: Partial<Record<CategoryKey, number>>; overall?: number; corrected?: string; improved?: string
  errors?: CoachError[]; vocabulary?: CoachResult['vocabulary']; sentences?: CoachResult['sentences']
  weaknesses?: { tag: string; area: string; detail: Bi }[]; strengths?: string[]
}

function parseJson(text: string): RawAi {
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/)
  const body = fence ? fence[1] : text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)
  return JSON.parse(body)
}

function normaliseAi(raw: RawAi, text: string, via: string): CoachResult {
  const cats = {} as Record<CategoryKey, number>
  for (const [k] of CATEGORIES) cats[k] = clamp(Number(raw.categories?.[k] ?? 0))
  const str = (v: unknown) => (typeof v === 'string' ? v : '')
  const bi = (v: unknown): Bi => (v && typeof v === 'object' ? { en: str((v as Bi).en), bn: str((v as Bi).bn) || undefined } : { en: str(v) })
  return {
    engine: 'ai', engineNote: `AI evaluation by Claude (${via}). AI feedback is usually accurate but can occasionally be wrong; if an explanation seems doubtful, check it against the relevant lesson.`,
    overall: clamp(Number(raw.overall ?? cats.effectiveness)), categories: cats, original: text,
    corrected: str(raw.corrected) || text, improved: str(raw.improved) || text, improvedNote: 'A polished version that keeps your ideas. Study the differences; do not memorise it.',
    errors: (raw.errors ?? []).map(e => { const x = e as CoachError & { corrected_sentence?: string; improved_sentence?: string }; return { kind: (['grammar', 'vocabulary', 'structure', 'style'].includes(e.kind) ? e.kind : 'grammar') as IssueKind, severity: e.severity === 'suggestion' ? 'suggestion' : 'error', original: str(e.original), correction: str(e.correction) || undefined, explain: bi(e.explain), tag: str(e.tag) || 'other', sentence: str(x.sentence) || undefined, correctedSentence: str(x.corrected_sentence) || undefined, improvedSentence: str(x.improved_sentence) || undefined } }),
    vocabulary: (raw.vocabulary ?? []).map(v => ({ from: str(v.from), to: str(v.to), note: bi(v.note) })),
    sentences: (raw.sentences ?? []).map(s => ({ before: str(s.before), after: str(s.after), why: bi(s.why) })),
    weaknesses: (raw.weaknesses ?? []).slice(0, 3).map(w => ({ area: str(w.area), detail: bi(w.detail), lessonTag: TAG_TO_LESSON[w.tag]?.lesson ?? '' })),
    strengths: (raw.strengths ?? []).map(str).filter(Boolean),
  }
}

export const API_MODEL = 'claude-opus-5-5'

/** Self-hosted path: the learner's own Anthropic API key, called from the browser via the official SDK. */
async function apiCall(apiKey: string, prompt: string, maxTokens: number, signal?: AbortSignal): Promise<string> {
  const { default: Anthropic } = await import('@anthropic-ai/sdk')
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true })
  try {
    // Server-side fallback: if a safety classifier declines, the API re-runs the request on a fallback model.
    const params = {
      model: API_MODEL, max_tokens: maxTokens, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
      output_config: { effort: 'medium' }, messages: [{ role: 'user', content: prompt }],
    } as unknown as Parameters<typeof client.beta.messages.create>[0]
    const msg = await client.beta.messages.create(params, { signal }) as unknown as AnthropicT.Beta.BetaMessage
    if (msg.stop_reason === 'refusal') throw { code: 'refused', message: 'The request was declined.' }
    return msg.content.flatMap((b: AnthropicT.Beta.BetaContentBlock) => (b.type === 'text' ? [b.text] : [])).join('')
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) throw { code: 'http_401', message: e.message }
    if (e instanceof Anthropic.RateLimitError) throw { code: 'rate_limited', message: e.message }
    if (e instanceof Anthropic.APIUserAbortError) throw { code: 'cancelled', message: 'Cancelled' }
    if (e instanceof Anthropic.APIError) throw { code: `http_${e.status}`, message: e.message }
    throw e
  }
}

export async function aiEvaluate(text: string, kind: WritingKind, opts: { task?: string; bangla: boolean; apiKey?: string; signal?: AbortSignal }): Promise<CoachResult> {
  const prompt = buildPrompt(text, kind, opts.task, opts.bangla)
  const sample = await getSample()
  if (sample) {
    const raw = await sample.json<RawAi>(prompt, { signal: opts.signal, cache: false })
    return normaliseAi(raw, text, 'claude.ai')
  }
  if (opts.apiKey) return normaliseAi(parseJson(await apiCall(opts.apiKey, prompt, 16000, opts.signal)), text, 'Anthropic API')
  throw { code: 'unavailable', message: 'AI evaluation is not available here.' }
}

/** Generic AI call used for hints and mock-exam marking (returns plain text). */
export async function aiText(prompt: string, apiKey?: string): Promise<string> {
  const sample = await getSample()
  if (sample) return (await sample(prompt, { cache: { gcTime: 3_600_000 } })).text
  if (apiKey) return apiCall(apiKey, prompt, 8000)
  throw { code: 'unavailable', message: 'AI is not available here.' }
}

export async function aiJson<T>(prompt: string, apiKey?: string): Promise<T> {
  const sample = await getSample()
  if (sample) return sample.json<T>(prompt, { cache: false })
  if (apiKey) return parseJson(await apiCall(apiKey, prompt, 16000)) as T
  throw { code: 'unavailable', message: 'AI is not available here.' }
}

export async function aiAvailability(apiKey?: string): Promise<AiAvailability> {
  if (await getSample()) return 'runtime'
  return apiKey ? 'apikey' : 'none'
}

export function aiErrorMessage(e: unknown): string {
  const code = (e as { code?: string })?.code ?? ''
  if (code === 'not_granted') return 'AI evaluation needs your permission. You declined it, so the rule-based engine was used. You can allow it from the artifact\'s Permissions menu.'
  if (code === 'rate_limited') return 'Claude is busy or your usage limit was reached. Wait a few minutes and try again.'
  if (code === 'cancelled') return 'Evaluation cancelled.'
  if (code === 'refused') return 'Claude declined this request. The rule-based result is shown instead.'
  if (code === 'unavailable') return 'AI evaluation is not available in this view. Open the app on claude.ai, or add an Anthropic API key in Settings.'
  if (code === 'http_401') return 'The API key was rejected. Check it in Settings.'
  if (code === 'invalid_json' || e instanceof SyntaxError) return 'The AI reply could not be read. Please try again.'
  return 'AI evaluation failed. The rule-based result is shown instead.'
}
