// Teaching cards for the practice units of the 365-day plan (Milestone 2 audit fix).
// Before this, 54 "learn" days named a unit title but taught nothing. Each card now teaches
// the skill in plain English with a Bangla explanation, a weak → strong example and WHY the
// strong version works, so the learner is taught before being asked to write.
import { UNIT_CARDS_2 } from './unitCards2'

export interface UnitCard {
  en: string
  bn: string
  weak: string
  strong: string
  why: { en: string; bn: string }
}

const C = (en: string, bn: string, weak: string, strong: string, whyEn: string, whyBn: string): UnitCard => ({ en, bn, weak, strong, why: { en: whyEn, bn: whyBn } })

export const UNIT_CARDS: Record<string, UnitCard> = {
  ...UNIT_CARDS_2,
  // ── Month 5: paragraph types ──
  'Descriptive Paragraphs': C(
    'A descriptive paragraph helps the reader see a place, object or institution. Choose one dominant impression (crowded, neglected, efficient) and state it in the topic sentence. Then give concrete details in a clear order — from outside to inside, near to far, or general to specific. Prefer precise nouns and verbs to strings of adjectives.',
    'বর্ণনামূলক অনুচ্ছেদে একটি মূল ছাপ (যেমন ভিড়, অবহেলা, দক্ষতা) টপিক সেন্টেন্সে বলুন, তারপর নির্দিষ্ট ক্রমে (বাইরে থেকে ভেতরে, সাধারণ থেকে নির্দিষ্ট) বাস্তব খুঁটিনাটি দিন। অনেক বিশেষণের বদলে নির্দিষ্ট noun ও verb ব্যবহার করুন।',
    'Kamalapur station is very very busy and nice and big. There are many people. It is good.',
    'Kamalapur station is crowded from dawn to midnight. Outside, rickshaws queue along the road; inside, passengers sit on their luggage beneath the departure board, waiting for trains to Chattogram and Sylhet.',
    'The strong version has one dominant impression (crowded), moves from outside to inside, and uses concrete details instead of "very nice".',
    'শক্তিশালী সংস্করণে একটি মূল ছাপ আছে, বাইরে থেকে ভেতরে ক্রম আছে, আর "very nice"-এর বদলে বাস্তব খুঁটিনাটি আছে।'),
  'Narrative Paragraphs': C(
    'A narrative paragraph tells events in time order. Use the past simple for the main events, the past continuous for background actions and the past perfect only for something that happened before another past event. Time markers (first, then, after that, by evening) guide the reader. End with what the event meant or changed.',
    'বর্ণনামূলক ঘটনার অনুচ্ছেদে সময়ের ক্রমে ঘটনা বলুন। মূল ঘটনায় past simple, পটভূমির চলমান কাজে past continuous, আর অন্য অতীত ঘটনার আগের ঘটনায় past perfect। শেষে ঘটনার তাৎপর্য বলুন।',
    'Last year flood comes in our village. We go to the school. Water is everywhere and we are afraid.',
    'Last July, the river rose overnight. By morning, water had entered every house in our village, so we moved to the school building. While the men were carrying rice sacks to the roof, the women prepared food for forty families. That week taught us how much we depend on one another.',
    'All main events are in the past simple, "had entered" shows the earlier event, "were carrying" gives background, and the last sentence gives meaning.',
    'মূল ঘটনা past simple-এ, আগের ঘটনা "had entered", পটভূমি "were carrying", আর শেষ বাক্যে তাৎপর্য।'),
  'Expository Paragraphs': C(
    'An expository paragraph explains a process or concept so that a reader who knows nothing can follow it. Define the key term first, then explain the steps or parts in a logical order, using sequence markers (first, next, once this is done, finally). Avoid opinion; the aim is clarity.',
    'ব্যাখ্যামূলক অনুচ্ছেদে কোনো প্রক্রিয়া বা ধারণা এমনভাবে ব্যাখ্যা করুন যেন অজানা পাঠকও বোঝে। প্রথমে মূল শব্দের সংজ্ঞা, তারপর ধাপগুলো ক্রমানুসারে (first, next, finally)। মতামত নয়, স্পষ্টতাই লক্ষ্য।',
    'Mobile banking is very popular. People use it. You can send money and it is easy.',
    'Mobile financial services let people send and receive money through a phone account. First, a user registers with a national ID card at an agent. Next, the agent deposits cash into the account. Once the balance is available, the user can transfer money by entering the receiver\'s number and a PIN.',
    'The strong version defines the term, then explains the process step by step with sequence markers.',
    'শক্তিশালী সংস্করণে প্রথমে সংজ্ঞা, তারপর sequence marker দিয়ে ধাপে ধাপে প্রক্রিয়া।'),
  'Argumentative Paragraphs': C(
    'An argumentative paragraph makes one arguable claim and supports it. Structure: claim → reason → evidence or example → explanation of how the evidence supports the claim → link back. A claim is arguable if a reasonable person could disagree with it. Facts alone ("Dhaka has traffic jams") are not claims.',
    'যুক্তিমূলক অনুচ্ছেদে একটি বিতর্কযোগ্য দাবি করুন এবং তা প্রমাণ করুন: দাবি → কারণ → উদাহরণ → উদাহরণটি কীভাবে দাবিকে সমর্থন করে তার ব্যাখ্যা → মূল দাবিতে ফেরা। শুধু তথ্য দাবি নয়।',
    'Dhaka has traffic jams. Traffic jams are bad. Everyone hates them.',
    'Dhaka should give buses priority lanes. A single bus carries about as many passengers as forty private cars, so giving it a clear lane moves more people through the same road space. When a city moves more people per lane, every commuter benefits, including car users.',
    'The strong version states an arguable claim, gives a reason and evidence, and explains why the evidence supports the claim.',
    'শক্তিশালী সংস্করণে বিতর্কযোগ্য দাবি, কারণ, প্রমাণ এবং প্রমাণ কেন দাবিকে সমর্থন করে তার ব্যাখ্যা আছে।'),
  'Compare–Contrast Paragraphs': C(
    'A compare–contrast paragraph examines two things on the same points. Choose two or three criteria (cost, access, quality) and discuss both items for each criterion (point-by-point). Use whereas, while, similarly, in contrast and both … and. Finish with what the comparison shows.',
    'তুলনামূলক অনুচ্ছেদে দুটি বিষয়কে একই মানদণ্ডে (খরচ, সুযোগ, মান) তুলনা করুন। প্রতিটি মানদণ্ডে দুটিই আলোচনা করুন। whereas, similarly, in contrast ব্যবহার করুন এবং শেষে তুলনার ফলাফল বলুন।',
    'Online classes are good. Offline classes are also good. Online is cheap. Offline has teachers.',
    'Online and classroom teaching differ mainly in cost and interaction. Online courses are cheaper because students save travel and housing costs, whereas classroom courses require both. In contrast, classrooms allow immediate discussion with teachers, while online students often wait days for replies. The choice therefore depends on whether a learner needs savings or interaction more.',
    'Both items are compared on the same two criteria, with clear contrast markers, and the last sentence states what the comparison shows.',
    'দুটি বিষয় একই দুই মানদণ্ডে তুলনা করা হয়েছে, স্পষ্ট contrast marker আছে, শেষে সিদ্ধান্ত আছে।'),
  'Cause–Effect Paragraphs': C(
    'A cause–effect paragraph traces how one thing leads to another. Be precise about the strength of the link: "causes" is strong; "contributes to" and "is linked to" are cautious. Show the chain step by step rather than jumping from the first cause to the final effect. Use as a result, consequently, because of, leads to.',
    'কারণ-ফল অনুচ্ছেদে একটি বিষয় কীভাবে অন্যটির দিকে নিয়ে যায় তা ধাপে ধাপে দেখান। সম্পর্কের জোর সঠিকভাবে বলুন: "causes" দৃঢ়, "contributes to" সতর্ক। প্রথম কারণ থেকে সরাসরি শেষ ফলে লাফ দেবেন না।',
    'Because of mobile phones, students fail exams.',
    'Heavy late-night phone use can contribute to poor exam results. Students who use phones after midnight often sleep less, and lack of sleep reduces concentration in class. As a result, they may understand less of each lesson and perform worse in tests.',
    'The strong version shows each step of the chain and uses a cautious verb ("can contribute to") because phones are not the only cause.',
    'শক্তিশালী সংস্করণে কার্যকারণ শৃঙ্খলের প্রতিটি ধাপ আছে, আর একমাত্র কারণ নয় বলে সতর্ক ক্রিয়া ব্যবহার হয়েছে।'),

  // ── Month 6 ──
  'Cohesion Across a Paragraph': C(
    'Cohesive writing links each sentence to the one before. A reliable method is "known → new": begin a sentence with information the reader already has (often from the end of the previous sentence) and end it with new information. Pronouns, "this + noun" and repeated key words create the links.',
    'সংযুক্ত লেখায় প্রতিটি বাক্য আগের বাক্যের সঙ্গে যুক্ত থাকে। "জানা → নতুন" পদ্ধতি: বাক্য শুরু করুন পাঠকের জানা তথ্য দিয়ে (প্রায়ই আগের বাক্যের শেষাংশ), শেষ করুন নতুন তথ্য দিয়ে। pronoun ও "this + noun" সংযোগ তৈরি করে।',
    'Many farmers now use solar pumps. Diesel is expensive. The government gives loans. Irrigation costs have fallen.',
    'Many farmers now use solar pumps for irrigation. These pumps replace diesel engines, which are expensive to run. To help farmers buy them, the government offers low-interest loans. This support has reduced irrigation costs in several northern districts.',
    'Each sentence starts with something already mentioned ("These pumps", "To help farmers buy them", "This support"), so the reader never loses the thread.',
    'প্রতিটি বাক্য আগের তথ্য দিয়ে শুরু হয়েছে ("These pumps", "This support"), তাই পাঠক সূত্র হারায় না।'),
  'Summary Under Time Pressure': C(
    'To summarise quickly: (1) read once for the main idea, (2) underline one key point per paragraph, (3) write the central idea in one sentence, (4) add the key points in your own words, (5) count words and cut. Remove examples, figures that are not essential, repetition and quotations. Never add your own opinion.',
    'দ্রুত সারাংশ: (১) মূল ভাব বুঝতে একবার পড়ুন, (২) প্রতি অনুচ্ছেদের একটি মূল পয়েন্ট চিহ্নিত করুন, (৩) কেন্দ্রীয় ভাব এক বাক্যে লিখুন, (৪) নিজের ভাষায় মূল পয়েন্ট যোগ করুন, (৫) শব্দ গুনে কাটুন। উদাহরণ, পুনরাবৃত্তি ও নিজের মত বাদ দিন।',
    'The passage talks about many things like garments and remittance and also says that in 2023 exports were high and the writer thinks this is very good for us.',
    'Bangladesh\'s economy depends heavily on garment exports and remittances, which makes it vulnerable to external shocks; the writer argues that diversification is therefore essential.',
    'The strong version gives the central idea and the writer\'s conclusion in one sentence, with no examples, dates or personal opinion.',
    'শক্তিশালী সংস্করণে এক বাক্যে কেন্দ্রীয় ভাব ও লেখকের সিদ্ধান্ত আছে, কোনো উদাহরণ, তারিখ বা নিজের মত নেই।'),
  'Paragraph Revision': C(
    'Revise in three passes, each with one question. Unity: does every sentence support the topic sentence? Delete any that do not. Cohesion: does each sentence connect to the previous one? Add links where there are jumps. Precision: is any word vague (thing, good, very) or repeated? Replace it. Grammar comes last.',
    'তিন ধাপে সংশোধন করুন। ঐক্য: প্রতিটি বাক্য কি টপিক সেন্টেন্সকে সমর্থন করে? না করলে বাদ দিন। সংযুক্তি: প্রতিটি বাক্য কি আগেরটির সঙ্গে যুক্ত? নির্ভুলতা: অস্পষ্ট শব্দ (thing, good, very) বদলান। ব্যাকরণ সবার শেষে।',
    'Tree plantation is important. Trees give oxygen. My uncle has a garden. Trees are good things. We should plant trees.',
    'Tree plantation protects cities from heat. Trees shade streets and cool the air through evaporation, which lowers temperatures in dense areas. For this reason, every new road project should include space for planting.',
    'The off-topic sentence (the uncle\'s garden) is removed, vague words ("good things") are replaced, and the sentences now connect.',
    'অপ্রাসঙ্গিক বাক্য বাদ, অস্পষ্ট শব্দ বদল, আর বাক্যগুলো এখন সংযুক্ত।'),
  'Integrating Evidence': C(
    'Evidence never speaks for itself. Use the sandwich: introduce it (According to the Bangladesh Bureau of Statistics, …), present it accurately, then explain what it shows and how it supports your point (This suggests that …). If you are not sure of an exact figure in an exam, describe the trend honestly instead of inventing a number.',
    'প্রমাণ নিজে কিছু বলে না। "স্যান্ডউইচ" পদ্ধতি: পরিচয় দিন (According to …), প্রমাণ সঠিকভাবে উপস্থাপন করুন, তারপর ব্যাখ্যা করুন এটি কী দেখায় (This suggests that …)। নিশ্চিত না হলে কাল্পনিক সংখ্যা না লিখে প্রবণতা সৎভাবে বর্ণনা করুন।',
    'Unemployment is a big problem. 90% of graduates are unemployed.',
    'Graduate unemployment is a serious problem. Labour force surveys have repeatedly shown that unemployment is higher among university graduates than among people with less education. This suggests that the problem lies partly in the match between degrees and jobs, not only in the number of jobs.',
    'The weak version invents a figure and does not explain it. The strong version introduces the source honestly and explains what the evidence means.',
    'দুর্বল সংস্করণে কাল্পনিক সংখ্যা ও ব্যাখ্যাহীন প্রমাণ। শক্তিশালী সংস্করণে সূত্র সৎভাবে উল্লেখ ও তাৎপর্য ব্যাখ্যা আছে।'),

  // ── Month 7: essay types ──
  'Argumentative Essays': C(
    'An argumentative essay defends one clear position. The thesis states your position and the main reasons. Each body paragraph develops one reason with evidence. One paragraph presents the strongest opposing view fairly and answers it. The conclusion restates the position in light of the reasons and states the implication.',
    'যুক্তিমূলক রচনায় একটি স্পষ্ট অবস্থান রক্ষা করুন। থিসিসে অবস্থান ও মূল কারণ, প্রতিটি বডি অনুচ্ছেদে একটি কারণ ও প্রমাণ, একটি অনুচ্ছেদে বিপক্ষের সবচেয়ে শক্ত যুক্তি ও তার জবাব, আর উপসংহারে তাৎপর্য।',
    'There are many advantages and disadvantages of private universities. Some people like them and some do not.',
    'Private universities have widened access to higher education, but without stronger quality regulation they risk selling degrees rather than education; the government should therefore link accreditation to graduate outcomes.',
    'The weak thesis takes no position. The strong thesis states a position, the reason and a specific proposal that the essay can defend.',
    'দুর্বল থিসিসে কোনো অবস্থান নেই। শক্তিশালী থিসিসে অবস্থান, কারণ ও নির্দিষ্ট প্রস্তাব আছে।'),
  'Analytical Essays': C(
    'An analytical essay explains how and why something happens by breaking it into factors and judging their importance. Do not just list factors; show how they interact and which matters most. Phrases such as "the most important factor is …", "this is reinforced by …" and "however, this matters less than …" show analysis.',
    'বিশ্লেষণধর্মী রচনায় কোনো বিষয়কে কয়েকটি উপাদানে ভাগ করে দেখান কীভাবে ও কেন ঘটে, এবং কোনটি বেশি গুরুত্বপূর্ণ। শুধু তালিকা নয়: উপাদানগুলো কীভাবে পরস্পরকে প্রভাবিত করে তা দেখান।',
    'There are many causes of inflation. First, oil prices. Second, the dollar. Third, syndicates.',
    'Recent inflation has several causes, but they are not equally important. Higher import prices and a weaker taka raised costs across the economy, and these pressures were reinforced when businesses expected further price rises. Market manipulation matters in some products, but it cannot explain a general rise in prices.',
    'The strong version ranks the factors, shows how they reinforce each other and limits a popular explanation — that is analysis, not a list.',
    'শক্তিশালী সংস্করণ উপাদানগুলোর গুরুত্ব নির্ধারণ করে, পারস্পরিক প্রভাব দেখায় এবং জনপ্রিয় ব্যাখ্যার সীমা চিহ্নিত করে।'),
  'Problem–Solution Essays': C(
    'Define the problem precisely (who is affected, how much, why it persists) before proposing solutions. Each solution should say what should be done, by whom and how, and should address a cause you identified. Mention one limitation or cost of your solution to show judgement.',
    'সমাধান দেওয়ার আগে সমস্যাটি নির্দিষ্টভাবে সংজ্ঞায়িত করুন (কে ক্ষতিগ্রস্ত, কতটা, কেন টিকে আছে)। প্রতিটি সমাধানে কী করতে হবে, কে করবে ও কীভাবে, তা বলুন এবং একটি সীমাবদ্ধতাও উল্লেখ করুন।',
    'Road accidents are a big problem. The government should take steps and people should be aware.',
    'Many road deaths on highways involve buses whose drivers work very long shifts. The BRTA should enforce maximum driving hours through digital logbooks checked at toll plazas, although this will require funding for inspectors and cooperation from owners\' associations.',
    'The strong version names a specific cause, an actor (BRTA), a mechanism (digital logbooks) and an honest limitation.',
    'শক্তিশালী সংস্করণে নির্দিষ্ট কারণ, দায়িত্বপ্রাপ্ত প্রতিষ্ঠান, পদ্ধতি ও সৎ সীমাবদ্ধতা আছে।'),
  'Opinion Essays': C(
    'An opinion essay states your personal view, but in a formal, reasoned way. State the view clearly in the introduction ("In my view, …" is acceptable; avoid "I think" in every sentence). Support it with reasons and examples, not feelings. Acknowledge that others disagree, and explain why your view is still stronger.',
    'মতামতধর্মী রচনায় ব্যক্তিগত মত দিন, তবে আনুষ্ঠানিক ও যুক্তিপূর্ণভাবে। ভূমিকায় মত স্পষ্ট করুন, অনুভূতির বদলে কারণ ও উদাহরণ দিন, ভিন্নমত স্বীকার করুন এবং কেন আপনার মত শক্তিশালী তা ব্যাখ্যা করুন।',
    'I think social media is very bad. I hate it. I think everyone should stop using it.',
    'In my view, social media does more harm than good to teenagers\' concentration. Constant notifications interrupt study, and short videos train users to expect quick rewards. Admittedly, social media also helps students share notes, but these benefits can be achieved through tools that do not compete for attention.',
    'The strong version gives a formal opinion with reasons, admits a counter-point and answers it.',
    'শক্তিশালী সংস্করণে আনুষ্ঠানিক মত, কারণ, বিপক্ষ যুক্তির স্বীকৃতি ও জবাব আছে।'),
  'Compare–Contrast and Cause–Effect Essays': C(
    'At essay length, choose one organising principle and keep it. For comparison, use point-by-point organisation (one criterion per paragraph) for most exam topics. For cause–effect, either devote paragraphs to causes then effects, or follow one causal chain. Signal the structure in the thesis so the reader knows the plan.',
    'রচনার দৈর্ঘ্যে একটি সংগঠন নীতি বেছে নিয়ে শেষ পর্যন্ত মানুন। তুলনায় প্রতি অনুচ্ছেদে একটি মানদণ্ড; কারণ-ফলে আগে কারণ পরে ফল, অথবা একটি কার্যকারণ শৃঙ্খল। থিসিসেই কাঠামোর ইঙ্গিত দিন।',
    'This essay will discuss city life and village life and many other things.',
    'City and village life in Bangladesh differ most sharply in income opportunities, cost of living and community support; this essay compares them on these three points.',
    'The strong thesis names the three criteria, so each body paragraph has a clear job and the reader can follow the plan.',
    'শক্তিশালী থিসিসে তিনটি মানদণ্ড আছে, তাই প্রতিটি বডি অনুচ্ছেদের কাজ স্পষ্ট।'),

  // ── Month 8 ──
  'Concise Analytical Expression': C(
    'Concise writing says complex things in few words without losing meaning. Turn hidden verbs back into verbs (make a decision → decide), cut empty openers (It is a fact that …), remove doubled words (each and every) and prefer one precise word to a phrase. Concise does not mean simple-minded: keep qualifications that matter.',
    'সংক্ষিপ্ত লেখায় অর্থ না হারিয়ে কম শব্দে জটিল কথা বলুন। লুকানো verb ফিরিয়ে আনুন (make a decision → decide), অপ্রয়োজনীয় সূচনা (It is a fact that) ও দ্বিরুক্তি বাদ দিন। তবে গুরুত্বপূর্ণ শর্ত রাখুন।',
    'It is a matter of fact that the government has made a decision to conduct an investigation into the matter of the collapse.',
    'The government has decided to investigate the collapse.',
    'Twenty-one words become eight: "made a decision" → "decided", "conduct an investigation into" → "investigate", and the empty opener is cut. The meaning is unchanged.',
    '২১ শব্দ থেকে ৮ শব্দ: লুকানো verb ফিরিয়ে আনা ও অপ্রয়োজনীয় সূচনা বাদ দেওয়া হয়েছে, অর্থ একই।'),

  // ── Month 9: professional writing ──
  'Customer Communication in Banks': C(
    'Customer messages must be accurate, clear and compliant. Give the reference number, state exactly what has happened, what the bank will do and by when, and what the customer must do. Never promise outcomes the bank has not approved, and never ask for a PIN or password.',
    'গ্রাহকের কাছে বার্তা নির্ভুল, স্পষ্ট ও নিয়মসম্মত হতে হবে: রেফারেন্স নম্বর, কী ঘটেছে, ব্যাংক কী করবে ও কবে, গ্রাহককে কী করতে হবে। অননুমোদিত প্রতিশ্রুতি দেবেন না, কখনো PIN বা পাসওয়ার্ড চাইবেন না।',
    'Dear sir, your problem will be solved very soon. Please give your PIN so we can check.',
    'Dear Mr Rahman, Thank you for reporting the failed transfer (ref. TX-20418). We have traced the payment and will return Tk 15,000 to your account within three working days. You do not need to take any action. We will never ask for your PIN.',
    'The strong version is specific (reference, amount, deadline), tells the customer what to do and protects them from fraud.',
    'শক্তিশালী সংস্করণে রেফারেন্স, অঙ্ক, সময়সীমা আছে এবং গ্রাহককে প্রতারণা থেকে সতর্ক করে।'),
  'Internal Communication': C(
    'Internal messages to colleagues must make the required action unmistakable. Put the action and deadline first, then the reason, then details. Use numbered steps for procedures. Write the subject line as a summary (Submit Q3 branch reports by 12 October), not a label (Reports).',
    'সহকর্মীদের বার্তায় করণীয় কাজটি সুস্পষ্ট হতে হবে। প্রথমে কাজ ও সময়সীমা, তারপর কারণ, তারপর বিস্তারিত। পদ্ধতি হলে নম্বরযুক্ত ধাপ। subject line হবে সারসংক্ষেপ, শুধু নাম নয়।',
    'Subject: Reports. As you all know reports are important and head office has been asking about them for some time, so kindly do the needful.',
    'Subject: Submit Q3 branch reports by 12 October. Please upload your branch\'s Q3 report to the shared folder by 5 pm on 12 October. Head office needs them for the board meeting on 15 October.',
    'The action, deadline and reason are all in the first two lines; "do the needful" is replaced with a specific instruction.',
    'প্রথম দুই লাইনেই কাজ, সময়সীমা ও কারণ; "do the needful"-এর বদলে নির্দিষ্ট নির্দেশনা।'),
  'Writing Requests and Follow-ups': C(
    'A request states what you need, why, and by when, in the first paragraph. A follow-up refers to the earlier message by date, restates the request briefly, and explains the consequence of further delay — politely but firmly. Avoid both begging ("kindly please") and threats.',
    'অনুরোধপত্রে প্রথম অনুচ্ছেদেই কী দরকার, কেন ও কবে নাগাদ। ফলো-আপে আগের চিঠির তারিখ উল্লেখ করুন, অনুরোধ সংক্ষেপে আবার বলুন এবং বিলম্বের ফল ভদ্র কিন্তু দৃঢ়ভাবে জানান। কাকুতি-মিনতি বা হুমকি নয়।',
    'Kindly please do the needful regarding my previous letter as soon as possible otherwise I will be bound to take steps.',
    'I am writing to follow up my letter of 3 March requesting a copy of my academic transcript. As the scholarship deadline is 20 March, I would be grateful if the transcript could be issued by 15 March.',
    'The follow-up names the earlier letter, the exact request and a reason for the deadline — firm without being rude.',
    'ফলো-আপে আগের চিঠি, নির্দিষ্ট অনুরোধ ও সময়সীমার কারণ আছে: দৃঢ় কিন্তু অভদ্র নয়।'),
  'Plain English in Professional Writing': C(
    'Plain English is the international standard for official writing. Replace fossil phrases with direct words: "herewith enclosed" → "I enclose", "do the needful" → state the action, "at this point in time" → "now", "revert back" → "reply". Use the active voice when the doer matters, and short sentences for instructions.',
    'আন্তর্জাতিকভাবে দাপ্তরিক লেখার মান হলো সহজ ইংরেজি। পুরোনো বাক্যাংশ বদলান: "herewith enclosed" → "I enclose", "do the needful" → নির্দিষ্ট কাজ, "revert back" → "reply"। কর্তা গুরুত্বপূর্ণ হলে active voice।',
    'Please find herewith enclosed the documents and do the needful at the earliest and revert back.',
    'I enclose the signed loan documents. Please process the application and reply by Thursday.',
    'Every fossil phrase has been replaced by a direct verb, and the reader now knows exactly what to do and when.',
    'প্রতিটি পুরোনো বাক্যাংশের বদলে সরাসরি verb, আর পাঠক জানে কী করতে হবে ও কবে।'),
  'Data in Reports': C(
    'Report findings objectively: state the figure, the comparison and the period, without emotional words. Use "increased by 12 percent" (change) or "increased to 12 percent" (new level) correctly. Separate findings (what the data shows) from interpretation (what it may mean), and hedge interpretations.',
    'প্রতিবেদনে ফলাফল নিরপেক্ষভাবে লিখুন: সংখ্যা, তুলনা ও সময়কাল, আবেগী শব্দ ছাড়া। "increased by" (পরিবর্তন) ও "increased to" (নতুন স্তর) ঠিকভাবে ব্যবহার করুন। ফলাফল ও ব্যাখ্যা আলাদা রাখুন।',
    'Deposits went up hugely, which is amazing and shows our branch is the best.',
    'Deposits at the branch increased by 18 percent between January and June, from Tk 42 crore to Tk 49.6 crore. This growth may reflect the new payroll accounts opened in March.',
    'The strong version gives the change, the period and the figures, then offers a hedged interpretation instead of praise.',
    'শক্তিশালী সংস্করণে পরিবর্তন, সময়কাল ও সংখ্যা আছে, তারপর প্রশংসার বদলে সতর্ক ব্যাখ্যা।'),
  'Professional Tone Under Pressure': C(
    'When replying to complaints or giving bad news: acknowledge the problem, take responsibility where it is the organisation\'s, state the decision clearly, give the reason briefly, and offer what you can. Stay calm and respectful; avoid blaming the reader, sarcasm and over-apologising.',
    'অভিযোগের উত্তর বা খারাপ খবর দেওয়ার সময়: সমস্যা স্বীকার করুন, প্রতিষ্ঠানের দায় থাকলে নিন, সিদ্ধান্ত স্পষ্ট বলুন, সংক্ষেপে কারণ দিন, আর যা দিতে পারেন তা প্রস্তাব করুন। শান্ত ও সম্মানজনক থাকুন।',
    'You did not read the rules properly, so it is your fault that the loan was rejected.',
    'Thank you for your application. We are unable to approve the loan at present because the business has operated for less than the required two years. You are welcome to reapply in January, and our SME desk can review your plan with you before then.',
    'The strong version states the decision and the reason without blame, and offers a constructive next step.',
    'শক্তিশালী সংস্করণে দোষারোপ ছাড়া সিদ্ধান্ত ও কারণ, এবং গঠনমূলক পরবর্তী পদক্ষেপ আছে।'),

  // ── Month 10 ──
  'Economic and Policy Vocabulary': C(
    'Economic terms have precise meanings. Inflation is a general rise in prices (not the price of one product). GDP measures output, not welfare. Remittance is money sent home by migrant workers. A deficit is a shortfall in one period; debt is the accumulated total. Use a term only when you are sure of its meaning — a simple accurate word is better than a technical wrong one.',
    'অর্থনৈতিক শব্দের নির্দিষ্ট অর্থ আছে। inflation হলো সামগ্রিক মূল্যবৃদ্ধি, একটি পণ্যের দাম নয়। deficit এক সময়ের ঘাটতি, debt জমে থাকা মোট ঋণ। নিশ্চিত না হলে কারিগরি শব্দের চেয়ে সহজ সঠিক শব্দ ভালো।',
    'The inflation of onion is very high, so the GDP of the people has decreased.',
    'Onion prices have risen sharply, and because food prices are rising generally, inflation is reducing the real incomes of poor households.',
    'The weak sentence misuses both "inflation" (one product) and "GDP" (not a person\'s income). The strong sentence uses each term accurately.',
    'দুর্বল বাক্যে inflation ও GDP দুটিই ভুল অর্থে; শক্তিশালী বাক্যে প্রতিটি শব্দ সঠিক অর্থে।'),
  'Governance Vocabulary': C(
    'Governance vocabulary describes how power is exercised. Accountability means being answerable for decisions; transparency means making information open; decentralisation means transferring authority to local bodies; the rule of law means that laws apply equally to everyone, including officials. Pair each term with a concrete mechanism.',
    'সুশাসনের শব্দভান্ডার ক্ষমতার প্রয়োগ বোঝায়: accountability (জবাবদিহি), transparency (স্বচ্ছতা), decentralisation (স্থানীয় পর্যায়ে ক্ষমতা হস্তান্তর), rule of law (সবার জন্য সমান আইন)। প্রতিটি শব্দের সঙ্গে বাস্তব ব্যবস্থা উল্লেখ করুন।',
    'Good governance is needed for transparency and accountability of everything.',
    'Publishing every public procurement contract online would improve transparency, and allowing citizens to challenge awards before an independent body would strengthen accountability.',
    'The weak sentence uses the terms as slogans. The strong sentence connects each term to a mechanism the reader can picture.',
    'দুর্বল বাক্যে শব্দগুলো স্লোগানের মতো; শক্তিশালী বাক্যে প্রতিটি শব্দ বাস্তব ব্যবস্থার সঙ্গে যুক্ত।'),
  'Editorial Translation': C(
    'Editorial and opinion Bangla is rich in rhetoric (proverbs, emotional adjectives, long chains of clauses). Translate the argument, not the ornament: identify the claim and the reasoning, then express them in formal English sentences of normal length. Keep the writer\'s stance and strength of opinion exactly.',
    'সম্পাদকীয় বাংলায় অলংকার (প্রবাদ, আবেগী বিশেষণ, দীর্ঘ বাক্য) বেশি থাকে। অলংকার নয়, যুক্তি অনুবাদ করুন: দাবি ও যুক্তি চিহ্নিত করে স্বাভাবিক দৈর্ঘ্যের আনুষ্ঠানিক ইংরেজি বাক্যে লিখুন। লেখকের অবস্থান ও জোর হুবহু রাখুন।',
    '(বাজার সিন্ডিকেটের কবলে সাধারণ মানুষের নাভিশ্বাস উঠেছে।) → The breath of common people has gone up to the navel in the clutch of the market syndicate.',
    'Ordinary people are struggling to cope with prices that market syndicates have pushed up.',
    'The literal version copies an idiom that means nothing in English. The strong version keeps the meaning and the criticism of syndicates.',
    'আক্ষরিক অনুবাদ ইংরেজিতে অর্থহীন। শক্তিশালী সংস্করণে অর্থ ও সিন্ডিকেটের সমালোচনা দুটিই রয়েছে।'),
  'Analytical Responses to Data': C(
    'When writing about a table or chart: (1) give an overview of the main trend in one sentence, (2) report two or three key figures with comparisons, (3) offer a cautious explanation, (4) avoid listing every number. Data show what happened; your explanation of why must be hedged unless the source states the cause.',
    'টেবিল বা চার্ট নিয়ে লেখায়: (১) এক বাক্যে মূল প্রবণতা, (২) তুলনাসহ দুই-তিনটি মূল সংখ্যা, (৩) সতর্ক ব্যাখ্যা, (৪) সব সংখ্যা তালিকা করবেন না। কারণ সূত্রে না থাকলে ব্যাখ্যা সতর্কভাবে লিখুন।',
    'In 2019 it was 12, in 2020 it was 9, in 2021 it was 14, in 2022 it was 17 and in 2023 it was 19.',
    'Apart from a fall in 2020, the figure rose steadily, from 12 in 2019 to 19 in 2023. The 2020 drop probably reflects the pandemic, after which growth resumed at a faster rate.',
    'The strong version gives the overall trend, highlights the exception and offers a hedged explanation ("probably").',
    'শক্তিশালী সংস্করণে সামগ্রিক প্রবণতা, ব্যতিক্রম এবং সতর্ক ব্যাখ্যা ("probably") আছে।'),
  'Summarising Official Documents': C(
    'Officers often summarise circulars, notices and reports for others. Identify who is affected, what changes, from when, and what action is required. Keep numbers, dates and conditions exact — these are the parts readers act on — and drop background and legal formulas.',
    'দাপ্তরিক পরিপত্র বা প্রতিবেদনের সারাংশে চিহ্নিত করুন: কারা প্রভাবিত, কী বদলাচ্ছে, কবে থেকে, কী করতে হবে। সংখ্যা, তারিখ ও শর্ত হুবহু রাখুন, পটভূমি ও আইনি আনুষ্ঠানিকতা বাদ দিন।',
    'The circular says many things about loans and also about some new rules from Bangladesh Bank.',
    'From 1 July, banks must classify a loan as overdue if any instalment is unpaid for three months instead of six. Branch managers must update their loan registers before the end of June.',
    'The strong summary states the change, the date, the exact condition and the required action.',
    'শক্তিশালী সারাংশে পরিবর্তন, তারিখ, নির্দিষ্ট শর্ত ও করণীয় আছে।'),
  'Integrated Writing Review': C(
    'Integrated review means using all your skills in one piece: a clear purpose or thesis, organised paragraphs with topic sentences, cohesive links, precise vocabulary, the right register and accurate grammar. Before writing, choose the two skills you most need to show; after writing, check them first, then check your personal error list.',
    'সমন্বিত পর্যালোচনায় সব দক্ষতা একসঙ্গে ব্যবহার করুন: স্পষ্ট উদ্দেশ্য বা থিসিস, টপিক সেন্টেন্সসহ সংগঠিত অনুচ্ছেদ, সংযোগ, নির্ভুল শব্দ, সঠিক রীতি ও ব্যাকরণ। লেখার আগে দুটি দক্ষতা বেছে নিন, পরে সেগুলো আগে যাচাই করুন।',
    'Writing everything at once and checking nothing.',
    'Plan (2 minutes): purpose, three points, target skills "cohesion" and "articles". Write. Check (3 minutes): cohesion links between paragraphs, then every noun for its article, then your personal error list.',
    'A short plan and a targeted check turn practice into improvement, because you look for specific problems instead of rereading vaguely.',
    'ছোট পরিকল্পনা ও নির্দিষ্ট যাচাই অনুশীলনকে উন্নতিতে রূপ দেয়, কারণ আপনি অস্পষ্টভাবে না পড়ে নির্দিষ্ট সমস্যা খোঁজেন।'),

  // ── Months 11–12: exam tracks ──
  'BCS: Passage-Based Grammar': C(
    'BCS Part A tests grammar and usage through tasks based on a passage. Read the instruction for each item carefully: change the voice, change the narration, correct an error, fill a gap. Write the complete transformed sentence, keep the tense and meaning unchanged, and check agreement after every change.',
    'বিসিএস Part A-তে অনুচ্ছেদভিত্তিক ব্যাকরণ ও ব্যবহার যাচাই হয়। প্রতিটি নির্দেশনা মনোযোগ দিয়ে পড়ুন: voice, narration, ভুল সংশোধন, শূন্যস্থান। সম্পূর্ণ বাক্য লিখুন, কাল ও অর্থ অপরিবর্তিত রাখুন, পরিবর্তনের পর agreement যাচাই করুন।',
    'Change the voice: "The committee has approved the budget." → Budget approved.',
    'The budget has been approved by the committee.',
    'The strong answer is a complete sentence, keeps the present perfect tense, and includes the agent because the committee is important here.',
    'শক্তিশালী উত্তর সম্পূর্ণ বাক্য, present perfect কাল বজায় রেখেছে এবং কর্তা গুরুত্বপূর্ণ বলে উল্লেখ করেছে।'),
  'BCS: Topical Analysis': C(
    'BCS essays reward analysis of real issues, not memorised praise. For any topic: define the issue, give its causes, analyse its impact with at least one Bangladeshi example, consider a counter-view, and propose realistic measures. Use only facts you are sure of; describe trends honestly when unsure of exact figures.',
    'বিসিএস রচনায় মুখস্থ প্রশংসা নয়, বাস্তব বিশ্লেষণ মূল্য পায়: বিষয়ের সংজ্ঞা, কারণ, অন্তত একটি বাংলাদেশি উদাহরণসহ প্রভাব, ভিন্নমত, আর বাস্তবসম্মত পদক্ষেপ। নিশ্চিত না হলে নির্দিষ্ট সংখ্যা নয়, প্রবণতা লিখুন।',
    'Digital Bangladesh is a great achievement. Everything is now digital and our country is developing very fast.',
    'Digital services have reduced the time citizens spend obtaining certificates and payments, but the benefits are uneven: rural users with weak connectivity and low digital literacy still depend on intermediaries.',
    'The strong version makes a specific claim, notes a limitation and identifies who benefits less — that is analysis.',
    'শক্তিশালী সংস্করণে নির্দিষ্ট দাবি, সীমাবদ্ধতা এবং কারা কম উপকৃত তা চিহ্নিত — এটিই বিশ্লেষণ।'),
  'Bank: Reports Under Time': C(
    'In bank exams, short reports must be complete within about 20 minutes. Use a fixed skeleton: title, purpose, findings (numbered), conclusion, recommendations (numbered, each with an action). Spend 3 minutes planning, 14 writing and 3 checking figures and grammar. Findings state facts; conclusions say what they mean; recommendations say who should do what.',
    'ব্যাংক পরীক্ষায় সংক্ষিপ্ত প্রতিবেদন প্রায় ২০ মিনিটে শেষ করতে হয়। নির্দিষ্ট কাঠামো: শিরোনাম, উদ্দেশ্য, নম্বরযুক্ত ফলাফল, উপসংহার, নম্বরযুক্ত সুপারিশ। ৩ মিনিট পরিকল্পনা, ১৪ মিনিট লেখা, ৩ মিনিট যাচাই।',
    'A long paragraph with no headings that ends without recommendations.',
    'Purpose: To assess delays at the Mirpur branch. Findings: 1. Average waiting time rose to 40 minutes. 2. Two of five counters were unstaffed at peak hours. Recommendation: 1. Assign two officers to counters from 11 am to 2 pm.',
    'Headings and numbering let the examiner find each required part quickly, and the recommendation is a specific action.',
    'শিরোনাম ও নম্বর পরীক্ষককে প্রতিটি অংশ দ্রুত খুঁজে পেতে সাহায্য করে, আর সুপারিশটি নির্দিষ্ট কাজ।'),
  'Bank: Banking Vocabulary': C(
    'Use banking terms precisely: a non-performing loan is one not repaid as agreed; liquidity is the ability to meet short-term obligations; financial inclusion is access to formal financial services; collateral is security pledged for a loan; the policy rate is the rate the central bank uses to signal monetary policy.',
    'ব্যাংকিং শব্দ সঠিকভাবে ব্যবহার করুন: non-performing loan (খেলাপি ঋণ), liquidity (স্বল্পমেয়াদি দায় মেটানোর সক্ষমতা), financial inclusion (আনুষ্ঠানিক আর্থিক সেবায় প্রবেশাধিকার), collateral (জামানত), policy rate (নীতি সুদহার)।',
    'Banks have liquidity problem because people do not give back loan, this is financial inclusion.',
    'A high level of non-performing loans weakens banks\' liquidity, because money lent out is not returning to be lent again.',
    'The strong version uses each term with its exact meaning and explains the link between them.',
    'শক্তিশালী সংস্করণে প্রতিটি শব্দ সঠিক অর্থে এবং দুটির সম্পর্ক ব্যাখ্যা করা হয়েছে।'),
  'Bank: Customer Letters': C(
    'Customer letters in bank exams test accuracy and judgement. State the purpose first, give exact details (account, dates, amounts), explain the bank\'s position in plain English, and close with a clear next step and contact. Do not promise anything the bank has not approved.',
    'ব্যাংক পরীক্ষার গ্রাহক-চিঠিতে নির্ভুলতা ও বিচারবুদ্ধি যাচাই হয়। প্রথমে উদ্দেশ্য, তারপর নির্দিষ্ট তথ্য (হিসাব, তারিখ, অঙ্ক), সহজ ইংরেজিতে ব্যাংকের অবস্থান, আর শেষে স্পষ্ট পরবর্তী পদক্ষেপ। অননুমোদিত প্রতিশ্রুতি নয়।',
    'We are very sorry. Your loan will surely be approved next time, do not worry.',
    'We regret that we cannot approve your loan application at present because the required trade licence was not attached. Please submit a copy at any branch; we will then review the application within seven working days.',
    'The strong letter explains the reason and next step and avoids a promise the bank cannot make.',
    'শক্তিশালী চিঠিতে কারণ ও পরবর্তী পদক্ষেপ আছে, এমন প্রতিশ্রুতি নেই যা ব্যাংক দিতে পারে না।'),
  'IBA: Concise Argument': C(
    'IBA writing tasks reward clear, concise, well-organised English. Aim for a short introduction with a clear position, two developed reasons, and a one-sentence conclusion. Every sentence must move the argument forward; cut restatements and decorative phrases. Before submitting, check that a reader could state your position after reading only your first sentence.',
    'আইবিএ লেখায় স্পষ্ট, সংক্ষিপ্ত ও সংগঠিত ইংরেজি মূল্য পায়। ছোট ভূমিকায় স্পষ্ট অবস্থান, দুটি বিস্তারিত কারণ এবং এক বাক্যের উপসংহার। প্রতিটি বাক্য যুক্তিকে এগিয়ে নেবে; পুনরাবৃত্তি ও অলংকার বাদ দিন।',
    'In today\'s modern world of globalisation, it is a matter of great debate whether or not...',
    'Universities should require internships, because work experience helps students connect theory to practice and makes them more employable.',
    'The weak opening uses words without saying anything. The strong opening states the position and both reasons in one sentence.',
    'দুর্বল সূচনায় শব্দ আছে, বক্তব্য নেই। শক্তিশালী সূচনায় এক বাক্যে অবস্থান ও দুটি কারণ।'),
  'IBA: Letters and Reports': C(
    'Short formal pieces under time pressure need a fixed format you do not have to think about: for letters, sender details, date, recipient, subject, salutation, purpose paragraph, details, request, closing; for reports, purpose, findings, recommendations. Spend your thinking time on content, not layout.',
    'সময়ের চাপে ছোট আনুষ্ঠানিক লেখায় একটি নির্দিষ্ট কাঠামো মুখস্থ রাখুন: চিঠিতে প্রেরক, তারিখ, প্রাপক, বিষয়, সম্ভাষণ, উদ্দেশ্য, বিস্তারিত, অনুরোধ, সমাপ্তি; প্রতিবেদনে উদ্দেশ্য, ফলাফল, সুপারিশ। চিন্তার সময় বিষয়বস্তুতে দিন।',
    'Letter with no subject line, the request hidden in the last paragraph.',
    'Subject: Request for extension of the project deadline. I am writing to request a one-week extension, to 20 May, for the market survey project.',
    'The subject line and first sentence give the purpose immediately, which is what a time-pressed reader needs.',
    'বিষয় ও প্রথম বাক্যেই উদ্দেশ্য স্পষ্ট, যা ব্যস্ত পাঠকের দরকার।'),
  'IBA: Evaluating Arguments': C(
    'To evaluate an argument: (1) find the conclusion, (2) find the evidence, (3) name the assumption that links them, (4) say what evidence would strengthen or weaken it. Write the evaluation in calm, precise sentences: "The argument assumes that …", "This would be weakened if …".',
    'যুক্তি মূল্যায়নে: (১) সিদ্ধান্ত খুঁজুন, (২) প্রমাণ খুঁজুন, (৩) দুটিকে যুক্ত করা অনুচ্চারিত অনুমান চিহ্নিত করুন, (৪) কোন তথ্য যুক্তিকে শক্তিশালী বা দুর্বল করবে তা বলুন। শান্ত ও নির্দিষ্ট বাক্যে লিখুন।',
    'The argument is wrong because it is not good.',
    'The argument assumes that the rise in sales was caused by the advertising campaign. This would be weakened if competitors had raised prices during the same period.',
    'The strong evaluation names the assumption and a specific fact that would weaken it.',
    'শক্তিশালী মূল্যায়নে অনুমান এবং কোন তথ্য যুক্তিকে দুর্বল করবে তা নির্দিষ্টভাবে বলা হয়েছে।'),
  'Exam Strategy: Time Allocation': C(
    'Divide exam time in proportion to marks, and keep a few minutes at the end for checking. Write the planned finishing time for each question at the top of your script. If a question runs over, move on: an incomplete answer to the last question usually costs more marks than a slightly shorter answer elsewhere.',
    'নম্বরের অনুপাতে সময় ভাগ করুন এবং শেষে যাচাইয়ের জন্য কয়েক মিনিট রাখুন। প্রতিটি প্রশ্ন কখন শেষ করবেন তা শুরুতে লিখে নিন। সময় পেরোলে পরের প্রশ্নে যান: শেষ প্রশ্ন অসম্পূর্ণ থাকলে সাধারণত বেশি নম্বর হারায়।',
    'Spending half the exam on the first essay and leaving the last question blank.',
    'For a 100-mark, 120-minute section: 40-mark essay → 45 minutes; 30-mark letter → 33 minutes; 30-mark comprehension → 32 minutes; 10 minutes for checking.',
    'Time follows marks, and checking time is planned instead of hoped for.',
    'নম্বর অনুযায়ী সময়, আর যাচাইয়ের সময় আগেই পরিকল্পিত।'),
  'Exam Strategy: Error Checklist': C(
    'Your personal error list (from the Error Log) is your best proofreading tool. Before an exam, write your top five error types on rough paper. When checking, search for one error type at a time — for example, look only at verbs for agreement, then only at nouns for articles — instead of rereading generally.',
    'আপনার ব্যক্তিগত ভুলের তালিকা (Error Log) সবচেয়ে কার্যকর প্রুফরিডিং হাতিয়ার। পরীক্ষার আগে শীর্ষ পাঁচটি ভুলের ধরন রাফ কাগজে লিখুন। যাচাইয়ের সময় একবারে একটি ধরন খুঁজুন: প্রথমে শুধু verb, তারপর শুধু article।',
    'Reading the whole answer once quickly and finding nothing.',
    'Check 1: every verb — does it agree with its subject? Check 2: every singular countable noun — does it have a/an/the? Check 3: every long sentence — is it a run-on?',
    'Targeted searches find errors that general rereading misses, because the eye stops reading for meaning and looks for one pattern.',
    'নির্দিষ্ট অনুসন্ধানে সেই ভুল ধরা পড়ে যা সাধারণ পুনর্পাঠে এড়িয়ে যায়।'),
  'Exam Strategy: Answering the Question Asked': C(
    'Many answers lose marks because they answer a different question. Underline the task word (discuss, evaluate, compare, suggest), the topic and the limits (in Bangladesh, in 150 words). Then check that your thesis or first sentence answers exactly that task. "Evaluate" needs a judgement; "suggest" needs proposals.',
    'অনেক উত্তর ভিন্ন প্রশ্নের উত্তর দেওয়ায় নম্বর হারায়। task word (discuss, evaluate, compare, suggest), বিষয় ও সীমা (in Bangladesh, in 150 words) দাগ দিন। থিসিস বা প্রথম বাক্য ঠিক সেই কাজের উত্তর দিচ্ছে কিনা দেখুন।',
    'Question: "Evaluate the impact of the Padma Bridge on the south-west." Answer: a history of how the bridge was built.',
    'The Padma Bridge has substantially reduced travel time between Dhaka and the south-west, but its long-term economic impact will depend on whether industries and services follow the improved connectivity.',
    'The question asks for an evaluation of impact, so the strong answer makes a judgement about impact rather than describing construction.',
    'প্রশ্নে প্রভাবের মূল্যায়ন চাওয়া হয়েছে, তাই শক্তিশালী উত্তর নির্মাণের ইতিহাস নয়, প্রভাব নিয়ে বিচার করে।'),
}
