# M4 — Vocabulary and Spaced Repetition: Completion Report

## Summary

| | Before M4 | After batch 1 | After batch 2 | Plan target |
|---|---|---|---|---|
| Entries | 152 | 252 | **504** | ~500 |
| Fields per entry | 9 of 11 | 11 of 11 + family | **11 of 11**, plus word family | 11 |
| Categories | 13 | 15 | **15** (incl. Public Administration, Everyday) | incl. public administration and everyday |
| Words-often-confused sets | 0 | 30 (60 items) | **50** (100 items) | yes |
| Word-form items | 0 | 40 | **60** | yes |
| Knowledge model | none (self-rated flashcards only) | **4 levels, each from its own evidence** | 4 levels |
| Notebook | none | **personal notebook with spaced review** | yes |
| Weekly revision / monthly retention | none | **both, answer-keyed** | yes |

The ~500-entry target is reached.

| Difficulty level | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| After batch 1 | 49 | 61 | 102 | 28 | 6 | 6 |
| After batch 2 | 49 | 87 | 186 | 96 | **70** | **16** |

Entries by category: Academic 45, Formal 16, Business 28, Analytical 48, Economic 41, Governance 22, Social Issues 41, Environment 25, Science & Technology 27, International Relations 26, Education 20, Development 12, Core Writing 53, Public Administration 50, Everyday 50.

## What changed

### Content

- **`src/data/vocabExtra.ts`** adds the two fields the specification lists, plus a word family, to each of the original 152 words:
  - **common usage mistake**, marked ✗, often a typical Bangla-speaker error (*discuss about*, *adhere the rules*, *a legislation*);
  - **exam context**: which exam or task type the word suits.
- **`src/data/vocabPublic.ts`** has 50 public-administration words, for example *allocation, procurement, devolution, ordinance, ombudsman, quorum, red tape, service delivery* and *public interest*.
- **`src/data/vocabEveryday.ts`** has 50 everyday words for letters, applications, complaints and notices, for example *refund, deadline, postpone, receipt, instalment, warranty, vacancy* and *hesitate*.
- Every entry has a Bangla meaning, an English example and its Bangla translation, synonyms, antonyms, collocations, a usage note, a common mistake, an exam context and a word family.
- **Batch 2** added 252 entries in five files:
  - **`vocabAdvanced.ts`**: 50 advanced analytical words at levels 5–6 for IBA and advanced BCS writing, such as *albeit, exacerbate, substantiate, implicit, reconcile, tentative* and *unprecedented*;
  - **`vocabEconomy.ts`**: 50 economy and banking words, such as *non-performing loan, balance of payments, devaluation, capital flight, real wage* and *working capital*;
  - **`vocabSociety.ts`**: 50 words on health, society, education and environment, such as *malnutrition, antibiotic resistance, child marriage, livelihood, numeracy, groundwater* and *wetland*;
  - **`vocabWorld.ts`**: 52 words on technology, media, international relations and governance, such as *encryption, misinformation, censorship, sanctions, peacekeeping, judiciary* and *whistle-blower*;
  - **`vocabWriting.ts`**: 50 words for argument, evidence, trends and recommendations, such as *concede, contend, thereby, hence, alleviate, curb, surge* and *respectively*.
- **`src/data/vocabDrills.ts`** contains the practice exercises (batch 2 added 20 sets and 20 word-form items, for example *assure/ensure, fiscal/monetary, systemic/systematic, mortality/morality* and *lay/lie*):
  - **50 sets of words often confused**: *affect/effect, economic/economical, rise/raise, borrow/lend, rob/steal, say/tell, salary/wage, persuade/convince* and others. Each set has two sentences, and each word is the answer at least once, so the set really tests the difference. The difference is explained in English and Bangla.
  - **60 word-form items**: choose the noun, verb, adjective or adverb form that fits the sentence, with an English and Bangla reason.

### Word-knowledge model (`src/engine/vocabKnowledge.ts`)

| Level | Name | Evidence |
|---|---|---|
| 1 | Recognition | The word's flashcard has been reviewed. This rating is the learner's own (self-rated). |
| 2 | Understanding | An answer-keyed meaning question was answered correctly, and the latest such answer was right. |
| 3 | Controlled use | The word was chosen or formed correctly in a sentence **at least twice**, and the latest answer was right. Some items have only two options, so one correct answer could be a guess. |
| 4 | Productive use | The word, or a family form, appears in the learner's own writing (session writing and documents) **in a sentence with no detected error**. |

- A later wrong answer removes level 2 or 3 until the learner answers correctly again.
- Time spent and flashcard ratings never raise a word above level 1.
- Evidence comes from:
  - the Practice tab;
  - weekly revision;
  - the retention check;
  - the daily session's "use it in context" items.

### Learner experience (Vocabulary page)

- **Review:** spaced repetition now also covers notebook words. The page says plainly that the rating is the learner's own and counts only as recognition.
- **Word bank:**
  - filters include the two new categories;
  - every entry shows its common mistake, exam context and word family;
  - each entry shows the learner's knowledge level and, where found, the sentence in which they used the word.
- **Practice** has three modes, all answer-keyed and all recording evidence: meaning and use; words often confused; word forms.
- **Notebook:**
  - the learner adds their own words with a meaning, their own example sentence and an optional source;
  - the example must contain the word, and any errors the grammar engine detects are shown;
  - each word gets a spaced-review card;
  - removal needs a confirmation on the page.
- **Revision:**
  - **Weekly revision** asks a meaning question for each word reviewed in the last 7 days.
  - **Monthly retention check** tests up to 10 words studied at least 30 days earlier, without showing them first. Older saved progress has no "added" date, so for those cards it uses words not seen for 14 days. Each result is saved and listed with the words missed.
- **My progress:**
  - word counts at each level, with the evidence behind each level;
  - the words at each level;
  - the learner's own sentences that show productive use.
- **Header:** the old "Retention N%" was computed from the learner's own flashcard ratings. It is now labelled **"Self-rated recall"**, and the measured **retention-check** result replaces it once a check has been taken.
- **Learner report:** adds the knowledge-level counts and the retention-check history, labelled by source.

## Problems found and fixed during M4

- **One-option meaning questions.** A word whose part of speech no other word shares (e.g. *notwithstanding*) produced a meaning question with a single option. Distractors now fill from other words. A test requires four options for every word.
- **The same flaw in the monthly exam (pre-existing).** Its vocabulary items took distractors only from the same part of speech, so they could have fewer than four options. Fixed the same way, and covered by a test.
- **A misleading retention figure.** The Vocabulary header's "Retention" figure was a self-rating presented as a measurement. It is now relabelled, and replaced by the measured check once one exists.
- **Existing cards had no start date.** Cards created before M4 carried no date, so a 30-day retention rule could not apply to them. New cards record `added`, and older cards use a "not seen for 14 days" rule. The difference is stated on the page.
- **Grammar-engine false positives in the new content.** The validation step flagged an article false positive ("on road safety") and another on "the Bangladesh Secretariat". Both sentences were reworded.

## Testing

- **`tests/vocab.test.ts`** — 11 tests, all passing. They check:
  - **Size:** at least 500 entries, no duplicates, 50 or more at levels 5–6, and 50 or more in each new category.
  - **Every entry has all 11 fields plus a family**, with real Bangla script in the meaning and the example.
  - Every example contains the word or a family form, and has no detected error.
  - At least 50 words-often-confused sets and 60 word-form items, with unique ids. Sets have valid keys, every word in a set is tested, and the completed sentences are correct.
  - Word-form items have valid keys, unique options, correct sentences and a Bangla explanation.
  - **Knowledge levels use only their own evidence:** a self-rated "Easy" is level 1, one correct use answer is not level 3, and a wrong answer removes understanding.
  - **Productive use:** family forms count; sentences with detected errors do not; "because" does not count as "cause".
  - Meaning questions always have four different options, with the key on the correct definition.
  - The weekly revision and retention pools use review dates correctly, including cards saved before M4.
  - **Saved data from before M4 loads unchanged**, and the notebook, evidence and retention checks survive export and import.
  - Monthly exam vocabulary items always have four options.
- **Browser test `tests/e2e/vocab.cjs`** runs at 390 px light and 1280 px dark. It covers:
  - the word bank: new category, new fields;
  - words-often-confused practice: right and wrong answers, Bangla note;
  - word forms;
  - evidence saved;
  - the notebook: validation, saving, review card;
  - productive use detected from a document;
  - the knowledge report;
  - weekly revision;
  - a 5-word retention check, saved and shown in the header;
  - no overflow and no console errors.
- **Totals:**
  - 63 unit/content tests pass;
  - the audit shows 0 issues;
  - **9 browser suites** all pass. The release-1 suite's tab list was updated because the old "Quiz" tab is now Practice → Meaning and use.
  - `tsc` and `eslint` are clean.

## Honest limitations

- **Level 6 is still thin.** Only 16 entries are at level 6. Difficulty levels are the author's estimates, not measured from learner performance.
- **Coverage is uneven.** Development (12) and Formal (16) are the smallest categories.
- **Recognition is self-rated.** Level 1 rests on the learner's own flashcard rating.
- **"Productive use" means the word was detected, not that it was used well.** The word appears in a sentence with no error the rule engine can detect. The engine misses many errors, so a word used wrongly can still count. Whether a word was used appropriately needs AI feedback or a teacher. Detection also relies on the word family list and regular endings, so some irregular forms may be missed.
- **The retention check tests recognising the meaning, not recall.** It uses multiple-choice questions, which are easier than producing the word from memory.
- **Evidence needs two correct answers for level 3,** but it can still come from easy items. It shows the learner can choose the word in a given sentence, not that they will use it in free writing.
- **The "common mistake" notes are based on typical learner errors,** not on a corpus of Bangladeshi learners' writing.
- **No expert review.** The content, including Bangla translations and exam contexts, **has not been reviewed by a teacher**.
- **No evidence of a learning effect.** Passing software tests shows that the content and logic are consistent. It does not show that vocabulary retention improves; that needs learner data over time.
