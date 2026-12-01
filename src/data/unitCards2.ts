// Teaching cards for practice units introduced by the eight-phase plan (M2). Same shape as
// unitCards.ts: explanation (English + Bangla), a weak and a strong example, and why.
// Topic briefings give analytical frameworks, not statistics: learners are told to use only
// facts they are sure of.
import type { UnitCard } from './unitCards'

const C = (en: string, bn: string, weak: string, strong: string, whyEn: string, whyBn: string): UnitCard => ({ en, bn, weak, strong, why: { en: whyEn, bn: whyBn } })

export const UNIT_CARDS_2: Record<string, UnitCard> = {
  // ── Phase 1 ──
  'Sentence Expansion: Adding Detail': C(
    'A correct short sentence is a strong start. To make it more informative, add one detail at a time and check the sentence after each step. Ask four questions: When? (every morning, last year) Where? (in Gazipur, at the market) Why? (because…, to…) How? (carefully, by bus). Put time and place phrases at the end of the sentence, and keep the subject and verb together at the start.',
    'সঠিক ছোট বাক্য দিয়ে শুরু করুন, তারপর একবারে একটি করে তথ্য যোগ করুন: কখন? কোথায়? কেন? কীভাবে? সময় ও স্থানের phrase সাধারণত বাক্যের শেষে বসে, আর subject ও verb শুরুতেই পাশাপাশি থাকে।',
    'My father works.',
    'Every morning, my father works in a garment factory in Gazipur to support our family.',
    'Each added detail answers one question (when, where, why) and the sentence stays correct because the core "my father works" is unchanged.',
    'প্রতিটি নতুন তথ্য একটি প্রশ্নের উত্তর দেয়, আর মূল অংশ "my father works" অপরিবর্তিত থাকায় বাক্যটি নির্ভুল থাকে।'),
  'First Paragraphs: Connecting Sentences': C(
    'A paragraph is a group of sentences about one topic. Start with a sentence that says what the paragraph is about. Then add four or five sentences that give reasons, details or examples. Link them with simple words: and, but, so, because, also, for example. Finish with a sentence that sums up. Every sentence must stay on the same topic.',
    'অনুচ্ছেদ হলো একটি বিষয়ে কয়েকটি বাক্যের সমষ্টি। প্রথম বাক্যে বিষয়টি বলুন, তারপর চার-পাঁচটি বাক্যে কারণ, বিবরণ বা উদাহরণ দিন। and, but, so, because, also, for example দিয়ে যুক্ত করুন, আর শেষ বাক্যে সারকথা বলুন।',
    'I like my village. Dhaka is big. My uncle has a car. Rice is cheap. I go to school.',
    'I like my village because life there is calm. The air is fresh, and the fields are green all year. My grandparents live near our house, so I visit them every evening. People also help each other when someone is ill. For these reasons, I miss my village when I am in Dhaka.',
    'The strong paragraph keeps to one topic, gives reasons and details, and links the sentences with because, and, so and also.',
    'শক্তিশালী অনুচ্ছেদটি একটি বিষয়ে থাকে, কারণ ও বিবরণ দেয় এবং because, and, so, also দিয়ে বাক্য যুক্ত করে।'),

  // ── Phase 4 ──
  'Problem–Solution Paragraphs': C(
    'A problem–solution paragraph names a specific problem, explains its main cause, proposes one solution that addresses that cause, and says who should act. A vague solution ("the government should take steps") earns little; a specific one names an action, an actor and, if possible, a way to check that it works. Acknowledge one cost or difficulty to show judgement.',
    'সমস্যা-সমাধান অনুচ্ছেদে নির্দিষ্ট সমস্যা, এর মূল কারণ, সেই কারণের সমাধান এবং কে কাজটি করবে তা বলুন। অস্পষ্ট সমাধান মূল্য পায় না। একটি খরচ বা অসুবিধা স্বীকার করলে বিচারবুদ্ধি দেখা যায়।',
    'Waterlogging is a big problem. The government should take necessary steps to solve it.',
    'After heavy rain, many roads in the old city stay under water for hours, mainly because drains are blocked with plastic waste. The city corporation should clean the main drains before every monsoon and fine shops that dump waste into them. This will cost money and staff time, but it is cheaper than repairing flooded roads every year.',
    'The strong paragraph links the solution to the cause (blocked drains), names who acts and how, and admits a cost.',
    'শক্তিশালী অনুচ্ছেদ সমাধানকে কারণের সঙ্গে যুক্ত করে, কে কীভাবে কাজ করবে তা বলে এবং খরচ স্বীকার করে।'),
  'Paragraph Expansion and Compression': C(
    'Expansion: when a paragraph is thin, add explanation (why or how the point is true), a specific example, and a sentence that links back to the point. Do not add repetition or decoration. Compression: when a paragraph is wordy, remove repetition, empty phrases and minor examples, and combine sentences, while keeping every main idea and the writer\'s certainty. Both skills are tested in exams through précis and word limits.',
    'বিস্তার: পাতলা অনুচ্ছেদে ব্যাখ্যা, নির্দিষ্ট উদাহরণ ও মূল কথার সঙ্গে সংযোগ যোগ করুন; পুনরাবৃত্তি নয়। সংকোচন: দীর্ঘ অনুচ্ছেদ থেকে পুনরাবৃত্তি, ফাঁকা বাক্যাংশ ও ছোট উদাহরণ বাদ দিন, কিন্তু প্রতিটি মূল ভাব রাখুন।',
    'Expansion done badly: "Mobile banking is useful. It is very, very useful and helpful for everyone in every way."',
    'Mobile banking is useful for families of migrant workers. Because money arrives in minutes, families no longer travel to distant branches. In many villages, agents let them withdraw cash close to home, which saves both time and fares.',
    'The weak version adds only repetition. The strong version adds a reason, a mechanism and a specific benefit.',
    'দুর্বল সংস্করণে শুধু পুনরাবৃত্তি; শক্তিশালী সংস্করণে কারণ, প্রক্রিয়া ও নির্দিষ্ট সুবিধা যোগ হয়েছে।'),

  // ── Phase 5 ──
  'Reading Strategy: Skimming and Scanning': C(
    'Skim first: read the title, the first and last paragraphs and the first sentence of each paragraph to get the gist in about a minute. Then read the questions. Scan to answer them: move your eyes quickly to find names, numbers or key words, then read that part closely. Never answer from memory of a quick skim; always find the supporting line.',
    'প্রথমে skim করুন: শিরোনাম, প্রথম ও শেষ অনুচ্ছেদ এবং প্রতিটি অনুচ্ছেদের প্রথম বাক্য পড়ে মূলভাব বুঝুন। তারপর প্রশ্ন পড়ুন এবং scan করে নির্দিষ্ট শব্দ বা সংখ্যা খুঁজুন; উত্তর দেওয়ার আগে সংশ্লিষ্ট লাইনটি মনোযোগ দিয়ে পড়ুন।',
    'Reading every word of a long passage slowly, then answering questions from memory.',
    'Gist in one line: "The passage argues that rooftop solar can cut costs but needs better financing." Then, for each question, find and underline the line that answers it.',
    'Knowing the gist tells you where to look; scanning finds the exact evidence, so answers are faster and more accurate.',
    'মূলভাব জানলে কোথায় খুঁজতে হবে তা বোঝা যায়; scan করে সঠিক প্রমাণ পাওয়া যায়।'),
  'Comparing Two Viewpoints': C(
    'When two writers discuss the same issue, compare them on the same points: their main claim, their reasons, their evidence and their tone. Start with where they agree, then where they differ, then judge which is better supported and why. Use comparison language: both, whereas, unlike, similarly, in contrast. Represent each writer fairly before evaluating.',
    'দুজন লেখক একই বিষয়ে লিখলে একই দিক থেকে তুলনা করুন: মূল দাবি, কারণ, প্রমাণ ও সুর। আগে মিল, তারপর পার্থক্য, শেষে কোনটি বেশি সমর্থিত তা বিচার করুন। মূল্যায়নের আগে প্রত্যেকের মত ন্যায্যভাবে তুলে ধরুন।',
    'Writer A is right and Writer B is wrong because I agree with A.',
    'Both writers agree that traffic costs the city heavily. Writer A blames too many private cars and proposes congestion charges, whereas Writer B blames weak public transport and proposes more buses. B\'s case is better supported, because it explains why people choose cars in the first place.',
    'The strong comparison states the common ground, the difference in reasons and solutions, and a judgement based on support, not preference.',
    'শক্তিশালী তুলনায় মিল, কারণ ও সমাধানের পার্থক্য এবং পছন্দ নয়, প্রমাণের ভিত্তিতে বিচার আছে।'),
  'Critical Reading of News Reports': C(
    'A news report mixes what happened (facts), what someone says (claims, attributed with "said" or "according to") and what the reporter implies through word choice. Read critically: Who is the source? Is a claim reported or proved? What is missing — another side, a number, a date? Is the headline stronger than the story? This habit protects you from copying weak claims into your essays.',
    'সংবাদ প্রতিবেদনে ঘটনা (তথ্য), কারও বক্তব্য (দাবি) এবং শব্দচয়নে প্রতিবেদকের ইঙ্গিত মিশে থাকে। জিজ্ঞাসা করুন: সূত্র কে? দাবি কি প্রমাণিত, নাকি শুধু উদ্ধৃত? কী বাদ পড়েছে? শিরোনাম কি খবরের চেয়ে বেশি জোরালো?',
    'The report proves that the new policy has failed.',
    'The report quotes two traders who say sales have fallen since the policy began, but it gives no figures and does not include the ministry\'s response, so it suggests a problem rather than proving that the policy has failed.',
    'The strong reading separates quoted claims from evidence and names what is missing.',
    'শক্তিশালী পাঠে উদ্ধৃত দাবি ও প্রমাণ আলাদা করা হয়েছে এবং কী বাদ পড়েছে তা বলা হয়েছে।'),

  // ── Phase 6 ──
  'The Complete Writing Process': C(
    'Good writing is rarely produced in one go. Follow the process: (1) Brainstorm ideas from several angles; (2) Outline the thesis and the main points in order; (3) Draft quickly without stopping to polish; (4) Evaluate the draft against the rubric — find the weakest paragraph; (5) Revise that paragraph and the structure; (6) Proofread for your personal error types; (7) Submit the final version. In timed exams the same steps happen faster: about 10% planning, 80% writing, 10% checking.',
    'ভালো লেখা একবারে হয় না। ধাপগুলো মানুন: (১) নানা দিক থেকে ধারণা, (২) থিসিস ও মূল পয়েন্টের outline, (৩) দ্রুত খসড়া, (৪) রুব্রিক অনুযায়ী মূল্যায়ন, (৫) দুর্বল অনুচ্ছেদ সংশোধন, (৬) নিজের ভুলের ধরন ধরে প্রুফরিডিং, (৭) চূড়ান্ত জমা। পরীক্ষায় একই ধাপ দ্রুত হয়: প্রায় ১০% পরিকল্পনা, ৮০% লেখা, ১০% যাচাই।',
    'Starting to write the final essay immediately and submitting the first draft without reading it again.',
    'Outline: Thesis — technical education should be expanded because it matches industry needs. Body 1: skills gap. Body 2: faster employment. Counter: prestige of degrees; rebuttal: industry links raise status. Then draft, evaluate (body 2 lacked an example), revise, proofread.',
    'Separating planning, drafting and revising lets you fix structure before polishing sentences.',
    'পরিকল্পনা, খসড়া ও সংশোধন আলাদা করলে বাক্য মসৃণ করার আগে কাঠামো ঠিক করা যায়।'),
  'Discursive Essays': C(
    'A discursive essay explores an issue from several sides before reaching a judgement. Give each main view a fair paragraph with its strongest reasons and evidence, then weigh them in a final section: which view is better supported, and under what conditions? Use balanced language (supporters argue, critics point out, on the other hand) and avoid announcing your conclusion in the first sentence unless the task asks for it.',
    'discursive রচনায় কোনো বিষয়কে কয়েক দিক থেকে আলোচনা করে শেষে বিচার করা হয়। প্রতিটি মতকে তার সবচেয়ে শক্তিশালী কারণসহ ন্যায্য অনুচ্ছেদ দিন, তারপর কোনটি বেশি সমর্থিত তা ওজন করুন। ভারসাম্যপূর্ণ ভাষা ব্যবহার করুন।',
    'Some people say yes and some people say no. Both are right. In conclusion, it depends.',
    'Supporters of a four-day school week argue that it reduces transport costs and teacher fatigue. Critics point out that poorer students may lose meals and supervision on the extra day off. On balance, the change could work in cities with good after-school services, but in rural areas the costs to vulnerable students would probably outweigh the savings.',
    'The strong version presents each side\'s best reason and reaches a conditional judgement instead of "it depends".',
    'শক্তিশালী সংস্করণে প্রতিটি পক্ষের সেরা যুক্তি আছে এবং "it depends" না বলে শর্তসাপেক্ষ বিচার করা হয়েছে।'),
  'Descriptive and Narrative Essays': C(
    'Descriptive essays create a clear picture of a place, person or event; narrative essays tell a sequence of events with meaning. Both need an organising principle: space (near to far), time (beginning to end) or a dominant impression. Choose precise nouns and verbs over long lists of adjectives, keep tenses consistent, and end with what the description or story shows — a change, a lesson or an insight.',
    'বর্ণনামূলক রচনা স্থান, ব্যক্তি বা ঘটনার স্পষ্ট ছবি তৈরি করে; কাহিনিমূলক রচনা অর্থপূর্ণ ঘটনাক্রম বলে। দুটিতেই একটি সংগঠন নীতি লাগে: স্থান, সময় বা প্রধান ছাপ। বিশেষণের তালিকার বদলে নির্দিষ্ট noun ও verb, কাল একই রাখা, আর শেষে তাৎপর্য।',
    'The river was very very beautiful and nice and lovely and the boats were beautiful too.',
    'At dawn the river is grey and still. Fishing boats slide out one by one, their lamps still burning, while children on the bank wash their faces in the cold water. By noon the same river is loud with ferries, and the calm of the morning has gone.',
    'The strong version organises by time (dawn to noon) and uses precise images instead of repeated adjectives.',
    'শক্তিশালী সংস্করণ সময়ের ক্রমে সাজানো এবং বারবার বিশেষণের বদলে নির্দিষ্ট দৃশ্য ব্যবহার করে।'),
  'Academic Writing Conventions': C(
    'Academic writing is cautious, precise and fair to sources. Hedge claims that go beyond your evidence (may, suggests, tends to). Use reporting verbs that match the source\'s certainty: argues, claims, finds, suggests, acknowledges. Distinguish your view from a source\'s view. Never copy wording without quotation marks, and do not invent figures or studies. Prefer the third person and avoid emotional or exaggerated language.',
    'একাডেমিক লেখা সতর্ক, নির্ভুল ও উৎসের প্রতি ন্যায্য। প্রমাণের বাইরে দাবি করলে সতর্ক ভাষা (may, suggests) ব্যবহার করুন। উৎসের নিশ্চয়তা অনুযায়ী reporting verb বাছুন। কাল্পনিক সংখ্যা বা গবেষণা লিখবেন না; আবেগী ভাষা এড়ান।',
    'Research proves that social media destroys students\' minds.',
    'Several studies suggest that heavy late-night social media use is associated with poorer sleep among students, which may in turn affect concentration.',
    'The strong sentence reports the evidence at its real strength ("suggest", "associated with", "may") instead of overclaiming.',
    'শক্তিশালী বাক্য প্রমাণকে তার প্রকৃত শক্তিতে উপস্থাপন করে, অতিরঞ্জন করে না।'),

  // ── Phase 7: topic briefings (frameworks, not statistics) ──
  'Topic Briefing: Economy and Development': C(
    'Economic topics reward precise terms and balanced analysis. Useful angles: growth versus distribution (who benefits?), sources of growth (exports, remittances, domestic demand, agriculture), vulnerabilities (dependence on few sectors, inflation, debt, energy imports) and policy responses (diversification, skills, infrastructure, social protection). Use only figures you are sure of; otherwise describe trends honestly ("has grown steadily", "remains heavily dependent on…").',
    'অর্থনীতির বিষয়ে নির্দিষ্ট শব্দ ও ভারসাম্যপূর্ণ বিশ্লেষণ দরকার। দিকগুলো: প্রবৃদ্ধি বনাম বণ্টন, প্রবৃদ্ধির উৎস, দুর্বলতা (অল্প খাতে নির্ভরতা, মূল্যস্ফীতি, ঋণ) এবং নীতিগত সমাধান। নিশ্চিত না হলে সংখ্যা নয়, প্রবণতা সৎভাবে বর্ণনা করুন।',
    'Our economy is developing very fast and soon we will be the richest country in the world.',
    'Bangladesh\'s growth has been driven largely by garment exports and remittances, which has made the economy vulnerable to shocks in a few markets. Diversifying exports and raising the skills of the workforce would make growth more resilient.',
    'The strong version names the sources of growth, the resulting vulnerability and a policy response, without exaggeration.',
    'শক্তিশালী সংস্করণে প্রবৃদ্ধির উৎস, দুর্বলতা ও নীতিগত সমাধান আছে, অতিরঞ্জন নেই।'),
  'Topic Briefing: Governance and Public Administration': C(
    'Governance essays are judged on whether you move from slogans to mechanisms. For any issue, ask: Who decides? Who is accountable, and to whom? What information is public? How do citizens complain or appeal? How is performance measured? Useful concepts: accountability, transparency, rule of law, decentralisation, service delivery, institutional capacity. Criticise systems, not individuals, and keep the tone measured.',
    'সুশাসন বিষয়ে স্লোগান থেকে ব্যবস্থায় যেতে হবে। জিজ্ঞাসা করুন: কে সিদ্ধান্ত নেয়? কে কার কাছে জবাবদিহি করে? কোন তথ্য প্রকাশ্য? নাগরিক কীভাবে অভিযোগ করে? ব্যক্তি নয়, ব্যবস্থার সমালোচনা করুন; সুর সংযত রাখুন।',
    'Corruption is everywhere and all officers are dishonest, so nothing can be done.',
    'Delays in public services often persist because citizens cannot track their applications. Publishing service timelines and allowing online tracking would make offices accountable for delays, and a simple appeal process would give citizens a remedy.',
    'The strong version identifies a mechanism (tracking, timelines, appeals) instead of a sweeping accusation.',
    'শক্তিশালী সংস্করণে ঢালাও অভিযোগের বদলে নির্দিষ্ট ব্যবস্থা প্রস্তাব করা হয়েছে।'),
  'Topic Briefing: Climate and Environment': C(
    'Climate questions need clear distinctions. Mitigation reduces emissions (renewable energy, efficiency); adaptation reduces harm from changes already under way (embankments, saline-tolerant crops, early warning, cyclone shelters). Bangladesh is often discussed mainly as a country that must adapt, and as a voice for climate finance. Separate local environmental problems (river pollution, air quality, encroachment) from global climate change, and link each to specific causes and actors.',
    'জলবায়ু বিষয়ে পার্থক্য স্পষ্ট রাখুন: mitigation (নিঃসরণ কমানো) ও adaptation (চলমান পরিবর্তনের ক্ষতি কমানো)। স্থানীয় পরিবেশ সমস্যা (নদীদূষণ, বায়ুর মান) ও বৈশ্বিক জলবায়ু পরিবর্তন আলাদা করুন এবং প্রতিটিকে নির্দিষ্ট কারণ ও দায়িত্বপ্রাপ্তের সঙ্গে যুক্ত করুন।',
    'Climate change is destroying everything and we must all be aware.',
    'Rising salinity in coastal districts is reducing rice yields, so adaptation measures such as saline-tolerant varieties and better water management are urgent, while international climate finance is needed to pay for them.',
    'The strong sentence names a specific impact, a cause and adaptation measures, and links them to finance.',
    'শক্তিশালী বাক্যে নির্দিষ্ট প্রভাব, কারণ ও অভিযোজনের ব্যবস্থা আছে।'),
  'Topic Briefing: Technology and Society': C(
    'Technology topics invite either praise or panic; strong answers weigh both. Ask: Who gains access, and who is left out (rural users, women, older people, the poor)? What new risks appear (fraud, misinformation, privacy, job losses)? What rules or skills are needed so that benefits reach most people? Use concrete services (mobile banking, online public services, e-commerce) rather than general claims about "digital life".',
    'প্রযুক্তির বিষয়ে প্রশংসা বা আতঙ্ক নয়, দুটি দিকই ওজন করুন: কে সুবিধা পায় আর কে বাদ পড়ে? নতুন কী ঝুঁকি (প্রতারণা, ভুয়া তথ্য, গোপনীয়তা)? কোন নিয়ম বা দক্ষতা দরকার? সাধারণ দাবির বদলে নির্দিষ্ট সেবার উদাহরণ দিন।',
    'Technology has made our life easy and everything is digital now.',
    'Mobile financial services have given millions of people a way to send and save money, but users with low digital literacy are more exposed to fraud, so wider access must be matched by consumer protection and basic training.',
    'The strong version names a benefit, the group at risk, the risk and a response.',
    'শক্তিশালী সংস্করণে সুবিধা, ঝুঁকিতে থাকা গোষ্ঠী, ঝুঁকি ও করণীয় আছে।'),
  'Topic Briefing: Education, Youth and Employment': C(
    'Education and employment essays work best when they connect causes to remedies. Common analytical points: the gap between what institutions teach and what employers need; quality versus enrolment; the role of technical and vocational training; regional and gender gaps; and the transition from study to work (internships, career guidance). Propose remedies that match the cause you identify and name who should act.',
    'শিক্ষা ও কর্মসংস্থান বিষয়ে কারণ ও সমাধান যুক্ত করুন: প্রতিষ্ঠানে শেখানো বিষয় ও নিয়োগকর্তার চাহিদার ফারাক, ভর্তি বনাম মান, কারিগরি শিক্ষা, আঞ্চলিক ও লিঙ্গভিত্তিক ব্যবধান, পড়াশোনা থেকে কাজে যাওয়া। কারণের সঙ্গে মিলিয়ে সমাধান দিন।',
    'Unemployment is a curse. The government should create jobs for everyone.',
    'Many graduates remain unemployed because their courses do not teach the practical skills employers ask for. Linking universities with industry through internships and updating curricula with employer input would shorten the move from study to work.',
    'The strong version identifies a specific cause and remedies that address it, with clear actors.',
    'শক্তিশালী সংস্করণে নির্দিষ্ট কারণ ও তার সঙ্গে মেলানো সমাধান আছে।'),
  'Topic Briefing: Bangladesh and the World': C(
    'International topics (trade, migration, regional cooperation, global institutions) require especially careful language. Describe relations and interests neutrally, avoid insulting or stereotyping other countries, and separate what is known from what is opinion. Useful angles: trade and market access, labour migration and remittances, water sharing and connectivity, climate diplomacy, and participation in international organisations. Check names and facts; if unsure, keep the point general.',
    'আন্তর্জাতিক বিষয়ে সতর্ক ভাষা জরুরি: সম্পর্ক ও স্বার্থ নিরপেক্ষভাবে বর্ণনা করুন, অন্য দেশ নিয়ে অপমানজনক বা গৎবাঁধা মন্তব্য নয়, আর তথ্য ও মতামত আলাদা রাখুন। নিশ্চিত না হলে সাধারণভাবে লিখুন।',
    'Other countries always cheat us, so we should not trust anyone.',
    'Bangladesh\'s interests in the region include fair water sharing, better transport links and wider market access; regional cooperation can serve these interests if agreements are transparent and balanced.',
    'The strong version describes interests and conditions neutrally instead of making a sweeping accusation.',
    'শক্তিশালী সংস্করণ ঢালাও অভিযোগ না করে স্বার্থ ও শর্ত নিরপেক্ষভাবে বর্ণনা করে।'),
  'Timed Practice and Error Review': C(
    'Exam skill grows from timed practice followed by honest review. Set the timer for the real exam allowance, write without stopping, then spend five minutes reviewing: compare with the model or rubric, find your three costliest errors (missed task requirement, structure, language), and rewrite one paragraph. Record the error types in your list; next time, check for those first.',
    'সময় ধরে অনুশীলন ও সৎ পর্যালোচনাতেই পরীক্ষার দক্ষতা বাড়ে। প্রকৃত সময় ধরে লিখুন, তারপর পাঁচ মিনিটে পর্যালোচনা করুন: মডেল বা রুব্রিকের সঙ্গে মিলিয়ে তিনটি সবচেয়ে ক্ষতিকর ভুল চিহ্নিত করুন এবং একটি অনুচ্ছেদ আবার লিখুন।',
    'Writing a timed answer and moving straight on to the next one without reading it again.',
    'After writing: "Error 1 — I did not answer the second part of the question. Error 2 — body paragraph 2 had no example. Error 3 — four article errors." Rewrite body paragraph 2 with an example; add "check both parts of the question" to my checklist.',
    'Naming specific errors and rewriting turns each practice into a lesson.',
    'নির্দিষ্ট ভুল চিহ্নিত করে আবার লিখলে প্রতিটি অনুশীলন শিক্ষায় পরিণত হয়।'),
  'IBA: Reading Comprehension Strategy': C(
    'For timed comprehension, read the questions first so you know what to look for, then read the passage actively: note the main idea of each paragraph in two or three words. For each question, find the supporting line before choosing. Watch for options that are true in general but not stated in the passage, and for extreme words (always, never, all) that the passage does not support.',
    'সময়বদ্ধ বোঝাপড়ায় আগে প্রশ্ন পড়ুন, তারপর প্রতিটি অনুচ্ছেদের মূলভাব দুই-তিন শব্দে লিখে পড়ুন। প্রতিটি প্রশ্নের আগে সমর্থক লাইন খুঁজুন। সাধারণভাবে সত্য কিন্তু অনুচ্ছেদে নেই এমন বিকল্প, আর always/never/all-এর মতো চরম শব্দ থেকে সাবধান।',
    'Choosing the option that sounds most sensible from general knowledge.',
    'Question asks why the company changed its strategy. Supporting line: "Rising costs forced the firm to rethink its expansion." Answer: rising costs — not the option about competition, which the passage never mentions.',
    'The strong approach ties the answer to a specific line and rejects options not supported by the text.',
    'শক্তিশালী পদ্ধতি উত্তরকে নির্দিষ্ট লাইনের সঙ্গে যুক্ত করে।'),
  'IBA: Sentence Correction Patterns': C(
    'Sentence-correction items test a small set of patterns again and again: subject–verb agreement across long phrases, pronoun agreement and clarity, parallel structure in lists and comparisons, misplaced modifiers, verb tense sequence, idiomatic prepositions, and redundancy. For each item, identify the pattern first, then check whether each option fixes it without creating a new error. The shortest correct option is often, but not always, the best.',
    'sentence correction-এ বারবার একই ধরন আসে: দীর্ঘ phrase পেরিয়ে subject–verb agreement, pronoun, parallel structure, ভুল জায়গায় modifier, কালের ধারাবাহিকতা, preposition ও দ্বিরুক্তি। আগে ধরনটি চিহ্নিত করুন, তারপর দেখুন কোন বিকল্প নতুন ভুল না করে সংশোধন করে।',
    'Reading each option aloud and choosing the one that "sounds right".',
    'Pattern: parallelism. "The plan aims to reduce costs, improving quality and faster delivery" → choose "to reduce costs, improve quality and speed up delivery".',
    'Naming the pattern makes the choice systematic rather than a guess.',
    'ধরন চিহ্নিত করলে বাছাই অনুমান নয়, পদ্ধতিগত হয়।'),
  'IBA: Vocabulary in Context and Analogies': C(
    'For vocabulary-in-context items, cover the word, predict a meaning from the surrounding sentence, then choose the option closest to your prediction. For analogies, state the relationship between the first pair in a sentence ("A surgeon uses a scalpel") and test each option with the same sentence. Common relationships: tool and user, part and whole, cause and effect, degree (warm : hot), and synonym or antonym.',
    'প্রসঙ্গে শব্দার্থ: শব্দটি ঢেকে আশপাশের বাক্য থেকে অর্থ অনুমান করুন, তারপর নিকটতম বিকল্প বাছুন। analogy-তে প্রথম জোড়ার সম্পর্ক একটি বাক্যে বলুন এবং প্রতিটি বিকল্প একই বাক্যে যাচাই করুন।',
    'Choosing the option you have seen most often, without checking the sentence.',
    'Painter is to brush as writer is to pen. Relationship: "A painter works with a brush." Test: "A writer works with a pen" fits; "A reader works with a book" does not.',
    'Stating the relationship as a sentence turns a guess into a test.',
    'সম্পর্কটি বাক্যে বললে অনুমান যাচাইয়ে পরিণত হয়।'),
  'BCS: Planning the Full Paper': C(
    'Before writing, read the whole paper and make a time plan in proportion to the marks shown, keeping a few minutes at the end for checking. Follow the answer order the question paper and invigilators require; if a free order is allowed, start with tasks you can complete confidently, but never leave a high-mark task for the last few minutes. Write the planned finishing time beside each question and move on when it arrives.',
    'লেখার আগে পুরো প্রশ্নপত্র পড়ে নম্বরের অনুপাতে সময়ের পরিকল্পনা করুন এবং শেষে যাচাইয়ের সময় রাখুন। প্রশ্নপত্র ও পরীক্ষকের নির্দেশিত উত্তরক্রম মানুন। প্রতিটি প্রশ্নের পাশে শেষ করার সময় লিখে রাখুন এবং সময় হলে পরের প্রশ্নে যান।',
    'Writing a very long first answer and leaving the essay half-finished.',
    'Time plan written at the top of the script: comprehension → summary → letter → essay → translations, with a finishing time for each in proportion to its marks and ten minutes reserved for checking.',
    'A written plan in proportion to marks prevents high-mark tasks from being rushed.',
    'নম্বরের অনুপাতে লিখিত পরিকল্পনা বেশি নম্বরের প্রশ্নে তাড়াহুড়ো রোধ করে।'),
  'BCS: Common Mistakes in Answer Scripts': C(
    'Five avoidable problems cost many candidates marks: (1) memorised essays that do not answer the question set; (2) summaries that exceed the word limit or add opinion; (3) letters to the editor without a link to the passage\'s theme; (4) word-for-word translations that read unnaturally; (5) basic errors — articles, subject–verb agreement and tense — repeated throughout. Check your script for these five before you finish.',
    'পাঁচটি এড়ানোযোগ্য সমস্যায় অনেকে নম্বর হারান: (১) প্রশ্নের সঙ্গে না মেলা মুখস্থ রচনা, (২) শব্দসীমা ছাড়ানো বা মতামত যুক্ত সারাংশ, (৩) অনুচ্ছেদের বিষয়ের সঙ্গে সম্পর্কহীন চিঠি, (৪) শব্দে শব্দে অনুবাদ, (৫) বারবার article, agreement ও কালের ভুল।',
    'A memorised "Digital Bangladesh" essay submitted for a question on cyber security.',
    'An essay that opens by defining the cyber security problem asked about and keeps every paragraph tied to that question.',
    'Answering the exact question asked is worth more than a polished essay on a different one.',
    'প্রদত্ত প্রশ্নের সঠিক উত্তর ভিন্ন বিষয়ের মসৃণ রচনার চেয়ে বেশি মূল্যবান।'),

  // ── Phase 8 ──
  'Full Simulation and Debrief': C(
    'A full simulation means sitting a complete paper under real conditions: the full time allowance, no notes, no dictionary, no interruptions, and the exam\'s own instructions. Afterwards, debrief before checking any score: Which task took longer than planned? Where did you stop thinking and start padding? Which errors appeared more than once? Then compare with the marking criteria and choose one change for the next simulation.',
    'পূর্ণ অনুশীলন পরীক্ষা মানে প্রকৃত পরিবেশে পুরো প্রশ্নপত্র লেখা: পূর্ণ সময়, কোনো নোট বা অভিধান নয়। পরে নম্বর দেখার আগে পর্যালোচনা করুন: কোন প্রশ্নে সময় বেশি লেগেছে? কোথায় ফাঁকা কথা লিখেছেন? কোন ভুল বারবার হয়েছে? পরের বারের জন্য একটি পরিবর্তন ঠিক করুন।',
    'Taking a mock exam with breaks and a dictionary, then only looking at the total score.',
    'Debrief: "The essay took 15 minutes longer than planned because I outlined too slowly. Article errors appeared six times. Next simulation: outline in keywords only and check articles last."',
    'A debrief turns a score into a specific plan.',
    'পর্যালোচনা নম্বরকে নির্দিষ্ট পরিকল্পনায় পরিণত করে।'),
  'Personal Weakness Elimination': C(
    'Your error log shows which mistakes you make most. Pick the top two types. For each, relearn the rule in one sentence, write five correct example sentences of your own, then write a short piece and check it only for those two error types. Repeat until a full piece of writing contains none of them. Elimination means the error disappears from your independent writing, not that you can answer exercises about it.',
    'আপনার ভুলের তালিকা থেকে সবচেয়ে বেশি হওয়া দুটি ধরন বাছুন। প্রতিটির নিয়ম এক বাক্যে আবার শিখুন, নিজের পাঁচটি সঠিক উদাহরণ লিখুন, তারপর একটি ছোট লেখা লিখে শুধু ওই দুটি ভুল খুঁজুন। পূর্ণ লেখায় ভুলটি না থাকা পর্যন্ত চালিয়ে যান।',
    'Doing more random grammar exercises in general.',
    'Top errors: articles and subject–verb agreement. Rule check, five own sentences each, then a 150-word paragraph checked only for these two types — repeated until a paragraph has zero.',
    'Targeting the specific recurring errors removes them faster than general practice.',
    'নির্দিষ্ট পুনরাবৃত্ত ভুল লক্ষ্য করলে সাধারণ অনুশীলনের চেয়ে দ্রুত দূর হয়।'),
  'Advanced Essay Challenge': C(
    'Advanced essays handle difficult topics with nuance: they define key terms, take a clear but qualified position, weigh trade-offs, and recognise the conditions under which the conclusion would change. Use concise, precise language rather than long words. A good test: could a reasonable reader who disagrees with you still say your essay is fair and well argued?',
    'উন্নত রচনায় কঠিন বিষয়ে সূক্ষ্মতা থাকে: মূল শব্দের সংজ্ঞা, স্পষ্ট কিন্তু শর্তসাপেক্ষ অবস্থান, লাভ-ক্ষতির হিসাব এবং কোন শর্তে সিদ্ধান্ত বদলাবে তার স্বীকৃতি। দীর্ঘ শব্দের বদলে সংক্ষিপ্ত, নির্ভুল ভাষা। পরীক্ষা: ভিন্নমতের পাঠকও কি বলবেন রচনাটি ন্যায্য?',
    'Automation is bad because it takes jobs, so it should be stopped.',
    'Automation will probably remove some routine factory jobs, but blocking it would leave exporters less competitive; the wiser policy is to manage the transition through retraining and social protection, so that the gains in productivity are shared.',
    'The strong version accepts a cost, rejects a simple solution, and proposes a conditional policy.',
    'শক্তিশালী সংস্করণ খরচ স্বীকার করে, সরল সমাধান প্রত্যাখ্যান করে এবং শর্তসাপেক্ষ নীতি প্রস্তাব করে।'),
  'Précis and Translation Under Exam Conditions': C(
    'Under time pressure, précis and translation fail in predictable ways: summaries grow too long and copy phrases; translations follow the source word order. Use a fixed routine. Précis: central idea in one line, three or four key points, draft from notes, count words. Translation: read the whole passage, decide the tense, translate meaning sentence by sentence, then read only your version for natural English or standard Bangla.',
    'সময়ের চাপে সারাংশ লম্বা হয় ও কপি হয়ে যায়, আর অনুবাদ মূল ভাষার শব্দক্রম অনুসরণ করে। নির্দিষ্ট রুটিন মানুন: সারাংশে এক লাইনে মূলভাব, তিন-চারটি পয়েন্ট, নোট থেকে খসড়া, শব্দ গণনা; অনুবাদে পুরোটা পড়ে কাল ঠিক করা, অর্থ অনুবাদ, তারপর শুধু নিজের লেখা পড়ে স্বাভাবিকতা যাচাই।',
    'Translating "সরকার নতুন নীতি গ্রহণ করেছে" as "Government new policy has taken."',
    'The government has adopted a new policy.',
    'The strong version restructures the sentence for English order and uses the natural collocation "adopt a policy".',
    'শক্তিশালী সংস্করণে ইংরেজি শব্দক্রম ও স্বাভাবিক collocation "adopt a policy" ব্যবহৃত হয়েছে।'),
}
