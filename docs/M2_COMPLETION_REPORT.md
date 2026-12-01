# M2 — Curriculum Architecture and Content Mapping: Completion Report

## Summary
The 365-day plan now follows the specification's eight phases by **day range**, instead of the earlier six month-based phases. Every learning day is assigned exactly; no padding or filler days were needed in any track. Every day of the year has an explicit five-part record:
1. objective
2. teaching
3. guided practice
4. independent writing
5. assessment

These are tested, and each part is shown in the session.

| Phase | Days | What it develops |
|---|---|---|
| 1 English Foundations | 1–60 | Grammar foundations; five-word sentences → expansion → connected sentences → 60–90-word paragraphs |
| 2 Sentence Mastery | 61–120 | Clauses, transformation, combining, paraphrase, concision, variety |
| 3 Vocabulary and Natural Expression | throughout | Daily vocabulary block: new words on learning days to day 270, collocations days 61–335, spaced review all year |
| 4 Paragraph Mastery | 121–165 | Paragraph length grows from about 80 to 180+ words; weekly expansion and compression tasks |
| 5 Reading and Critical Thinking | 166–205 | Main idea, inference, purpose and tone, fact and opinion, argument structure, evidence, assumptions, fallacies; writing is summaries and critical responses |
| 6 Advanced Composition | 206–270 | One essay a week through brainstorm → outline → draft → evaluate → revise → proofread → submit; reports, letters, executive summaries |
| 7 Competitive Examination Excellence | 271–335 | Separate BCS, Bank and IBA pathways; exam lessons get extra timed-practice days; six topic briefings |
| 8 Final Mastery and Simulation | 336–365 | Full simulations with debriefs, personal weakness elimination, advanced essay challenges, précis and translation under exam conditions |

Monthly unseen exams stay on days 30, 60, … 330 and 365. Weekly timed assessments are on every 7th day, with tasks now matched to the phase.

## What changed

### Engine (`src/engine/curriculum.ts`)
- **Phases and focus lists.** Phases are defined by day range, with an ordered focus list per phase and per track.
- **Spans.** Each focus runs for a set number of learning days:
  - lessons: 2 (learn + apply);
  - practice units: 1;
  - exam-track lessons: 3–5.
- **Extra practice days.** In Phase 7, the third and later days of a lesson draw *new* exercises on the same skills, not the same lesson test again.
- **Writing generator** rewritten per phase (table above).
- **Five-part record.** `DayPlan.parts` holds the five parts; `phaseCapacity()` checks that each phase's learning days match its plan exactly.
- **Session teaching steps** (each day type now shows the teaching its record promises):
  - apply days: a recap with a worked example and a common mistake;
  - extra practice days: a technique recap;
  - review days: an error review of the rule behind each recent recurring mistake;
  - consolidation days: a month recap of each lesson's key rule.
- **Monthly exams** now take their items from the learner's own plan, so they never test a lesson not yet taught.

### Content
- **11 new lessons**, each with full structure (Bangla explanations, examples, mistakes, guided items, test items, independent task):
  - capitals and end punctuation;
  - singular and plural nouns;
  - determiners and quantifiers;
  - adjectives and adverbs;
  - adverbial clauses;
  - appositives;
  - sentence combining;
  - making inferences;
  - author's purpose and tone;
  - fact, opinion and claim;
  - identifying argument structure.
- **27 new teaching cards** for practice units, including:
  - skimming and scanning;
  - comparing viewpoints;
  - critical reading of news;
  - the complete writing process;
  - discursive essays;
  - academic conventions;
  - six topic briefings (frameworks only, no statistics);
  - IBA comprehension, sentence-correction and vocabulary strategies;
  - BCS paper planning and common script mistakes;
  - full simulation and debrief;
  - weakness elimination;
  - advanced essay challenge.
- **Two existing cards expanded** to meet the minimum explanation length.

### Existing learners (curriculum version 2 → 3)
This is the first real use of the M1-R versioning.
- Nothing done is deleted or re-dated.
- Lessons the new plan places before a learner's current day, but which they have not met, are scheduled as catch-up sessions.
- A one-time notice explains the change.
- New programs record the current version, so they never see the notice.

## Testing

| Check | Result |
|---|---|
| Typecheck and lint | clean |
| `npm test` | **43 / 43** (7 new phase tests) |
| Content audit | 0 issues in all 17 categories; 116 lessons, 536 practice items, 65 practice units, 163 learn days, 0 without teaching |
| Browser suites (`npm run e2e`, 390 px light / 1280 px dark) | 7 suites pass, no console errors or overflow. New `phases.cjs`: 14 assertions per width |

**The new phase tests check that:**
- the day ranges match the specification exactly, and the exam days are correct;
- each phase's learning days are filled exactly by its focus list in all four tracks, with no filler days;
- every day has all five parts, and every lesson or card can supply them;
- no focus repeats within a track (apart from at most 5 timed-practice days);
- the specification's topics for Phases 1, 2, 4 and 5 are each taught in that phase;
- writing develops within phases: Phase 1 runs from five-word sentences to paragraphs; paragraph length grows; Phase 5 writing is only summaries and critical responses; all composition process steps occur;
- every teaching card has a full explanation and a strong example that passes the grammar check;
- prerequisite order holds, with 10 new prerequisite pairs (37 in total).

**The browser checks confirm:**
- a new program records version 3 and shows no notice;
- the phase map appears on the Program page;
- each day type shows its teaching step;
- a simulated learner on version 2 at day 40 is upgraded with 14 catch-up lessons, keeps their earlier sessions, sees and can dismiss the notice, and starts today with a catch-up lesson.

## Remaining limitations
- **AI-written content.** All new lessons and cards were written by the course author (AI). They pass automated consistency checks, but they have not been reviewed by a teacher (decision D3).
- **Exam-phase practice days.** Phase 7 uses up to 5 "Timed Practice and Error Review" days per track. These reuse one teaching card with different timed tasks.
- **Same 30 passages.** The reading phase is now structured, but it still draws on the existing 30 passages. M5 adds about 40 passages across the missing topic areas (international relations, public health, globalisation).
- **Sentence Engineering Lab** (M3) and the vocabulary expansion (M4) are still to come. The Phase 3 vocabulary schedule currently draws on 152 words, which run out before day 270.
- **No evidence of effectiveness yet.** The sequence is a design decision, checked for internal consistency. Whether it improves learners' writing can only be shown by their unseen-assessment results.

## Coverage matrix (BCS track)
Generated from the plan itself (`buildCurriculum('BCS')`).

### Phase 1 — English Foundations (days 1–60)

| Days | Focus | Kind |
|---|---|---|
| 1–2 | Parts of Speech for Writers | lesson m1-l19 |
| 3–4 | Subject, Verb and Object | lesson m1-l01 |
| 5–6 | Simple Sentences | lesson m1-l03 |
| 8–9 | Capital Letters and End Punctuation | lesson m1-l23 |
| 10–11 | Subject–Verb Agreement | lesson m1-l07 |
| 12–13 | Essential Tenses for Writing | lesson m2-l01 |
| 15–16 | Questions and Negative Sentences | lesson m1-l20 |
| 17–18 | There Is / There Are | lesson m1-l21 |
| 19–20 | Singular and Plural Nouns | lesson m2-l14 |
| 22–23 | Articles: a, an, the | lesson m2-l02 |
| 24–25 | Determiners and Quantifiers | lesson m2-l15 |
| 26 | Sentence Expansion: Adding Detail | unit (teaching card) |
| 27–31 | Prepositions and Verb Patterns | lesson m2-l03 |
| 32–33 | Pronoun Usage | lesson m2-l06 |
| 34–35 | Adjectives and Adverbs | lesson m2-l16 |
| 36–38 | Tense Consistency | lesson m1-l08 |
| 39–40 | Determiners, Countable and Uncountable Nouns | lesson m2-l05 |
| 41–42 | Modal Verbs | lesson m2-l10 |
| 43–45 | Compound Sentences | lesson m1-l04 |
| 46–47 | Conjunctions and Linking Words | lesson m2-l04 |
| 48–49 | Modifiers and Comparatives | lesson m2-l07 |
| 50–52 | Punctuation for Formal Writing | lesson m2-l11 |
| 53–54 | Common Errors of Bangladeshi Learners | lesson m2-l12 |
| 55–56 | Word Order and Basic Translation | lesson m7-l01 |
| 57 | First Paragraphs: Connecting Sentences | unit (teaching card) |

### Phase 2 — Sentence Mastery (days 61–120)

| Days | Focus | Kind |
|---|---|---|
| 61–62 | Understanding Sentence Structures | lesson m1-l02 |
| 63–64 | Complex Sentences | lesson m1-l05 |
| 65–66 | Avoiding Sentence Fragments | lesson m1-l16 |
| 68–69 | Avoiding Run-on Sentences | lesson m1-l17 |
| 70–71 | Compound-Complex Sentences | lesson m1-l06 |
| 72–73 | Relative Clauses | lesson m1-l12 |
| 75–76 | Noun Clauses | lesson m1-l22 |
| 77–78 | Adverbial Clauses | lesson m1-l24 |
| 79–80 | Conditional Sentences | lesson m1-l11 |
| 82–83 | Active and Passive Voice | lesson m1-l09 |
| 84–85 | Direct and Indirect Speech | lesson m1-l10 |
| 86–87 | Gerunds and Infinitives | lesson m2-l08 |
| 91–92 | Participial Phrases | lesson m1-l13 |
| 93–94 | Appositives | lesson m1-l25 |
| 95–96 | Parallel Structure | lesson m1-l14 |
| 98–99 | Sentence Combining | lesson m1-l26 |
| 100–101 | Sentence Transformation | lesson m1-l18 |
| 102–103 | Paraphrasing | lesson m6-l03 |
| 105–106 | Concise Sentences and Word-Count Management | lesson m6-l05 |
| 107–108 | Sentence Variety | lesson m1-l15 |
| 109–110 | Agreement with Complex Subjects | lesson m2-l09 |
| 112–113 | Advanced Sentence Patterns | lesson m2-l13 |
| 114–115 | Translating Complex Sentences | lesson m7-l02 |
| 116–117 | Thinking Directly in English | lesson m10-l01 |

### Phase 4 — Paragraph Mastery (days 121–165)

| Days | Focus | Kind |
|---|---|---|
| 121–122 | Topic Sentences | lesson m4-l01 |
| 123–124 | Supporting Sentences | lesson m4-l02 |
| 125–126 | Explanation and Examples | lesson m4-l03 |
| 128–129 | Precision, Not Complexity | lesson m3-l01 |
| 130–131 | Logical Flow | lesson m4-l04 |
| 132–133 | Coherence | lesson m4-l05 |
| 135–136 | Cohesion | lesson m4-l06 |
| 137 | Cohesion Across a Paragraph | unit (teaching card) |
| 138–139 | Concluding Sentences | lesson m4-l07 |
| 140–142 | Unity of Paragraphs | lesson m4-l08 |
| 143–144 | Collocations | lesson m3-l02 |
| 145–146 | Transition Words | lesson m4-l09 |
| 147–151 | Paragraph Structures | lesson m4-l10 |
| 152 | Descriptive Paragraphs | unit (teaching card) |
| 153 | Narrative Paragraphs | unit (teaching card) |
| 154 | Expository Paragraphs | unit (teaching card) |
| 155 | Argumentative Paragraphs | unit (teaching card) |
| 156 | Compare–Contrast Paragraphs | unit (teaching card) |
| 158 | Cause–Effect Paragraphs | unit (teaching card) |
| 159 | Problem–Solution Paragraphs | unit (teaching card) |
| 160–161 | Formal and Informal Register | lesson m3-l03 |
| 162–163 | Restructuring for Natural English | lesson m7-l05 |
| 165 | Paragraph Expansion and Compression | unit (teaching card) |

### Phase 5 — Reading and Critical Thinking (days 166–205)

| Days | Focus | Kind |
|---|---|---|
| 166 | Reading Strategy: Skimming and Scanning | unit (teaching card) |
| 167–168 | Identifying the Central Idea | lesson m6-l01 |
| 169–170 | Making Inferences | lesson m10-l13 |
| 172–173 | Author's Purpose and Tone | lesson m10-l14 |
| 174–175 | Fact, Opinion and Claim | lesson m10-l15 |
| 176–177 | Identifying the Structure of an Argument | lesson m10-l16 |
| 181–182 | Identifying Assumptions | lesson m10-l04 |
| 183–184 | Evaluating Evidence | lesson m10-l05 |
| 185–186 | Avoiding Logical Fallacies | lesson m10-l06 |
| 188 | Comparing Two Viewpoints | unit (teaching card) |
| 189–190 | Hedging and Academic Caution | lesson m10-l02 |
| 191–192 | Describing Trends, Numbers and Data | lesson m10-l03 |
| 193 | Analytical Responses to Data | unit (teaching card) |
| 195 | Critical Reading of News Reports | unit (teaching card) |
| 196–197 | Removing Unnecessary Information | lesson m6-l02 |
| 198–199 | Maintaining Original Meaning | lesson m6-l04 |
| 200–202 | Titles and Précis Technique | lesson m6-l06 |
| 203 | Summary Under Time Pressure | unit (teaching card) |
| 204 | Integrating Evidence | unit (teaching card) |
| 205 | Summarising Official Documents | unit (teaching card) |

### Phase 6 — Advanced Composition (days 206–270)

| Days | Focus | Kind |
|---|---|---|
| 206 | The Complete Writing Process | unit (teaching card) |
| 207–211 | Understanding Essay Questions | lesson m5-l01 |
| 212–213 | Brainstorming | lesson m5-l02 |
| 214–215 | Developing a Central Argument (Thesis) | lesson m5-l03 |
| 216–218 | Creating an Outline | lesson m5-l04 |
| 219–220 | Writing Introductions | lesson m5-l05 |
| 221–222 | Developing Body Paragraphs | lesson m5-l06 |
| 223–225 | Supporting Arguments with Evidence | lesson m5-l07 |
| 226–227 | Using Examples Effectively | lesson m5-l08 |
| 228–229 | Writing Counterarguments | lesson m5-l09 |
| 230–232 | Writing Conclusions | lesson m5-l10 |
| 233–234 | Maintaining Logical Flow | lesson m5-l11 |
| 235–236 | Avoiding Repetition | lesson m5-l12 |
| 237–241 | Improving Academic Tone | lesson m5-l13 |
| 242 | Argumentative Essays | unit (teaching card) |
| 243 | Analytical Essays | unit (teaching card) |
| 244 | Problem–Solution Essays | unit (teaching card) |
| 245 | Opinion Essays | unit (teaching card) |
| 246 | Compare–Contrast and Cause–Effect Essays | unit (teaching card) |
| 248 | Discursive Essays | unit (teaching card) |
| 249 | Descriptive and Narrative Essays | unit (teaching card) |
| 250–251 | Trade-offs and Nuanced Positions | lesson m10-l07 |
| 252 | Academic Writing Conventions | unit (teaching card) |
| 253–255 | Formal Letters and Letters to the Editor | lesson m8-l01 |
| 256–257 | Official Emails | lesson m8-l03 |
| 258–259 | Reports | lesson m8-l05 |
| 260–262 | Executive Summaries | lesson m8-l06 |
| 263–264 | Writing Recommendations That Work | lesson m10-l08 |
| 265–266 | Professional Tone and Clarity | lesson m8-l09 |
| 267 | Professional Tone Under Pressure | unit (teaching card) |

### Phase 7 — Competitive Examination Excellence (days 271–335) — BCS track shown; Bank, IBA and Mixed have their own lists

| Days | Focus | Kind |
|---|---|---|
| 271–274 | BCS: Reading Comprehension (60 marks) | lesson m9-l01 |
| 275 | BCS: Passage-Based Grammar | unit (teaching card) |
| 276–280 | BCS: Summary Within 100 Words (20 marks) | lesson m9-l02 |
| 281–285 | BCS: Letter to the Editor (20 marks) | lesson m9-l03 |
| 286–290 | BCS: The 50-Mark Essay | lesson m9-l04 |
| 292 | BCS: Topical Analysis | unit (teaching card) |
| 293–296 | BCS: Translation Both Ways (50 marks) | lesson m9-l05 |
| 297–301 | Idiomatic Expressions | lesson m7-l03 |
| 302–303 | Formal, News and Editorial Translation | lesson m7-l04 |
| 304 | Editorial Translation | unit (teaching card) |
| 305 | Topic Briefing: Economy and Development | unit (teaching card) |
| 306 | Topic Briefing: Governance and Public Administration | unit (teaching card) |
| 308 | Topic Briefing: Climate and Environment | unit (teaching card) |
| 309 | Topic Briefing: Technology and Society | unit (teaching card) |
| 310 | Topic Briefing: Education, Youth and Employment | unit (teaching card) |
| 311 | Topic Briefing: Bangladesh and the World | unit (teaching card) |
| 312 | Economic and Policy Vocabulary | unit (teaching card) |
| 313 | Governance Vocabulary | unit (teaching card) |
| 315–316 | Notices | lesson m8-l07 |
| 317–318 | Memorandums | lesson m8-l08 |
| 319–320 | Applications | lesson m8-l02 |
| 322–323 | Business Correspondence | lesson m8-l04 |
| 324–325 | Persuasive Professional Writing | lesson m10-l09 |
| 326 | Plain English in Professional Writing | unit (teaching card) |
| 327 | Internal Communication | unit (teaching card) |
| 331 | Writing Requests and Follow-ups | unit (teaching card) |
| 332 | BCS: Planning the Full Paper | unit (teaching card) |
| 333 | BCS: Common Mistakes in Answer Scripts | unit (teaching card) |
| 334–335 | Timed Practice and Error Review | unit (teaching card) |

### Phase 8 — Final Mastery and Simulation (days 336–365)

| Days | Focus | Kind |
|---|---|---|
| 336–338 | Timed Essay Planning | lesson m10-l11 |
| 339 | Exam Strategy: Time Allocation | unit (teaching card) |
| 340–343 | Full Simulation and Debrief | unit (teaching card) |
| 345–346 | A Proofreading System | lesson m10-l10 |
| 347 | Exam Strategy: Error Checklist | unit (teaching card) |
| 348–350 | Personal Weakness Elimination | unit (teaching card) |
| 352 | Exam Strategy: Answering the Question Asked | unit (teaching card) |
| 353–355 | Advanced Essay Challenge | unit (teaching card) |
| 356–357 | Précis and Translation Under Exam Conditions | unit (teaching card) |
| 359 | Concise Analytical Expression | unit (teaching card) |
| 360–361 | Integrated Writing Review | unit (teaching card) |

