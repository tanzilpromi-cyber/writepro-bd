# M3 — Sentence Engineering Lab: Completion Report

## Summary

The Sentence Lab has been rebuilt around one data model that covers all eleven operations in the specification:

1. expansion
2. compression
3. combination
4. clause construction
5. transformation
6. paraphrasing
7. active and passive
8. formalisation
9. precision
10. removing redundancy
11. natural expression

Each exercise has a starting sentence and one or more stages. Each stage has four parts:

- an instruction;
- a model answer;
- an explanation, in English and in Bangla, of what changed grammatically or rhetorically and why;
- checks that software can genuinely verify.

| | Before M3 | After batch 1 | After batch 2 |
|---|---|---|---|
| Exercises | 27 | 177 | **300** |
| Checked steps | 27 | 237 | **400** |
| Operations | 5 modes | 11 | **11** (every one has at least 20 exercises) |
| Staged ladders | 0 | 30 | **50** (3 stages each) |

The ~300-exercise target in the plan is reached.

| Difficulty level | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Exercises | 24 | 89 | 94 | 75 | 18 |

| Operation | expand | compress | combine | clause | transform | paraphrase | voice | formalise | precision | redundancy | natural |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Exercises | 55 | 22 | 33 | 27 | 24 | 24 | 20 | 25 | 26 | 23 | 21 |

## What changed

### Data and checking

- **`src/data/sentenceLab.ts`** holds the shared model:
  - `LabExercise`, `LabStage` and `LabCheck`;
  - `OP_INFO`, a method note for each operation in English and Bangla;
  - the 27 earlier exercises, migrated **with their original ids**, so practice history (`labDone`) continues.
- **`src/data/sentenceLabLadders.ts`** contains 30 expansion ladders on Bangladeshi and exam topics. They build "Technology is changing education"-style sentences in three stages:
  1. add a precise detail;
  2. add a cause or method;
  3. add analytical depth (who is affected, a contrast or a condition).
- **`src/data/sentenceLabOps.ts`** contains 120 single-step exercises, 12 for each of the other ten operations.
- **Batch 2** added 123 exercises, mostly at levels 3–5:
  - 20 more ladders (lad31–lad50) on economy, tax, migration, health costs, salinity, foreign investment, wages and similar exam topics;
  - **`src/data/sentenceLabOps2.ts`**, 103 single-step exercises (ids `<operation>-bNN`) with extra combination and clause work: *whose*, perfect participles, *some of which*, noun clauses as subjects, third conditionals, *the more…the more*, inversion, *no sooner…than*, future-perfect and modal passives, and common Bangla-English patterns (*good in*, *married with*, *open the light*, *I am living here since…*).
  - Bases that contain the weakness on purpose (informal, redundant or translated phrasing) are marked `flawedBase`. The page labels them "the weakness is deliberate".
- **`src/engine/labCheck.ts`** checks a learner's version for:

  | Check | What it means |
  |---|---|
  | Unchanged | the version is the same as the sentence it started from |
  | Grammar | detectable grammar errors (rule engine) |
  | Inflated vocabulary | rare words used where a plain one is clearer |
  | Structure | the required structure is missing (e.g. *because/since*, *which*, *unless*, *would*) |
  | Meaning | key content words were dropped |
  | Weakness | the weakness being removed is still present |
  | Length | word limits (compression) and minimums (expansion stages) |
  | Sentence count | e.g. "one sentence" when combining |
  | Copying | runs of four or more words copied from the source (paraphrase) |

  Every problem is explained in English and Bangla. **Length is never used as a quality signal.** It is only checked where the task itself is about length.

### Learner experience

- **`src/components/LabExerciseCard.tsx`** is one card used on the Lab page and in the daily session.
  - The learner writes a version, checks it, and revises or asks to see the model.
  - The model and the explanation of the change are shown after **every** stage, including a passed one, with the note that a different version can be just as good.
  - In a ladder, each stage builds on **the learner's own previous version**. If they gave up on a stage, it builds on the model instead.
  - With AI available, "Ask Claude to assess my versions" reviews every stage: grammar, whether it did the task without changing the meaning, and one improvement.
- **Lab page (`#lab`):**
  - filters for all 11 operations, with progress for each;
  - a method note in English and Bangla;
  - the exercise chooser prefers unpractised items near the learner's level.
- **Daily session:**
  - The transformation block uses the new lab from month 3 onward.
  - Exercises are matched to the phase:

    | Phase | Operations |
    |---|---|
    | Sentence Mastery | combine, clause, transform, voice, expand |
    | Paragraph | expand, precision, redundancy, compress, combine |
    | Reading | paraphrase, compress, precision, clause |
    | Composition | formalise, paraphrase, natural, precision, expand |
    | Exam phases | all operations |

  - The session picks items within one difficulty level of the learner's stage, and avoids exercises already completed (`labForDay`).
  - Months 1–2 keep the Bangla → English word-order trainer, as before.

## Problems found and fixed during M3

- **Punctuation was never matched.** The checker's word-boundary match silently failed for punctuation, so an exercise that removes "?" or quotation marks could never detect them. Phrases that start with a letter still must start a word ("as" does not match "has").
- **Explanations that were not Bangla.** Thirteen "Bangla" explanations were English phrases with arrows, and one earlier exercise had a three-word Bangla note. All were rewritten as real Bangla explanations. A test now requires Bangla script.
- **The result disappeared on finishing.** Finishing an exercise updated progress, which re-sorted the list and replaced the card before the learner could see the result. The chosen exercise is now fixed until the learner moves on.
- **A deliberate weakness was not marked.** One compression base contained a deliberate redundancy but was not marked as flawed. It is now marked.
- **Grammar engine false positive (batch 2).** The comma rule after transitions flagged correct sentences such as "As a result of rising sea levels, …" and "In addition to rice, …". It now skips "of" and "to" after the transition, and still flags "As a result prices rose". A test covers both cases. Learners' own writing benefits from this too.
- **Second-batch content fixes.** One base sentence tripped a known agreement false positive and was reworded. Two more Bangla explanations were English-only and were rewritten.

## Testing

- **`tests/labs.test.ts`** — 9 tests, all passing. They check:
  - **Every stage model passes its own checks**, with each ladder stage checked against the previous model.
  - No model contains a detected error. Bases are clean unless they are marked as deliberately flawed.
  - Every stage changes the sentence. Every stage has an English explanation and a Bangla explanation in Bangla script.
  - Ladders grow at every stage and keep their meaning words. Compression models are shorter than their bases.
  - **Every base with a "weakness" list really contains that weakness**, so the exercise is not trivial.
  - The checker catches each failure it claims to catch, and accepts a good answer that differs from the model.
  - Ids are unique, and all 27 earlier ids are preserved.
  - Sessions choose phase-appropriate, reachable exercises, avoid repeats, and mix all 11 operations in exam phases.
- **Content audit:** 0 lab flags across all 400 model sentences.
- **Browser test `tests/e2e/labs.cjs`** runs at 390 px light and 1280 px dark. It covers:
  - the operation filters and method notes;
  - an unchanged answer rejected, with English and Bangla reasons;
  - the model and explanation shown;
  - a correct answer passing;
  - a full three-stage ladder, with each stage building on the last;
  - progress saved;
  - the lab exercise in a day-70 session coming from the sentence-phase operations;
  - no page overflow and no console errors.
- **Totals:**
  - 52 unit/content tests pass (the size test now requires at least 300 exercises, 400 steps, 20 per operation, 50 ladders and 90 exercises at level 4 or above);
  - the audit shows 0 issues;
  - **8 browser suites** all pass, including the earlier release-1 lab test;
  - `tsc` and `eslint` are clean.

## Honest limitations

- **Checks are structural, not a judgement of quality.** They verify what software can verify. They cannot tell whether a sentence is elegant, whether a connective is used logically, or whether a paraphrase keeps the full meaning.
  - A learner could pass the meaning-word check with an awkward sentence.
  - This is why the model and its explanation are always shown, and why the page says plainly that passing is not a score.
- **AI assessment needs AI access.** It is available only on claude.ai or with an API key.
- **The earlier 27 exercises have weaker checks.** They carry their original structure hints. The ones that had none are checked only for change and detectable grammar errors.
- **Precision exercises have no single answer.** They ask learners to replace vague words with specific facts, and the facts can be invented. The checks confirm only that the vague words are gone and the topic is kept.
- **The grammar checker is incomplete.** It is the same rule engine evaluated in `tests/eval.test.ts`, and it misses many errors. "No detected errors" does not mean "correct".
- **No expert review yet.** The content is written to standard British usage for Bangladeshi exam candidates but has **not been reviewed by a teacher**. The Bangla explanations have not been reviewed by a native-speaking English teacher.
- **No evidence of learning effect.** Passing software tests shows that the content is self-consistent. It does not show that the lab improves learners' writing. That would need learner outcome data.
- **Level 5 is thin.** Only 18 exercises are at the top difficulty level. More level-5 work (complex nominalisation, concession and hedging in argument) would help IBA and advanced BCS candidates.
- **Level is the author's estimate.** Difficulty levels were assigned by judgement, not measured from learner performance.
