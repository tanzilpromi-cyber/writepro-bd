// ───────────── Content model ─────────────
// All learning content is plain data shaped by these types, so new lessons,
// questions, topics and exercises can be added without touching UI code.

/** Bilingual text: English is required, Bangla is the optional support layer. */
export interface Bi { en: string; bn?: string }

export type LevelNum = 1 | 2 | 3 | 4 | 5 | 6
export type SkillKey = 'sentence' | 'grammar' | 'vocabulary' | 'paragraph' | 'essay' | 'precis' | 'translation' | 'formal' | 'reading'

/** A multiple-choice item. */
export interface MCQ {
  kind: 'mcq'
  id: string
  prompt: string
  options: string[]
  answer: number
  explain: Bi
  skill?: SkillKey
  /** Tag used to detect repeated mistakes (e.g. "sva", "article"). */
  tag?: string
}

/** A "rewrite / correct this" item checked against accepted answers. */
export interface FixItem {
  kind: 'fix'
  id: string
  prompt: string          // instruction
  source: string          // sentence to fix / transform
  accept: string[]        // accepted answers (normalised comparison)
  explain: Bi
  skill?: SkillKey
  tag?: string
}

export type Question = MCQ | FixItem

/** Open writing task with a model answer revealed after the attempt. */
export interface WriteTask {
  id: string
  prompt: string
  hint?: Bi
  model: string
  minWords?: number
}

export interface ExamplePair { wrong?: string; right: string; why: Bi }

export interface Ladder { basic: string; improved: string; advanced: string; why: Bi }

export interface Lesson {
  id: string
  moduleId: string
  title: string
  titleBn?: string
  level: LevelNum
  minutes: number
  objectives: string[]
  explain: Bi[]
  ladder?: Ladder
  examples: ExamplePair[]
  mistakes: ExamplePair[]
  guided: Question[]
  independent: WriteTask[]
  test: Question[]
  /** Where the same concept is taught in reference material (unit and pages only; nothing copied). */
  sources?: SourceRef[]
}

/** A reference to supplemental material. relation: the lesson is consistent with the source, or differs from it (explained in note). */
export interface SourceRef { source: string; unit: string; pages: string; relation: 'consistent' | 'differs'; note?: string }

export interface Module {
  id: string
  num: number
  title: string
  titleBn: string
  summary: Bi
  skill: SkillKey
  lessons: Lesson[]
}

export interface VocabWord {
  word: string
  bn: string
  pron: string            // simple respelling, e.g. "sig-NIF-i-kuhnt"
  pos: string
  def: string
  example: string
  exampleBn: string
  syn: string[]
  ant: string[]
  colloc: string[]
  usage: string           // formal / exam usage note
  cat: VocabCategory
  level: LevelNum
  /** Recognition-only: understand it when reading, but prefer a common word in your own writing. */
  rare?: boolean
  /** M4: a common usage mistake (often by Bangla speakers), marked ✗. */
  mistake?: string
  /** M4: where the word is useful in exams (task type or topic). */
  exam?: string
  /** M4: related forms (analyse → analysis, analytical). Used to detect the word in learners' writing. */
  family?: string[]
}

export type VocabCategory =
  | 'Academic' | 'Formal' | 'Business' | 'Analytical' | 'Economic' | 'Governance'
  | 'Social Issues' | 'Environment' | 'Science & Technology' | 'International Relations' | 'Education' | 'Development' | 'Core Writing'
  | 'Public Administration' | 'Everyday'

export interface PrecisionScale { words: string[]; notes: string[]; context: Bi }

export type EssayType = 'Argumentative' | 'Analytical' | 'Descriptive' | 'Expository' | 'Opinion' | 'Problem-Solution' | 'Compare-Contrast' | 'Cause-Effect' | 'Discursive' | 'Academic'
export type ExamTag = 'BCS' | 'Bank' | 'IBA'

export interface EssayTopic {
  id: string
  title: string
  type: EssayType
  exams: ExamTag[]
  theme: string
  /** Angles to brainstorm from (only for fully guided topics). */
  angles?: string[]
  thesis?: string
  outline?: string[]
  /** M6 academic tasks: the data or study to comment on (illustrative figures). */
  source?: string
}

export interface TranslationItem {
  id: string
  level: LevelNum
  area: 'Basic' | 'Complex' | 'Idiom' | 'Formal' | 'News' | 'Economic' | 'Political'
  bn: string
  wrong: string
  right: string[]
  why: Bi
}

export interface LabItem {
  id: string
  mode: 'Simple → Complex' | 'Informal → Formal' | 'Weak → Precise' | 'Repetitive → Concise' | 'Basic → Analytical'
  level: LevelNum
  source: string
  task: string
  model: string
  why: Bi
  /** Words or ideas a good answer usually contains (soft check only). */
  signals: string[]
}

export interface PrecisPassage {
  id: string
  title: string
  level: LevelNum
  passage: string
  targetWords: number
  centralIdea: string
  model: string
  modelTitle: string
  notes: Bi
}

// ───────────── Learner state ─────────────

export type UiLang = 'en' | 'bn'
export type SupportMode = 'beginner' | 'intermediate' | 'advanced'
export type Goal = 'BCS' | 'Bank' | 'IBA' | 'University' | 'Job' | 'General'

/** Skill scores. `paragraph` and `essay` come from marked writing and are null when the writing
 *  has not been marked (no AI and not self-marked) — never estimated from text features. */
export interface SkillScores { sentence: number; grammar: number; vocabulary: number; paragraph: number | null; reading: number; essay: number | null }
/** How the writing in an assessment was marked. 'pending' = not marked yet. */
export type WritingBasis = 'ai' | 'self' | 'pending'

export interface AssessmentResult {
  date: string
  scores: SkillScores
  level: LevelNum
  weaknesses: (keyof SkillScores)[]
  essayWords: number
  essayText?: string
  writingBasis?: WritingBasis
  selfBands?: Record<string, number>
}

export interface LessonProgress { done: boolean; best: number; attempts: number; lastAt: string }

export interface CardState { ease: number; interval: number; due: string; reps: number; lapses: number; /** M4: date first added (missing on cards saved before M4). */ added?: string }

/** M4: answer-keyed evidence about one word. "meaning" = understanding checks; "use" = controlled-use items (gap fills, word choice, word form). */
export interface WordEvidence { meaningOk: number; meaningMiss: number; meaningLast?: 'ok' | 'miss'; useOk: number; useMiss: number; useLast?: 'ok' | 'miss'; at: string }
/** M4: a word the learner adds to their own notebook. Reviewed with spaced repetition under key `nb:<id>`. */
export interface NotebookEntry { id: string; word: string; meaning: string; example: string; source?: string; addedAt: string }
/** M4: a retention check — studied words tested again later with answer-keyed meaning items. */
/** M6 writing-process stages, in their required order. */
export type CompStage = 'brainstorm' | 'outline' | 'draft' | 'evaluate' | 'revise' | 'proofread' | 'submit'
export interface CompositionProject {
  id: string; topicId: string; week?: number; createdAt: string
  stages: Partial<Record<CompStage, { text: string; at: string }>>
  /** Draft in progress across several plan days, before the draft stage is saved. */
  draftWork?: string
  evaluation?: { checks: boolean[]; weakest: string; by: 'self' | 'ai'; comment?: string }
  /** Errors the rule engine detected before and after proofreading (detectable errors only). */
  errorsBefore?: number; errorsAfter?: number
  submittedAt?: string
}
/** M5: results for one Critical Reading passage. `skills` holds first-attempt correctness per skill. */
export interface CriticalResult { at: string; skills: Record<string, boolean>; response?: { ok: boolean; by: 'self' | 'ai'; at: string } }
export interface RetentionCheck { date: string; asked: number; correct: number; missed: string[] }

export interface WritingDoc {
  id: string
  kind: 'Essay' | 'Paragraph' | 'Précis' | 'Translation' | 'Report' | 'Letter' | 'Free'
  title: string
  prompt?: string
  text: string
  firstDraft?: string
  revisions: { at: string; text: string }[]
  createdAt: string
  updatedAt: string
  score?: number
  /** Set when the score came from AI marking. Older pieces may hold rule-engine estimates, which are not shown. */
  scoreBy?: 'ai'
}

export interface FeedbackRecord {
  id: string
  at: string
  engine: 'rule' | 'ai'
  words: number
  /** AI score, or null. Records saved before M1-R may hold rule-engine numbers: read them through scoredFeedback(). */
  overall: number | null
  categories: Record<string, number>
  errorTags: string[]
  errorsPer100?: number
}

export interface ActivityDay { date: string; words: number; answered: number; correct: number; minutes: number; typingSeconds?: number }

export interface DailyState { date: string; done: Record<string, boolean>; scores: Record<string, number> }

export interface MockAttempt {
  id: string
  examId: string
  at: string
  answers: Record<string, string>
  score?: number
  maxScore?: number
  engine?: 'rule' | 'ai' | 'mixed'
  taskScores?: Record<string, number>
  itemScores?: Record<string, number>
  feedback?: Record<string, string>
  criteria?: Record<string, { name: string; marks: number; max: number; comment?: string }[]>
  endsAt?: number
  submitted?: boolean
  /** M8: where the learner places each writing answer against the benchmark and model answers. */
  placement?: Record<string, 'below' | 'near' | 'between' | 'model'>
}

// ───────────── 365-day program ─────────────

export type BlockId = 'grammar' | 'vocab' | 'transform' | 'reading' | 'writing' | 'feedback'
export type Track = 'BCS' | 'Bank' | 'IBA' | 'Mixed'

export interface BlockRecord { seconds: number; done: boolean; correct: number; total: number; planned: number }
/** What a day taught, saved when the session starts, so history survives curriculum changes. */
export interface SessionSnapshot { v: number; type: string; stage: number; focusTitle: string; focusId?: string; prompt: string }
export interface SessionRecord {
  day: number
  date: string
  snapshot?: SessionSnapshot
  blocks: Partial<Record<BlockId, BlockRecord>>
  writing?: { text: string; words: number; typingSeconds: number; overtime: boolean; score?: number; engine?: 'rule' | 'ai'; errors?: number; revisedText?: string; revisedErrors?: number; hintsUsed: number; categories?: Record<string, number> }
  mode?: 'remedial' | 'challenge' | 'scaffold' | 'standard'
  completedAt?: string
}
export interface MonthlyResult {
  month: number
  date: string
  scores: SkillScores
  writingScore: number | null
  writingCategories: Record<string, number>
  writingBasis?: WritingBasis
  selfBands?: Record<string, number>
  /** True when the level was set without independent (AI) marking of the writing. */
  provisional?: boolean
  /** Objective-only components (answer keys), so the result can be recomputed after later marking. */
  items?: { grammar: number; sentence: number; vocab: number; reading: number }
  errorsPer100?: number
  complexity: { avgLen: number; complexShare: number; transitions: number; words: number }
  level: LevelNum
  engine: 'rule' | 'ai'
  objective: { correct: number; total: number }
  readingCorrect: number
  weaknesses: string[]
  roadmap: string[]
  writingText: string
}
export interface ProgramState {
  startedAt: string
  startMonth: number
  track: Track
  day: number
  lastAdvanceDate?: string
  sessions: Record<number, SessionRecord>
  monthly: MonthlyResult[]
  weekly: WeeklyResult[]
  /** Curriculum version this program follows (see engine/versioning.ts). */
  contentVersion?: number
  /** Lessons added before today by a curriculum update, taught as catch-up in coming sessions. */
  catchUp?: string[]
  versionLog?: { from: number; to: number; day: number; date: string; added: string[]; alreadyMet: string[]; seen?: boolean }[]
}
export interface WeeklyResult { week: number; day: number; date: string; score: number | null; categories: Record<string, number>; errorsPer100?: number; selfScore?: number; words: number; engine: 'rule' | 'ai'; prompt: string }

export interface UserState {
  version: 1
  name: string
  goal: Goal
  uiLang: UiLang
  support: SupportMode
  supportAuto: boolean
  theme: 'system' | 'light' | 'dark'
  createdAt: string
  assessment?: AssessmentResult
  lessons: Record<string, LessonProgress>
  vocab: Record<string, CardState>
  docs: WritingDoc[]
  feedback: FeedbackRecord[]
  activity: ActivityDay[]
  mistakeTags: Record<string, number>
  daily?: DailyState
  dailyHistory: Record<string, number>
  mocks: MockAttempt[]
  labDone: Record<string, number>
  translationDone: Record<string, number>
  weeklyGoal: number
  /** Post-M10: minutes per daily session (30, 45, 60 or 90). Missing = 60. */
  sessionMinutes?: 30 | 45 | 60 | 90
  apiKey?: string
  program?: ProgramState
  itemSrs: Record<string, CardState>
  mistakeLog: { date: string; tag: string }[]
  mastery: Record<string, { r: (0 | 1)[]; at: string }>
  drills: Record<string, { n: number; scores: { at: string; total: number; max: number; engine: 'ai' | 'rule' | 'self' }[] }>
  typing: Record<string, number>
  /** M4 vocabulary evidence, notebook and retention checks. */
  wordEvidence: Record<string, WordEvidence>
  notebook: NotebookEntry[]
  retentionChecks: RetentionCheck[]
  /** M5 Critical Reading results, by passage id. Skill answers record the first attempt only. */
  criticalDone: Record<string, CriticalResult>
  /** M6 compositions written through the seven-stage process. */
  compositions: Record<string, CompositionProject>
  /** M7 revision loops and the spaced review of weaknesses (keyed by error tag). */
  revisions: import('./engine/revision').RevisionRecord[]
  weaknessReview: Record<string, CardState>
  /** M9: weekly snapshots of vocabulary-knowledge counts at levels 1–4. */
  vocabHistory: { date: string; counts: [number, number, number, number] }[]
}
