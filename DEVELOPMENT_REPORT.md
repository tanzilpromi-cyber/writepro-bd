# WritePro BD — Development Report

## Architecture

- **Stack:** React 19 + TypeScript + Tailwind CSS 3, built with Vite. `SINGLE=1 npm run build` produces one self-contained HTML file (`dist/index.html`); `artifact/writepro-bd.html` is the same build packaged for claude.ai.
- **Content as data** (`src/data/`): lessons, questions, vocabulary, topics, translations, Sentence Lab items, précis passages, assessment and mock exams are typed data (`src/types.ts`). Adding a lesson or question means adding one object; no UI change is needed.
- **Learner state** (`src/store/`): one `UserState` object, saved to browser storage on every change. When the app runs on claude.ai, it also syncs privately to the user's account (`data/users/<id>/state` via the `db` capability), so progress follows the learner across devices.
- **Evaluation engines** (`src/engine/coach.ts`):
  - *Rule-based engine* (`rules.ts`): about 60 transparent patterns for grammar, articles, prepositions, countable nouns, tense, Bangla-influenced errors, punctuation and formality, plus text metrics. It is always available and always labelled "Rule-based estimate (not AI)".
  - *Claude engine*: the same result shape, using the claude.ai `sample` capability (no key needed) or, when self-hosted, an Anthropic API key via the official SDK (`claude-opus-5-5`, with server-side refusal fallback).
- **Learning engine** (`src/engine/learning.ts`): the level (assessment, then promotion from demonstrated work), a roadmap ordered by goal and weaknesses, next-lesson recommendation driven by repeated mistake types, SM-2 spaced repetition, an adaptive daily challenge, and automatic Bangla-support reduction.

## Content inventory

| Area | Count |
|---|---|
| Modules / lessons | 8 / 77 (each with objectives, bilingual explanation, examples, common mistakes, guided practice, independent writing task with model, short test) |
| Practice questions (MCQ + correction) | ~300 |
| Vocabulary words (12 categories, full bilingual entries) | 120, plus 8 precision ladders |
| Essay topics / fully guided topics | 100 / 12 |
| Paragraph topics | 50 |
| Translation items (Bangla, common wrong version, natural English, reason) | 31 |
| Sentence Lab transformations (5 modes) + IBA sentence-making words | 27 + 12 |
| Précis passages with model answers | 5 |
| Mock exams | BCS Part A, BCS Part B, Bank, IBA |

All passages and questions are original practice material. The BCS papers follow the official BPSC syllabus (Subject Code 003). The IBA paper follows a coaching-centre syllabus (MAKER'S) and is labelled as such. Bank formats vary by recruiter and are labelled as common formats.

## Phases and testing

1. **Architecture, UI, dashboard, profile, assessment, roadmap**: done. The assessment shows no answers until the end; level weights grammar, sentences and essay most heavily, so vocabulary alone cannot raise it.
2. **Sentence construction, grammar, vocabulary, exercises**: done. MCQ options are shuffled deterministically so the correct answer position is not guessable (always picking B now scores Level 2, not Level 5).
3. **Paragraphs, Essay Academy, translation, précis**: done.
4. **Writing Studio, evaluation engine, AI coach**: done.
5. **BCS, Bank, IBA pathways, mock exams**: done. Mock exams have a timer with auto-submit, autosave, word limits, model answers only after submission, and AI, rule-based or self-marking that is labelled honestly.
6. **Analytics, adaptive learning, QA**: done. Progress has a weekly report and an "improving vs only completing lessons" check.

Automated checks run after the build:
- **Rule engine:** a paragraph seeded with 14 typical errors produced 14 correct detections; a correct paragraph produced zero false positives (score 86).
- **Content integrity:** 100 essay topics; every mistake tag maps to an existing lesson; every lesson has all required parts.
- **End-to-end (Playwright):** at 1280 px light and 390 px dark, the test completed the assessment, a lesson test, a grammar drill, vocabulary review, coach feedback, Writing Studio autosave, the Sentence Lab, the translation trainer, mock exam start-and-submit and the Bangla interface toggle, then reloaded the page. It also opened every route. Result: no console errors and no horizontal overflow.

## Known limitations

- The rule-based engine cannot judge meaning, argument quality or Bangla translations; those need AI evaluation, or self-marking in mock exams.
- Statistics in model answers are kept approximate on purpose; learners should verify current figures before quoting them in exams.
- Previous-year BCS, bank and IBA questions are not included, because they could not be verified from this environment.

---

# Release 2: The 60-Minute Daily Mastery System (365 days)

## Audit findings that drove the redesign
| Gap in release 1 | Change |
|---|---|
| A 6-part "Daily Challenge" with no time model | Replaced by a timed **60-minute session runner** (`pages/Session.tsx`) with six blocks, per-block active timers, completion indicators and session progress. |
| No calendar | **365-day curriculum generator** (`engine/curriculum.ts`): 12 months in 6 phases, weekly rhythm (6 learn/apply days + 1 review day), consolidation, and a proficiency exam every 30 days, with a final exam on day 365. |
| Level promoted by lesson completion | Removed. The level now comes **only** from the baseline, monthly or final exams (`currentLevel`, `demonstratedLevel`). |
| Reading content too thin for a year | 30 original passages (12 held out for exams only) and 80 critical-reasoning arguments. |
| No yearly writing progression | Six writing stages: sentences → connected writing → paragraphs/précis → week-long essay builds → professional writing → exam-track tasks. |
| Rubric not written down | Band descriptors for 10 categories plus 4 benchmark paragraphs (`data/rubric.ts`), fed into AI marking. |
| Specialization always open | Module 9 (12 track lessons) and the track tasks are gated until month 11, or until a monthly exam shows Level 5. |
| Question IDs sequential | Content-hash IDs, so spaced-repetition history survives new content. |
| Sync document could overflow | Daily writing text is stored in per-month cloud documents. |

## How the system adapts
- **Allocation:** each day starts at 10/10/10/10/15/5 minutes. Three minutes move from the strongest to the weakest practice skill when they differ by 10 or more points. In exam months, longer timed writing takes time from transformation. Feedback time is never reduced.
- **Remedial:** an error type repeated 3+ times in 14 days puts that lesson at the start of the grammar block and adds 2 minutes.
- **Challenge:** grammar ≥90% and writing ≥75 in three straight sessions adds harder items and a 20% longer writing target.
- **Scaffold:** three writing scores under 50 open the hints at once and lower the target by 20%.
- **Spaced repetition:** applies to words, collocations and every missed grammar or transformation item. Items retire once their review interval passes 60 days.
- **Profile:** grammar accuracy, vocabulary retention, sentence construction, writing fluency (words per minute of *active typing*), paragraph structure, essay organisation, analytical reasoning, recurring mistakes and time management.
- **Honest time:** a block's timer runs only while the page is visible and you have interacted in the last 45 seconds. Writing minutes are measured only while typing in the writing block. Pasting is disabled in daily and exam writing.
- **Hints before solutions:** up to three hints, revealed one at a time and counted. Model answers appear only after your own correction is submitted.
- **Daily spacing:** the next program day unlocks only on a later calendar date.

## Monthly proficiency exams
These are objective items drawn from everything taught so far, a held-out reading passage, and an unseen timed writing task. Each month produces a writing report, grammar development, vocabulary retention, sentence complexity compared with the baseline essay, paragraph and essay quality, identified weaknesses, and next month's roadmap.

Levels are capped by what each month's task can measure (an early sentence task cannot certify Level 5 or 6). A cap never demotes a learner who has already shown a higher level and performs at the cap.

## Verification (this release)
- **Curriculum:** 365 days for every track, with 12 exam days (days 30…330 and 365) and no learning day missing a focus.
  - 291 learning days, each with a **unique** writing task (BCS, IBA and Mixed: 0 repeated prompts; Bank: 1).
  - Reading: 98 items are introduced in level order, one every three learning days.
- **Rule-engine calibration on the benchmarks:** the weak anchor (35) scores 47 and competent anchors score 82–85. The rule engine cannot separate strong from exceptional writing, so its score is capped at 85 and AI marking is recommended.
- **End-to-end (Playwright):** at 390 px light and 1280 px dark, the test ran program setup, all six blocks (spaced review created), completion, next-day unlock on a later date, the monthly exam and the 9-section report. The release-1 suite was re-run. No console errors and no page overflow.

## Known limitations
- Without AI, writing scores are rule-based estimates and Bangla translations cannot be marked automatically.
- Transformation and translation items (27 lab, 31 translation, ~100 correction items) return through spaced review after the first pass. They are the area most worth expanding next.
- Only 4 full mock papers exist. Later exam-month mock days reuse them; composing fresh full papers is the next content priority.

---

# Release 3: Learning Integrity, Teaching Loop and Exam Rubrics

## Audit (before changes)
| Area | Functional | Incomplete / inconsistent |
|---|---|---|
| Levels | Level comes only from the baseline and exams | The Month 1 exam could be taken early, which set the level on day 2. "Level" meant both learner proficiency and lesson difficulty. |
| Recommendations | Session focus and remedial | Three different recommenders: the Dashboard, Learning Path and Grammar Lab disagreed. |
| Mastery | Test results stored | One test at 60% or more counted as "done". Mastery was not tracked over time, and placement could start above the recommended month. |
| Daily blocks | Six blocks worked | Grammar had only MCQ and typed corrections. Vocabulary was recognition plus one sentence. Months 1–2 had no free translation. Review days had no assessment. |
| AI teaching | Bilingual error notes; whole-text corrected and improved versions | No sentence-by-sentence teaching. The correction was visible before the learner tried, there was no follow-up exercise, and rewriting was optional and global. |
| Writing progress | Session typing time | Words were logged from 26 places, but typing time came from the writing block only, producing "94 words · 0 min". Skill scores had no evidence counts, and vocabulary *usage* was not measured. |
| Bangla | Explanations in lessons and feedback | The language toggle covered navigation only. Bangla text used the English line-height. |
| Exams | BCS official format; Bank and IBA labelled | One generic rubric for every task, and no single-task timed drills. |

## Changes
1. **Learning logic**
   - Per-lesson mastery (`engine/mastery.ts`) is built from evidence: each answer from the lesson's question bank, plus errors of that type in your own writing, and clean writing on the day's focus.
   - Mastered means at least 80% on the last 8 attempts with 4 or more pieces of evidence. "Needs review" is assigned when a mastered lesson's score drops.
   - One recommender, `nextLesson()`, is used on every screen.
   - Foundations can't be skipped: an unmastered earlier lesson becomes the next session's remedial lesson, exams open only on their scheduled day, and placement can't start above the demonstrated level.
   - Adaptive difficulty: a mastered lesson skips the teaching and adds harder items, and a score under 50% on an apply day brings the teaching back.
   - Lesson "Level" is renamed "Difficulty" everywhere.
2. **Daily experience**
   - **Find the error:** tap the wrong word, then rewrite the whole sentence. This applies to every correction exercise app-wide.
   - **Vocabulary application:** words chosen in context and collocation partners.
   - Free Bangla→English translation from month 1.
   - Weekly writing assessments every 7th day (timed, no hints, scored on the rubric), with the trend shown in My Program.
3. **AI teaching: the Sentence Clinic**
   - Each error sentence is highlighted with the reason in English, plus simple Bangla when needed.
   - You must rewrite the sentence yourself first. After 2 tries, you see the original, corrected and improved versions.
   - A targeted exercise on the same weakness follows.
   - Every wrong answer offers "Practise the same point again".
   - The AI prompt now returns sentence-level corrected and improved versions and plain-Bangla explanations.
4. **Writing progress**
   - A global typing tracker counts real typing seconds in every text box. All practice words and typing time come from the same activity, and independent writing is shown separately.
   - Evidence-based skills cover grammar accuracy, vocabulary usage (studied words actually used in your own writing), sentence construction and paragraph organisation. Each states its basis, and stays hidden until there's enough evidence.
5. **Bilingual experience**
   - `useL()` provides bilingual interface strings across the Dashboard, Session, Program, feedback, question cards and the Clinic.
   - Bangla typography: Noto Sans Bengali first, a 1.75–1.85 line-height, and slightly larger text.
   - Practice content stays in English.
6. **Exam preparation**
   - Exam-specific rubrics for 12 task types (`data/examRubrics.ts`). The BCS criteria follow the BPSC syllabus wording, and the mark split is labelled as the course's own teaching rubric. Bank and IBA rubrics are labelled as modelled on common practice.
   - Mock writing tasks are marked criterion by criterion, by Claude or with a rule-based estimate.
   - 12 timed single-task drills across the three pathways: countdown, auto-submit, pasting disabled, rubric breakdown, Sentence Clinic and model answer.
7. **Rule engine:** new agreement rules ("My mother prepare", "I reads", "My brother go"), with no false positives on the control text. Benchmark calibration is unchanged.

## Testing (390 px light and 1280 px dark)
- **Release-3 suite:** placement capped; exam locked on day 1; vocabulary application; month-1 translation; all 6 blocks completed with mastery evidence recorded; Clinic finds 4 of 4 errors with no correction shown before the attempt; weekly assessment (no hints) recorded; 12 drills with 5-row criteria marking; mastery labels; Bangla dashboard and session. No console errors and no page overflow.
- **Find-the-error:** in the m1-l07 test, both correction items located the error on the first tap and the test completed.
- **Release-1 regression suite:** passes. Two of its checks fail only because the redesign intentionally changed the dashboard (no "Continue" before a program starts; the name isn't displayed).

# Milestone 2: Independent Educational Quality Audit

WritePro BD does not and cannot guarantee advanced proficiency after 365 days. Whether a learner improves can only be shown by independent writing assessments (the monthly unseen exams, weekly timed writing and exam-format drills) compared with their own baseline.

## How the audit was done

- `tests/audit.ts` (run with `npm run audit`) checked every lesson, question, vocabulary entry, collocation, passage and curriculum day. It looked at structure, explanation depth, Bangla quality, answer-key consistency (model answers run through the grammar checker), duplicates, concept coverage and teaching on each day of the plan.
- The rule-based coach was tested on 46 hand-written samples: correct simple English, correct advanced English, common learner errors and inflated-vocabulary pairs.
- Exam formats were checked against official sources (BPSC syllabus; IBA admission notice) and recent news, and every claim is labelled as official or unofficial.

## Problems found → fixes

| Area | Problem found | Fix |
|---|---|---|
| Curriculum | Missing foundations: parts of speech, questions/negatives, there is/are, noun clauses | 4 new full lessons (m1-l19…l22) |
| Curriculum | 54 "learn" days named a practice unit but taught nothing | 39 unit teaching cards (explanation, Bangla, weak→strong example, why); 12 units turned into full lessons in the new Module 10 |
| Curriculum | Order broke prerequisites (compound-complex before complex sentences; agreement with complex subjects before relative clauses) | Months 1–4 reordered; 27 prerequisite pairs checked by test |
| Curriculum | Analytical skills (assumptions, evidence, fallacies, hedging, trends, recommendations, proofreading, timed planning, bank focus writing) existed only as titles | Module 10: 12 lessons |
| Lessons | 65 lessons had only 1 guided or 1 test item; 63 explanations were under 70 words; 41 lessons lacked mistake or example pairs | Second guided and test item added to every thin lesson; "how it works" explanations; mistake/example pairs (enrichA/B/C) |
| Feedback | 50 answer explanations were one or two words ("Result.", "হ্যাঁ।") | Rewritten to explain *why*, in English and Bangla |
| Answer keys | m1-l06 accepted "Although…, …, but…" (the classic error the course teaches against) | Replaced with a clean because/but item |
| Bangla | "সাধু-মুক্ত চলিত" (awkward) | "প্রমিত চলিত" with an English explanation |
| Vocabulary | No level-1 or level-5/6 words; rare words (notwithstanding, presuppose) scheduled like core words; contradictory usage note for "inherent" | 20 core writing words, 12 analytical words, recognition-only flag (scheduled last), notes corrected; distractor bug fixed for multi-POS words |
| Rule engine | False positives: ", however," inside a clause; signatures and notices flagged for missing full stops; capital-letter errors after abbreviations and decimals; "Each of the students has" flagged; optional commas after "Nowadays/Finally" marked as errors | Each fixed; optional commas are now suggestions |
| Rule engine | Missed 11 of 20 common learner errors (she don't, should to, an advice, the news are, Yesterday I go, comma splices…) | 11 targeted rules; ambiguous cases ("will held": active or passive?) are explained, not auto-corrected |
| Rule engine | Inflated vocabulary was not discouraged | Inflated-word suggestions; academic-word bonus reduced, because the engine cannot judge precision |
| AI prompts | Did not require preserving meaning or forbid "correcting" correct sentences | Coach and exam-marking prompts now require minimal corrections, preserving facts, names and certainty, and giving no credit for rare vocabulary |
| Exams | IBA described only from a coaching syllabus; bank "Focus Writing" absent; BCS reform proposals not mentioned | Official IBA test areas quoted; bank focus writing added (drill, rubric, Month 11–12 tasks), labelled as a secondary-source format; BCS reform note added |

## Rule-engine evaluation (`tests/eval.test.ts`)

| Measure | Before | After |
|---|---|---|
| False corrections on correct texts (simple + advanced) | 2 of 22 | 0 of 26 |
| Learner-error recall, tuning set (rules written for these) | 9 / 20 | 20 / 20 |
| Learner-error recall, **held-out set** (written after the rules) | — | 16 / 20 (80%) |
| Corrections that change meaning, numbers, names or certainty | not tested | 0 |
| Inflated text scored above plain text (overall / vocabulary) | 2 / 0 of 4 pairs | 0 / 0 of 4 pairs |

The held-out misses are: "returned back", a comma splice joining a past-tense clause to a modal clause, "explained me", and "married with". Separately, on the course's own scored writing samples (scored 35, 58, 74 and 90 against the rubric), the rule engine gives 47, 83, 85 and 82. It cannot tell good writing from excellent writing, because it does not judge content or argument. This is why its overall score is capped at 85 and AI marking is recommended for scores.

The AI coach could not be tested here (no runtime or API key in the build container). Its prompts were tightened, and its behaviour should be checked with the same sample set when it is run inside claude.ai.

## Coverage now

- **Lessons and modules:** 10 modules and 105 lessons (was 9 and 89). Explanations average 103 words, with a minimum of 70.
- **Practice and examples:** 479 practice items (was 277), 166 example pairs and 123 mistake pairs.
- **Vocabulary:** 152 words. By level 1–6: 20 / 27 / 77 / 16 / 6 / 6 (was 0 / 27 / 77 / 16 / 0 / 0). 2 are flagged recognition-only.
- **365-day plan:** 146 learn days (106 lessons, 40 units). Every learn day now teaches something; previously 54 did not.
- **Exam practice:** 13 timed drills and 13 exam rubrics, including the new bank Focus Writing drill and rubric.
- **Tests:** `npm test` runs 25 tests (14 content validation, 11 evaluation reliability). The audit (`npm run audit`) finds 0 issues in all 17 categories.

## Remaining limitations

- The 365-day plan is a sequence of practice, not proof of outcome. Real improvement must be shown by the monthly unseen exams compared with the learner's baseline.
- The rule engine cannot judge meaning, argument quality or precise word choice. It still misses some error types, such as reflexive "back", "explain me" and "marry with", as well as subtle tense errors.
- Bank exam formats vary by recruiter. "Focus Writing" is reported by secondary sources, not an official scheme. IBA does not publish a writing rubric; the IBA and bank rubrics here are teaching rubrics.
- The Bangla text was reviewed for naturalness by the developer, not by a panel of native-speaker teachers. A teacher review is recommended.

# Transformation Project

- **M1 — Audit and plan:** `docs/M1_AUDIT_AND_PLAN.md`
- **M1-R — Integrity fixes:** `docs/M1R_COMPLETION_REPORT.md`. Summary:
  - no proficiency scores are produced without AI;
  - levels are capped by the kind of writing evidence;
  - self-assessment is clearly labelled;
  - reading answers are no longer marked by length;
  - curriculum versioning with catch-up;
  - provenance labels on model answers;
  - progress export, import and a printable report.

  Tests: 36 unit/integrity tests, the content audit, and 6 browser suites.
- **M2 — Curriculum architecture:** `docs/M2_COMPLETION_REPORT.md`. Summary:
  - the eight phases are mapped by day range;
  - a five-part record for every day;
  - per-phase writing progressions;
  - 11 new lessons and 27 new teaching cards;
  - curriculum version 3 with catch-up for existing learners.

  Tests: 43 unit/content tests and 7 browser suites.
- **M3 — Sentence Engineering Lab:** `docs/M3_COMPLETION_REPORT.md`. Summary:
  - one data model for all 11 operations;
  - 50 three-stage expansion ladders and 223 single-step exercises; the 27 earlier exercises kept with their ids (300 exercises, 400 steps);
  - a model and an English and Bangla explanation of the change at every stage;
  - checks limited to what software can verify (never length as quality);
  - the lab used in daily sessions by phase.

  Tests: 52 unit/content tests and 8 browser suites.
- **M4 — Vocabulary and spaced repetition:** `docs/M4_COMPLETION_REPORT.md`. Summary:
  - 504 entries (352 new, including the public-administration and everyday categories and 86 at levels 5–6), all with the 11 specified fields plus a word family;
  - 50 words-often-confused sets and 60 word-form items, answer-keyed;
  - a four-level knowledge model where each level has its own evidence (self-rated recognition only up to level 1; productive use detected in the learner's own writing);
  - a personal notebook, weekly revision and a monthly retention check;
  - the self-rated "retention" figure relabelled.

  Tests: 63 unit/content tests and 9 browser suites.
- **M5 — Reading and critical thinking:** `docs/M5_COMPLETION_REPORT.md`. Summary:
  - 40 original passages covering all 11 topic areas (at least 3 each), each with seven answer-keyed skill questions (main idea, inference, purpose, tone, fact or opinion, assumption, weak argument) and the supporting line of the passage for every answer;
  - a written response per passage with a model answer and check points;
  - a Critical Reading page with per-skill accuracy from first attempts;
  - reading-phase days now use these passages;
  - answer keys made impossible to find from option length (was 86% "longest", now 26%), with tests.

  Tests: 72 unit/content tests and 10 browser suites.
- **M6 — Paragraph and advanced composition:** `docs/M6_COMPLETION_REPORT.md`. Summary:
  - each composition is one project through seven saved stages in a required order, with earlier work carried forward;
  - the composition phase links its six weekdays to those stages and rotates discursive, descriptive, academic, argumentative and other types;
  - 8 discursive topics and 6 academic tasks were added;
  - executive summaries are guaranteed;
  - a Composition page offers free practice.

  Tests: 79 unit/content tests and 11 browser suites.
- **M7 — AI Writing Coach and revision engine:** `docs/M7_COMPLETION_REPORT.md`. Summary:
  - feedback uses the 15 criteria and six problem kinds of the specification; stylistic improvements are never counted as errors;
  - the eight-step revision loop (weaknesses, hints without answers, rewrite, comparison, a transfer exercise per weakness, spaced review) runs on the Coach page and in the daily session;
  - an optional server-side AI proxy keeps the API key off the website;
  - a calibration page runs the evaluation set through the AI. It has been tested with a stand-in AI only; real agreement figures have not been measured yet.

  Tests: 91 unit/content tests and 12 browser suites.
- **M8 — Exam simulators:** `docs/M8_COMPLETION_REPORT.md`. Summary:
  - 12 original practice papers, at least three per track (three full BCS sittings);
  - a middle-band benchmark answer, with marks and reasons, for each of the 28 writing tasks, shown beside the learner's answer and the model;
  - counted measures (not marks) and a self-placement that guides self-marking;
  - exam-day instructions and a submit check;
  - plan mock days rotate through all papers.

  Tests: 101 unit/content tests and 13 browser suites.
- **M9 — Progress analytics and proficiency benchmarking:** `docs/M9_COMPLETION_REPORT.md`. Summary:
  - 48 benchmark scripts (8 task types × 6 levels), each with a score and reasons, on a new Writing levels page;
  - growth from the placement assessment to the latest monthly exam, compared only between results measured the same way;
  - weakness trends (detected errors per 1,000 words for each error type, earlier against recent writing);
  - weekly vocabulary-knowledge snapshots;
  - growth and trend sections in the printable learner report.

  Tests: 107 unit/content tests and 14 browser suites.
- **M10 — Security, accessibility, validation and final testing:** `docs/M10_COMPLETION_REPORT.md`. Summary:
  - an automated WCAG 2.1 A/AA audit of 24 pages in both themes and at two widths; contrast, link, keyboard and skip-link fixes leave 0 violations;
  - the AI proxy hardened (no forged IP addresses, JSON only, size cap, timeouts, headers);
  - imports type-checked;
  - security headers with a Content Security Policy for the website;
  - 48 new correct-English samples, which exposed 3 rule-engine false positives, all fixed.

  Tests: 116 unit/content tests and 15 browser suites.
- **After M10 — Improvement batch 1:** `docs/POST_M10_IMPROVEMENTS.md`. Summary:
  - six new vocabulary-for-writing lessons fill the resource report's high-priority gaps, with page references and a stated difference from the textbook;
  - curriculum version 4, with catch-up for current learners;
  - daily session length of 30, 45, 60 or 90 minutes;
  - `docs/AI_ACCESS.md` answers the free-API question.

  Tests: 119 unit/content tests and 16 browser suites.
- **Practice Pack 1:** `docs/PRACTICE_PACK_1.md`. Summary:
  - 25 more Bangla→English passages (40 in total) and 15 English→Bangla passages with model Bangla (that drill previously had no model);
  - 48 more sentence-making words (60 in total) and 6 more précis passages (11 in total);
  - a 95-item common-errors bank used by the Grammar Lab, the revision loop and weakness reviews;
  - new checker rules lift bank detection from 27 to 68 of 95 and held-out recall from 80% to 90%, with 0 false positives across 755 correct texts.

  Tests: 126 unit/content tests and 17 browser suites.
- **Device sync:** `docs/DEVICE_SYNC.md`. Summary:
  - progress syncs between the learner's own devices through a private file in their own GitHub repository, with no server, login system or Claude subscription;
  - the newer copy wins, and the other is kept as a restorable backup;
  - connecting a second device loads the existing progress instead of overwriting it;
  - the token stays in the browser and is never exported.

  Tests: 133 unit/content tests and 18 browser suites, including a two-device sync test.
