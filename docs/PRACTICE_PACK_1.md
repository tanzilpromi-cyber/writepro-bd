# Practice Pack 1

More original, answer-keyed practice material, aimed at the exam tasks whose drills had the smallest pools. Nothing here is a past examination question.

## What was added

| Material | Before | After | Where it is used |
|---|---|---|---|
| **Bangla → English passages** with model English | 15 (9 at level 4 or above) | **40** (32 at level 4 or above) | The BCS translation drill and Bangla-to-English days in the plan |
| **English → Bangla passages** with model Bangla | None: the drill used an excerpt from a reading passage and had **no model answer** | **15**, each with a model in standard Bangla | The BCS English-to-Bangla drill, which now shows the model after submission |
| **Sentence-making words** (IBA) with a hint and a model sentence | 12 | **60** | The IBA sentence-making drill, plan days and the Sentence Lab |
| **Précis passages** with central idea, model précis and notes | 5 | **11** | The Writing Studio. The BCS summary drill now draws on 29 sources: 18 reading passages and 11 précis passages |
| **Common-errors bank:** answer-keyed corrections with English and Bangla explanations | None | **95 items across 25 error types** | Grammar Lab drills (including "My weakest areas"), the revision loop's practice exercises and weakness reviews |

- **Topics:** Bangladeshi and exam-relevant, such as child labour, dengue, salinity, food adulteration, the Padma Bridge, the Rohingya crisis, renewable energy, governance, Language Day, plastic bags, exam reform, pedestrians, unpaid care, rumours and small farms.
- **Gender-neutral wording** is used where a general person is meant.

## The rule checker now detects more learner errors

The checker detected only 27 of the bank's 95 errors. I added narrowly written rules for fixed patterns, for example:
- "there is many";
- "the number of … have";
- "good in English";
- "reached to", "married with", "comply to", "senior than";
- "more taller";
- "if it will";
- "suggested to visit";
- "less friends";
- "one of my friend";
- "Because …, so";
- "No sooner … when", "Hardly had … than";
- "returned back", "very unique", "the reason is because";
- "between you and I", "it's policy";
- "the develop of", "very confidence";
- "did a mistake", "do necessary steps", "give importance on", "strong rain";
- "told that" (not after "was"), "borrow me", "cousin sister";
- "asked me where was I", "said me";
- "Why you are late?", "…, isn't it?".

| Measure | Before | After |
|---|---|---|
| Errors in the bank that the checker detects | 27 / 95 | **68 / 95** |
| Held-out learner-error set (written in M2, never used to tune rules) | 16 / 20 (80%) | **18 / 20 (90%)** |
| False positives across 755 correct texts (passages, précis, models, vocabulary examples, translations, theses) | — | **0** |

**False positives caught on the way, and fixed:**
- **"because …, so"** is flagged only at the start of a sentence, the Bangla-calque pattern. It is not flagged in correct sentences such as "Because disasters threaten borrowers, environmental risk is financial risk, so…".
- **"said her"** was dropped from the rule, because "said her account…" is correct.
- **"tell that"** was dropped, because it can mean "notice". Only "told that" is flagged.
- **Quoted wrong examples** in teaching text ("… have risen" → has risen) are no longer flagged.
- **The run-on rule** no longer flags a short opening phrase with no verb ("Two decades later, however, …").

## Testing

- **`tests/practice.test.ts`** — 7 tests. They check:
  - **translations:** counts, Bangla script, English models free of detected errors, no duplicates, enough higher-level passages;
  - **sentence-making words:** 60 unique words, each model using its word, no detected errors;
  - **précis passages:** length, stated word counts correct, models within target, no detected errors, Bangla notes;
  - **error bank:** answer-keyed, model passes the checker, Bangla explanation, known error type;
  - **detection floor:** at least 65 of 95 bank errors detected, as a regression guard;
  - **false positives:** none across 750+ correct texts;
  - **drills:** they use the new material.
- **`tests/e2e/practice.cjs`:**
  - the English-to-Bangla drill shows a Bangla model;
  - the Grammar Lab offers the new error types and builds drills;
  - the Writing Studio lists the new précis passages.

## Honest limitations

- **All material was written by the course author.** It has not been reviewed by a teacher, and the Bangla models have not been checked by a native-speaker Bangla teacher.
- **Model translations are one good answer, not the only one.** Learners should be marked on accuracy and naturalness, not on matching the model.
- **27 of the bank's errors are still not detected,** for example a missing "the" before "sun", "He said that he is busy", and dangling participles. These need a reader or AI.
- **The new rules are fixed patterns.** They catch these exact forms, not every variation, and other false positives remain possible in text the tests do not cover.
- **Some plan days now show different items.** Adding items to the Bangla passages and sentence-making words changes which item some future plan days take. Past sessions are unaffected, because each session saves what it taught.
