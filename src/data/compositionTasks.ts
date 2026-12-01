// M6 composition tasks: discursive essays (discuss both views, then judge) and academic writing
// (commenting on data or summarising and evaluating a research finding). Sources are written
// for practice: the figures are illustrative, not real statistics.
import type { EssayTopic } from '../types'

const D = (id: string, title: string, theme: string, angles: string[], thesis: string, outline: string[]): EssayTopic =>
  ({ id, title, type: 'Discursive', exams: ['BCS', 'Bank', 'IBA'], theme, angles, thesis, outline })
const A = (id: string, title: string, theme: string, source: string, angles: string[], thesis: string, outline: string[]): EssayTopic =>
  ({ id, title, type: 'Academic', exams: ['BCS', 'IBA'], theme, source, angles, thesis, outline })

export const DISCURSIVE_TOPICS: EssayTopic[] = [
  D('d01', 'Should Private Tuition Be Banned? Discuss Both Views', 'Education',
    ['For a ban: it widens inequality and weakens classroom teaching', 'Against a ban: parents\' right to choose; bans push tuition underground', 'Root cause: exams that reward memorisation', 'Teachers\' low pay as a driver'],
    'A ban would treat the symptom; reforming exams and raising teaching quality would reduce the demand for tuition more effectively.',
    ['Intro: scale of private tuition; the debate; thesis', 'View 1: arguments for a ban', 'View 2: arguments against a ban', 'Judgement: why reform beats prohibition', 'Conclusion: what should change first']),
  D('d02', 'Online Classes Versus Classroom Teaching: Discuss', 'Education',
    ['Online: flexibility, reach, recorded lessons', 'Classroom: interaction, discipline, social learning', 'The digital divide in rural areas', 'Blended learning as a middle path'],
    'Online classes extend access but cannot replace the classroom; a blended model suits Bangladesh best once connectivity is fair.',
    ['Intro: growth of online learning; thesis', 'View 1: advantages of online classes', 'View 2: advantages of the classroom', 'Judgement: blended learning and equal access', 'Conclusion']),
  D('d03', 'Is Tourism Good for Cox\'s Bazar? Discuss', 'Environment',
    ['Jobs and income for local people', 'Pressure on beaches, water and waste systems', 'Unplanned hotels and coastal damage', 'Community-based and regulated tourism'],
    'Tourism benefits Cox\'s Bazar only if growth is planned; without limits, it damages the coast that attracts visitors.',
    ['Intro: Cox\'s Bazar and its growth; thesis', 'View 1: economic benefits', 'View 2: environmental and social costs', 'Judgement: planned, regulated tourism', 'Conclusion']),
  D('d04', 'Should Bangladesh Expand Nuclear Power? Discuss', 'Energy',
    ['Reliable, low-carbon electricity', 'Cost, debt and dependence on foreign technology', 'Safety and waste management', 'Alternatives: solar, wind, regional power trade'],
    'Nuclear power can supply stable electricity, but expansion should wait until safety, cost and waste questions are answered transparently.',
    ['Intro: energy demand; the debate; thesis', 'View 1: case for expansion', 'View 2: case against', 'Judgement: conditions before further expansion', 'Conclusion']),
  D('d05', 'Mobile Phones for Children: Benefits and Risks', 'Technology',
    ['Learning apps, safety contact with parents', 'Addiction, sleep loss, exposure to harmful content', 'The role of parents and schools', 'Age-appropriate limits'],
    'Phones are neither good nor bad in themselves; age, limits and adult guidance decide their effect on children.',
    ['Intro: children and phones; thesis', 'View 1: benefits', 'View 2: risks', 'Judgement: guided, limited use', 'Conclusion']),
  D('d06', 'Should University Education Be Free? Discuss', 'Education',
    ['Equal opportunity and social mobility', 'Cost to the state and quality of teaching', 'Who benefits most from free tuition', 'Targeted scholarships as an alternative'],
    'Free tuition for all would mainly subsidise families who can already pay; generous, need-based support would widen access more fairly.',
    ['Intro: cost of higher education; thesis', 'View 1: case for free education', 'View 2: case against', 'Judgement: need-based support', 'Conclusion']),
  D('d07', 'Are Mega Projects the Best Path to Development? Discuss', 'Development',
    ['Infrastructure raises growth and connectivity', 'Debt, cost overruns and opportunity costs', 'Social spending on health and education', 'Transparency and project selection'],
    'Mega projects can transform the economy, but only when chosen on evidence and balanced with investment in people.',
    ['Intro: recent mega projects; thesis', 'View 1: benefits', 'View 2: costs and risks', 'Judgement: selection, transparency, balance', 'Conclusion']),
  D('d08', 'Should English Be the Medium of Instruction in Universities? Discuss', 'Language',
    ['Access to global research and jobs', 'Weaker understanding for students with limited English', 'Bangla as a language of scholarship', 'Bilingual approaches'],
    'English-medium teaching opens doors, but without strong language support it can shut out capable students; a bilingual approach is fairer.',
    ['Intro: language in higher education; thesis', 'View 1: case for English', 'View 2: case for Bangla', 'Judgement: bilingual teaching with support', 'Conclusion']),
]

export const ACADEMIC_TASKS: EssayTopic[] = [
  A('a01', 'Data Commentary: Adult Literacy by Division', 'Education',
    'Adult literacy rate (%), illustrative figures for practice:\nDivision — 2011 → 2021\nDhaka — 62 → 78\nChattogram — 58 → 74\nRajshahi — 55 → 72\nSylhet — 47 → 65',
    ['Overall trend: all divisions rose', 'Largest and smallest change', 'Gap between highest and lowest division', 'Possible explanations stated cautiously'],
    'Literacy rose in every division between 2011 and 2021, and the gap between the highest and lowest divisions narrowed slightly.',
    ['Introduction: what the table shows', 'Overall trend', 'Comparison between divisions', 'Possible explanation, hedged', 'Conclusion: main finding and its limits']),
  A('a02', 'Data Commentary: Sources of Electricity', 'Energy',
    'Share of electricity generation (%), illustrative figures for practice:\nSource — 2015 → 2025\nNatural gas — 69 → 52\nOil — 18 → 12\nCoal — 2 → 17\nSolar and other renewables — 3 → 6\nImports — 8 → 13',
    ['Gas remains the largest source but its share fell', 'Coal and imports grew most', 'Renewables grew but remain small', 'Implications for energy security'],
    'Between 2015 and 2025, reliance on natural gas declined while coal and imports filled much of the gap; renewables grew only slightly.',
    ['Introduction', 'Main change: the decline of gas', 'Growing sources', 'Renewables: growth from a small base', 'Conclusion and implication']),
  A('a03', 'Data Commentary: Urban Population', 'Society',
    'Share of the population living in cities (%), illustrative figures for practice:\n1991 — 20\n2001 — 24\n2011 — 28\n2021 — 38',
    ['Steady rise, faster in the last decade', 'Possible drivers: jobs, migration', 'Pressure on housing and services', 'Avoid claiming causes the data cannot show'],
    'The urban share of the population almost doubled over three decades, with the fastest growth in the most recent decade.',
    ['Introduction', 'Overall trend', 'The recent acceleration', 'Possible causes and consequences, hedged', 'Conclusion']),
  A('a04', 'Data Commentary: Women in the Labour Force', 'Gender',
    'Labour-force participation (%), illustrative figures for practice:\nGroup — 2010 → 2022\nWomen, rural — 36 → 42\nWomen, urban — 30 → 31\nMen, all areas — 82 → 80',
    ['Rural women\'s participation rose', 'Urban women\'s barely changed', 'Large gap with men remains', 'Possible reasons, hedged'],
    'Women\'s participation rose in rural areas but stayed almost flat in cities, while a wide gap with men remains.',
    ['Introduction', 'Rural women', 'Urban women', 'The gender gap', 'Conclusion and what further data would show']),
  A('a05', 'Research Summary: Mobile Weather Alerts and Farm Income', 'Agriculture',
    'Study summary (illustrative, written for practice): Researchers sent free weather alerts by text message to 600 farming households in three districts for two seasons and compared them with 600 similar households that did not receive alerts. Households receiving alerts reported 9 per cent higher rice income on average, mainly because they timed harvesting to avoid heavy rain. The effect was larger for households with a member who could read the messages. The study relied on income reported by farmers rather than measured yields.',
    ['What was done and found', 'Why the effect may have occurred', 'Who benefited more', 'Limitation: self-reported income'],
    'The study suggests that weather alerts can raise farm income, but its reliance on self-reported income means the size of the effect is uncertain.',
    ['Introduction: aim of the study', 'Method in brief', 'Main findings', 'Evaluation: strengths and limitations', 'Conclusion: what the study does and does not show']),
  A('a06', 'Research Summary: School Meals and Attendance', 'Education',
    'Study summary (illustrative, written for practice): A district introduced cooked midday meals in 40 primary schools. After two years, attendance in these schools had risen from 78 to 88 per cent, while attendance in 40 nearby schools without meals stayed at about 79 per cent. The schools were not chosen at random; the meal schools were selected because they had active parent committees. Test scores were not measured.',
    ['What was found', 'The comparison group', 'Problem: schools not randomly chosen', 'Missing outcome: learning'],
    'The results are encouraging, but because the schools were not randomly selected and learning was not measured, they do not prove that meals improved education.',
    ['Introduction', 'Findings', 'Evaluation of the comparison', 'What is missing', 'Conclusion']),
]
