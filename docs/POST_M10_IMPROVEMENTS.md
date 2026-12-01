# After M10: Improvement Batch 1

This was done while you were away, under your instruction to keep improving the app as an exam-writing coach.

## 1. Six new vocabulary-for-writing lessons (from the resource coverage report)

The coverage report on *English Vocabulary in Use: Upper-intermediate* found high-priority gaps. Six new lessons now fill them in Module 3, which had only 3 lessons before.

| Lesson | Closes the gap | Reference (unit and pages only) |
|---|---|---|
| m3-l04 Word Formation: Suffixes and Word Classes | Word-form errors (*a complain*, *economical growth*) | Units 70 and 73 |
| m3-l05 Word Formation: Prefixes, Opposites and Roots | Opposites, precise prefixes, and roots for IBA vocabulary items | Units 71 and 72 |
| m3-l06 Conceding and Contrasting in an Argument | Concession verbs; *on the other hand* vs *on the contrary* | Unit 64 |
| m3-l07 Stating and Qualifying Your Opinion | Opinion phrases, certainty levels, reporting verbs | Units 42 and 45 |
| m3-l08 Working Out Meaning from Context | Word-in-context questions in BCS and Bank comprehension | Unit 4 |
| m3-l09 Verb Collocations: do, make, take, give, have | Bangla-influenced verb + noun errors | Units 89 and 94 |

- **Each lesson has the full structure:**
  - objectives;
  - English and Bangla explanations;
  - examples and common mistakes;
  - guided practice and tests, all with answer keys;
  - an independent writing task with a model answer.
- **All content is original.** Nothing is copied from the book. Each lesson shows a **References** section with the unit and pages, labelled "consistent with this lesson". It also says that the textbook is supplementary, not official exam material.
- **The difference between sources is recorded,** not hidden:
  - **The book's view:** Unit 95 presents *utilise* as a correct formal word.
  - **The app's view:** lesson m3-l01 advises the plainer word in exam essays.
  - **The lesson now does both:** it says that *utilise* is correct English and explains why plain words usually serve better in exams. The book reference is labelled "differs from this lesson", with the reason.
- **Lesson m4-l09 (transitions)** now distinguishes *on the other hand* from *on the contrary*.

### Placement in the 365-day plan

Each phase's day range is fixed by the specification, so each new lesson replaces something within its phase. Each takes one learning day.

| Phase | New lesson(s) | What they replace |
|---|---|---|
| Paragraph | verb collocations (after the collocations lesson), suffixes, prefixes | The "Cohesion Across a Paragraph" card, which repeats lesson m4-l06, and the narrative and descriptive paragraph cards. Narrative and descriptive writing is still taught at essay length in the composition phase |
| Reading | meaning from context | It shares the days of the précis-technique lesson, which now has one day |
| Composition | stating opinions (before the thesis lesson) | The "Opinion Essays" card |
| Composition | concession (just before the counterarguments lesson) | One day of "Avoiding Repetition", which now has one day |

- **Curriculum version 4.** Learners already in the programme get the new lessons that now fall before their current day as catch-up lessons, using the existing M1-R mechanism. Nothing already done is changed.

## 2. Daily session length: 30, 45, 60 or 90 minutes

You suggested removing the fixed 60-minute session. Rather than remove it, the length is now a setting in **Settings**:
- every block of the daily session is scaled to fit;
- today's session explains the change;
- the dashboard shows "Today's N-minute plan";
- 60 minutes remains the default and the course design;
- on shorter days the writing task stays the same, and the session says so.

## 3. Your free-API question

See `docs/AI_ACCESS.md`. In short:
- **No AI API is guaranteed free for 4–5 years**, and a key placed in the app would be copied and misused.
- **The claude.ai version already gives learners AI at no cost to you,** through their own claude.ai accounts.
- **For the website,** the options are:
  - the server proxy with your own key and a daily spending cap;
  - learners using their own key;
  - sending learners to the claude.ai version.

## 4. Past BCS papers

The ten LiveMCQ links could not be downloaded from this session: the download was blocked by a safety check after I allowed the host. If you upload the PDFs into the conversation, I will index them and add a clearly labelled "BCS past questions" section, as described in my earlier message.

## Testing

- **New unit tests:**
  - lessons exist, are scheduled in every track, and cite pages that match the book's layout;
  - every source difference carries an explanation;
  - prerequisites are in order: parts of speech → suffixes → prefixes; collocations → verb collocations; concession → counterarguments; opinions → academic tone;
  - session length scales every block and keeps the total.
- **New browser test `tests/e2e/references.cjs`:**
  - references and the "differs" note are shown;
  - the new lessons appear on the learning path;
  - the 30-minute setting is saved and applied, with no overflow and no console errors.
- **Existing tests updated:**
  - the phase test now expects curriculum version 4;
  - the unit-card test uses a card that is still scheduled.

## Honest limitations

- **The new lessons are not reviewed by a teacher.** Their Bangla explanations have not been checked by a native-speaker teacher either.
- **Removing three paragraph-type cards reduces paragraph-level practice** of narrative, descriptive and cohesion writing. The skills are still taught, but less often.
- **Two lessons now have one learning day instead of two:** précis technique and avoiding repetition. The six new lessons also have one day each.
- **Shorter sessions mean less practice.** The app does not claim that 30 minutes a day gives the same results as 60.
