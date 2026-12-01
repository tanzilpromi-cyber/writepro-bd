# M9 — Progress Analytics and Proficiency Benchmarking: Completion Report

## Summary

| Plan requirement | Before M9 | After M9 |
|---|---|---|
| **Benchmark sets (task type × level)** | 4 paragraph scripts (one task) | **48 scripts: 8 task types × 6 levels.** The task types are paragraph, essay, summary, letter to the editor, official email, short report, Bangla→English translation and argumentative composition. Each script has a score and the reasons for it |
| **Growth reports against the baseline** | Weekly charts and a first-third vs latest-third error rate; no comparison with the placement assessment | **A growth table** from the placement assessment to the latest monthly exam, for each skill. A change is shown **only between results measured the same way** |
| **The four vocabulary levels** | Counts at four levels (from M4), with no history | The counts are shown on the Progress page, with **weekly snapshots** so growth since the first snapshot is visible |
| **Weakness trends** | A list of the most frequent mistake types, all-time | **Detected errors per 1,000 words for each error type**, earlier writing against recent writing. Each type is labelled improving, no longer detected, persistent, more frequent or new |

## What changed

### Benchmark sets (`src/data/levelBenchmarks.ts`)

- **Each set has:**
  - one fixed task, with a source passage for the summary and translation sets;
  - six scripts, one per level.
- **Scores use the course's 0–100 rubric.** Levels are bands of that score: L1 0–29, L2 30–44, L3 45–59, L4 60–72, L5 73–84, L6 85–100.
- **The 4 existing paragraph benchmarks** are reused at their own levels (2, 3, 5 and 6). Two new paragraph scripts fill levels 1 and 4.
- **Each script's reasons** explain what holds it at that level, often by comparison with the next level up.
- **Labelling:** every script is marked as written by the course author, not a real candidate's script, and pending review by a teacher.
- **Writing levels page (`#levels`)**, linked from Progress:
  - choose a task type;
  - compare two levels side by side (default: your level and the next);
  - read all six scripts.
- **Calibration:** the page's anchor group now uses all 48 scripts, each with its own task, instead of 4 paragraphs.

### Growth and trends (`src/engine/growth.ts`)

- **Growth:**
  - grammar, sentence, vocabulary and reading are compared directly, because they come from answer keys;
  - writing is compared only when both the baseline and the latest exam were AI-marked, or both self-assessed. Otherwise the table says "Not compared", with the reason;
  - a note warns that small changes may not mean real growth, because different exams use different items.
- **Weakness trends:**
  - the checked writing is split into two halves by word count, and each half needs at least 300 words;
  - rates are shown per 1,000 words;
  - each error type is labelled improving, no longer detected, persistent, more frequent or new.
- **Vocabulary history:** a snapshot of the four knowledge-level counts is saved at most once a week, when the Progress page is opened. The last 60 snapshots are kept.
- **The printable learner report** gains "Growth since the baseline" and "Weakness trends" sections.
- **Saved data:** the new `vocabHistory` field defaults to empty, so older saved data loads unchanged.

## Testing

- **`tests/growth.test.ts`** — 6 new tests, all passing. They check:
  - **benchmark sets:** 8 sets × 6 levels; scores inside each band and rising with level; reasons present; no duplicate scripts;
  - **benchmark errors:** level-6 scripts have no detected errors, and level-1 scripts have at least one;
  - **growth:** answer-key skills compared, writing compared only on the same basis, unmarked writing never compared;
  - **weakness trends:** the minimum amount of writing, each status label and the rates;
  - **vocabulary snapshots:** at most one a week; older saved data loads;
  - **calibration:** all 48 scripts are used, each with its task.
- **Browser test `tests/e2e/progress.cjs`** runs at 390 px light and 1280 px dark. It covers:
  - the Levels page: tabs, the side-by-side comparison, all six levels and the Bangla source;
  - the Progress page: growth values and the "Not compared" reason, trend labels and rates, vocabulary levels;
  - the learner report sections;
  - no overflow and no console errors.
- **Existing tests updated:** the M7 calibration test now uses the new anchor ids.
- **A fix found by the browser test:** on a 390 px screen, the new tables made the Progress page wider than the screen. The page now keeps wide tables inside their own scrolling box.
- **Totals:**
  - 107 unit/content tests pass;
  - the audit shows 0 issues;
  - **14 browser suites** all pass;
  - `tsc` and `eslint` are clean.

## Honest limitations

- **The benchmark scripts are not real scripts.** I wrote and scored all 48 myself, as the course author, and no teacher or examiner has reviewed them (decision D3). The level bands are the course's own, not official BCS, Bank or IBA bands.
- **The rule check detects few of the deliberate errors** in levels 2–4. Most lower-level scripts show 0–1 detected errors, although their reasons list several.
- **A known false positive.** The rule check flags a correct level-5 summary sentence (", however, because…") as a run-on. This is recorded for M10.
- **Growth compares different exams.** Monthly exams use different items from the placement test, so changes are indicative, not precise measurements.
- **Weakness trends count detected errors only.** A falling rate can also mean the learner avoided a structure rather than mastered it.
- **Vocabulary history starts now.** Learners see growth only after two weekly snapshots.
- **No evidence of a learning effect.** These features measure progress; they do not show that the app causes it. Only a pilot with independent marking can show that.
