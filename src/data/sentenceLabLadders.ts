// Expansion ladders (M3): base → detail → cause or method → analytical depth. Each stage's
// model passes that stage's own checks (tested).
import type { Bi, LevelNum } from '../types'
import type { LabExercise, LabStage } from './sentenceLab'

const CAUSE = ['because', 'by', 'so that', 'as a result', 'since', 'due to', 'through', 'in order to', 'thanks to']
const ANALYTIC = ['particularly', 'especially', 'while', 'whereas', 'although', 'though', 'unless', 'only if', 'only when', 'rather than', 'instead of', 'but', 'yet', 'which', 'leaving', 'allowing', 'giving', 'forcing', 'even though', 'at the cost of']
const LABEL = ['Stage 1 — Add detail', 'Stage 2 — Add a cause or method', 'Stage 3 — Add analytical depth']
const INSTR = [
  'Add one or two precise details: how, how much, when, where or which group.',
  'Add a cause, method or purpose (because…, by + -ing, so that…, in order to…). Build on your Stage 1 sentence.',
  'Add analysis: who is affected most, a contrast or limitation, or a condition. Keep it natural, not inflated.',
]
type S = [model: string, en: string, bn: string]
let n = 0
const L = (level: LevelNum, topic: string, base: string, keep: string[], stages: [S, S, S]): LabExercise => {
  const bw = base.split(/\s+/).length
  const mk = (i: number, [model, en, bn]: S): LabStage => ({ label: LABEL[i], instruction: INSTR[i], model, change: { en, bn } as Bi,
    checks: i === 0 ? { keep, minWords: bw + 2 } : i === 1 ? { keep, anyOf: CAUSE, minWords: bw + 6 } : { keep, anyOf: ANALYTIC, minWords: bw + 10, maxWords: 50 } })
  return { id: `lad${String(++n).padStart(2, '0')}`, op: 'expand', level, topic, base, stages: stages.map((s, i) => mk(i, s)) }
}

export const LADDERS: LabExercise[] = [
  L(2, 'Education', 'Technology is changing education.', ['technolog', 'educat'], [
    ['Technology is rapidly changing the education system.', 'The adverb "rapidly" says how fast, and "the education system" is more specific than "education".', 'adverb "rapidly" গতি বোঝায়, আর "the education system" শুধু "education"-এর চেয়ে নির্দিষ্ট।'],
    ['Technology is rapidly changing the education system by making learning resources more accessible.', '"By + -ing" adds the method: how technology changes education.', '"by + -ing" উপায় যোগ করে: প্রযুক্তি কীভাবে শিক্ষাকে বদলাচ্ছে।'],
    ['By expanding access to digital learning resources, technology is reshaping educational opportunities, particularly for students in underserved communities.', 'The method moves to the front as a participial phrase, "reshaping educational opportunities" names the deeper effect, and "particularly for students in underserved communities" says who benefits most — that is analysis.', 'উপায়টি শুরুতে participial phrase হয়েছে, "reshaping educational opportunities" গভীর প্রভাব বোঝায়, আর "particularly for…" বলে কারা বেশি উপকৃত — এটিই বিশ্লেষণ।'],
  ]),
  L(2, 'Agriculture', 'Farmers use solar pumps.', ['farmer', 'solar', 'pump'], [
    ['Many farmers in northern Bangladesh now use solar pumps for irrigation.', '"Many", "in northern Bangladesh", "now" and "for irrigation" say who, where, when and what for.', '"Many", "in northern Bangladesh", "now" ও "for irrigation" — কারা, কোথায়, কখন ও কী কাজে, তা বোঝায়।'],
    ['Many farmers in northern Bangladesh now use solar pumps for irrigation because diesel has become expensive.', 'A "because" clause gives the reason for the change.', '"because" clause পরিবর্তনের কারণ জানায়।'],
    ['Because diesel has become expensive, many farmers in northern Bangladesh now use solar pumps, although the high upfront cost still keeps poorer farmers out.', 'The reason moves to the front, and an "although" clause adds a limitation: the benefit does not reach everyone.', 'কারণটি শুরুতে এসেছে, আর "although" clause একটি সীমাবদ্ধতা যোগ করেছে: সুবিধা সবার কাছে পৌঁছায় না।'],
  ]),
  L(2, 'Health', 'The clinic helps women.', ['clinic', 'women'], [
    ['The new community clinic helps pregnant women in the village.', 'The adjectives "new" and "community", and "pregnant" and "in the village", narrow down which clinic and which women.', '"new", "community", "pregnant" ও "in the village" কোন ক্লিনিক ও কোন নারী তা নির্দিষ্ট করে।'],
    ['The new community clinic helps pregnant women in the village by providing free check-ups every month.', '"By providing…" explains how the clinic helps.', '"by providing…" ক্লিনিক কীভাবে সাহায্য করে তা ব্যাখ্যা করে।'],
    ['By providing free monthly check-ups, the new community clinic helps pregnant women detect problems early, which is especially valuable in villages far from a hospital.', '"Detect problems early" states the real benefit, and the "which" clause explains where it matters most.', '"detect problems early" প্রকৃত সুবিধা বলে, আর "which" clause কোথায় এটি সবচেয়ে গুরুত্বপূর্ণ তা ব্যাখ্যা করে।'],
  ]),
  L(3, 'Transport', 'The metro rail reduces travel time.', ['metro', 'travel time'], [
    ['The metro rail has sharply reduced travel time between Uttara and Motijheel.', 'The present perfect "has reduced" shows a change up to now; "sharply" and the two places make it measurable.', 'present perfect "has reduced" এখন পর্যন্ত পরিবর্তন বোঝায়; "sharply" ও দুটি স্থান একে পরিমাপযোগ্য করে।'],
    ['The metro rail has sharply reduced travel time between Uttara and Motijheel because trains run on a dedicated track above the traffic.', 'The "because" clause explains the mechanism behind the reduction.', '"because" clause সময় কমার পেছনের প্রক্রিয়া ব্যাখ্যা করে।'],
    ['Because its trains run above the traffic on a dedicated track, the metro rail has sharply reduced travel time between Uttara and Motijheel, although most of the city is still served only by congested roads.', 'The "although" clause puts the achievement in proportion: one line does not solve the city\'s traffic.', '"although" clause অর্জনটিকে সঠিক অনুপাতে দেখায়: একটি লাইন পুরো শহরের যানজট সমাধান করে না।'],
  ]),
  L(2, 'Banking', 'Mobile banking helps families.', ['mobile banking', 'famil'], [
    ['Mobile banking helps the families of migrant workers receive money quickly.', '"The families of migrant workers" names the group; "receive money quickly" names the help.', '"the families of migrant workers" গোষ্ঠীটি নির্দিষ্ট করে; "receive money quickly" সাহায্যটি বলে।'],
    ['Mobile banking helps the families of migrant workers receive money quickly because transfers arrive within minutes.', 'The reason is a concrete fact about how the service works.', 'কারণটি সেবাটি কীভাবে কাজ করে সে সম্পর্কে একটি বাস্তব তথ্য।'],
    ['Because transfers arrive within minutes, mobile banking helps the families of migrant workers manage household budgets, especially in villages without a bank branch.', '"Manage household budgets" is a deeper effect than "receive money", and "especially in villages without a bank branch" identifies where the impact is greatest.', '"manage household budgets" শুধু টাকা পাওয়ার চেয়ে গভীর প্রভাব; "especially…" বলে কোথায় প্রভাব সবচেয়ে বেশি।'],
  ]),
  L(3, 'Environment', 'Trees cool the city.', ['tree', 'cool', 'city'], [
    ['Street trees cool the city during the hottest months.', '"Street" specifies the trees; "during the hottest months" adds when.', '"street" গাছগুলো নির্দিষ্ট করে; "during the hottest months" সময় যোগ করে।'],
    ['Street trees cool the city during the hottest months by shading roads and releasing moisture into the air.', 'Two parallel "-ing" forms after "by" explain the mechanism.', '"by"-এর পরে দুটি সমান্তরাল "-ing" রূপ প্রক্রিয়াটি ব্যাখ্যা করে।'],
    ['By shading roads and releasing moisture, street trees can noticeably cool a city in the hottest months, which matters most for rickshaw pullers and other outdoor workers.', '"Can noticeably" is a careful claim, and the "which" clause says who benefits most.', '"can noticeably" সতর্ক দাবি, আর "which" clause বলে কারা সবচেয়ে বেশি উপকৃত।'],
  ]),
  L(3, 'Economy', 'Prices are rising.', ['price'], [
    ['Food prices are rising steadily in urban markets.', '"Food" says which prices, "steadily" how, and "in urban markets" where.', '"food" কোন দাম, "steadily" কীভাবে, "in urban markets" কোথায় — তা বোঝায়।'],
    ['Food prices are rising steadily in urban markets because transport and import costs have increased.', 'The reason clause names two causes in parallel.', 'কারণবাচক clause দুটি কারণ সমান্তরালভাবে বলে।'],
    ['Because transport and import costs have increased, food prices in urban markets are rising steadily, which hits low-income families hardest since food takes up a larger share of their spending.', 'The "which" clause analyses unequal impact and explains why it is unequal.', '"which" clause অসম প্রভাব বিশ্লেষণ করে এবং কেন অসম তা ব্যাখ্যা করে।'],
  ]),
  L(2, 'Education', 'Girls go to school.', ['girls', 'school'], [
    ['More girls in rural areas now go to secondary school.', '"More", "in rural areas", "now" and "secondary" turn a general statement into a specific trend.', '"More", "in rural areas", "now" ও "secondary" সাধারণ বক্তব্যকে নির্দিষ্ট প্রবণতায় পরিণত করে।'],
    ['More girls in rural areas now go to secondary school because stipends cover part of the cost.', 'The "because" clause gives a policy reason.', '"because" clause একটি নীতিগত কারণ দেয়।'],
    ['Because stipends cover part of the cost, more girls in rural areas now attend secondary school, although many still leave early when families arrange their marriages.', '"Attend" is more precise than "go to", and the "although" clause adds the limit of the progress.', '"attend" শব্দটি "go to"-এর চেয়ে নির্দিষ্ট, আর "although" clause অগ্রগতির সীমা যোগ করে।'],
  ]),
  L(3, 'Employment', 'Young people need jobs.', ['young people', 'job'], [
    ['Many educated young people in Bangladesh need stable jobs.', '"Many educated" and "stable" make the claim precise.', '"many educated" ও "stable" দাবিটি নির্দিষ্ট করে।'],
    ['Many educated young people in Bangladesh struggle to find stable jobs because their degrees do not match what employers need.', '"Struggle to find" states the problem; the reason clause names a cause.', '"struggle to find" সমস্যাটি বলে; কারণবাচক clause একটি কারণ বলে।'],
    ['Because their degrees rarely match what employers need, many educated young people struggle to find stable jobs, while some industries report shortages of skilled workers.', 'The "while" clause sets up a paradox — unemployment alongside skill shortages — which is a sign of analysis.', '"while" clause একটি আপাতবিরোধ দেখায় — বেকারত্ব আর দক্ষ কর্মীর ঘাটতি একসঙ্গে — এটিই বিশ্লেষণ।'],
  ]),
  L(3, 'Climate', 'Floods damage homes.', ['flood', 'home'], [
    ['Seasonal floods damage thousands of homes in low-lying districts every year.', '"Seasonal", "thousands of", "in low-lying districts" and "every year" give scale, place and frequency.', '"seasonal", "thousands of", "in low-lying districts" ও "every year" মাত্রা, স্থান ও পুনরাবৃত্তি দেয়।'],
    ['Seasonal floods damage thousands of homes in low-lying districts every year because many houses are built with mud and bamboo.', 'The reason explains why the damage is so widespread.', 'কারণটি ব্যাখ্যা করে কেন ক্ষতি এত ব্যাপক।'],
    ['Because many houses in low-lying districts are built with mud and bamboo, seasonal floods damage thousands of homes every year, leaving poorer families to rebuild again and again.', 'The participial phrase "leaving…" adds the human consequence and shows who carries the cost.', 'participial phrase "leaving…" মানবিক পরিণতি যোগ করে এবং কে খরচ বহন করে তা দেখায়।'],
  ]),
  L(4, 'Governance', 'Online services reduce corruption.', ['online', 'service'], [
    ['Online public services can reduce petty corruption in government offices.', '"Can" makes the claim careful, and "petty" and "in government offices" limit it to what the evidence supports.', '"can" দাবিটি সতর্ক করে, আর "petty" ও "in government offices" একে প্রমাণসমর্থিত সীমায় রাখে।'],
    ['Online public services can reduce petty corruption in government offices because citizens no longer have to pay officials in person.', 'The reason identifies the mechanism: less face-to-face contact.', 'কারণটি প্রক্রিয়া চিহ্নিত করে: মুখোমুখি যোগাযোগ কমে।'],
    ['Because citizens no longer have to deal with officials in person, online public services can reduce petty corruption, but only if rural users have the connectivity and skills to use them.', '"But only if…" adds a condition, turning a slogan into a qualified, testable claim.', '"but only if…" একটি শর্ত যোগ করে, ফলে স্লোগান শর্তসাপেক্ষ ও যাচাইযোগ্য দাবিতে পরিণত হয়।'],
  ]),
  L(3, 'Health', 'Air pollution harms children.', ['air pollution', 'children'], [
    ['Air pollution in Dhaka harms children\'s lungs, especially in winter.', 'Place, the specific harm and the season make the claim concrete.', 'স্থান, নির্দিষ্ট ক্ষতি ও ঋতু দাবিটিকে বাস্তব করে।'],
    ['Air pollution in Dhaka harms children\'s lungs, especially in winter, because brick kilns and traffic release large amounts of dust and smoke.', 'The reason clause names the main sources.', 'কারণবাচক clause প্রধান উৎসগুলো উল্লেখ করে।'],
    ['Because brick kilns and traffic release large amounts of dust and smoke in winter, air pollution in Dhaka harms children\'s developing lungs, whereas wealthier families can at least buy air purifiers.', 'The "whereas" clause adds inequality: the same pollution affects families differently.', '"whereas" clause বৈষম্য যোগ করে: একই দূষণ বিভিন্ন পরিবারকে ভিন্নভাবে প্রভাবিত করে।'],
  ]),
  L(2, 'Digital', 'Students use smartphones.', ['student', 'smartphone'], [
    ['University students use smartphones to read course materials.', '"University" names the group; "to read course materials" states the purpose.', '"university" গোষ্ঠী নির্দিষ্ট করে; "to read course materials" উদ্দেশ্য বলে।'],
    ['University students use smartphones to read course materials because few of them can afford laptops.', 'The reason explains why phones, not laptops.', 'কারণটি ব্যাখ্যা করে কেন ল্যাপটপ নয়, ফোন।'],
    ['Because few of them can afford laptops, many university students read course materials on smartphones, which makes long reading and writing tasks harder.', 'The "which" clause analyses a hidden cost of the situation.', '"which" clause পরিস্থিতির একটি লুকানো খরচ বিশ্লেষণ করে।'],
  ]),
  L(3, 'Industry', 'Garment exports earn money.', ['garment', 'export'], [
    ['Garment exports earn most of Bangladesh\'s foreign currency.', '"Most of" and "foreign currency" replace the vague "money".', '"most of" ও "foreign currency" অস্পষ্ট "money"-এর জায়গা নিয়েছে।'],
    ['Garment exports earn most of Bangladesh\'s foreign currency because the industry produces clothing at competitive prices for global brands.', 'The reason explains the industry\'s advantage.', 'কারণটি শিল্পের সুবিধা ব্যাখ্যা করে।'],
    ['Because the industry produces clothing at competitive prices, garment exports earn most of Bangladesh\'s foreign currency, but this dependence leaves the economy exposed when global demand falls.', '"But this dependence…" turns a strength into a risk — balanced analysis.', '"but this dependence…" একটি শক্তিকে ঝুঁকি হিসেবে দেখায় — ভারসাম্যপূর্ণ বিশ্লেষণ।'],
  ]),
  L(2, 'Community', 'Volunteers clean the river.', ['volunteer', 'river'], [
    ['Every Friday, local volunteers clean the river near the market.', 'Time, the kind of volunteers and the place make the sentence specific.', 'সময়, স্বেচ্ছাসেবকের ধরন ও স্থান বাক্যটিকে নির্দিষ্ট করে।'],
    ['Every Friday, local volunteers clean the river near the market by collecting plastic waste from its banks.', '"By collecting…" says how they clean it.', '"by collecting…" কীভাবে পরিষ্কার করে তা বলে।'],
    ['By collecting plastic waste from its banks every Friday, local volunteers keep the river near the market cleaner, although the waste returns quickly because shops still dump rubbish there.', 'The "although" clause shows the limit of volunteer effort and points to the real cause.', '"although" clause স্বেচ্ছাসেবী প্রচেষ্টার সীমা এবং প্রকৃত কারণ দেখায়।'],
  ]),
  L(4, 'Finance', 'Small businesses need loans.', ['business', 'loan'], [
    ['Small businesses in rural areas need affordable loans to grow.', '"In rural areas", "affordable" and "to grow" specify which firms, what kind of loans and why.', '"in rural areas", "affordable" ও "to grow" কোন প্রতিষ্ঠান, কেমন ঋণ ও কেন তা নির্দিষ্ট করে।'],
    ['Small businesses in rural areas need affordable loans to grow because banks often ask for collateral they cannot provide.', 'The reason names the barrier.', 'কারণটি বাধাটি চিহ্নিত করে।'],
    ['Because banks often demand collateral that small rural businesses cannot provide, many of these firms cannot get affordable loans, which limits their growth and the jobs they could create.', 'The "which" clause traces the wider effect on employment.', '"which" clause কর্মসংস্থানের ওপর বৃহত্তর প্রভাব দেখায়।'],
  ]),
  L(3, 'Energy', 'Load-shedding affects factories.', ['load-shedding', 'factor'], [
    ['Frequent load-shedding affects production in many factories.', '"Frequent" and "production in many factories" say how often and what is affected.', '"frequent" ও "production in many factories" কত ঘন ঘন ও কী প্রভাবিত হয় তা বলে।'],
    ['Frequent load-shedding affects production in many factories because machines stop whenever the power supply is cut.', 'The reason explains the mechanism.', 'কারণটি প্রক্রিয়াটি ব্যাখ্যা করে।'],
    ['Because machines stop whenever the power is cut, frequent load-shedding reduces factory output, particularly for small firms that cannot afford backup generators.', '"Reduces output" is more precise than "affects", and "particularly for small firms…" shows unequal impact.', '"reduces output" শব্দটি "affects"-এর চেয়ে নির্দিষ্ট, আর "particularly…" অসম প্রভাব দেখায়।'],
  ]),
  L(4, 'Urban', 'Dhaka is growing fast.', ['dhaka', 'grow'], [
    ['Dhaka is growing fast as people move from villages in search of work.', 'An "as" clause adds what is happening alongside the growth.', '"as" clause বৃদ্ধির সঙ্গে কী ঘটছে তা যোগ করে।'],
    ['Dhaka is growing fast because people move from villages in search of work and services.', 'The "because" clause makes the cause explicit and adds "services".', '"because" clause কারণটি স্পষ্ট করে এবং "services" যোগ করে।'],
    ['Because jobs and services are concentrated in the capital, Dhaka is growing faster than its roads, drains and housing can handle, rather than sharing growth with other cities.', 'The comparison "faster than … can handle" and "rather than…" analyse an imbalance.', '"faster than … can handle" তুলনা ও "rather than…" একটি ভারসাম্যহীনতা বিশ্লেষণ করে।'],
  ]),
  L(2, 'Learning', 'Reading improves writing.', ['reading', 'writing'], [
    ['Regular reading improves students\' writing.', '"Regular" says what kind of reading; "students\'" says whose writing.', '"regular" কেমন পড়া, আর "students\'" কার লেখা তা বলে।'],
    ['Regular reading improves students\' writing because it shows them how good sentences are built.', 'The reason clause explains how reading helps.', 'কারণবাচক clause পড়া কীভাবে সাহায্য করে তা ব্যাখ্যা করে।'],
    ['Because it shows learners how good sentences and arguments are built, regular reading improves writing, especially when readers notice and reuse useful phrases.', '"Especially when…" adds the condition under which the effect is strongest.', '"especially when…" কোন অবস্থায় প্রভাব সবচেয়ে বেশি তা যোগ করে।'],
  ]),
  L(3, 'Work', 'Women work in factories.', ['women', 'factor'], [
    ['Millions of women work in garment factories near Dhaka and Chattogram.', 'Scale, industry and place make the sentence informative.', 'মাত্রা, শিল্প ও স্থান বাক্যটিকে তথ্যপূর্ণ করে।'],
    ['Millions of women work in garment factories near Dhaka and Chattogram because the industry offers steady wages.', 'The reason clause explains the attraction.', 'কারণবাচক clause আকর্ষণের কারণ ব্যাখ্যা করে।'],
    ['Because the industry offers steady wages, millions of women now work in garment factories, which has given many of them their first independent income, even though working hours are long.', 'The "which" clause states a social effect, and "even though…" adds the cost.', '"which" clause সামাজিক প্রভাব বলে, আর "even though…" খরচটি যোগ করে।'],
  ]),
  L(4, 'Economy', 'Remittances support the economy.', ['remittance', 'econom'], [
    ['Remittances from workers abroad support the national economy.', '"From workers abroad" and "national" specify the source and the scale.', '"from workers abroad" ও "national" উৎস ও মাত্রা নির্দিষ্ট করে।'],
    ['Remittances from workers abroad support the national economy by increasing foreign currency reserves and household spending.', '"By increasing…" names two channels of support.', '"by increasing…" সহায়তার দুটি পথ বলে।'],
    ['By increasing foreign currency reserves and household spending, remittances support the national economy, but they cannot replace the domestic investment needed for long-term growth.', '"But they cannot replace…" sets a limit on the claim — a mark of analytical writing.', '"but they cannot replace…" দাবির একটি সীমা টানে — বিশ্লেষণী লেখার চিহ্ন।'],
  ]),
  L(3, 'Road safety', 'Accidents happen on highways.', ['accident', 'highway'], [
    ['Many serious accidents happen on highways at night.', '"Many serious" and "at night" add scale and time.', '"many serious" ও "at night" মাত্রা ও সময় যোগ করে।'],
    ['Many serious accidents happen on highways at night because tired drivers work very long shifts.', 'The reason identifies a cause.', 'কারণটি একটি কারণ চিহ্নিত করে।'],
    ['Because tired drivers often work very long shifts, many serious accidents happen on highways at night, which suggests that enforcing rest periods could save lives.', 'The "which suggests…" clause draws a careful implication for policy.', '"which suggests…" clause নীতির জন্য সতর্ক তাৎপর্য টানে।'],
  ]),
  L(2, 'Community', 'The library opens late.', ['library'], [
    ['The public library now opens late on weekdays.', '"Public", "now" and "on weekdays" specify which library and when.', '"public", "now" ও "on weekdays" কোন লাইব্রেরি ও কখন তা নির্দিষ্ট করে।'],
    ['The public library now opens late on weekdays so that working students can study after their jobs.', 'A "so that" clause adds the purpose.', '"so that" clause উদ্দেশ্য যোগ করে।'],
    ['So that working students can study after their jobs, the public library now stays open late on weekdays, giving them a quiet space that many lack at home.', 'The participial phrase "giving them…" explains why the change matters for this group.', 'participial phrase "giving them…" ব্যাখ্যা করে এই গোষ্ঠীর জন্য পরিবর্তনটি কেন গুরুত্বপূর্ণ।'],
  ]),
  L(4, 'Migration', 'People move to cities.', ['cit'], [
    ['Every year, many people from coastal districts move to cities.', 'Time, number and origin make the movement concrete.', 'সময়, সংখ্যা ও উৎস এই স্থানান্তরকে বাস্তব করে।'],
    ['Every year, many people from coastal districts move to cities because rising salinity has ruined their farmland.', 'The reason links migration to an environmental cause.', 'কারণটি স্থানান্তরকে পরিবেশগত কারণের সঙ্গে যুক্ত করে।'],
    ['Because rising salinity has ruined their farmland, many people from coastal districts move to cities every year, although many end up in crowded settlements without basic services.', 'The "although" clause shows that moving does not end their hardship.', '"although" clause দেখায় স্থানান্তর তাদের কষ্টের অবসান ঘটায় না।'],
  ]),
  L(3, 'Tourism', 'Tourists visit Cox\'s Bazar.', ['tourist', 'cox'], [
    ['Thousands of tourists visit Cox\'s Bazar during the winter holidays.', 'Scale and season add information.', 'মাত্রা ও ঋতু তথ্য যোগ করে।'],
    ['Thousands of tourists visit Cox\'s Bazar during the winter holidays because of its long sandy beach.', '"Because of + noun phrase" gives the reason briefly.', '"because of + noun phrase" সংক্ষেপে কারণ দেয়।'],
    ['Because of its long sandy beach, Cox\'s Bazar attracts thousands of tourists every winter, but unplanned hotel construction is now damaging the coastline that draws them.', '"Attracts" is more precise than "visit", and the "but" clause adds an irony: tourism harms what attracts tourists.', '"attracts" বেশি নির্দিষ্ট, আর "but" clause একটি বৈপরীত্য যোগ করে: পর্যটন সেই জিনিসের ক্ষতি করছে যা পর্যটক টানে।'],
  ]),
  L(4, 'Education', 'Teachers need training.', ['teacher', 'training'], [
    ['Primary school teachers need regular training in modern teaching methods.', '"Primary school", "regular" and "in modern teaching methods" specify who and what training.', '"primary school", "regular" ও "in modern teaching methods" কারা ও কোন প্রশিক্ষণ তা নির্দিষ্ট করে।'],
    ['Primary school teachers need regular training in modern teaching methods because many still rely on memorisation.', 'The reason identifies the current problem.', 'কারণটি বর্তমান সমস্যা চিহ্নিত করে।'],
    ['Because many still rely on memorisation, primary school teachers need regular training in modern methods, which matters because pupils who only memorise often cannot apply what they learn.', 'The "which matters because…" clause explains the consequence for learners.', '"which matters because…" clause শিক্ষার্থীদের ওপর পরিণতি ব্যাখ্যা করে।'],
  ]),
  L(5, 'Automation', 'Machines replace workers.', ['worker'], [
    ['In some garment factories, machines now replace workers in cutting and sewing.', '"In some garment factories", "now" and "in cutting and sewing" limit the claim to where it is true.', '"in some garment factories", "now" ও "in cutting and sewing" দাবিটিকে সত্য সীমার মধ্যে রাখে।'],
    ['In some garment factories, machines now replace workers in cutting and sewing because automation lowers long-term costs.', 'The reason states the economic motive.', 'কারণটি অর্থনৈতিক উদ্দেশ্য বলে।'],
    ['Because automation lowers long-term costs, some garment factories now use machines for cutting and sewing, which may reduce demand for low-skilled workers unless they are retrained for new roles.', '"May" hedges the prediction, and "unless…" adds a condition and a policy response.', '"may" ভবিষ্যদ্বাণীকে সতর্ক করে, আর "unless…" শর্ত ও নীতিগত সমাধান যোগ করে।'],
  ]),
  L(4, 'Water', 'The city lacks clean water.', ['water'], [
    ['Many neighbourhoods in the city lack a reliable supply of clean water.', '"Many neighbourhoods" and "a reliable supply" make the problem precise.', '"many neighbourhoods" ও "a reliable supply" সমস্যাটি নির্দিষ্ট করে।'],
    ['Many neighbourhoods in the city lack a reliable supply of clean water because old pipes leak and become contaminated.', 'The reason names the infrastructure cause.', 'কারণটি অবকাঠামোগত কারণ চিহ্নিত করে।'],
    ['Because old pipes leak and become contaminated, many neighbourhoods lack a reliable supply of clean water, forcing poorer households to buy bottled water or risk illness.', 'The participial phrase "forcing…" shows the choice poorer households face.', 'participial phrase "forcing…" দরিদ্র পরিবারগুলোর সামনে থাকা বিকল্প দেখায়।'],
  ]),
  L(5, 'Policy', 'The central bank raised interest rates.', ['interest rate'], [
    ['The central bank raised interest rates last month.', '"Last month" places the action in time.', '"last month" কাজটিকে সময়ে স্থাপন করে।'],
    ['The central bank raised interest rates last month in order to slow inflation.', '"In order to" states the purpose.', '"in order to" উদ্দেশ্য বলে।'],
    ['To slow inflation, the central bank raised interest rates last month, although higher borrowing costs may also hold back investment by small businesses.', 'The purpose moves to the front, and the "although" clause adds a possible side effect, carefully hedged with "may".', 'উদ্দেশ্য শুরুতে এসেছে, আর "although" clause একটি সম্ভাব্য পার্শ্বপ্রতিক্রিয়া "may" দিয়ে সতর্কভাবে যোগ করেছে।'],
  ]),
  L(5, 'Education', 'Online courses are popular.', ['online', 'course'], [
    ['Online courses have become popular among university students since the pandemic.', 'The present perfect with "since" shows a change over time; "among university students" names the group.', '"since"-সহ present perfect সময়ের সঙ্গে পরিবর্তন বোঝায়; "among university students" গোষ্ঠী নির্দিষ্ট করে।'],
    ['Online courses have become popular among university students since the pandemic because they allow flexible study.', 'The reason clause gives the main attraction.', 'কারণবাচক clause প্রধান আকর্ষণ বলে।'],
    ['Because they allow flexible study, online courses have become popular among university students, yet learners without stable internet access are at risk of falling further behind.', '"Yet…" adds a contrast about unequal access — the analytical point.', '"yet…" অসম সুযোগ নিয়ে বৈপরীত্য যোগ করে — এটিই বিশ্লেষণী দিক।'],
  ]),
  // ── Batch 2 (levels 3–5) ──
  L(3, 'Economy', 'Inflation hurts poor families.', ['inflation', 'famil'], [
    ['High food inflation hurts poor families in urban slums.', '"High food inflation" says which kind of inflation, and "in urban slums" says which families.', '"High food inflation" কোন ধরনের মূল্যস্ফীতি তা বলে, আর "in urban slums" কোন পরিবার তা নির্দিষ্ট করে।'],
    ['High food inflation hurts poor families in urban slums because they spend most of their income on food.', 'The "because" clause explains why these families are hurt.', '"because" clause ব্যাখ্যা করে কেন এই পরিবারগুলো ক্ষতিগ্রস্ত হয়।'],
    ['Because they spend most of their income on food, poor families in urban slums are hit hardest by high food inflation, while wealthier households can absorb the rise.', '"Hit hardest" compares groups, and the "while" clause sets the poor against the better-off — a clear analytical contrast.', '"hit hardest" গোষ্ঠীগুলোর তুলনা করে, আর "while" clause দরিদ্র ও সচ্ছলদের পাশাপাশি রেখে স্পষ্ট বৈপরীত্য দেখায়।'],
  ]),
  L(3, 'Banking', 'Mobile banking is growing.', ['mobile banking'], [
    ['Mobile banking is growing quickly in rural Bangladesh.', '"Quickly" and "in rural Bangladesh" add speed and place.', '"quickly" ও "in rural Bangladesh" গতি ও স্থান যোগ করে।'],
    ['Mobile banking is growing quickly in rural Bangladesh because it lets people send money without visiting a bank.', 'The reason clause explains the attraction: no trip to a branch.', 'কারণবাচক clause আকর্ষণটি ব্যাখ্যা করে: শাখায় যেতে হয় না।'],
    ['Because it lets people send money without visiting a bank, mobile banking is growing quickly in rural Bangladesh, although agent fraud remains a serious concern for first-time users.', 'The "although" clause adds a risk and names the group most exposed to it.', '"although" clause একটি ঝুঁকি যোগ করে এবং কারা সবচেয়ে ঝুঁকিতে তা বলে।'],
  ]),
  L(4, 'Tax', 'The government collects little tax.', ['government', 'tax'], [
    ['The government collects relatively little income tax compared with other South Asian countries.', '"Income tax" narrows the topic, and "compared with other South Asian countries" gives a standard for "little".', '"income tax" বিষয়টি সংকীর্ণ করে, আর "compared with…" "little" কথাটির মানদণ্ড দেয়।'],
    ['The government collects relatively little income tax compared with other South Asian countries because many businesses operate informally.', 'The reason clause names a cause: much economic activity is outside the tax system.', 'কারণবাচক clause একটি কারণ বলে: অনেক অর্থনৈতিক কাজ কর ব্যবস্থার বাইরে।'],
    ['Because many businesses operate informally, the government collects relatively little income tax, which limits how much it can spend on schools and hospitals.', 'The "which" clause draws out the consequence for public services — the reason the fact matters.', '"which" clause সরকারি সেবার ওপর ফল তুলে ধরে — তথ্যটি কেন গুরুত্বপূর্ণ।'],
  ]),
  L(4, 'Migration', 'Skilled graduates go abroad.', ['graduate', 'abroad'], [
    ['Every year, thousands of skilled graduates go abroad for work or study.', '"Every year", "thousands" and "for work or study" add time, scale and purpose.', '"every year", "thousands" ও "for work or study" সময়, পরিমাণ ও উদ্দেশ্য যোগ করে।'],
    ['Every year, thousands of skilled graduates go abroad for work or study because salaries at home remain low.', 'The "because" clause gives the main push factor.', '"because" clause প্রধান কারণটি জানায়।'],
    ['Because salaries at home remain low, thousands of skilled graduates go abroad every year, leaving hospitals and universities short of experienced staff.', 'The participle phrase "leaving…" states the cost to the country — the analytical point.', 'participle phrase "leaving…" দেশের ক্ষতিটি বলে — এটিই বিশ্লেষণ।'],
  ]),
  L(3, 'Trade', 'Online shopping is popular.', ['online shopping'], [
    ['Online shopping is increasingly popular among young people in Dhaka.', '"Increasingly" shows a trend, and "among young people in Dhaka" names the group and place.', '"increasingly" একটি প্রবণতা দেখায়, আর "among young people in Dhaka" গোষ্ঠী ও স্থান বলে।'],
    ['Online shopping is increasingly popular among young people in Dhaka because it saves time in heavy traffic.', 'The reason is specific to the city: traffic.', 'কারণটি শহরটির জন্য নির্দিষ্ট: যানজট।'],
    ['Because it saves time in heavy traffic, online shopping is increasingly popular among young people in Dhaka, but late deliveries and fake products still damage trust.', '"But…" adds the limitation that holds the trend back.', '"but…" সেই সীমাবদ্ধতা যোগ করে যা প্রবণতাকে আটকে রাখে।'],
  ]),
  L(3, 'Environment', 'Rivers are eroding the land.', ['river', 'land'], [
    ['Rivers such as the Jamuna are eroding farmland in several northern districts.', 'An example river, the kind of land and the area make the claim concrete.', 'উদাহরণ হিসেবে নদী, জমির ধরন ও এলাকা দাবিটিকে বাস্তব করে।'],
    ['Rivers such as the Jamuna are eroding farmland in several northern districts as a result of shifting channels and heavy monsoon flows.', '"As a result of" introduces the physical causes.', '"as a result of" প্রাকৃতিক কারণগুলো তুলে ধরে।'],
    ['As a result of shifting channels and heavy monsoon flows, rivers such as the Jamuna are eroding farmland in northern districts, forcing thousands of families to move every year.', 'The cause moves to the front, and "forcing…" shows the human consequence.', 'কারণটি শুরুতে এসেছে, আর "forcing…" মানুষের ওপর পরিণতি দেখায়।'],
  ]),
  L(4, 'Health', 'Medical costs are rising.', ['medical', 'cost'], [
    ['Out-of-pocket medical costs are rising for ordinary households.', '"Out-of-pocket" says who pays, and "for ordinary households" says who is affected.', '"out-of-pocket" কে খরচ বহন করে তা বলে, আর "for ordinary households" কারা প্রভাবিত তা বলে।'],
    ['Out-of-pocket medical costs are rising for ordinary households because most people have no health insurance.', 'The "because" clause identifies the underlying gap: no insurance.', '"because" clause মূল ঘাটতিটি চিহ্নিত করে: বিমা নেই।'],
    ['Because most people have no health insurance, out-of-pocket medical costs are rising for ordinary households, pushing some families into debt, especially when a member needs long-term treatment.', '"Pushing… into debt" gives the consequence, and "especially when…" names the situation where it is worst.', '"pushing… into debt" পরিণতি জানায়, আর "especially when…" কোন অবস্থায় তা সবচেয়ে খারাপ তা বলে।'],
  ]),
  L(3, 'Education', 'Many students take private tuition.', ['student', 'tuition'], [
    ['Many secondary school students take private tuition after school hours.', '"Secondary school" and "after school hours" say which students and when.', '"secondary school" ও "after school hours" কোন শিক্ষার্থী ও কখন তা বলে।'],
    ['Many secondary school students take private tuition after school hours because they feel classroom teaching does not prepare them for exams.', 'The reason clause gives the students\' own view of why they need it.', 'কারণবাচক clause শিক্ষার্থীদের নিজেদের দৃষ্টিতে কেন এটি দরকার তা বলে।'],
    ['Because they feel classroom teaching does not prepare them for exams, many secondary students take private tuition, which places a heavy financial burden on low-income parents.', 'The "which" clause shows who bears the cost — an analytical consequence.', '"which" clause দেখায় খরচ কে বহন করে — একটি বিশ্লেষণী পরিণতি।'],
  ]),
  L(4, 'Employment', 'Youth unemployment is high.', ['unemployment'], [
    ['Youth unemployment is high among university graduates in Bangladesh.', '"Among university graduates" identifies the group most affected.', '"among university graduates" সবচেয়ে প্রভাবিত গোষ্ঠী চিহ্নিত করে।'],
    ['Youth unemployment is high among university graduates in Bangladesh because their skills often do not match what employers need.', 'The cause is a skills mismatch, stated plainly.', 'কারণটি দক্ষতার অমিল, সহজভাবে বলা হয়েছে।'],
    ['Because their skills often do not match what employers need, unemployment is high among university graduates, whereas technical-school graduates find jobs more easily.', 'The "whereas" clause compares two groups, which supports the cause given.', '"whereas" clause দুটি গোষ্ঠীর তুলনা করে, যা উল্লিখিত কারণটিকে সমর্থন করে।'],
  ]),
  L(3, 'Energy', 'Solar panels are becoming cheaper.', ['solar'], [
    ['Solar panels are becoming much cheaper for households and small shops.', '"Much" shows degree, and "for households and small shops" names the buyers.', '"much" মাত্রা দেখায়, আর "for households and small shops" ক্রেতাদের নাম বলে।'],
    ['Solar panels are becoming much cheaper for households and small shops thanks to falling global production costs.', '"Thanks to" introduces a cause with a positive result.', '"thanks to" ইতিবাচক ফলের কারণ বোঝায়।'],
    ['Thanks to falling global production costs, solar panels are becoming cheaper for households and small shops, allowing families in off-grid areas to run lights and fans at night.', '"Allowing…" shows what the change makes possible and for whom.', '"allowing…" দেখায় পরিবর্তনটি কী সম্ভব করে এবং কাদের জন্য।'],
  ]),
  L(4, 'Trade', 'Bangladesh depends on garment exports.', ['garment', 'export'], [
    ['Bangladesh depends heavily on garment exports for its foreign earnings.', '"Heavily" gives degree, and "for its foreign earnings" says in what way.', '"heavily" মাত্রা দেয়, আর "for its foreign earnings" কোন দিক থেকে তা বলে।'],
    ['Bangladesh depends heavily on garment exports for its foreign earnings because other industries have grown slowly.', 'The reason clause explains the dependence.', 'কারণবাচক clause নির্ভরশীলতার ব্যাখ্যা দেয়।'],
    ['Because other industries have grown slowly, Bangladesh depends heavily on garment exports for its foreign earnings, which leaves the economy exposed to any fall in global demand.', 'The "which" clause states the risk this creates.', '"which" clause এতে যে ঝুঁকি তৈরি হয় তা বলে।'],
  ]),
  L(3, 'Cities', 'Dhaka is getting hotter.', ['dhaka', 'hotter'], [
    ['Dhaka is getting noticeably hotter every summer.', '"Noticeably" and "every summer" add degree and time.', '"noticeably" ও "every summer" মাত্রা ও সময় যোগ করে।'],
    ['Dhaka is getting noticeably hotter every summer because concrete has replaced trees and water bodies.', 'The cause is a physical change in the city.', 'কারণটি শহরের একটি ভৌত পরিবর্তন।'],
    ['Because concrete has replaced trees and water bodies, Dhaka is getting noticeably hotter every summer, particularly in crowded areas with little open space.', '"Particularly in…" says where the effect is strongest.', '"particularly in…" বলে কোথায় প্রভাব সবচেয়ে বেশি।'],
  ]),
  L(3, 'Food safety', 'Some sellers add chemicals to fruit.', ['seller', 'chemical', 'fruit'], [
    ['Some sellers in local markets add harmful chemicals to fruit.', '"In local markets" and "harmful" make the claim more precise.', '"in local markets" ও "harmful" দাবিটিকে আরও নির্দিষ্ট করে।'],
    ['Some sellers in local markets add harmful chemicals to fruit so that it ripens faster and looks fresh.', '"So that" gives the sellers\' purpose.', '"so that" বিক্রেতাদের উদ্দেশ্য জানায়।'],
    ['Some sellers in local markets add harmful chemicals to fruit so that it ripens faster and looks fresh, although regular market inspections have reduced the practice in Dhaka.', 'The "although" clause adds a balancing fact, so the sentence does not overstate the problem.', '"although" clause একটি ভারসাম্যপূর্ণ তথ্য যোগ করে, ফলে সমস্যাটি অতিরঞ্জিত হয় না।'],
  ]),
  L(4, 'Technology', 'Cyber attacks target banks.', ['cyber', 'bank'], [
    ['Cyber attacks increasingly target banks and their customers.', '"Increasingly" shows a trend, and "their customers" widens who is at risk.', '"increasingly" প্রবণতা দেখায়, আর "their customers" ঝুঁকিতে থাকা মানুষের পরিধি বাড়ায়।'],
    ['Cyber attacks increasingly target banks and their customers because more transactions now happen online.', 'The reason clause links the trend to a change in behaviour.', 'কারণবাচক clause প্রবণতাটিকে আচরণের পরিবর্তনের সঙ্গে যুক্ত করে।'],
    ['Because more transactions now happen online, cyber attacks increasingly target banks and their customers, yet many smaller banks still spend little on security.', '"Yet…" points out a weakness that makes the threat worse.', '"yet…" একটি দুর্বলতা দেখায় যা হুমকিকে বাড়িয়ে তোলে।'],
  ]),
  L(3, 'Environment', 'The plastic bag ban failed.', ['plastic', 'ban'], [
    ['The 2002 ban on plastic shopping bags has largely failed.', 'The year and "largely" make the claim precise and measured.', 'সাল ও "largely" দাবিটিকে নির্দিষ্ট ও সংযত করে।'],
    ['The 2002 ban on plastic shopping bags has largely failed because cheap alternatives were never made widely available.', 'The reason clause explains the failure.', 'কারণবাচক clause ব্যর্থতার ব্যাখ্যা দেয়।'],
    ['Because cheap alternatives were never made widely available, the 2002 ban on plastic shopping bags has largely failed, leaving drains blocked and rivers polluted.', '"Leaving…" shows the environmental consequence.', '"leaving…" পরিবেশগত পরিণতি দেখায়।'],
  ]),
  L(3, 'Education', 'Children in char areas miss school.', ['children', 'school'], [
    ['Many children in remote char areas miss school during the monsoon.', '"Many", "remote" and "during the monsoon" add scale, place and time.', '"many", "remote" ও "during the monsoon" পরিমাণ, স্থান ও সময় যোগ করে।'],
    ['Many children in remote char areas miss school during the monsoon because flooding cuts off the roads.', 'The "because" clause gives the practical cause.', '"because" clause বাস্তব কারণটি জানায়।'],
    ['Because flooding cuts off the roads during the monsoon, many children in remote char areas miss weeks of school, especially girls, whose families are reluctant to send them by boat.', '"Especially girls" identifies the group most affected, and the "whose" clause explains why.', '"especially girls" সবচেয়ে প্রভাবিত গোষ্ঠী চিহ্নিত করে, আর "whose" clause কারণ ব্যাখ্যা করে।'],
  ]),
  L(4, 'Investment', 'Foreign investment is low.', ['foreign', 'investment'], [
    ['Foreign direct investment in Bangladesh remains low compared with Vietnam.', 'The comparison with Vietnam gives "low" a clear standard.', 'ভিয়েতনামের সঙ্গে তুলনা "low" কথাটিকে স্পষ্ট মানদণ্ড দেয়।'],
    ['Foreign direct investment in Bangladesh remains low compared with Vietnam because investors face slow approvals and unreliable power supply.', 'The reason clause names two specific barriers.', 'কারণবাচক clause দুটি নির্দিষ্ট বাধার কথা বলে।'],
    ['Because investors face slow approvals and unreliable power supply, foreign direct investment in Bangladesh remains low compared with Vietnam, even though labour costs are similar.', '"Even though…" rules out an obvious alternative explanation (cost), which strengthens the argument.', '"even though…" একটি সম্ভাব্য বিকল্প ব্যাখ্যা (খরচ) বাদ দেয়, ফলে যুক্তি জোরালো হয়।'],
  ]),
  L(3, 'Governance', 'Land records are going digital.', ['land record', 'digital'], [
    ['Land records in many upazilas are now going digital.', '"In many upazilas" and "now" add place and time.', '"in many upazilas" ও "now" স্থান ও সময় যোগ করে।'],
    ['Land records in many upazilas are now going digital so that owners can check their documents online.', '"So that" gives the purpose of the change.', '"so that" পরিবর্তনের উদ্দেশ্য জানায়।'],
    ['Land records in many upazilas are now going digital so that owners can check their documents online, which should reduce bribery, but only if offices keep the data up to date.', 'The "which" clause states the expected benefit, and "only if…" adds the condition it depends on.', '"which" clause প্রত্যাশিত সুবিধা বলে, আর "only if…" যে শর্তের ওপর তা নির্ভর করে তা যোগ করে।'],
  ]),
  L(5, 'Policy', 'The minimum wage was raised.', ['minimum wage'], [
    ['The minimum wage for garment workers was raised last December.', '"For garment workers" and "last December" say whose wage and when.', '"for garment workers" ও "last December" কার মজুরি ও কখন তা বলে।'],
    ['The minimum wage for garment workers was raised last December due to rising living costs.', '"Due to" introduces the cause of the decision.', '"due to" সিদ্ধান্তের কারণ তুলে ধরে।'],
    ['The minimum wage for garment workers was raised last December due to rising living costs, but many workers argue that the increase has already been eaten up by inflation.', '"But…" reports the workers\' view, showing that the raise may not have solved the problem.', '"but…" শ্রমিকদের মত জানায়, যা দেখায় বৃদ্ধিটি হয়তো সমস্যার সমাধান করেনি।'],
  ]),
  L(5, 'Climate', 'Salinity is spreading in the south.', ['salinity'], [
    ['Soil and water salinity is spreading across the south-western coast.', '"Soil and water" and "the south-western coast" make the claim exact.', '"soil and water" ও "the south-western coast" দাবিটিকে সুনির্দিষ্ট করে।'],
    ['Soil and water salinity is spreading across the south-western coast as a result of rising sea levels and reduced river flow.', '"As a result of" names two causes.', '"as a result of" দুটি কারণের কথা বলে।'],
    ['As a result of rising sea levels and reduced river flow, salinity is spreading across the south-western coast, forcing farmers to switch from rice to salt-tolerant crops or shrimp farming.', '"Forcing…" shows how people must adapt — the analytical consequence.', '"forcing…" দেখায় মানুষকে কীভাবে মানিয়ে নিতে হচ্ছে — এটিই বিশ্লেষণী পরিণতি।'],
  ]),
]
