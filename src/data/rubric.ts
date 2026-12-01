import type { CategoryKey } from '../engine/coach'

export const BANDS = [
  { min: 90, label: 'Exceptional', short: '90–100' },
  { min: 75, label: 'Strong', short: '75–89' },
  { min: 60, label: 'Competent', short: '60–74' },
  { min: 40, label: 'Developing', short: '40–59' },
  { min: 0, label: 'Foundation', short: '0–39' },
] as const

export const bandOf = (score: number) => BANDS.find(b => score >= b.min)!

/** Band descriptors, highest band first. Used by AI marking and shown to learners. */
export const RUBRIC: Record<CategoryKey, [string, string, string, string, string]> = {
  grammar: ['Virtually error-free, including complex structures.', 'Occasional minor slips; complex structures mostly accurate.', 'Some errors (agreement, articles, tense) that rarely obscure meaning.', 'Frequent errors in basic patterns; meaning sometimes unclear.', 'Errors in most sentences; meaning often unclear.'],
  vocabulary: ['Every word chosen precisely for the meaning.', 'Mostly precise; a few imprecise choices.', 'Adequate but general; some vague or repeated words.', 'Limited range; noticeable misuse.', 'Very limited; frequent wrong words.'],
  structure: ['Every sentence well formed, including complex ones.', 'Sentences controlled with occasional awkwardness.', 'Mostly controlled; some awkward or overloaded sentences.', 'Some fragments or run-ons; control often lost.', 'Sentence boundaries frequently broken.'],
  collocation: ['Natural, idiomatic word combinations throughout.', 'Mostly natural; rare unnatural combinations.', 'Some unnatural phrasing or translated expressions.', 'Frequent unnatural combinations and direct translation from Bangla.', 'Expression rarely natural.'],
  variety: ['A wide, purposeful variety of sentence types and openings.', 'Good variety with some repetition.', 'Some variety; relies on simple and compound forms.', 'Mostly simple sentences with repetitive openings.', 'Almost no variety.'],
  evidence: ['Specific, relevant examples or evidence support every main point.', 'Most points supported with specific examples.', 'Some support, often general rather than specific.', 'Claims mostly unsupported or supported by vague examples.', 'No evidence or examples.'],
  relevance: ['Every part answers the exact question.', 'Relevant throughout with minor drift.', 'Mostly relevant; some general or off-topic material.', 'Often off the question.', 'Does not address the question.'],
  concision: ['No unnecessary words; every sentence earns its place.', 'Concise with minor wordiness.', 'Some repetition or padding.', 'Frequently wordy or repetitive.', 'Heavily padded.'],
  clarity: ['Every sentence clear and natural.', 'Clear with minor awkwardness.', 'Generally clear; some sentences need rereading.', 'Often unclear or wordy.', 'Hard to follow.'],
  coherence: ['Ideas progress logically; every sentence serves the point.', 'Logical progression with minor lapses.', 'Mostly logical; some jumps or irrelevant sentences.', 'Ideas loosely connected; weak focus.', 'No clear line of thought.'],
  cohesion: ['Linking devices varied, accurate and unobtrusive.', 'Good linking; occasional mechanical transitions.', 'Basic linking; some overuse or misuse.', 'Few or incorrect linking words.', 'Sentences unconnected.'],
  argument: ['Clear position, well-supported, counterargument handled.', 'Clear position, mostly supported with examples.', 'Position present; support general or thin.', 'Claims mostly unsupported.', 'No identifiable argument.'],
  organization: ['Structure fits the task perfectly (intro/body/conclusion or format).', 'Well organised with minor imbalance.', 'Recognisable structure; some weak parts.', 'Structure unclear or incomplete.', 'No organisation.'],
  formality: ['Consistently appropriate register.', 'Appropriate with rare informal slips.', 'Some informal language or contractions.', 'Often informal or inappropriate.', 'Register inappropriate throughout.'],
  effectiveness: ['Completes every part of the task fully; would earn top marks.', 'Completes the task well.', 'Completes the main parts of the task.', 'Completes the task only partly.', 'Does not yet meet the task.'],
}

export const BENCHMARK_PROMPT = 'Write a paragraph (120–160 words) on the effects of traffic congestion in Dhaka.'

export const BENCHMARKS: { score: number; text: string; why: string }[] = [
  { score: 35, text: 'Traffic jam is a big problem of Dhaka city. Everyday people is facing this problem. Many people goes office late and student also late in class. Traffic jam is very bad for us. There are many cars in road and road is small. Also rickshaw is too much. Government should take necessary steps. We all should be aware about this. In conclusion traffic jam is a curse for us.',
    why: 'Frequent agreement and article errors; repetitive simple sentences; vague claims ("very bad"); clichés; little explanation or evidence.' },
  { score: 58, text: 'Traffic congestion is one of the main problems in Dhaka. Every day, millions of people spend hours on the roads. As a result, many workers reach their offices late and students miss classes. Traffic also wastes fuel and increases air pollution, which is harmful for health. The main reason is that there are too many private cars but not enough roads. Moreover, many drivers do not follow traffic rules. The government should improve public transport and make strict rules. If these steps are taken, the situation can improve.',
    why: 'Mostly accurate with a clear topic sentence and some cause–effect linking; ideas are general, support lacks specific examples, and solutions are vague.' },
  { score: 74, text: 'Traffic congestion imposes heavy costs on Dhaka\'s residents and economy. Because a short journey can take more than an hour at peak times, workers lose productive hours and businesses pay more to move goods. The delays also affect health: commuters breathe polluted air for long periods, and ambulances are often trapped in traffic. The problem is rooted in the city\'s reliance on private vehicles and its limited road space, made worse by weak enforcement of traffic rules. The metro rail has shown that reliable public transport can cut travel times along its route. Expanding such services, together with better bus networks, would therefore address the cause rather than the symptoms.',
    why: 'Clear topic sentence, logically ordered effects and causes, a concrete example, accurate complex sentences and a conclusion that follows from the analysis. Slightly general in places.' },
  { score: 90, text: 'Traffic congestion has become one of the most expensive problems in Dhaka, although its cost is rarely counted. Every hour that a garment worker or office employee spends motionless in traffic is an hour of lost output, and the higher cost of moving goods is ultimately passed on to consumers. The human costs are equally serious: commuters inhale polluted air for long periods, emergency vehicles are delayed, and parents spend less time with their children. These effects stem less from a shortage of roads than from a transport system built around private vehicles. Indeed, wider roads have often attracted more cars. The early success of the metro rail suggests a better path: integrated public transport, safe footpaths and feeder buses would move far more people using far less space.',
    why: 'Precise, natural vocabulary; varied, controlled sentences; effects analysed economically and socially; a nuanced causal claim ("less from… than from…") with a counter-intuitive point (induced demand); a well-supported recommendation.' },
]

/** Compact text of the rubric + benchmarks for AI calibration prompts. */
export function rubricForPrompt() {
  const lines = Object.entries(RUBRIC).map(([k, v]) => `${k}: 90+ ${v[0]} | 75–89 ${v[1]} | 60–74 ${v[2]} | 40–59 ${v[3]} | <40 ${v[4]}`)
  const bm = BENCHMARKS.map(b => `[${b.score}] ${b.why}`).join('\n')
  return `RUBRIC (apply consistently):\n${lines.join('\n')}\n\nBENCHMARK CALIBRATION (task: "${BENCHMARK_PROMPT}"):\n${bm}\nScore relative to these anchors, adjusted for the task and the expected level.`
}
