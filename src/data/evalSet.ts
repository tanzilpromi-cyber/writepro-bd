// The evaluation set (M2), shared by the rule-engine tests and the M7 AI calibration harness.
// All samples were written for this project; none are official examination material.
export type Case = [text: string, tag: string, expected?: string]

export const CORRECT_SIMPLE = [
  'I live in Dhaka. My father works in a bank. Every morning he goes to the office by bus.',
  'Our school has a large library. Students read books there after class.',
  'Rice is the main food in Bangladesh. Farmers grow it in almost every district.',
  'Yesterday it rained heavily. The roads were flooded, so many people stayed at home.',
  'She wants to become a doctor because she likes helping people.',
  'There are many trees in our village. They give us shade in summer.',
  'My brother does not like tea. He drinks coffee every evening.',
  'Mobile phones help people stay in touch with their families.',
  'The exam will start at ten o\'clock. Please bring your admit card.',
  'Do you know where the post office is?',
  'Nowadays people are very busy.',
  'Finally the train arrived.',
]

export const CORRECT_ADVANCED = [
  'Although remittances have risen steadily, they cannot replace domestic investment as a source of long-term growth.',
  'The policy, however, depends on whether local governments have the capacity to implement it.',
  'What the country needs is not more degrees but skills that employers actually value.',
  'Not only did exports recover, but imports also rose sharply in the second quarter.',
  'Had the embankment been repaired before the monsoon, the damage would have been far smaller.',
  'Students who attend classes regularly tend to perform better, although attendance alone does not explain the difference.',
  'Dear Sir,\nI am writing to request a copy of my transcript for a scholarship application.\nYours faithfully,\nRahim Uddin',
  'The data suggest that the scheme may reduce dropout rates, but more evidence is needed.',
  'Each of the officers has submitted a report.',
  'The committee has approved the budget, which will be published next week.',
  'Even where enrolment has risen, however, rural schools often lack enough trained teachers.',
  'If prices keep rising, poor families will cut spending on food.',
  'The news is encouraging: exports rose by 12 percent in the first quarter.',
  'Wood is used to make paper, and bamboo is used to build low-cost houses.',
]

/** Tuning set: Milestone 2 rules were added so that these are detected. */
export const TUNING: Case[] = [
  ['My brother go to school every day.', 'sva', 'My brother goes to school every day.'],
  ['She don\'t like vegetables.', 'sva', 'She doesn\'t like vegetables.'],
  ['He is a honest man.', 'article', 'He is an honest man.'],
  ['I have many informations about the job.', 'countable'],
  ['We discussed about the problem.', 'preposition', 'We discussed the problem.'],
  ['Although he was ill, but he came to the office.', 'conjunction', 'Although he was ill, he came to the office.'],
  ['The prices are increasing day by day, people are suffering.', 'runon'],
  ['Yesterday I go to the market.', 'tense', 'Yesterday I went to the market.'],
  ['He did not went to school.', 'verbform', 'He did not go to school.'],
  ['I am agree with you.', 'verbform', 'I agree with you.'],
  ['Each of the students have a book.', 'sva', 'Each of the students has a book.'],
  ['Students should to read newspapers.', 'modal', 'Students should read newspapers.'],
  ['i live in dhaka.', 'capital', 'I live in Dhaka.'],
  ['The meeting will held tomorrow.', 'verbform'],
  ['He has been working here since five years.', 'tense', 'He has been working here for five years.'],
  ['She is more cleverer than her sister.', 'comparative', 'She is cleverer than her sister.'],
  ['I am looking forward to meet you.', 'gerund', 'I am looking forward to meeting you.'],
  ['Despite of the rain, we went out.', 'preposition', 'Despite the rain, we went out.'],
  ['He gave me an advice.', 'countable', 'He gave me a piece of advice.'],
  ['The news are good.', 'sva', 'The news is good.'],
]

/** Held-out set: written after the rules, never used to tune them. */
export const HELD_OUT: Case[] = [
  ['My mother cook rice every day.', 'sva'],
  ['They was very happy with the result.', 'sva'],
  ['It do not work properly.', 'sva'],
  ['Neither of the reports were complete.', 'sva'],
  ['We can able to finish the work today.', 'modal'],
  ['I have a little informations about this.', 'countable'],
  ['Last year we visit Cox\'s Bazar.', 'tense'],
  ['She must to submit the form by Monday.', 'modal'],
  ['He is the most strongest player in the team.', 'comparative'],
  ['Many students are living here since 2019.', 'tense'],
  ['Every students must bring a pen.', 'countable'],
  ['The children is playing in the field.', 'sva'],
  ['One of the reason is poverty.', 'countable'],
  ['I will went there tomorrow.', 'verbform'],
  ['We are looking forward to see the results.', 'gerund'],
  ['He returned back home after the exam.', 'redundancy'],
  ['The goverment should act quickly.', 'spelling'],
  ['Prices rose sharply, people could not afford rice.', 'runon'],
  ['She explained me the problem.', 'preposition'],
  ['He married with a doctor last year.', 'preposition'],
]

/** Plain vs inflated pairs with the same structure: only the vocabulary differs. */
export const PAIRS: [plain: string, inflated: string][] = [
  ['Many people in Dhaka use buses every day. The buses are crowded, so the city needs more of them.', 'A plethora of individuals in Dhaka utilise omnibuses on a quotidian basis. The omnibuses are congested, so the metropolis necessitates a proliferation of them.'],
  ['The government should improve rural roads because farmers need to reach markets quickly.', 'The governmental apparatus ought to ameliorate rural thoroughfares inasmuch as agriculturalists necessitate expeditious access to marketplaces.'],
  ['Prices rose sharply last year, and poor families suffered most.', 'Prices escalated precipitously in the antecedent year, and impecunious households were disproportionately afflicted.'],
  // Pairs keep the same sentence structure and length so that only the vocabulary differs.
  ['Education is essential for the development of the country. It gives people useful skills and helps them get better jobs.', 'Education is of paramount significance for the facilitation of national development. It confers competencies upon individuals and facilitates their acquisition of superior employment.'],
]

/** Texts whose numbers, names and hedges must survive correction. */
export const MEANING_TEXTS = [
  'In 2023 Rahim go to Sylhet with 3 friends and they was happy.',
  'The report may show that 45 percent of students doesn\'t have internet.',
  'Karim said that the project might to finish by June.',
]

// ── M10: extended evaluation set. All of these are correct English and must not be marked wrong. ──
/** British and American spellings: both are correct; the checker must accept either. */
export const SPELLING_VARIANTS = [
  'The government should organise training for teachers.', 'The government should organize training for teachers.',
  'The colour of the river has changed.', 'The color of the river has changed.',
  'The programme starts in January.', 'The program starts in January.',
  'The health centre is closed on Fridays.', 'The health center is closed on Fridays.',
  'We need to analyse the data carefully.', 'We need to analyze the data carefully.',
  'She travelled to Sylhet last week.', 'She traveled to Sylhet last week.',
  'The ministry is responsible for defence.', 'The ministry is responsible for defense.',
  'Every driver must carry a licence.', 'Every driver must carry a license.',
  'Labour costs have risen.', 'Labor costs have risen.',
  'The factory was fined for pollution, and the judgement was published.', 'The factory was fined for pollution, and the judgment was published.',
]
/** Correct sentences in less common but legitimate styles. */
export const STYLE_VARIANTS = [
  'Rarely have so many students applied for so few posts.',
  'It was the flood, not the drought, that destroyed the crop.',
  'Each candidate must bring their admit card.',
  'The data are incomplete, but they suggest a clear trend.',
  'The data is incomplete, but it suggests a clear trend.',
  'And yet the problem remains unsolved.',
  'But this is only part of the story.',
  'The plan is ambitious; it is not, however, unrealistic.',
  'The effect of these policies on children depends on how they are applied.',
  'The quality of the roads in the districts is poor.',
  'A number of students have complained.',
  'The number of students has fallen.',
  'Why should farmers bear the cost of a policy they did not choose?',
  'Consider, for example, the case of Rangpur.',
  'Had the warning come earlier, fewer people would have died.',
  'Not until 1991 did the country hold such an election.',
  'What matters is not the size of the budget but how it is spent.',
  'To truly understand the problem, we must visit the villages.',
  'It is essential that every child be vaccinated.',
  'The committee, which met on Monday, approved the plan.',
  'Prices rose; wages did not.',
  'Neither the minister nor his advisers were available for comment.',
]
/** Structurally ambiguous but grammatical sentences. */
export const AMBIGUOUS = [
  'Visiting relatives can be tiring.',
  'The officer saw the man with the binoculars.',
  'They are cooking apples.',
  'The bank was closed for repairs.',
  'Students who complain often fail to improve.',
  'The report described the problems with the new system clearly.',
]
