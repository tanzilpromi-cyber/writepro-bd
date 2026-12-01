# M1-R — Integrity Fixes: Completion Report

This step fixed the six critical problems (P0) found in the M1 audit (`docs/M1_AUDIT_AND_PLAN.md`, section 3). It added no new learning content. It made the measurement honest and learner data safe, because every later milestone depends on both.

## What changed

### P0-1 — No invented scores without AI
- **Rule engine no longer scores.** It returns no overall score and no criterion scores. It reports only detected errors and errors per 100 words. The function that turned sentence length, academic-word counts, paragraph counts and linking-word counts into scores has been deleted. Two "strengths" that praised academic-word density and complex-sentence share were removed.
- **Allowed score sources** (`src/engine/scoring.ts`):
  - answer keys;
  - AI marking against the rubric;
  - the learner's own marking against the rubric, always labelled "self-assessed".
- **Level caps by evidence** (`LEVEL_CAP_BY_BASIS`):

  | Writing evidence | Highest level it can support |
  |---|---|
  | Not marked | 3 |
  | Self-assessed | 4 |
  | AI-marked | 6 |

  An unmarked or self-assessed result never lowers a level already demonstrated.
- **Monthly exams.** Results are built from objective items plus whatever writing evidence exists. The objective components are stored, so a result can be recalculated later. Unmarked writing produces a **provisional** level and a self-marking form on the report.
- **Length adjustment removed.** The old length multiplier on scores is gone. The AI is now told the word guidance and judges task completion itself.
- **Baseline assessment.** The essay is scored by AI or self-assessed; otherwise placement is provisional (at most level 3).
- **Weekly assessments.** Without AI there is no score; an optional self-assessment is stored separately as `selfScore`.
- **Exams and drills.** Without AI, writing tasks are left unmarked (`-1`), with per-criterion self-marking. The rule engine no longer produces "estimated" marks.
- **Progress.**
  - The "Exam readiness %" figure, which blended time spent into readiness, was removed.
  - Writing trends use AI-marked scores only.
  - A detected-errors-per-100-words trend is shown, clearly labelled as a count, not a quality score.
  - The adaptive profile and the dashboard evidence panel ignore rule-engine scores, including those saved by earlier versions.
- **Old saved data.** Results saved by earlier versions are kept, never deleted. They are labelled "estimate (earlier version)" and not shown as scores.
- **Wording.** Interface text that promised scores was corrected: the Coach introduction, weekly-assessment requirement, mock and monthly-exam instructions, and feedback labels.

### P0-2 — Open reading answers
Summaries, linking analyses and argument evaluations are no longer marked by word count. The learner:
1. sees the model answer;
2. sees detectable facts, such as phrases of 4 or more words copied from the passage, or which of the named linking words actually appear in it;
3. records a task-specific self-check.

When AI is available, a "Check with AI" option judges the same points against the model answer.

### P0-3 — Curriculum versioning
- `CURRICULUM_VERSION` is defined in `src/engine/versioning.ts`, and each program stores `contentVersion`.
- Every session saves a snapshot of what that day taught (focus, type, stage, prompt), so history stays accurate when the plan changes.
- **On a version change, reconciliation:**
  - schedules the lessons the new plan places before today that the learner has not met as catch-up lessons in the next sessions;
  - logs the change;
  - shows a one-time notice;
  - deletes or re-dates nothing.
- The **next milestone (M2) will be the first real use of this**, when the plan is re-mapped to the 8 phases.

### P0-4 — Provenance of model and sample answers
Every model answer (lessons, mocks, drills, daily writing, reading) and the rubric sample answers now say: written by the course authors, not an official answer, and not yet reviewed by an independent teacher.

### P0-5 — API key in the browser
Already stored locally only, never synced (verified) and never exported (tested). The settings text now also says this is an interim option until server-side AI exists (decision D1).

### P0-6 — Export, import, report
- **Settings → Your data:**
  - **Export progress:** a JSON file on the website and in the installed app. Inside the claude.ai viewer, where downloads are blocked, the data is copied instead.
  - **Import progress:** from a file or pasted text. It validates the file and asks for confirmation before replacing anything.
  - **Progress report** page (`#learnerreport`): printable outside the claude.ai viewer, and every figure is labelled with its source.

## Testing

| Check | Result |
|---|---|
| Typecheck and lint | clean |
| Unit / content / evaluation / integrity tests (`npm test`) | **36 / 36 pass** (25 existing, updated where they assumed rule-engine scores, plus 11 new) |
| Content audit (`npm run audit`) | 0 issues in all 17 categories |
| Browser suites (`npm run e2e`, 390 px light and 1280 px dark) | 6 suites pass, no console errors, no overflow. New `integrity.cjs`: 17 assertions per width |

**New integrity tests prove that:**
- With the same answers, a short plain text and a long text full of "academic" words and linking words get **identical** monthly scores and level when AI is unavailable.
- The level caps by evidence hold (≤ 3 unmarked, ≤ 4 self, ≤ 6 AI), and an unmarked result never demotes.
- Exam marking without AI gives no marks.
- Reconciling after a curriculum update schedules exactly the unmet lessons, deletes no session, and running it twice changes nothing.
- A learner state saved by the previous version loads with nothing lost.
- Exports exclude the API key and round-trip correctly; invalid or newer files are rejected.

**Browser checks confirm:**
- the Coach without AI shows no score;
- the baseline placement is provisional, then self-assessed;
- a legacy monthly report is labelled as an estimate;
- a pending report can be self-marked, and the result is saved and capped;
- the reading self-check works, and copied phrases are detected;
- export, confirm-then-import and the printable report all work.

**Bug fixed along the way:** after submitting a timed drill, the model answer shown belonged to the *next* task. Fixed.

## Educational effect, honestly
- Learners without AI now see fewer numbers. The numbers they do see are true: answer-key results, AI marks, or their own clearly labelled marks.
- Self-assessment has well-known weaknesses. Beginners often overrate their work. The caps limit the damage, but self-assessed results should not be trusted for high-stakes decisions.
- The rule check still misses errors (80% recall on the held-out set) and does not judge meaning. That is now stated wherever its results appear.

## Remaining limitations
- **AI behaviour not measured.** The AI prompts were adjusted, but the AI's behaviour has not been measured here, because no AI runtime is available in this build environment (planned for M7).
- **Catch-up only covered by tests.** Catch-up has been tested with simulated version changes; it will first meet real data in M2.
- **Some older browser suites only report.** `release1.cjs`, `release3.cjs`, `find-error.cjs`, `unit-cards.cjs` and `pwa.cjs` print results rather than asserting them. Only `integrity.cjs` fails on regression. Converting the others is planned for M10.
- **Progress lives on one device.** Website progress still stays on the device unless exported (decision D2).
- **Nothing reviewed by a teacher yet.** Model and sample answers are labelled, but none has been reviewed yet (decision D3).
