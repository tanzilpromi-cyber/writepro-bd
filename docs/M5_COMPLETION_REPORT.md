# M5 — Reading and Critical Thinking: Completion Report

## Summary

| | Before M5 | After batch 1 | After batch 2 | Plan target |
|---|---|---|---|---|
| Critical-reading passages with full skill sets | 0 | 20 | **40** | ~40 |
| Topic areas covered | 8 of 11 (no international relations, public health or globalisation) | 11 of 11 | **11 of 11, at least 3 passages each** | 11 |
| Skill questions | — | 140 | **280** | — |
| Skill questions per passage | 2–3 general comprehension questions | **7**, one per skill | main idea, inference, purpose, tone, fact/opinion, assumption, weak argument |
| Answers backed by a quoted line of the passage | no | **every answer** (tested) | — |
| Written response per passage | some (summary/linking/evaluation) | **every passage**, with model answer and 3–4 check points | open responses with model answers |
| Dedicated Phase 5 programme | no | **yes** (reading-phase days use these passages) | yes |

The ~40-passage target is reached.

All passages are original, written for practice. The page says that names, surveys and figures inside passages are illustrative, not real data.

## What changed

### Content (`src/data/readingCritical.ts`, `readingCritical2.ts`)

- **20 passages**, levels 3–6, about 170–230 words each, across all 11 topic areas:

  | Topic area | Passages |
  |---|---|
  | Education | cr01 coaching centres, cr02 school meals |
  | Public Health | cr03 dengue, cr04 sugar tax |
  | Economy | cr05 remittances and hundi, cr06 minimum wage |
  | Environment and Climate | cr07 brick kilns, cr08 planting vs protecting forests |
  | Science and Technology | cr09 phones in classrooms, cr10 hiring algorithms |
  | Governance | cr11 online services and bribery, cr12 devolution |
  | International Relations | cr13 river sharing, cr14 refugee burden-sharing |
  | Globalisation | cr15 the garment supply chain, cr16 English and Bangla |
  | Society and Culture | cr17 joint and nuclear families |
  | Gender and Inclusion | cr18 daycare and women's work |
  | Agriculture and Food | cr19 selling vegetables by phone, cr20 beyond rice |

- **Batch 2 added passages cr21–cr40** (files `readingCritical3.ts` and `readingCritical4.ts`):

  | Topic area | Passages |
  |---|---|
  | Education | teacher recruitment, grade inflation |
  | Public Health | antibiotics sold without prescription, mental health at work |
  | Economy | the informal economy, foreign borrowing for infrastructure |
  | Environment and Climate | plastic in the Bay of Bengal, climate migration to Dhaka |
  | Science and Technology | mobile-money fraud, machine translation and language learning |
  | Governance | the Right to Information Act, the court backlog |
  | International Relations | UN peacekeeping |
  | Globalisation | fast food and local food culture |
  | Society and Culture | youth volunteering after floods, road safety |
  | Gender and Inclusion | girls' bicycles for school, employing people with disabilities |
  | Agriculture and Food | food adulteration, contract farming |

  Model answers now include a request letter under the Right to Information Act, a public-awareness message and a workplace proposal.
- **Genres** vary: editorial, report, opinion, feature and analysis. Tone and purpose questions therefore have different answers across passages.
- **Seven skill questions per passage**, each with:
  - an English and a Bangla explanation;
  - **the line of the passage that supports the answer**, shown after answering.
- **A written response per passage**, such as an evaluation, a comparison, a summary, a letter, a proposal or a critical response. Each comes with a model answer ("one possible answer") and 3–4 check points in English and Bangla.

### Learner experience

- **Critical Reading page (`#reading`)**, also in the menu:
  - the library, with a topic filter;
  - per-skill accuracy, calculated from first attempts only and shown as a percentage only after three answers;
  - a "focus next" note for a weak skill, with the method for that skill.
- **Shared passage card (`CriticalReadingCard`):**
  - after each answer the learner sees the explanation, the supporting line and, after a wrong answer, how to approach that question type;
  - the written response is compared with the model answer and checked against the points by the learner, or by AI when available;
  - a copied run of six or more words from the passage is flagged;
  - the page states that length is not a criterion.
- **Phase 5 programme:**
  - on reading-phase learning days (days 166–205), the daily session uses these passages, two days per passage: the seven skill questions first, then the written response;
  - other phases keep the earlier reading sequence.
  - The curriculum version was not changed. The version note asks for a bump only when lessons move between days, and this change does not move any lesson.
- **Learner report:** adds per-skill reading results, labelled as first answers checked against answer keys.

## Problems found and fixed during M5

### The answer key could be found from option length

This was the most important fix. The first draft's correct answers were the longest option in **86%** of questions (main idea, assumption and weak argument: 100%). A learner who always picked the longest option would have scored very highly without reading.

All weak distractors were rewritten as plausible near-misses: too narrow, too extreme, a detail mistaken for the main point, or the opposite of the text. Lengths were then balanced.

**Where the correct option ranks by length:**

| | Longest | Second | Third | Shortest |
|---|---|---|---|---|
| First draft (batch 1) | 86% | — | — | — |
| Batch 1 final | 29% | 38% | 20% | 14% |
| All 40 passages, final | 26% | 36% | 18% | 20% |
| Perfectly even | 25% | 25% | 25% | 25% |

No length rule now scores above 36%. Batch 2's first drafts showed the same tendency (correct answers longest in 58 and 44 of 70 questions). They were balanced the same way, mostly by tightening correct answers. In weak-argument questions the correct answer was second-longest 65% of the time; that was found and fixed as well. A test enforces these limits:
- "always pick the longest" must score 35% or less;
- "always pick the second longest" must score 45% or less;
- in no skill can the correct answer be the longest more than half the time;
- in no skill can any one length position hold the correct answer more than 55% of the time.

### Near-duplicate options

The balancing passes briefly produced 40 questions in which two options said almost the same thing. Such a pair looks careless and tells learners that both are wrong. All were replaced with different distractors, and a test now rejects any two options whose words overlap by half or more.

### Grammar-engine false positives in passage text

Three sentences were reworded:
- "Loneliness among older people is…" was read as "people is";
- a mid-sentence ", therefore," was flagged as a run-on;
- a proposal heading has no full stop.

The ", therefore," false positive is a known limitation of the rule engine, recorded below.

## Testing

- **`tests/reading.test.ts`** — 9 tests, all passing. They check:
  - **library coverage:** at least 40 passages, unique ids, all 11 topics with at least 3 passages each, levels 3–6;
  - **passage text:** 150–260 words, no detected errors, exactly one question per skill;
  - **questions:** four distinct options, a valid key, a Bangla explanation, and **an evidence quote that appears in the passage**;
  - **no length cue:** the limits described above;
  - **no near-duplicate options;**
  - **written responses:** prompt, a model answer of 60 or more words without detected errors, and 3+ Bangla check points;
  - **reading-phase schedule:** for every track, every learning day uses a critical passage, questions come before the response for the same passage, at least 10 passages are used, and none appear outside Phase 5;
  - **skill evidence:** first attempt only, no percentage below three answers, responses recorded with their source;
  - **saved data from before M5 loads.**
- **Browser test `tests/e2e/reading.cjs`** runs at 390 px light and 1280 px dark. It covers:
  - library count (40) and topic filter;
  - a full passage with seven correct answers, each showing its evidence;
  - a written response with the model answer and self-check;
  - results saved;
  - a wrong answer showing guidance, with the first attempt kept;
  - the skill report;
  - a day-166 session showing the questions, but not yet the response;
  - no overflow and no console errors.
- **Totals:**
  - 72 unit/content tests pass;
  - the audit shows 0 issues;
  - **10 browser suites** all pass;
  - `tsc` and `eslint` are clean.

## Honest limitations

- **More passages than Phase 5 uses.** Phase 5 has enough learning days for about 16 passages per track, in level order. The other passages are available in the Critical Reading library for practice outside the plan; they are not yet scheduled in later phases.
- **Content not yet reviewed.** Answer keys were checked by me and by automated checks (evidence present, structure, length balance). They have **not been reviewed by a teacher**, and some inference, assumption and weak-argument items may admit argument. The supporting line shown after each answer lets learners see the reasoning.
- **Model answers have short unpunctuated lines.** The model-answer check skips lines of six words or fewer, such as salutations, addresses, headings and sign-offs, which have no full stop.
- **Written responses are not scored without AI.** They are self-checked against points, or checked by AI where available. The model answer is one possible answer, not the only good one.
- **Skill percentages rest on few answers per learner.** With seven skills and one question per skill per passage, a skill percentage needs at least three passages. It shows a trend, not a reliable measure.
- **Illustrative content.** The passages describe realistic Bangladeshi situations, but their figures and surveys are illustrative. They must not be cited as facts, and the page says so.
- **A remaining grammar-engine false positive.** The engine flags a correct mid-sentence ", therefore," as a run-on. This affects learners' own writing too, and is worth fixing in M10.
- **No evidence of a learning effect.** Passing tests shows the material is consistent and fair. It does not show that learners' reading improves.
