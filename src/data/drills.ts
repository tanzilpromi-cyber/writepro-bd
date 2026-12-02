import type { RubricId } from './examRubrics'
import type { WritingKind } from '../engine/coach'
import { ESSAY_TOPICS } from './topics'
import { PASSAGES } from './reading'
import { BN_PASSAGES, PRO_SCENARIOS } from './program'
import { PRECIS_PASSAGES, SENTENCE_MAKING } from './practice'
import { EN_BN } from './practicePack'

export interface Drill { id: string; pathway: 'BCS' | 'Bank' | 'IBA'; title: string; minutes: number; marks: number; rubric: RubricId; kind: WritingKind; minWords?: number; maxWords?: number; build: (n: number) => { task: string; source?: string; sourceLang?: 'bn' | 'en'; model?: string } }

const daily = PASSAGES.filter(p => !p.examOnly)
const pick = <T,>(xs: T[], n: number) => xs[n % xs.length]
/** Summary sources: daily reading passages and the précis passages (each with a model summary). */
const SUMMARY_SOURCES = [...daily.map(p => ({ title: p.title, text: p.text, summary: p.summary })), ...PRECIS_PASSAGES.map(p => ({ title: p.title, text: p.passage, summary: p.model }))]

/** Single-task timed drills in each exam's format. Items rotate on every attempt. */
export const DRILLS: Drill[] = [
  { id: 'bcs-summary', pathway: 'BCS', title: 'Summary within 100 words', minutes: 20, marks: 20, rubric: 'bcs-summary', kind: 'Précis', minWords: 60, maxWords: 100,
    build: n => { const p = pick(SUMMARY_SOURCES, n); return { task: `Write a summary of the passage "${p.title}" in your own words within 100 words.`, source: p.text, sourceLang: 'en', model: p.summary } } },
  { id: 'bcs-letter', pathway: 'BCS', title: 'Letter to the editor', minutes: 25, marks: 20, rubric: 'bcs-letter', kind: 'Letter', minWords: 150,
    build: n => { const p = pick([...daily].reverse(), n); return { task: `Write a letter to the editor of an English daily on the thematic issue of the passage "${p.title}".`, source: p.text, sourceLang: 'en' } } },
  { id: 'bcs-essay', pathway: 'BCS', title: 'Essay (timed)', minutes: 50, marks: 50, rubric: 'bcs-essay', kind: 'Essay', minWords: 500, maxWords: 800,
    build: n => { const t = pick(ESSAY_TOPICS.filter(x => x.exams.includes('BCS')), n * 7 + 3); return { task: `Write an essay on: "${t.title}". It must conform to the word limit (500–800 words for this drill), express your ideas clearly and correctly, and analyse the topic.` } } },
  { id: 'bcs-be', pathway: 'BCS', title: 'Translation: Bangla → English', minutes: 20, marks: 25, rubric: 'bcs-translation-be', kind: 'Translation', minWords: 25,
    build: n => { const p = pick(BN_PASSAGES.filter(x => x.level >= 3), n); return { task: 'Translate the passage into English.', source: p.bn, sourceLang: 'bn', model: p.en } } },
  { id: 'bcs-eb', pathway: 'BCS', title: 'Translation: English → Bangla', minutes: 20, marks: 25, rubric: 'bcs-translation-eb', kind: 'Translation', minWords: 25,
    build: n => { const p = pick(EN_BN, n); return { task: 'Translate the passage into standard Bangla.', source: p.en, sourceLang: 'en', model: p.bn } } },
  { id: 'bank-essay', pathway: 'Bank', title: 'Essay (250–300 words)', minutes: 30, marks: 20, rubric: 'bank-essay', kind: 'Essay', minWords: 240, maxWords: 330,
    build: n => { const t = pick(ESSAY_TOPICS.filter(x => x.exams.includes('Bank')), n * 5 + 1); return { task: `Write an essay of 250–300 words: "${t.title}".` } } },
  { id: 'bank-focus', pathway: 'Bank', title: 'Focus writing on a current issue', minutes: 25, marks: 20, rubric: 'bank-focus', kind: 'Essay', minWords: 200, maxWords: 320,
    build: n => { const t = pick(ESSAY_TOPICS.filter(x => x.exams.includes('Bank')), n * 3 + 4); return { task: `Focus writing (200–300 words): "${t.title}". State your position in the first two sentences, develop two or three focused points with reasons or examples, acknowledge one limitation, and end with a practical conclusion.` } } },
  { id: 'bank-letter', pathway: 'Bank', title: 'Formal correspondence', minutes: 20, marks: 15, rubric: 'bank-letter', kind: 'Letter', minWords: 120,
    build: n => { const sc = pick(PRO_SCENARIOS.filter(x => x.kind === 'Email' || x.kind === 'Letter'), n); return { task: sc.task } } },
  { id: 'bank-report', pathway: 'Bank', title: 'Short report', minutes: 20, marks: 15, rubric: 'bank-report', kind: 'Report', minWords: 150,
    build: n => { const sc = pick(PRO_SCENARIOS.filter(x => x.kind === 'Report'), n); return { task: sc.task } } },
  { id: 'bank-summary', pathway: 'Bank', title: 'Summary (about 60 words)', minutes: 15, marks: 10, rubric: 'bank-summary', kind: 'Précis', minWords: 45, maxWords: 75,
    build: n => { const p = pick(daily, n + 9); return { task: `Summarise "${p.title}" in about 60 words.`, source: p.text, sourceLang: 'en', model: p.summary } } },
  { id: 'iba-composition', pathway: 'IBA', title: 'Composition (about 200 words)', minutes: 20, marks: 15, rubric: 'iba-composition', kind: 'Essay', minWords: 180, maxWords: 240,
    build: n => { const t = pick(ESSAY_TOPICS.filter(x => x.exams.includes('IBA')), n * 3 + 2); return { task: `Write a composition of about 200 words on "${t.title}". Take a clear position.` } } },
  { id: 'iba-letter', pathway: 'IBA', title: 'Letter / application / report', minutes: 15, marks: 10, rubric: 'iba-letter', kind: 'Letter', minWords: 110,
    build: n => { const sc = pick(PRO_SCENARIOS.filter(x => x.kind === 'Application' || x.kind === 'Letter'), n + 4); return { task: sc.task } } },
  { id: 'iba-sentences', pathway: 'IBA', title: 'Sentence making with given words', minutes: 10, marks: 5, rubric: 'iba-sentences', kind: 'Free', minWords: 40,
    build: n => { const w = [0, 1, 2, 3, 4].map(i => SENTENCE_MAKING[(n * 5 + i) % SENTENCE_MAKING.length].word); return { task: `Make one meaningful sentence with each word: ${w.join(', ')}.` } } },
]
