# M4 — Vocabulary and Spaced Repetition: Completion Report (batch 1)

## Summary

| | Before M4 | After batch 1 | Plan target |
|---|---|---|---|
| Entries | 152 | **252** | ~500 |
| Fields per entry | 9 of 11 | **11 of 11**, plus word family | 11 |
| Categories | 13 | **15** (+ Public Administration, Everyday) | incl. public administration and everyday |
| Words-often-confused sets | 0 | **30** (60 items) | yes |
| Word-form items | 0 | **40** | yes |
| Knowledge model | none (self-rated flashcards only) | **4 levels, each from its own evidence** | 4 levels |
| Notebook | none | **personal notebook with spaced review** | yes |
| Weekly revision / monthly retention | none | **both, answer-keyed** | yes |

**Batch 1 does not reach the ~500-entry target.** About 250 more entries are planned for batch 2.

Entries by difficulty level: 49 / 61 / 102 / 28 / 6 / 6 (levels 1–6). The new everyday words are mostly levels 1–2, and public administration is levels 2–4.

## What changed

### Content

- **`src/data/vocabExtra.ts`** adds the two fields the specification lists, plus a word family, to each of the original 152 words:
  - **common usage mistake**, marked ✗, often a typical Bangla-speaker error (*discuss about*, *adhere the rules*, *a legislation*);
  - **exam context**: which exam or task type the word suits.
- **`src/data/vocabPublic.ts`** has 50 public-administration words, for example *allocation, procurement, devolution, ordinance, ombudsman, quorum, red tape, service delivery* and *public interest*.
- **`src/data/vocabEveryday.ts`** has 50 everyday words for letters, applications, complaints and notices, for example *refund, deadline, postpone, receipt, instalment, warranty, vacancy* and *hesitate*.
- Every entry has a Bangla meaning, an English example and its Bangla translation, synonyms, antonyms, collocations, a usage note, a common mistake, an exam context and a word family.
- **`src/data/vocabDrills.ts`** contains the practice exercises:
  - **30 sets of words often confused**: *affect/effect, economic/economical, rise/raise, borrow/lend, rob/steal, say/tell, salary/wage, persuade/convince* and others. Each set has two sentences, and each word is the answer at least once, so the set really tests the difference. The difference is explained in English and Bangla.
  - **40 word-form items**: choose the noun, verb, adjective or adverb form that fits the sentence, with an English and Bangla reason.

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
  - **Size:** at least 250 entries, no duplicates, 50 or more in each new category.
  - **Every entry has all 11 fields plus a family**, with real Bangla script in the meaning and the example.
  - Every example contains the word or a family form, and has no detected error.
  - Words-often-confused sets have valid keys, every word in a set is tested, and the completed sentences are correct.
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

- **About 250 entries are still needed** to reach the ~500 target (batch 2).
- **Recognition is self-rated.** Level 1 rests on the learner's own flashcard rating.
- **"Productive use" means the word was detected, not that it was used well.** The word appears in a sentence with no error the rule engine can detect. The engine misses many errors, so a word used wrongly can still count. Whether a word was used appropriately needs AI feedback or a teacher. Detection also relies on the word family list and regular endings, so some irregular forms may be missed.
- **The retention check tests recognising the meaning, not recall.** It uses multiple-choice questions, which are easier than producing the word from memory.
- **Evidence needs two correct answers for level 3,** but it can still come from easy items. It shows the learner can choose the word in a given sentence, not that they will use it in free writing.
- **The "common mistake" notes are based on typical learner errors,** not on a corpus of Bangladeshi learners' writing.
- **No expert review.** The content, including Bangla translations and exam contexts, **has not been reviewed by a teacher**.
- **No evidence of a learning effect.** Passing software tests shows that the content and logic are consistent. It does not show that vocabulary retention improves; that needs learner data over time.
