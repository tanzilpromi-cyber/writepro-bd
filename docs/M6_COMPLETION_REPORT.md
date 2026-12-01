# M6 — Paragraph and Advanced Composition: Completion Report

## Summary

| Plan requirement | Before M6 | After M6 |
|---|---|---|
| Paragraph progression from 80 to ~200 words | Present (targets rose from ~80 to ~180–220) but untested | Unchanged, **now tested for every track**: starts at 90 words or fewer, rises through the phase, reaches 165 or more, never exceeds 260 |
| The full writing process as **saved, required stages** | Six separate daily text boxes. Day 4 asked learners to "assemble the draft" without showing days 2–3; day 5 asked them to evaluate a draft it did not show; nothing enforced the order | **One project per composition**, seven stages saved in order: brainstorm → outline → draft → evaluate → revise → proofread → submit. A stage cannot be saved before the one before it, and earlier work is carried forward automatically |
| Discursive, descriptive, academic and executive-summary tasks | Descriptive essays existed; executive summaries were possible but random; **no discursive or academic tasks** | **8 discursive topics** and **6 academic tasks** (4 data commentaries, 2 research summaries). The composition phase rotates discursive, descriptive, academic, argumentative, analytical and problem-solution weeks. Every track gets **at least two executive summaries** |

## What changed

### Writing-process engine (`src/engine/composition.ts`)

- **Seven stages**, each with an English and Bangla instruction.
- **`saveStage` enforces the order.** It refuses a stage until every earlier stage is saved, and refuses a revision that is identical to the draft.
- **Earlier work is carried forward** (`startingText`):
  - drafting shows the outline;
  - the revision starts from the draft;
  - proofreading starts from the revision;
  - submitting shows the proofread text.

  Nothing has to be retyped, and pasting stays disabled.
- **Proofreading** lists the errors the rule engine detects. It records how many were detected before and after proofreading, labelled as "detectable errors only".
- **Evaluation** is a self-check against points that suit the kind of writing:
  - discursive: both views presented fairly;
  - descriptive: precise, organised details;
  - academic: cautious explanations, no claimed causes, a stated limitation;
  - argumentative and others: the opposing view answered.

  AI can check the same points where available. Learners must also name the weakest part of the draft, which the revision then addresses.
- **Length is only a completion rule** for each stage (for example, a full draft of about 280 words, or 180 for academic tasks). It is never a score.

### Daily plan (composition phase, days 206–270)

- **Each week is one composition**, and the six weekdays are its steps:

  | Weekday | Step |
  |---|---|
  | 1 | Brainstorm and outline |
  | 2 | Draft the introduction and first body paragraph (about 40% of the draft) |
  | 3 | Draft the remaining body paragraphs (about 70%) |
  | 4 | Complete the draft |
  | 5 | Evaluate and revise |
  | 6 | Proofread and submit |

- **Missed days are made up in order.** If a learner misses a day, the next session asks for the missing stage first.
- **Feedback still works.** Saving a day's step records it as that day's writing.
- **The type rotates weekly:** Discursive, Descriptive, Academic, Argumentative, Discursive, Analytical, Academic, Descriptive, Problem-Solution. Each occurrence takes a new topic of that type, so no composition repeats within the year.
- **Executive summaries:** every third professional-writing day is an executive summary.

### Free practice

- **Composition page (`#compose`)**, also in the menu:
  - choose a type and topic and write it through all seven stages;
  - see "My compositions", in progress or submitted, with the next stage.
- **Essay Academy:** the planner's last step now offers "Write it through the full process".

### Content

- **`src/data/compositionTasks.ts`:**
  - 8 discursive topics: private tuition, online vs classroom teaching, tourism in Cox's Bazar, nuclear power, children and phones, free university education, mega projects, English-medium universities;
  - 6 academic tasks: literacy by division, electricity sources, urban population, women in the labour force, and research summaries on weather alerts and on school meals.
- **Each task has** ideas to consider (hidden until the learner has tried on their own), a thesis and an outline.
- **Academic sources say their figures are illustrative.**
- **The Essay Academy** explains the two new types (Discursive, Academic).

## Problems found and fixed during M6

- **A repeated composition topic.** The weekly rotation has two Discursive weeks, and my first version gave both the same topic; an existing "no repeated writing tasks" test caught it. Each occurrence of a type now takes the next topic of that type.
- **Saves could be read too early.** The first version of the workspace read the result of a save from inside the store's update callback. That callback is not guaranteed to run immediately, and runs twice in development strict mode. The save is now validated and built first, then stored.
- **A grammar-engine false positive** in a thesis: "their effect on children depends" was flagged as subject–verb disagreement, although the subject is "effect". The thesis was reworded, and the limitation is recorded below.
- **An existing test updated for new labels.** The M2 test that checks the composition process looked for the old step labels; it now checks the new labels.

## Testing

- **`tests/composition.test.ts`** — 7 tests, all passing. They check:
  - **new tasks:** 8 discursive and 6 academic tasks, complete guidance, unique ids, sources marked illustrative, theses with no detected errors;
  - **process order:** drafting before brainstorming is refused, an unchanged revision is refused, earlier work is carried forward at each stage, detected errors are recorded before and after proofreading, and submission is recorded;
  - **evaluation points** suit each type, with Bangla;
  - **composition phase, for every track:** every process day links to an existing topic, the step matches the weekday, there is one topic per week, no topic repeats, and the phase includes Discursive, Descriptive, Academic and Argumentative compositions;
  - **at least two executive summaries per track;**
  - **paragraph progression,** as described above;
  - **saved data from before M6 loads.**
- **Browser test `tests/e2e/composition.cjs`** runs at 390 px light and 1280 px dark. It covers:
  - the Composition page lists academic tasks;
  - a full discursive composition through all seven stages: the outline shown while drafting, the revision starting from the draft, an unchanged revision refused, a detected error listed while proofreading, and submission with before/after counts saved;
  - in the daily plan, day 1 (brainstorm and outline) completes the writing block and opens feedback, and the block then says the next stage opens next session;
  - day 2 shows the outline and saves the partial draft;
  - no overflow and no console errors.
- **Totals:**
  - 79 unit/content tests pass;
  - the audit shows 0 issues;
  - **11 browser suites** all pass;
  - `tsc` and `eslint` are clean.

## Honest limitations

- **Self-checked evaluation.** Without AI, the evaluation stage relies on the learner's honesty. The app requires the weakest part to be named and a changed revision, but it cannot verify that the revision fixed that part.
- **Proofreading detects only some errors.** The rule engine misses many errors and has known false positives, such as subject–verb agreement across "of"/"on" phrases and a mid-sentence ", therefore,". These are listed for M10.
- **Minimum lengths are rough completion rules,** not quality measures. A learner could pad a stage to pass the minimum.
- **Learners already in the composition phase** will see the new weekly topics from their current day. A week already under way starts its project at the first missing stage. Lessons did not move, so the curriculum version was not changed.
- **Not reviewed by an expert.** The new topics, academic sources and evaluation points have not been reviewed by a teacher. The academic figures are illustrative.
- **No evidence of a learning effect.** The tests show that the process is enforced and the content is consistent. They do not show that the process improves learners' essays.
