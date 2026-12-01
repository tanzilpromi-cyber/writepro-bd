# M7 — AI Writing Coach and Revision Engine: Completion Report

## Summary

| Plan requirement | Before M7 | After M7 |
|---|---|---|
| **15 criteria** (spec Part 4) | 10 criteria. Collocation, sentence variety, evidence, relevance and concision were missing | **All 15**, each with a five-band rubric. The old keys are kept, so saved feedback and exam rubrics still work; "effectiveness" is now **Task completion** |
| **Six kinds of problem** | Three kinds (grammar, vocabulary, style), with no line between a real error and an optional improvement | **Six:** grammatical error, wrong word choice, unnatural expression, weak reasoning, structural problem, optional stylistic improvement. Stylistic improvements are **always suggestions, never errors**, even if the AI marks them as errors |
| **Per problem:** original, highlighted error, correction, simple English, Bangla, improved version, why, new exercise | Original, correction and explanations only | **All eight.** The AI's exercise is labelled "written by AI, not answer-checked" |
| **The mandatory 8-step loop** (spec Part 5) | Correct-your-own-writing box or Sentence Clinic; no hints step, no comparison, no transfer, no scheduling | **All eight steps, in order**, on the Coach page and in the daily session |
| **A transfer exercise per weakness** | None | An **answer-keyed** item from the course bank for each weakness |
| **Server-side AI for the website** (decision D1) | Only claude.ai, or a key stored in the learner's browser | **An optional proxy** (`server/ai-proxy.mjs`) holds the key on a server. The browser holds none |
| **AI calibration harness** | None | A **Calibration page** runs the evaluation set through the AI and reports agreement. There are no teacher-scored scripts, and the page says so |

## The revision loop

`src/engine/revision.ts` and `src/components/RevisionLoop.tsx`:

1. **Write independently.** This already exists: Coach, daily writing and the Composition workspace.
2. **Evaluate.** AI where available, otherwise the rule engine, clearly labelled.
3. **The three most important weaknesses.** The AI's choice. Without AI, the three most frequent detected error types.
4. **Hints without the answer.** Each sentence is shown with the wrong words marked. Corrections stay in the closed report.
5. **Rewrite.** Pasting is blocked, and the text must change before it can be compared.
6. **Compare original and revision.**
   - **With AI:** a verdict per weakness (improved, partly, not), plus a check that meaning, position and certainty were kept.
   - **Without AI:** detected counts before and after. A weakness the rule engine cannot detect, such as argument, is marked **"Cannot be measured without AI"**, never "improved".
   - Both show a word-level diff.
7. **A new exercise per weakness.** It comes from the answer-keyed bank (multiple choice, or find-and-correct). Scheduling stays locked until every exercise is answered.
8. **Schedule each weakness for spaced review.**
   - A correct transfer answer schedules the review further ahead; a wrong one brings it back soon.
   - Due weaknesses appear at the top of the Coach page with a new exercise, and each answer reschedules them.

**Where it appears:**

- **Coach page:** the loop comes first. The full report and Sentence Clinic sit in a closed section labelled "open after rewriting".
- **Daily session:** after evaluation, the loop is offered. Finishing it completes the Feedback block and saves the revision. The Sentence Clinic remains as extra practice.

**Saved data:**

- `revisions` (last 100);
- `weaknessReview` (a spaced-review card per weakness tag).

Older saved data loads with both empty.

## Server-side AI (decision D1)

`server/ai-proxy.mjs` is a small Node server using the official Anthropic SDK.

**Setup:**

1. Run it with `ANTHROPIC_API_KEY` and `ALLOWED_ORIGIN`.
2. Build the website with `VITE_AI_PROXY_URL=https://…/api/ai`.

**The order of AI sources** is: claude.ai, then the proxy, then the learner's own key. No secret is in the frontend code or the build.

**Protections:**

- only the site's origin is allowed;
- a system prompt limits the model to English-language tutoring;
- a per-IP hourly limit (default 20);
- a daily cap for all users (default 500), as a cost ceiling;
- a maximum prompt size.

**Settings:** when the proxy is active, the Settings page says so and hides the browser-key option.

## Calibration harness

`src/engine/calibration.ts` and the `#calibrate` page, linked from Settings when AI is available. It runs 6 groups, 87 samples in all:

| Group | Samples | Passes when |
|---|---|---|
| Correct English (simple and advanced) | 26 | no error is reported |
| Learner errors, tuning set | 20 | the error is found |
| Learner errors, held-out set | 20 | the error is found |
| Meaning preservation | 3 | the correction keeps numbers, names and hedges |
| Inflated vs plain vocabulary | 4 pairs | the inflated version does not score higher |
| Benchmark anchors | 4 | the score is within 10 points of the author-set anchor |

- The learner can choose groups, stop a run and copy a JSON report.
- The evaluation set moved from the test file to `src/data/evalSet.ts`, so the rule-engine tests and the harness use the same samples.

## Testing

- **`tests/coach.test.ts`** — 12 new tests, all passing. They check:
  - the 15 criteria match the specification, each with a rubric;
  - the six kinds, with Bangla labels;
  - the prompt asks for every criterion, kind and per-problem field, and forbids marking correct sentences as wrong;
  - AI answers are normalised: style is forced to a suggestion, and the old "vocabulary" kind is accepted;
  - weaknesses: ordering and the three-item limit;
  - hints carry no correction;
  - a transfer exercise exists for each common weakness, and varies;
  - rule comparison verdicts, including "unmeasured";
  - scheduling and due reviews;
  - saved data from before M7 loads;
  - calibration judging: false positives fail, a lost name or number fails, rewarded inflation is counted, and the 10-point anchor band applies.
- **Browser test `tests/e2e/coach.cjs`** runs at 390 px light and 1280 px dark. It covers:
  - **Coach page, the full loop:**
    - the steps open in order;
    - hints contain no corrections;
    - compare is disabled until the text changes;
    - verdicts and counts are shown;
    - scheduling is locked until the exercises are answered;
    - the records are saved.
  - **Due weaknesses** are shown again and rescheduled after answering.
  - **The daily session:** finishing the loop completes Feedback.
  - **The calibration page** without AI.
  - **A calibration run with a stand-in AI**, checking the agreement table.
  - **The proxy:**
    - a foreign origin is refused;
    - a preflight from the site is allowed;
    - bad and oversized requests are refused;
    - the rate limit applies before any API call;
    - unknown paths return 404.
  - No overflow and no console errors.
- **An existing test updated:** the release-1 browser test now opens the report section to find the Sentence Clinic, which M7 moved below the loop.
- **Totals:**
  - 91 unit/content tests pass;
  - the audit shows 0 issues;
  - **12 browser suites** all pass;
  - `tsc` and `eslint` are clean.

## Honest limitations

- **The AI has not been calibrated yet.** The harness was tested with a stand-in AI only. This session cannot call the real AI: there is no claude.ai runtime and no API key here. Run the Calibration page on claude.ai to get real agreement figures. Until then, nothing here shows how accurate the AI feedback is.
- **No teacher-scored scripts (decision D3).** The harness measures agreement with the project's own samples. The anchor scores were set by the course author, and their descriptions are in the AI's prompt, so anchor agreement is partly circular.
- **Small samples.** 20 held-out errors and 4 inflated pairs give wide margins of error. The page says so.
- **The comparison without AI is weak.** It counts only the errors the rule engine detects, and it cannot judge argument, coherence or meaning. It says "cannot be measured" rather than guessing.
- **The AI's own exercises are not answer-checked.** They are used only when the bank has no item for a weakness, and they are labelled.
- **The proxy has not been deployed.** It is tested locally for its refusals, but it has never made a real API call here. Prompts are built in the browser, so someone could send their own prompt within the rate limits; a stricter version would build prompts on the server. The rate limits are held in memory, so they reset on restart and are not shared across several server instances.
- **Hint quality depends on the evaluation.** If the AI or the rule engine marks the wrong words, the hint misleads.
- **No evidence of a learning effect.** The tests show that the loop is enforced and the data is saved. They do not show that learners write better because of it; only a pilot can show that.
