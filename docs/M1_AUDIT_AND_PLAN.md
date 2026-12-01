# M1 — Full Audit and Prioritized Implementation Plan

Baseline commit: `86046d7` (state after Milestone 2 and installable-app support).
Scope: every part (1–14) of the "Ultimate Transformation Project" specification, checked against the code, the content and the tests.

This plan does not claim the platform makes anyone an advanced writer. Whether it works can only be shown by learners' performance on unseen writing tasks, compared with their own baseline.

## 1. How the audit was done

- Read the engines (`curriculum`, `adaptive`, `mastery`, `monthly`, `coach`, `rules`, `examMarking`), the store and migration, and every page.
- Traced where every score and level shown to the learner comes from.
- Counted content against each phase's needs (`npm run audit`, `tests/audit.ts`).
- Ran all automated checks: 25 unit/content tests (`npm test`), the content audit, and 5 browser suites at 390 px and 1280 px (`npm run e2e`, now in the repository). All pass.
- Re-checked exam formats against official sources (BPSC syllabus; the IBA admission notice). Secondary sources are labelled as such.

## 2. What already works and should be kept

| Area | Current state |
|---|---|
| Daily 60-minute system | 6 blocks with the 10/10/10/10/15/5 allocation. Adaptive modes (remedial / scaffold / challenge) reallocate minutes. Active time counts only while the page is visible and the learner has interacted in the last 45 s. Typing time is tracked separately. |
| Mastery | Evidence-based per lesson: the last 8–12 answers plus errors found in the learner's own writing. Completion is not mastery. Level changes only through exams. |
| Curriculum | 105 lessons in 10 modules. 365-day plan with weekly rhythm, weekly timed writing, 12 monthly unseen exams, and 27 prerequisite pairs enforced by test. |
| Teaching loop | Find-the-error step. Sentence Clinic: try first, then original / corrected / improved, then a targeted follow-up exercise. Hints before solutions in independent writing. |
| Spaced repetition | SM-2 for vocabulary, collocations and missed practice items. Mistake log of 600 entries drives remedial lessons. |
| Bilingual | Three support modes (beginner / intermediate / advanced). Full Bangla interface toggle. Bangla typography rules. |
| Exams | BCS Part A/B mocks follow the official syllabus. 13 timed drills with 13 exam-specific rubrics. Server-timed papers that auto-submit. Official vs practice labels. |
| AI | Inside claude.ai the AI runs server-side through the artifact runtime, with no key in code. Prompts forbid false corrections, require preserved meaning and give no reward for rare words. |
| Rule engine | 0 false corrections on 26 correct texts. Recall 80% on a held-out set of learner errors. Never changes numbers, names or certainty. |
| Delivery | claude.ai artifact (cloud sync), installable web app (offline), single-file version. |

## 3. Critical problems — fix before adding content (P0)

These break rules the specification makes mandatory. Every later milestone depends on honest measurement and safe learner data, so these come first.

| # | Problem | Evidence | Spec |
|---|---|---|---|
| P0-1 | **Scores are invented when AI is unavailable.** The rule engine turns average sentence length into "structure", counts of academic words and lexical variety into "vocabulary", paragraph and linking-word counts into "organisation/cohesion", and marker words ("because", "for example") into "argument". These feed the monthly exam's paragraph, essay, sentence and vocabulary scores, and so the learner's **level**. They also feed weekly assessments, the baseline assessment and the coach's overall score. | `coach.ts scoreRule`, `monthly.ts` lines 61–72, `Assessment.tsx` line 61, `Session.tsx` line 359 | Part 8: "Do not fabricate proficiency scores from word counts, sentence length or the presence of academic vocabulary." |
| P0-2 | **Open reading answers are "graded" by length.** A one-sentence summary counts as correct if it has 10–35 words. An argument evaluation counts as correct if it has 25 or more words. | `Session.tsx` line 248 | Parts 5 and 8 |
| P0-3 | **Content is not versioned.** The day plan is regenerated from code every time. When lessons are reordered (as in Milestone 2), a learner on day 40 suddenly sees different lessons, and past session records point to days whose content has changed. | No version field in `ProgramState`; `buildCurriculum` is used directly | Part 11.4 "versioned curriculum content", "do not destroy existing learner data" |
| P0-4 | **Benchmarks are not human-reviewed.** The 4 rubric benchmark texts and all model answers were written by the developer (AI), and the app does not say so. | `rubric.ts BENCHMARKS` | Part 8 "human-reviewed benchmark samples wherever possible" |
| P0-5 | **The website version puts the API key in the browser.** Each learner may paste an Anthropic key, which is stored in localStorage and used with `dangerouslyAllowBrowser`. It is the learner's own key, not a developer secret, but it is not server-side AI. | `coach.ts apiCall` | Part 11.1–11.2 |
| P0-6 | **Progress on the website is device-only and cannot be exported.** The browser can lose it, and there is no export or printable report. | No export code | Part 11.3, 11.15 |

## 4. Gap analysis by specification part

Severity: **H** = core to writing development; **M** = important; **L** = polish.

| Part | Requirement | Current state | Gap | Sev |
|---|---|---|---|---|
| 2 | 8 phases with fixed day ranges (1–60, 61–120, 121–165, 166–205, 206–270, 271–335, 336–365) | 6 phases by month. Days 1–120 match. Paragraphs run to day 180 (+ précis). **No dedicated reading/critical-thinking phase.** Essays 181–240, professional writing 241–300, exams 301–365. **No final mastery/simulation phase.** | Re-map phases. Add Phase 5 (40 days) and Phase 8 (30 days). Shorten exam pathway to days 271–335 | H |
| 2 | Every day: objective, teaching, guided practice, independent practice, assessment | Learn days teach (146). Apply days (145) re-test yesterday's focus with no new teaching. Review days (48) and exam days are assessments only. | Give apply days a teaching step (worked example + extension). Define a per-day content record so every day is checkable | H |
| 2 | Phase 1 topics | All taught except: **adjectives vs adverbs** as a lesson (only inside parts of speech), **determiners** beyond articles, **singular/plural nouns** as a lesson | 3 small lessons | M |
| 2 | Phase 1 writing: five-word sentences → expansion → correction → connected sentences → simple translation → 50–100-word paragraphs | Sentence, connected, translation and paragraph tasks exist; no "five-word sentence" or "expand" scaffolds in month 1 | Scaffolded task types for days 1–60 | M |
| 2 | Phase 2: adverbial clauses, appositives, sentence combining as explicit topics | Covered only inside other lessons | 2 lessons + lab tracks | M |
| 3 | Sentence Engineering Lab with staged expansion (basic → detail → cause → analytical), Bangla explanation of each change, 11 operation types, **hundreds** of validated items | Sentence Lab has 27 items in single-step modes. Clinic and transformation blocks exist. | New staged-ladder data model, 11 operations, target ≥ 300 items, validation tests | **H** |
| 4 | Coach evaluates 15 criteria and separates 6 problem types (grammar / word choice / unnatural / weak reasoning / structure / optional style) | 10 categories. Issue kinds are grammar / vocabulary / structure / style. "Unnatural expression" and "weak reasoning" are not separate. | Extend the AI schema to 15 criteria and 6 kinds. Rule engine reports only detectable errors | H |
| 4 | For each problem: original, highlight, corrected, English + Bangla explanation, improved version, reason, **new exercise on the same weakness** | All present except a generated exercise per problem (Clinic gives one follow-up per session) | Exercise per weakness, from the item bank by tag, AI-generated when available | M |
| 5 | 8-step revision loop: write → evaluate → **top-3 weaknesses** → hints → rewrite → **compare original vs revised** → transfer exercise → schedule review | Steps 1, 2, 3 (weaknesses), 4, 5 (Clinic rewrite), 7 (follow-up) and 8 (mistake log + SRS) exist in parts. **Step 6 (comparison of drafts) is missing**, and the loop is not mandatory for daily writing. | Make the loop the required end of the writing block; add draft comparison (AI, or rule diff + checklist) | **H** |
| 6 | Three modes with different Bangla density; Bangla–English structure contrasts; natural Bangla | Modes exist. Contrast notes exist in translation lessons only. Bangla not reviewed by teachers. | Contrast boxes in Phase 1–2 grammar lessons; teacher review of Bangla | M |
| 3/7 | Vocabulary entries with 11 fields; categories incl. public administration and everyday | 152 words. Have 9 of 11 fields (missing **common usage mistakes** and **exam contexts** as fields). No public-administration category. | Data model +2 fields. Target ~500 entries; fill fields for all 152 | H |
| 7 | Weekly revision, monthly retention test, collocation, synonym discrimination, word families, notebook | Daily SRS, collocations and application items exist. Monthly exam includes vocabulary items. No synonym-discrimination or word-family drills. No personal vocabulary notebook (the "notebook" is the writing studio). | 3 exercise types + notebook | M |
| 7 | Track recognised / understood / used in exercises / **used independently in writing** — only the last counts as productive | Only SRS recall is tracked | 4-level word knowledge model; scan the learner's own writing for correct use of studied words | **H** |
| 5 (Phase) | 40-day reading programme across 11 topic areas, open responses explained in own words | 18 daily passages + 12 exam passages, 80 short arguments. Topics missing: **international relations, public health, globalisation**. Open responses graded by length (P0-2). | ≥ 40 new passages with question sets and model answers; honest marking of open answers | H |
| 6 (Phase) | Paragraphs progress from 80 to 150–200 words; composition covers descriptive, discursive, academic and executive summary; full writing process | Paragraph and essay tasks exist. Process steps (brainstorm, outline, draft) exist in lessons but are not enforced in tasks. | Process-scaffolded assignments with saved stages | M |
| 8 | Task-specific rubrics; calibrated benchmarks per level; human-reviewed samples; regular unseen assessments; honest fallback | 13 exam rubrics + 1 general rubric. 4 benchmark texts (AI-written). Weekly and monthly unseen assessments exist. Fallback scores invented (P0-1). | Benchmark sets per task type × 6 levels, marked "pending human review" until reviewed. Honest fallback | **H** |
| 9 | 60-minute adaptive day, active time, streak, weekly and monthly assessments, weakness tracking | Present | Keep; adjust allocation for the new phases | L |
| 10 | Simulators per exam: instructions, word limits, timer, auto-submit, criterion feedback, model answers, comparison with benchmark answers; official vs internal labels | BCS 2 papers, Bank 1, IBA 1, 13 drills. Auto-submit, criteria, model answers and labels present. No past papers are presented as official (verified). | ≥ 3 papers per track; benchmark comparison view. Official past papers only if you supply verified copies. | M |
| 11 | Server-side AI, no secrets in the browser, reliable persistence, versioned content, structured content database, submission and assessment history, export, accessibility, regression tests | Artifact: server-side AI and cloud sync. Website: browser key (P0-5), device-only storage (P0-6). No versioning (P0-3). Content is typed TypeScript data (structured; acceptable). Writing history and assessment history exist. **Accessibility weak**: one `focus-visible` style, one `sr-only`, 28 `aria-label`s; never audited. Tests now in repo. | P0 fixes + accessibility audit (keyboard, focus, contrast, labels, reduced motion) | H |
| 12 | Professional UX, distraction-free writing, consistent navigation, no superficial gamification | Generally met; streak is the only game element | Distraction-free mode for daily writing; accessibility work | L |
| 13 | Independent validation: grammar keys, vocabulary, collocations, Bangla, model answers, rubrics, AI feedback, exam formats; test set with ambiguous sentences, British/American spelling, legitimate style variation; false positive and false negative rates; AI vs human comparison | 25 tests; audit in 17 categories; 46-sample rule-engine set with FP/FN figures. **Missing**: ambiguous sentences, British/American pairs, style variants; AI-vs-human comparison (needs AI runtime + human scores). | Extend the evaluation set; build an AI calibration harness that runs inside claude.ai | H |
| 14 | Commit per milestone with reports | No git until now | Done in M1 (repository + baseline) | — |

## 5. Content volume needed

These are honest estimates. All AI-written content needs teacher review before it can be called validated.

| Content | Now | Needed for the spec | New items |
|---|---|---|---|
| Sentence-lab items (staged / single operation) | 27 | ≥ 300 | ~280 |
| Vocabulary entries (11 fields) | 152 (9 fields) | ~500 | ~350 + 2 fields × 152 |
| Reading passages with open tasks and model answers | 30 | ≥ 70 (40-day phase + daily reading + exams) | ~40 |
| Lessons | 105 | ~115 | ~10 (Phase 1–2 gaps, reading-phase skills) |
| Benchmark scripts (task type × level) | 4 | ≥ 8 task types × 6 levels = 48 | ~44 |
| Full exam papers | 4 | ≥ 9 (3 per track) | 5 |

## 6. Prioritized implementation plan

The milestone numbers follow your list. The P0 fixes are pulled into a short **M1-R (remediation)** step first, because M2–M9 depend on honest scores and safe data.

### M1-R — Integrity fixes (**done** — see `docs/M1R_COMPLETION_REPORT.md`)
1. **Honest fallback scoring (P0-1).** Without AI, the rule engine reports only detected errors (with an error rate per 100 words) and objective item scores. Criteria that need understanding (organisation, argument, cohesion, vocabulary precision, task completion) show "not assessed without AI", not a number. Levels come only from objective sections plus AI-marked writing. A monthly exam taken without AI gives a **provisional** level until the writing is marked, either by AI later or by self-marking against the rubric and benchmark answers, clearly labelled.
2. **Open reading answers (P0-2).** Compare with a model answer plus a short self-check list; AI-judged when available. Length is never used as correctness.
3. **Content versioning (P0-3).** Add `contentVersion` to the curriculum and pin it in each learner's program state. Existing learners keep their current sequence for days already done; future days come from the new version, with lessons already taught and mastered not repeated. Migration with tests on saved states.
4. **Label benchmarks (P0-4).** Mark every model answer and benchmark "written by the course authors; not yet reviewed by a teacher" until reviewed.
5. **Export (P0-6).** Export and import progress as a file; printable progress report.

*Acceptance:* no score shown to a learner without AI is derived from length, word counts or vocabulary lists (tested by checking that every score field traces to items or AI); saved states from the current version load without loss (fixture tests); all existing suites pass.

### M2 — Curriculum architecture and content mapping (**done** — see `docs/M2_COMPLETION_REPORT.md`)
Re-map the 365 days to the 8 phases and their day ranges, with monthly exams kept every 30 days. Add a per-day record type (objective, teaching, guided, independent, assessment) and a test that every day has all five. Add a teaching step for apply days. Plan all new content against days; write the Phase 1–2 gap lessons.
*Acceptance:* coverage matrix (spec topic → lesson → days); every day passes the five-part test; prerequisite tests extended.

### M3 — Grammar and Sentence Engineering Lab (2–3 sessions) (**done**: 300 exercises, 400 checked steps — see `docs/M3_COMPLETION_REPORT.md`)
Staged-ladder data model; 11 operations; Bangla explanation of each change; learner builds their own version at each stage; ~300 items authored in batches of ~50, each batch checked by the grammar checker, a meaning-preservation check and a test.
*Acceptance:* every item's model sentences pass validation; learner attempts are checked against accepted patterns or by AI, never against length.

### M4 — Vocabulary and spaced repetition (2 sessions) (**done**: 504 entries with all 11 fields, 4-level knowledge model, 50 confusable sets, 60 word-form items, notebook, revision and retention — see `docs/M4_COMPLETION_REPORT.md`)
Two new fields for all entries; expand to ~500 entries; public-administration and everyday categories; 4-level word-knowledge model with productive use detected in the learner's own writing; synonym-discrimination, word-family and notebook features; weekly revision and monthly retention reports.

### M5 — Reading and critical thinking (2 sessions) (**done**: 40 passages across all 11 topics, 280 skill questions with quoted evidence, written responses, Phase 5 programme — see `docs/M5_COMPLETION_REPORT.md`)
Phase 5 programme: ~40 new passages across all 11 topic areas, each with main idea, inference, purpose, tone, fact vs opinion, assumption and weak-argument tasks, plus open responses with model answers.

### M6 — Paragraph and advanced composition (1–2 sessions) (**done**: seven saved, required process stages; discursive and academic tasks; weekly type rotation; executive summaries guaranteed; paragraph progression tested — see `docs/M6_COMPLETION_REPORT.md`)
Paragraph progression from 80 to 200 words; the full writing process (brainstorm → outline → draft → evaluate → revise → proofread → submit) as saved, required stages; discursive, descriptive, academic and executive-summary tasks.

### M7 — AI Writing Coach and revision engine (2 sessions) (**done**: 15 criteria and 6 problem kinds; the 8-step revision loop on the Coach page and in the daily session; answer-keyed transfer exercises; spaced review of weaknesses; optional server-side AI proxy; calibration page — real AI agreement not yet measured; see `docs/M7_COMPLETION_REPORT.md`)
15-criterion and 6-kind feedback schema; a transfer exercise per weakness; the mandatory 8-step loop with draft comparison; **server-side AI for the website** (see decision D1). AI calibration harness: runs the evaluation set and teacher-scored scripts through the AI inside claude.ai and reports agreement.

### M8 — Exam simulators (1–2 sessions) (**done**: 12 papers, at least 3 per track; a benchmark answer for every writing task with a three-way comparison; exam-day instructions; submit check; no official past papers used — see `docs/M8_COMPLETION_REPORT.md`)
≥ 3 papers per track; comparison against benchmark answers; exam instructions; past papers only from verified copies you provide.

### M9 — Progress analytics and proficiency benchmarking (1 session) (**done**: 48 benchmark scripts, 8 task types × 6 levels; growth against the baseline measured the same way; weakness trends per 1,000 words; weekly vocabulary-level history — see `docs/M9_COMPLETION_REPORT.md`)
Benchmark sets (task type × level); growth reports against baseline; the four vocabulary levels; weakness trends.

### M10 — Security, accessibility, validation, final testing (1–2 sessions) (**done**: axe-core WCAG A/AA audit of 24 pages with 0 violations after fixes; skip link; proxy and import hardening; website security headers; extended evaluation set, 3 false positives fixed — see `docs/M10_COMPLETION_REPORT.md`)
Accessibility audit and fixes (keyboard, focus, contrast, screen-reader labels, reduced motion); security review of the AI proxy; extended evaluation set (ambiguous sentences, British/American spelling, style variants); final regression; report.

Every milestone ends with: tests and content validation, the regression suites, a commit, a completion report and honest limitations.

## 7. Decisions needed from you

- **D1 — AI on the website.** Choose one:
  - (a) Keep AI only in the claude.ai version (server-side through claude.ai, no cost to you).
  - (b) Add a small server function on Netlify or Cloudflare that holds **your** Anthropic API key. Learners get AI on the website, and you pay per evaluation; it needs rate limits.
  - (c) Both.

  Recommendation: (c) — (a) now, and (b) in M7 if you can hold a key. Until then, the in-browser key option should be removed or clearly labelled.
- **D2 — Accounts.** Should website learners have accounts and server-side progress? That means a hosted database, logins and privacy duties. The alternative is file export and import, which M1-R adds. Recommendation: export/import now; decide on accounts after the pilot.
- **D3 — Human review.** Can you arrange one or two English teachers, ideally with BCS/IBA marking experience, to review benchmark scripts, model answers and Bangla explanations? Without them, the content stays labelled "not yet reviewed".
- **D4 — Official past papers.** If you have verified BCS, Bank or IBA past papers, share them; they will be labelled with their source. Otherwise all papers stay labelled as practice papers.

## 8. Honest limits of this plan

- The volumes in section 5 are large. They will be written in validated batches over many sessions. Software tests can show that content is consistent and well-formed, not that it teaches well.
- The rule engine will never judge meaning, argument or precise word choice. Real writing scores need AI or a human marker.
- The real test of the platform is a pilot: learners' unseen-writing scores at month 0, 3, 6 and 12 compared with their baseline. Nothing in this plan replaces that.
