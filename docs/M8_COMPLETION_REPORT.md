# M8 — Exam Simulators: Completion Report

## Summary

| Plan requirement | Before M8 | After M8 |
|---|---|---|
| **At least 3 papers per track** | BCS: 1 Part A + 1 Part B; Bank: 1; IBA: 1 | **BCS:** 3 Part A + 3 Part B (three full sittings). **Bank:** 3. **IBA:** 3. 12 papers in all |
| **Comparison against benchmark answers** | Learner's answer beside a model answer only | Every writing task (28) has a **middle-band benchmark answer** with its marks and the reasons. The review shows three answers side by side: the learner's, the benchmark and the model |
| **Exam instructions** | A list of tasks and app rules | **Exam-day instructions for each exam.** The learner must confirm reading them before starting |
| **Past papers only from verified copies** | None used | **Still none.** No verified papers were supplied (decision D4), so every paper is labelled original practice material, and a test enforces this |

## What changed

### New papers (`src/data/exams2.ts`)

| Paper | Passage or topic |
|---|---|
| BCS Part A, Paper 2 | Passage: the rivers of Dhaka |
| BCS Part A, Paper 3 | Passage: digital public services |
| BCS Part B, Paper 2 | Essay: youth unemployment |
| BCS Part B, Paper 3 | Essay: women's economic participation |
| Bank Mock 2 | Passage: mobile financial services; focus writing; short report |
| Bank Mock 3 | Passage: green banking; summary; essay; letter |
| IBA Practice 2 | 15 MCQs, composition, sentence making |
| IBA Practice 3 | 15 MCQs, composition, application |

- Each BCS Part B paper also has two new translations (Bangla to English and English to Bangla).
- Every paper follows the same section and mark structure as the existing papers: BCS 100 marks per part, Bank 60, IBA 30.

### Benchmarks (`src/data/examBenchmarks.ts`)

- Each benchmark is a middle-band answer, worth 25–70% of the task's marks.
- Each one carries:
  - the reasons for its marks, in terms of the exam criteria;
  - its deliberate errors and weaknesses.
- **BCS essays use an excerpt**, labelled as such.
- **Bangla translation benchmarks** show typical literal translation.
- **All benchmarks are labelled.** They were written and marked by the course author, they are not real scripts, and their marks are not official.

### Review page

For each writing task, the review shows:

- **Three answers side by side:**
  - your answer;
  - the benchmark, with its marks and "Why about N";
  - the model answer (top band).
- **A table of counted measures** for all three answers:
  - word count;
  - within the word limit or not;
  - detected errors per 100 words (English answers only);
  - number of paragraphs;
  - the expected parts of a letter or report.

  The table is labelled "not marks".
- **Self-placement:** the learner places their answer against the benchmark (weaker, about the same, between the benchmark and the model, or as good as the model). The choice is saved with the attempt.
  - **Without AI marks,** the placement suggests a mark range for self-marking.
  - **With marks,** the page says whether the marks and the placement agree.

### Exam flow

- **Exam-day instructions** for BCS, Bank and IBA, including time planning by marks. They are labelled as typical: on the day, the printed paper and admit card take precedence.
- **Submit check:** shows how many items are unanswered and the time left, with "Submit now" and "Keep working". Auto-submit when time runs out is unchanged.

### Daily plan

Mock days now rotate through all of a track's papers. A Mixed-track learner alternates between BCS, Bank and IBA papers.

## Testing

- **`tests/exams.test.ts`** — 10 new tests, all passing. They check:
  - **papers:** at least 3 per track, with 3 of each BCS part;
  - **marks:** totals and section marks per exam;
  - **labelling:** no paper title or basis presents itself as a previous or official paper;
  - **answer keys:** every item keyed; MCQ options unique; accepted corrections free of detected errors; fixed-order answers not clustered on one letter;
  - **benchmarks:** one for every writing task, middle-band, with reasons; excerpts only for essays; Bangla benchmarks in Bangla; no orphan benchmarks;
  - **model answers:** within word limits, with no detected errors;
  - **comparison measures:** letter, letter-to-the-editor and report format checks; limits; Bangla answers not error-checked;
  - **placement:** mark ranges;
  - **instructions:** present for every exam;
  - **rotation:** plan mock days cover every paper of each track.
- **Browser test `tests/e2e/exams.cjs`** runs at 390 px light and 1280 px dark. It covers:
  - papers listed;
  - instructions shown, with start locked until they are confirmed;
  - the submit check, including the unanswered count and "Keep working";
  - the three-way comparison with measures;
  - placement and the suggested range;
  - self-marks saved, with the agreement message;
  - a blank letter;
  - a Bangla translation review;
  - no overflow and no console errors.
- **An existing test updated:** the release-1 browser test now confirms the instructions and the submit check.
- **Totals:**
  - 101 unit/content tests pass;
  - the audit shows 0 issues;
  - **13 browser suites** all pass;
  - `tsc` and `eslint` are clean.

## Honest limitations

- **No official past papers.** None were supplied, so none are used. All 12 papers are original practice material modelled on published syllabuses and common formats.
- **Benchmarks are not real scripts.** The course author wrote and marked them, and no examiner or teacher has reviewed them (decision D3). Their marks are a teaching judgement.
- **The rule check misses most of the benchmarks' errors.** It detects only 0–2 of the deliberate errors in each benchmark, so the "detected errors" column understates errors. The page says so.
- **Self-placement is the learner's own judgement.** It guides self-marking but does not make it reliable.
- **The format checks are simple text patterns.** For example, they look for a "Subject:" line or "Yours faithfully". They can miss an unusual but correct layout.
- **Not reviewed by an expert.** The new passages, questions and model answers have not been reviewed by a teacher.
- **No evidence of exam readiness.** The tests show that the papers are consistent and the comparison works. They do not show that practising with them raises exam scores.
