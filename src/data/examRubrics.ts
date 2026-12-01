// Exam-specific marking rubrics. BCS criteria are taken from the wording of the official
// BPSC syllabus (English, Subject Code 003); the split of marks across criteria is WritePro BD's
// teaching rubric, not an official BPSC marking scheme. Bank and IBA rubrics are modelled on
// common marking practice for those exams and are labelled as such.

export type RubricId = 'bcs-essay' | 'bcs-summary' | 'bcs-letter' | 'bcs-translation-be' | 'bcs-translation-eb' | 'bank-essay' | 'bank-letter' | 'bank-report' | 'bank-summary' | 'bank-focus' | 'iba-composition' | 'iba-letter' | 'iba-sentences'
export type Basis = 'grammar' | 'vocabulary' | 'structure' | 'clarity' | 'coherence' | 'organization' | 'argument' | 'formality' | 'effectiveness' | 'length' | 'format'

export interface Criterion { name: string; share: number; descriptor: string; basis: Basis[] }
export interface ExamRubric { id: RubricId; title: string; source: string; criteria: Criterion[] }

const C = (name: string, share: number, descriptor: string, ...basis: Basis[]): Criterion => ({ name, share, descriptor, basis })
const BCS_SRC = 'Criteria follow the BPSC syllabus for BCS (Written) English; the mark split is WritePro BD\'s teaching rubric, not an official BPSC scheme.'
const BANK_SRC = 'Modelled on common marking practice in Bangladeshi bank recruitment exams; not an official scheme of any recruiter.'
const IBA_SRC = 'IBA officially tests English Language & Communication (with a qualifying requirement); this rubric is WritePro BD\'s teaching rubric based on coaching materials, not an official IBA scheme.'

export const EXAM_RUBRICS: Record<RubricId, ExamRubric> = {
  'bcs-essay': { id: 'bcs-essay', title: 'BCS essay', source: BCS_SRC, criteria: [
    C('Reflection and analysis of the topic', 0.3, 'Analyses a contemporary issue with relevant Bangladeshi and international examples, not memorised generalities.', 'argument', 'effectiveness'),
    C('Organisation', 0.2, 'Clear introduction with thesis, developed sections, logical progression, conclusion.', 'organization', 'coherence'),
    C('Clarity and correctness of English', 0.3, 'Ideas expressed clearly and correctly: grammar, sentence control, punctuation.', 'grammar', 'structure', 'clarity'),
    C('Vocabulary and register', 0.1, 'Precise, formal vocabulary without inflated or misused words.', 'vocabulary', 'formality'),
    C('Conformity to the word limit', 0.1, 'Within the word limit set by the question.', 'length'),
  ] },
  'bcs-summary': { id: 'bcs-summary', title: 'BCS summary (within 100 words)', source: BCS_SRC, criteria: [
    C('Central idea', 0.3, 'States the passage\'s main point accurately.', 'effectiveness', 'coherence'),
    C('Coverage of key points', 0.25, 'Includes the essential supporting points; omits examples and detail.', 'argument', 'organization'),
    C('Own words', 0.15, 'Paraphrases rather than copies.', 'vocabulary', 'structure'),
    C('Within 100 words, concise', 0.15, 'Respects the limit; no padding.', 'length'),
    C('Language accuracy', 0.15, 'Correct grammar and clear sentences.', 'grammar', 'clarity'),
  ] },
  'bcs-letter': { id: 'bcs-letter', title: 'BCS letter to the editor', source: BCS_SRC, criteria: [
    C('Format', 0.2, 'The Editor, subject line, request to publish, closing "Yours faithfully", sender description.', 'format'),
    C('Relevance to the passage\'s theme', 0.2, 'Clearly linked to the thematic issue of the given passage.', 'effectiveness'),
    C('Content: problem, impact, solutions', 0.3, 'Specific problem, its impact, and practical solutions naming who should act.', 'argument', 'organization'),
    C('Language and tone', 0.3, 'Correct, formal and courteous English.', 'grammar', 'formality', 'clarity'),
  ] },
  'bcs-translation-be': { id: 'bcs-translation-be', title: 'BCS translation (Bangla → English)', source: BCS_SRC, criteria: [
    C('Accuracy of meaning', 0.45, 'Every idea of the original is rendered; nothing added or lost.', 'effectiveness', 'coherence'),
    C('Natural English', 0.3, 'English word order and idiom, not word-for-word structure.', 'structure', 'vocabulary', 'clarity'),
    C('Grammar and mechanics', 0.25, 'Tense, articles, agreement, punctuation.', 'grammar'),
  ] },
  'bcs-translation-eb': { id: 'bcs-translation-eb', title: 'BCS translation (English → Bangla)', source: BCS_SRC, criteria: [
    C('Accuracy of meaning', 0.5, 'Every idea rendered faithfully.', 'effectiveness'),
    C('Natural, standard Bangla', 0.35, 'Fluent প্রমিত চলিত Bangla; not word-for-word.', 'clarity'),
    C('Spelling and punctuation', 0.15, 'Correct Bangla spelling and punctuation.', 'grammar'),
  ] },
  'bank-essay': { id: 'bank-essay', title: 'Bank exam essay', source: BANK_SRC, criteria: [
    C('Relevance and content', 0.35, 'Accurate, relevant points with correct banking/economic terms and a concrete example.', 'argument', 'effectiveness'),
    C('Organisation', 0.2, 'Clear thesis, paragraphs, conclusion.', 'organization', 'coherence'),
    C('Language accuracy', 0.35, 'Correct grammar and clear sentences.', 'grammar', 'clarity', 'structure'),
    C('Length', 0.1, 'Within the requested length.', 'length'),
  ] },
  'bank-focus': { id: 'bank-focus', title: 'Bank focus writing', source: BANK_SRC + ' "Focus Writing" is reported by secondary sources for recent bank exams; this split is WritePro BD\'s teaching rubric.', criteria: [
    C('Focus and relevance', 0.25, 'Answers the exact question on the current issue; a clear position in the opening.', 'argument', 'effectiveness'),
    C('Analysis and support', 0.25, 'Specific reasons, mechanisms or examples (accurate facts only); one limitation acknowledged.', 'argument', 'coherence'),
    C('Organisation', 0.15, 'Short introduction, focused paragraphs, practical conclusion.', 'organization', 'coherence'),
    C('Language accuracy and concision', 0.35, 'Correct grammar, precise vocabulary, no padding.', 'grammar', 'clarity', 'structure'),
  ] },
  'bank-letter': { id: 'bank-letter', title: 'Bank correspondence', source: BANK_SRC, criteria: [
    C('Format and purpose', 0.25, 'Correct layout; purpose in the first sentence.', 'format', 'organization'),
    C('Accuracy and compliance', 0.3, 'Specific facts, reference numbers, actions and deadlines; no unapproved promises.', 'argument', 'effectiveness'),
    C('Tone', 0.15, 'Courteous, firm, professional.', 'formality'),
    C('Language accuracy', 0.3, 'Correct grammar; plain English.', 'grammar', 'clarity'),
  ] },
  'bank-report': { id: 'bank-report', title: 'Bank report', source: BANK_SRC, criteria: [
    C('Structure', 0.25, 'Purpose, findings, conclusions, recommendations; headings.', 'format', 'organization'),
    C('Objective findings', 0.25, 'Facts stated objectively, ideally with figures.', 'argument'),
    C('Recommendations', 0.2, 'Specific, feasible, with owners.', 'effectiveness'),
    C('Language accuracy', 0.3, 'Correct and concise English.', 'grammar', 'clarity'),
  ] },
  'bank-summary': { id: 'bank-summary', title: 'Bank summary', source: BANK_SRC, criteria: [
    C('Central idea and key points', 0.5, 'Accurate main point and essentials.', 'effectiveness', 'argument'),
    C('Brevity and own words', 0.2, 'Within length; paraphrased.', 'length', 'vocabulary'),
    C('Language accuracy', 0.3, 'Correct grammar.', 'grammar', 'clarity'),
  ] },
  'iba-composition': { id: 'iba-composition', title: 'IBA composition', source: IBA_SRC, criteria: [
    C('Clear position and logical reasoning', 0.35, 'A clear stance supported by logical reasons; handles a counterpoint.', 'argument', 'effectiveness'),
    C('Organisation and concision', 0.25, 'Tight structure; about 200 words; no padding.', 'organization', 'length'),
    C('Language accuracy', 0.3, 'Correct grammar and controlled sentences.', 'grammar', 'structure'),
    C('Precise vocabulary', 0.1, 'Accurate, natural word choice.', 'vocabulary'),
  ] },
  'iba-letter': { id: 'iba-letter', title: 'IBA letter / application / report', source: IBA_SRC, criteria: [
    C('Format and purpose', 0.3, 'Correct layout and clear purpose.', 'format', 'organization'),
    C('Content', 0.3, 'Relevant, specific details.', 'argument'),
    C('Language and tone', 0.4, 'Correct, formal English.', 'grammar', 'formality'),
  ] },
  'iba-sentences': { id: 'iba-sentences', title: 'IBA sentence making', source: IBA_SRC, criteria: [
    C('Meaning shown through context', 0.5, 'Each sentence makes the word\'s meaning clear.', 'effectiveness', 'vocabulary'),
    C('Grammatical correctness', 0.5, 'Correct part of speech and grammar.', 'grammar'),
  ] },
}
