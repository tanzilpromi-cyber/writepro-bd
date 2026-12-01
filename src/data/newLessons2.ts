// Lessons added in M2 to cover topics the specification lists for Phases 1, 2 and 5 that had no
// lesson of their own: capitals and end punctuation, singular/plural nouns, determiners,
// adjectives vs adverbs, adverbial clauses, appositives, sentence combining, and four
// critical-reading skills.
import type { Lesson } from '../types'
import { bi, ex, fix, mcq, task } from './helpers'

const mk = (M: string) => (n: number, l: Omit<Lesson, 'id' | 'moduleId'>): Lesson => ({ id: `${M}-l${String(n).padStart(2, '0')}`, moduleId: M, ...l })
const L1 = mk('m1'), L2 = mk('m2'), L10 = mk('m10')

export const M1_ADDITIONS_2: Lesson[] = [
  L1(23, {
    title: 'Capital Letters and End Punctuation', titleBn: 'বড় হাতের অক্ষর ও বাক্যের শেষ চিহ্ন', level: 1, minutes: 15,
    objectives: ['Start every sentence with a capital letter and end it with a full stop, question mark or exclamation mark.', 'Use capitals for the pronoun "I" and for names of people, places, languages, days and months.', 'Avoid capitals in the middle of a sentence for ordinary nouns.'],
    explain: [
      bi('Bangla has no capital letters, so English capitals are easy to forget. Use a capital letter for: the first word of every sentence; the pronoun "I"; names of people (Rahim), places (Dhaka, Bangladesh), languages and nationalities (English, Bangla, Bangladeshi), days and months (Monday, July), and organisations (Bangladesh Bank). Ordinary nouns such as "teacher", "river" or "bank" stay small unless they begin a sentence or are part of a name.', 'বাংলায় বড় হাতের অক্ষর নেই, তাই এটি সহজে ভুল হয়। বাক্যের প্রথম শব্দ, "I", মানুষ ও স্থানের নাম, ভাষা ও জাতীয়তা, দিন ও মাস এবং প্রতিষ্ঠানের নাম বড় হাতের অক্ষরে শুরু হয়। teacher, river, bank-এর মতো সাধারণ noun ছোট হাতের অক্ষরে লেখা হয়, যদি না তা বাক্যের শুরুতে বা নামের অংশ হয়।'),
      bi('Every sentence needs an end mark. A statement ends with a full stop (.), a direct question with a question mark (?), and a strong feeling or command with an exclamation mark (!), which formal writing rarely needs. Do not use the Bangla dari (।) in English, and do not join two sentences with only a comma: "I went to the bank, it was closed" needs a full stop: "I went to the bank. It was closed."', 'প্রতিটি বাক্যের শেষে চিহ্ন লাগে: বিবৃতিতে full stop (.), প্রশ্নে question mark (?)। ইংরেজিতে দাঁড়ি (।) ব্যবহার করবেন না, আর শুধু comma দিয়ে দুটি বাক্য জুড়বেন না।'),
    ],
    examples: [
      ex('my uncle lives in sylhet and works for sonali bank.', 'My uncle lives in Sylhet and works for Sonali Bank.', 'Capitals for the first word, the place name and the bank\'s name.', 'বাক্যের শুরু, স্থানের নাম ও ব্যাংকের নামে বড় হাতের অক্ষর।'),
      ex('Where is the post office।', 'Where is the post office?', 'A direct question ends with a question mark, never a dari.', 'প্রশ্নের শেষে question mark; দাঁড়ি নয়।'),
    ],
    mistakes: [
      ex('Our Teacher gave us a Test on monday.', 'Our teacher gave us a test on Monday.', '"Teacher" and "test" are ordinary nouns; "Monday" is a day and needs a capital.', 'teacher ও test সাধারণ noun; Monday দিনের নাম, তাই বড় হাতের অক্ষর।'),
    ],
    guided: [
      mcq('Which sentence is capitalised correctly?', ['i study english every day.', 'I study English every day.', 'I Study English Every Day.', 'I study english every Day.'], 1, '"I" and the language name "English" take capitals; ordinary words do not.', '"I" ও ভাষার নাম "English" বড় হাতের অক্ষরে; সাধারণ শব্দ নয়।', 'capital'),
      fix('Correct the capitals and the end mark.', 'we visited cox\'s bazar in december', ['We visited Cox\'s Bazar in December.'], 'Capital for the first word, the place name and the month; a full stop at the end.', 'প্রথম শব্দ, স্থানের নাম ও মাসে বড় হাতের অক্ষর; শেষে full stop।', 'capital'),
    ],
    independent: [task('Write five sentences about a trip you took: say where you went, when, with whom and what you saw. Check every capital and end mark.', 'Last December, my family and I went to Sylhet. We travelled by train from Dhaka. On Friday we visited a tea garden. My sister asked, "Can we stay longer?" We returned home on Sunday evening.')],
    test: [
      mcq('Which word should NOT start with a capital in the middle of a sentence?', ['Bangladesh', 'Friday', 'government', 'English'], 2, '"Government" is an ordinary noun here; the others are names of a country, a day and a language.', '"government" এখানে সাধারণ noun; বাকিগুলো দেশ, দিন ও ভাষার নাম।', 'capital'),
      mcq('How should "Did you finish the report" end?', ['with a full stop', 'with a question mark', 'with a comma', 'with a dari'], 1, 'It is a direct question, so it ends with a question mark.', 'এটি সরাসরি প্রশ্ন, তাই question mark।', 'capital'),
      fix('Correct the sentence.', 'my brother and i work in chattogram', ['My brother and I work in Chattogram.'], 'Capital "My" (first word), "I" (pronoun) and "Chattogram" (place); full stop at the end.', '"My", "I" ও "Chattogram" বড় হাতের অক্ষরে; শেষে full stop।', 'capital'),
    ],
  }),
  L1(24, {
    title: 'Adverbial Clauses', titleBn: 'ক্রিয়াবিশেষণমূলক খণ্ডবাক্য', level: 2, minutes: 20,
    objectives: ['Use adverbial clauses of time, reason, contrast, condition and purpose.', 'Punctuate them correctly at the start or end of a sentence.', 'Avoid doubling linkers such as "although … but" and "because … so".'],
    explain: [
      bi('An adverbial clause is a dependent clause that tells us when, why, how, under what condition or despite what the main action happens. It begins with a subordinator: time (when, while, before, after, until, as soon as), reason (because, since, as), contrast (although, though, even though, whereas), condition (if, unless, provided that) and purpose (so that). Example: "Because the river rose, the road was closed."', 'adverbial clause মূল কাজটি কখন, কেন, কোন শর্তে বা কী সত্ত্বেও ঘটে তা জানায়। এটি subordinator দিয়ে শুরু হয়: সময় (when, before, after), কারণ (because, since), বৈপরীত্য (although, whereas), শর্ত (if, unless), উদ্দেশ্য (so that)।'),
      bi('Position and punctuation: if the adverbial clause comes first, put a comma after it ("When the bank opened, customers rushed in."). If it comes after the main clause, usually no comma ("Customers rushed in when the bank opened."). Use only one linker for one relationship: Bangla pairs like যদিও…তবুও and যেহেতু…সেহেতু become one word in English: "Although it was late, he continued" — never "Although it was late, but he continued".', 'adverbial clause আগে এলে পরে comma, পরে এলে সাধারণত comma নয়। একটি সম্পর্কের জন্য একটিই linker: যদিও…তবুও ইংরেজিতে শুধু "although"; "although … but" একসঙ্গে নয়।'),
    ],
    examples: [
      ex(null, 'Unless the drains are cleaned, the streets will flood again.', '"Unless" means "if not" and introduces a condition; the clause comes first, so a comma follows it.', '"unless" মানে "যদি না"; clause আগে বলে পরে comma।'),
      ex(null, 'The ministry extended the deadline so that rural applicants could apply.', '"So that" introduces purpose; it follows the main clause, so no comma.', '"so that" উদ্দেশ্য বোঝায়; মূল clause-এর পরে বলে comma নেই।'),
    ],
    mistakes: [
      ex('Because the price was high, so we did not buy it.', 'Because the price was high, we did not buy it.', 'Use "because" or "so", not both: one relationship, one linker.', 'because বা so — যেকোনো একটি; দুটি একসঙ্গে নয়।'),
    ],
    guided: [
      mcq('Choose the clause of contrast: "___ the factory paid well, many workers left."', ['Because', 'Although', 'So that', 'Unless'], 1, 'Paying well and workers leaving are in contrast, so "Although".', 'ভালো বেতন ও কর্মী চলে যাওয়া বিপরীত বিষয়, তাই "Although"।', 'adverbial'),
      fix('Correct the sentence.', 'Although he studied hard, but he failed the test.', ['Although he studied hard, he failed the test.', 'He studied hard, but he failed the test.'], 'Keep only one contrast linker: "although" or "but".', 'বৈপরীত্যের একটি linker রাখুন: although অথবা but।', 'adverbial'),
      mcq('Which is punctuated correctly?', ['When the rain stopped we went out.', 'When the rain stopped, we went out.', 'When, the rain stopped we went out.', 'We went out, when the rain stopped.'], 1, 'An adverbial clause at the start is followed by a comma.', 'শুরুতে adverbial clause থাকলে পরে comma বসে।', 'adverbial'),
    ],
    independent: [task('Write four sentences about your daily study routine using a time clause, a reason clause, a contrast clause and a condition clause.', 'Before I start work, I review my vocabulary cards. I study in the morning because the house is quiet then. Although I am often tired in the evening, I write for fifteen minutes. If I miss a day, I study for longer at the weekend.')],
    test: [
      mcq('"___ you submit the form today, your application will not be processed." Choose the best word.', ['Unless', 'Because', 'Although', 'While'], 0, '"Unless" = "if … not": the application will not be processed if you do not submit the form.', '"Unless" = "যদি না": ফর্ম জমা না দিলে আবেদন প্রক্রিয়া হবে না।', 'adverbial'),
      mcq('Which sentence states a purpose?', ['She saved money because prices rose.', 'She saved money so that she could buy a laptop.', 'She saved money although her salary was low.', 'She saved money when she got a job.'], 1, '"So that" introduces the purpose of the action.', '"so that" কাজের উদ্দেশ্য বোঝায়।', 'adverbial'),
      fix('Correct the sentence.', 'Since the shop was closed so we went home.', ['Since the shop was closed, we went home.', 'The shop was closed, so we went home.'], 'Use "since" or "so", not both; a fronted clause takes a comma.', 'since বা so — একটি; শুরুতে clause থাকলে comma।', 'adverbial'),
    ],
  }),
  L1(25, {
    title: 'Appositives', titleBn: 'সমার্থক পরিচায়ক বাক্যাংশ (Appositive)', level: 3, minutes: 15,
    objectives: ['Use an appositive to identify or explain a noun in the same sentence.', 'Punctuate non-essential appositives with commas.', 'Combine two short sentences into one with an appositive.'],
    explain: [
      bi('An appositive is a noun phrase placed next to another noun to identify or describe it: "Dhaka, the capital of Bangladesh, is one of the most crowded cities in the world." The appositive "the capital of Bangladesh" renames Dhaka. Appositives let you add information without starting a new sentence, which makes writing more concise: "Rokeya Sakhawat Hossain was a writer. She campaigned for women\'s education." → "Rokeya Sakhawat Hossain, a writer, campaigned for women\'s education."', 'appositive হলো একটি noun phrase যা পাশের noun-কে পরিচয় করিয়ে দেয় বা ব্যাখ্যা করে। এতে নতুন বাক্য শুরু না করেই তথ্য যোগ করা যায়, লেখা সংক্ষিপ্ত হয়।'),
      bi('Punctuation: if the appositive is extra information (the noun is already clear), put commas on both sides: "My manager, Ms Akter, approved the leave." If the appositive is needed to identify which one you mean, use no commas: "The writer Humayun Ahmed wrote many novels." A common error is forgetting the second comma when the appositive is in the middle of the sentence.', 'appositive অতিরিক্ত তথ্য হলে দুই পাশে comma; কোনটির কথা বলছি তা চিহ্নিত করতে প্রয়োজন হলে comma নেই। বাক্যের মাঝে থাকলে দ্বিতীয় comma ভুলে যাওয়া সাধারণ ভুল।'),
    ],
    examples: [
      ex('The Padma Bridge is a major project. It connects the south-west with Dhaka.', 'The Padma Bridge, a major infrastructure project, connects the south-west with Dhaka.', 'The second sentence becomes an appositive inside the first.', 'দ্বিতীয় বাক্যটি প্রথম বাক্যের ভেতরে appositive হয়েছে।'),
    ],
    mistakes: [
      ex('Mr Karim, our branch manager approved the loan.', 'Mr Karim, our branch manager, approved the loan.', 'An appositive in the middle of a sentence needs a comma on both sides.', 'বাক্যের মাঝে appositive-এর দুই পাশেই comma লাগে।'),
    ],
    guided: [
      mcq('Which sentence uses an appositive correctly?', ['Sylhet, a city famous for tea gardens attracts many tourists.', 'Sylhet, a city famous for tea gardens, attracts many tourists.', 'Sylhet a city, famous for tea gardens attracts many tourists.', 'Sylhet, is a city famous for tea gardens, attracts many tourists.'], 1, 'The appositive "a city famous for tea gardens" is enclosed by commas.', 'appositive-টি দুই পাশে comma দিয়ে ঘেরা।', 'appositive'),
      fix('Combine using an appositive.', 'Nasrin is our team leader. She presented the report.', ['Nasrin, our team leader, presented the report.', 'Our team leader, Nasrin, presented the report.'], 'Turn "She is our team leader" into the appositive "our team leader".', '"our team leader" appositive হিসেবে বসেছে।', 'appositive'),
    ],
    independent: [task('Write three sentences about people or places you know, each with an appositive.', 'My father, a retired schoolteacher, still tutors students in our village. Rajshahi, a city known for mangoes, is clean and green. Our neighbour, an engineer at a power plant, helped us fix the wiring.')],
    test: [
      mcq('In "Bangladesh Bank, the central bank of the country, sets the policy rate," the appositive is…', ['Bangladesh Bank', 'the central bank of the country', 'sets the policy rate', 'the policy rate'], 1, 'It renames "Bangladesh Bank".', 'এটি "Bangladesh Bank"-কে পুনরায় পরিচয় করায়।', 'appositive'),
      fix('Add the missing comma.', 'Dr Rahman, the chief guest spoke about climate change.', ['Dr Rahman, the chief guest, spoke about climate change.'], 'The appositive needs a closing comma.', 'appositive শেষ হলে comma লাগে।', 'appositive'),
      mcq('Which needs NO commas?', ['My sister, a doctor, works in Khulna.', 'The poet Jibanananda Das wrote about rural Bengal.', 'Our principal, Mr Islam, retired.', 'Rangpur, a northern district, grows potatoes.'], 1, 'Here the name identifies which poet, so the appositive is essential and takes no commas.', 'এখানে নামটি কোন কবি তা চিহ্নিত করে, তাই comma নেই।', 'appositive'),
    ],
  }),
  L1(26, {
    title: 'Sentence Combining', titleBn: 'বাক্য সংযোজন', level: 2, minutes: 20,
    objectives: ['Combine short related sentences with coordination, subordination, relative clauses, participles and appositives.', 'Choose the combining method that shows the real relationship between ideas.', 'Avoid over-long sentences that hide the main point.'],
    explain: [
      bi('Writers combine sentences to show how ideas relate and to avoid choppy writing. There are five main tools: (1) coordination with and, but, so, or ("Prices rose, so families cut spending."); (2) subordination with because, although, when, if ("Because prices rose, families cut spending."); (3) a relative clause ("Families who rely on daily wages cut spending."); (4) a participial phrase ("Facing higher prices, families cut spending."); (5) an appositive ("Rice, the staple food, became more expensive.").', 'বাক্য সংযোজনের পাঁচটি উপায়: (১) and/but/so দিয়ে, (২) because/although/when দিয়ে, (৩) relative clause, (৪) participial phrase, (৫) appositive। লক্ষ্য হলো ভাবনার সম্পর্ক দেখানো ও খণ্ডিত লেখা এড়ানো।'),
      bi('Choose the method by the relationship: reason or condition → subordination; equal ideas → coordination; extra detail about a noun → relative clause or appositive; an action happening at the same time → participial phrase. Combining is not about length: two clear sentences are better than one 45-word sentence. After combining, check that the main idea is in the main clause.', 'সম্পর্ক অনুযায়ী উপায় বাছুন: কারণ/শর্ত → subordination; সমান গুরুত্বের ভাবনা → coordination; noun সম্পর্কে অতিরিক্ত তথ্য → relative clause বা appositive। লক্ষ্য দৈর্ঘ্য নয়; দুটি স্পষ্ট বাক্য একটি ৪৫ শব্দের বাক্যের চেয়ে ভালো।'),
    ],
    examples: [
      ex('The road was repaired. It was repaired last month. Traffic is faster now.', 'Since the road was repaired last month, traffic has been faster.', 'Three choppy sentences become one sentence showing cause and effect.', 'তিনটি ছোট বাক্য একটি কার্যকারণ বাক্যে পরিণত হয়েছে।'),
      ex('The bank opened a new branch. The branch is in Gazipur. It serves garment workers.', 'The bank opened a new branch in Gazipur that serves garment workers.', 'The place becomes a phrase and the purpose a relative clause.', 'স্থান phrase হয়েছে এবং কাজটি relative clause।'),
    ],
    mistakes: [
      ex('The exam was hard and many students failed and the board reviewed the questions and changed the marking.', 'Because the exam was hard, many students failed. The board therefore reviewed the questions and changed the marking.', 'Joining everything with "and" hides the logic; subordination and a new sentence show cause and result.', 'সবকিছু "and" দিয়ে জুড়লে যুক্তি হারায়; কারণ ও ফল স্পষ্ট করুন।'),
    ],
    guided: [
      mcq('Best combination: "The minister visited the hospital. The hospital had no oxygen supply."', ['The minister visited the hospital and the hospital had no oxygen supply.', 'The minister visited the hospital, which had no oxygen supply.', 'The minister visited the hospital, it had no oxygen supply.', 'The minister, the hospital, had no oxygen supply.'], 1, 'A relative clause adds the detail about the hospital in one smooth sentence.', 'relative clause দিয়ে হাসপাতাল সম্পর্কে তথ্য যোগ হয়েছে।', 'combining'),
      fix('Combine into one sentence beginning with "Although".', 'The scheme was popular. It ran out of funds.', ['Although the scheme was popular, it ran out of funds.'], 'The two ideas contrast, so subordinate one with "although".', 'দুটি ভাবনা বিপরীত, তাই "although" দিয়ে যুক্ত।', 'combining'),
    ],
    independent: [task('Combine each set into one clear sentence: (a) The farmer used solar pumps. His costs fell. (b) Mina is a nurse. She works in Barishal. (c) The storm hit the coast. Thousands moved to shelters.', '(a) Because the farmer used solar pumps, his costs fell. (b) Mina, a nurse, works in Barishal. (c) When the storm hit the coast, thousands moved to shelters.')],
    test: [
      mcq('Which method shows a reason?', ['Rice is our staple, and wheat is also eaten.', 'Because rice is our staple, its price affects everyone.', 'Rice, our staple, is grown everywhere.', 'Rice which is cheap is popular.'], 1, '"Because" introduces a reason.', '"because" কারণ বোঝায়।', 'combining'),
      fix('Combine using a participial phrase.', 'She noticed the error. She corrected the report.', ['Noticing the error, she corrected the report.', 'After noticing the error, she corrected the report.'], 'The first action becomes a participial phrase with the same subject.', 'প্রথম কাজটি একই subject-সহ participial phrase হয়েছে।', 'combining'),
      mcq('What is wrong with a 50-word sentence joined by five "and"s?', ['Nothing; long sentences are advanced', 'It hides the relationships between ideas', 'It is always a fragment', 'It has no verb'], 1, 'Stringing clauses with "and" gives every idea equal weight and hides cause, contrast and condition.', '"and" দিয়ে জুড়লে কারণ, বৈপরীত্য ও শর্ত লুকিয়ে যায়।', 'combining'),
    ],
  }),
]

export const M2_ADDITIONS: Lesson[] = [
  L2(14, {
    title: 'Singular and Plural Nouns', titleBn: 'একবচন ও বহুবচন বিশেষ্য', level: 1, minutes: 15,
    objectives: ['Form regular and irregular plurals correctly.', 'Use plural nouns after numbers and quantity words, even though Bangla often does not.', 'Know nouns that have no plural or are always plural.'],
    explain: [
      bi('Most nouns add -s (book → books) or -es after s, x, ch, sh (bus → buses, box → boxes, church → churches). Consonant + y becomes -ies (city → cities), but vowel + y just adds -s (day → days). Common irregular plurals: man → men, woman → women, child → children, person → people, foot → feet, tooth → teeth. "People" is already plural: write "people are", never "peoples are" for a group of persons.', 'অধিকাংশ noun-এ -s যোগ হয়; s, x, ch, sh-এর পরে -es। ব্যঞ্জন + y হলে -ies (city → cities)। অনিয়মিত: man → men, child → children, person → people। "people" নিজেই বহুবচন।'),
      bi('The main Bangladeshi error: in Bangla we say "দুইটা বই" or "অনেক ছাত্র" without a plural ending, so learners write "two book" or "many student". In English, a countable noun after a number above one, or after many, several, few or these, must be plural: "two books", "many students". Some nouns are uncountable and never take -s (information, advice, equipment), and a few are always plural (trousers, scissors, police).', 'বাংলায় "দুইটা বই" বা "অনেক ছাত্র" বলি, তাই অনেকে "two book" লেখেন। ইংরেজিতে এক-এর বেশি সংখ্যা বা many, several, these-এর পরে গণনাযোগ্য noun বহুবচন হয়: "two books", "many students"।'),
    ],
    examples: [
      ex('Three child were waiting at the bus stop.', 'Three children were waiting at the bus stop.', '"Child" has the irregular plural "children".', '"child"-এর বহুবচন "children"।'),
      ex('Many city in Asia are growing fast.', 'Many cities in Asia are growing fast.', 'After "many", a countable noun is plural; city → cities.', '"many"-এর পরে বহুবচন; city → cities।'),
    ],
    mistakes: [
      ex('There are many good teacher in our school.', 'There are many good teachers in our school.', '"Many" needs a plural noun.', '"many"-এর পরে বহুবচন noun।'),
    ],
    guided: [
      mcq('Choose the correct plural of "family":', ['familys', 'families', 'familyes', 'family'], 1, 'Consonant + y → -ies.', 'ব্যঞ্জন + y → -ies।', 'plural'),
      fix('Correct the sentence.', 'Five woman applied for the job.', ['Five women applied for the job.'], '"Woman" has the irregular plural "women".', '"woman"-এর বহুবচন "women"।', 'plural'),
    ],
    independent: [task('Write five sentences about your neighbourhood using a number or "many" before a plural noun in each, including at least two irregular plurals.', 'There are three schools near our house. Many children walk to school. Two men sell fruit at the corner. Several families keep chickens. Our street has four shops and two mosques.')],
    test: [
      mcq('Which is correct?', ['two box', 'two boxs', 'two boxes', 'two boxies'], 2, 'After x, add -es.', 'x-এর পরে -es।', 'plural'),
      fix('Correct the sentence.', 'Several student failed the test.', ['Several students failed the test.'], '"Several" is followed by a plural countable noun.', '"several"-এর পরে বহুবচন noun।', 'plural'),
      mcq('"The ___ were happy with the new bus service."', ['peoples', 'people', 'person', 'peoples\''], 1, '"People" is the plural of "person"; no -s.', '"people" হলো "person"-এর বহুবচন; -s লাগে না।', 'plural'),
    ],
  }),
  L2(15, {
    title: 'Determiners and Quantifiers', titleBn: 'নির্ধারক ও পরিমাণবাচক শব্দ', level: 1, minutes: 20,
    objectives: ['Use this/that/these/those with the right number.', 'Choose many/much, few/little, each/every, some/any correctly.', 'Place only one determiner before a noun in most cases.'],
    explain: [
      bi('Determiners come before a noun and tell us which one or how much: articles (a, an, the), demonstratives (this, that, these, those), possessives (my, our, their), and quantifiers (some, any, many, much, few, little, each, every). They must match the noun: this book / these books; many students (countable) / much time (uncountable); a few friends (countable) / a little money (uncountable).', 'determiner noun-এর আগে বসে এবং কোনটি বা কতটা তা বোঝায়: a/an/the, this/these, my/our, some/many/much। noun-এর সঙ্গে মিল থাকতে হবে: this book, these books; many (গণনাযোগ্য), much (অগণনীয়)।'),
      bi('Useful rules: "each" and "every" take a singular noun and verb ("Every student has a book"). "Some" is used in positive sentences, "any" in questions and negatives ("We have some time." / "Do you have any questions?"). "Few" means not many (negative feeling); "a few" means some (positive). Do not stack determiners: write "my book" or "the book", never "the my book" — a direct copy of Bangla "আমার এই বইটা" patterns.', '"each" ও "every"-এর পরে একবচন noun ও verb। ইতিবাচক বাক্যে some, প্রশ্ন ও নেতিবাচকে any। "few" = প্রায় নেই; "a few" = কিছু। দুটি determiner একসঙ্গে নয়: "the my book" ভুল।'),
    ],
    examples: [
      ex('These information is useful.', 'This information is useful.', '"Information" is uncountable and singular, so "this", not "these".', '"information" অগণনীয় ও একবচন, তাই "this"।'),
      ex(null, 'Few applicants passed, but a few of them scored very highly.', '"Few" stresses how small the number is; "a few" means a small but real number.', '"few" সংখ্যার স্বল্পতা বোঝায়; "a few" মানে কয়েকজন।'),
    ],
    mistakes: [
      ex('Every students must bring their admit card.', 'Every student must bring their admit card.', '"Every" is followed by a singular noun.', '"every"-এর পরে একবচন noun।'),
    ],
    guided: [
      mcq('Choose: "We do not have ___ time left."', ['many', 'much', 'few', 'a few'], 1, '"Time" here is uncountable; in a negative sentence "much" fits.', 'এখানে "time" অগণনীয়; নেতিবাচকে "much"।', 'determiner'),
      mcq('Choose: "Are there ___ questions?"', ['some', 'any', 'much', 'a little'], 1, 'In questions, "any" is the usual choice.', 'প্রশ্নে সাধারণত "any"।', 'determiner'),
      fix('Correct the sentence.', 'Those book is mine.', ['That book is mine.', 'Those books are mine.'], '"Those" is plural; with a singular noun use "that", or make everything plural.', '"those" বহুবচন; একবচনে "that"।', 'determiner'),
    ],
    independent: [task('Write five sentences about your study materials using this/these, many/much, a few/a little and each/every correctly.', 'This dictionary is very useful. These notes are from last year. I do not have much time on weekdays. I learn a few new words every day. Each chapter ends with a short test.')],
    test: [
      mcq('Choose: "She has ___ friends in Dhaka, so she rarely feels lonely."', ['few', 'a few', 'little', 'much'], 1, '"A few" (some) fits the positive meaning.', 'ইতিবাচক অর্থে "a few" (কয়েকজন)।', 'determiner'),
      fix('Correct the sentence.', 'Each of the student has a laptop.', ['Each of the students has a laptop.'], '"Each of the" is followed by a plural noun, but the verb stays singular.', '"each of the"-এর পরে বহুবচন noun, কিন্তু verb একবচন।', 'determiner'),
      mcq('Which is correct?', ['the my report', 'my the report', 'my report', 'a my report'], 2, 'Use one determiner: a possessive replaces the article.', 'একটি determiner যথেষ্ট; possessive থাকলে article লাগে না।', 'determiner'),
    ],
  }),
  L2(16, {
    title: 'Adjectives and Adverbs', titleBn: 'বিশেষণ ও ক্রিয়াবিশেষণ', level: 1, minutes: 20,
    objectives: ['Use adjectives to describe nouns and adverbs to describe verbs, adjectives and other adverbs.', 'Form adverbs with -ly and know irregular forms (good → well, fast → fast).', 'Place adjectives before nouns and after linking verbs.'],
    explain: [
      bi('An adjective describes a noun: "a careful driver", "the road is narrow". An adverb describes a verb, an adjective or another adverb: "she drives carefully", "extremely narrow", "very quickly". Many adverbs are formed by adding -ly to an adjective (careful → carefully, quick → quickly, easy → easily). Some are irregular: good → well, fast → fast, hard → hard ("He works hard"; "hardly" means "almost not").', 'adjective noun-কে বর্ণনা করে; adverb verb, adjective বা অন্য adverb-কে বর্ণনা করে। অনেক adverb তৈরি হয় -ly যোগ করে (careful → carefully)। অনিয়মিত: good → well, fast → fast, hard → hard ("hardly" মানে প্রায় না)।'),
      bi('After linking verbs (be, seem, look, feel, become), use an adjective, not an adverb, because it describes the subject: "The food tastes good", "She looks tired". In Bangla one word often works as both (ভালো = good/well), so learners write "He speaks English very good." In English: "He speaks English very well" (adverb describing "speaks") but "His English is very good" (adjective after "is").', 'be, seem, look, feel-এর পরে adjective বসে, কারণ এটি subject-কে বর্ণনা করে: "She looks tired"। বাংলায় "ভালো" দুই অর্থে চলে, তাই ভুল হয়: "He speaks English very well" (adverb), কিন্তু "His English is very good" (adjective)।'),
    ],
    examples: [
      ex('The workers finished the job quick.', 'The workers finished the job quickly.', '"Quickly" describes how they finished (a verb), so it is an adverb.', 'কীভাবে শেষ করল (verb), তাই adverb "quickly"।'),
      ex('She sings very good.', 'She sings very well.', '"Well" is the adverb of "good".', '"good"-এর adverb রূপ "well"।'),
    ],
    mistakes: [
      ex('I feel badly about the delay.', 'I feel bad about the delay.', 'After the linking verb "feel", use the adjective "bad".', 'linking verb "feel"-এর পরে adjective "bad"।'),
    ],
    guided: [
      mcq('Choose: "The new bridge is ___ strong."', ['remarkable', 'remarkably', 'remark', 'remarking'], 1, 'An adverb describes the adjective "strong".', 'adjective "strong"-কে বর্ণনা করে adverb।', 'adjadv'),
      mcq('Choose: "The soup smells ___."', ['deliciously', 'delicious', 'delicacy', 'deliciousness'], 1, '"Smells" is a linking verb here, so use an adjective.', 'এখানে "smells" linking verb, তাই adjective।', 'adjadv'),
    ],
    independent: [task('Write five sentences about a skilled person you know, using at least three adverbs and two adjectives correctly.', 'My uncle is a careful electrician. He checks every wire patiently. He works quickly but never carelessly. His customers are always satisfied. He explains problems clearly to them.')],
    test: [
      fix('Correct the sentence.', 'He answered the questions correct.', ['He answered the questions correctly.'], '"Correctly" describes how he answered.', 'কীভাবে উত্তর দিল: adverb "correctly"।', 'adjadv'),
      mcq('Which sentence is correct?', ['She did good in the exam.', 'She did well in the exam.', 'She did goodly in the exam.', 'She did best well in the exam.'], 1, '"Did" is an action verb, so the adverb "well".', '"did" কাজ বোঝায়, তাই adverb "well"।', 'adjadv'),
      mcq('"Hardly" means…', ['with great effort', 'almost not', 'very hard', 'quickly'], 1, '"He hardly studied" means he almost did not study; "he studied hard" means with effort.', '"hardly" = প্রায় না; "hard" = পরিশ্রম করে।', 'adjadv'),
    ],
  }),
]

export const M10_READING_LESSONS: Lesson[] = [
  L10(13, {
    title: 'Making Inferences', titleBn: 'অনুমান বা ইঙ্গিত বোঝা', level: 4, minutes: 20,
    objectives: ['Draw conclusions the text supports but does not state directly.', 'Support every inference with words from the text.', 'Avoid inferences that go beyond the evidence.'],
    explain: [
      bi('An inference is a conclusion you reach from clues in the text. If a passage says "Most shops near the river now keep their goods on raised shelves", you can infer that the area floods, even though the word "flood" never appears. A good inference is supported by specific words in the passage; a bad one depends on your own opinions or outside assumptions.', 'inference হলো লেখার ইঙ্গিত থেকে টানা সিদ্ধান্ত, যা সরাসরি বলা নেই। যেমন নদীর পাশের দোকানে পণ্য উঁচু তাকে রাখা হয় — এ থেকে বোঝা যায় এলাকায় বন্যা হয়। ভালো inference লেখার নির্দিষ্ট শব্দ দিয়ে সমর্থিত।'),
      bi('Test an inference with two questions: (1) Which words in the text support it? (2) Must it be true, or is it only possible? Exam inference questions usually reward the answer that must be true from the text, not the most interesting one. In written answers, quote or point to the supporting phrase: "The writer implies that…, because she says…".', 'inference যাচাই করুন: (১) কোন শব্দ এটিকে সমর্থন করে? (২) এটি কি অবশ্যই সত্য, নাকি শুধু সম্ভব? পরীক্ষায় সাধারণত সেই উত্তর সঠিক যা লেখা থেকে অবশ্যই সত্য। লিখিত উত্তরে সমর্থক বাক্যাংশ উল্লেখ করুন।'),
    ],
    examples: [
      ex(null, 'Text: "Since the new road opened, the village market has had buyers from three districts." Inference: the road has made the market easier to reach.', 'Supported by "since the new road opened" and "buyers from three districts".', '"since the new road opened" ও "buyers from three districts" এটিকে সমর্থন করে।'),
    ],
    mistakes: [
      ex('Text: "The clinic opens only twice a week." Inference: the doctors are lazy.', 'Text: "The clinic opens only twice a week." Inference: patients may have to wait several days for care.', 'The first goes beyond the evidence (a judgement about doctors); the second follows from the text.', 'প্রথমটি প্রমাণের বাইরে; দ্বিতীয়টি লেখা থেকে যুক্তিসংগতভাবে আসে।'),
    ],
    guided: [
      mcq('"After the factory installed a water treatment plant, fish returned to the canal." What can be inferred?', ['The factory had polluted the canal before.', 'The canal is now the cleanest in the country.', 'Fishing is now banned.', 'The factory closed.'], 0, 'Fish returning after treatment began implies the water was polluted before.', 'শোধনাগার চালুর পর মাছ ফিরে আসা ইঙ্গিত দেয় আগে পানি দূষিত ছিল।', 'inference'),
      mcq('Which inference goes TOO FAR? Text: "Many graduates now apply for jobs abroad."', ['Some graduates prefer to work overseas.', 'Overseas jobs attract many graduates.', 'Every graduate wants to leave the country.', 'Jobs abroad are an option graduates consider.'], 2, '"Many" does not mean "every"; the inference exaggerates.', '"many" মানে "সবাই" নয়; এটি অতিরঞ্জন।', 'inference'),
    ],
    independent: [task('Read: "In the dry season, women in the village walk an hour each way to collect drinking water." Write two inferences the text supports, and for each, quote the words that support it.', 'Inference 1: Safe water is not available close to the village in the dry season ("walk an hour each way"). Inference 2: Collecting water takes up a large part of women\'s day ("an hour each way"), which may limit time for other work.')],
    test: [
      mcq('"The bank has started opening branches inside garment factories." The most supported inference is…', ['Garment workers are an important group of customers for the bank.', 'The bank will close its other branches.', 'Garment workers earn more than other workers.', 'Factories own the bank.'], 0, 'Opening branches in factories implies the bank wants to serve workers there.', 'কারখানায় শাখা খোলা ইঙ্গিত দেয় শ্রমিকেরা গুরুত্বপূর্ণ গ্রাহক।', 'inference'),
      mcq('A good inference must be…', ['surprising', 'supported by words in the text', 'the writer\'s main idea', 'your own opinion'], 1, 'Inferences are judged by the textual evidence behind them.', 'inference লেখার প্রমাণ দিয়ে বিচার হয়।', 'inference'),
      mcq('"Ticket queues at the station have disappeared since the app was launched." What can be inferred?', ['Many passengers now buy tickets through the app.', 'Trains are now free.', 'The station has closed.', 'Nobody travels by train.'], 0, 'The queues disappeared after the app: passengers likely use it instead.', 'অ্যাপ চালুর পর লাইন নেই: যাত্রীরা সম্ভবত অ্যাপ ব্যবহার করেন।', 'inference'),
    ],
  }),
  L10(14, {
    title: 'Author\'s Purpose and Tone', titleBn: 'লেখকের উদ্দেশ্য ও সুর', level: 4, minutes: 20,
    objectives: ['Identify whether a writer aims to inform, explain, persuade, criticise or entertain.', 'Describe tone precisely (neutral, critical, cautious, optimistic, ironic).', 'Support each judgement with words from the text.'],
    explain: [
      bi('Purpose is why the writer wrote: to inform (report facts), explain (show how or why), persuade (make you agree or act), criticise (point out faults) or entertain. Clues: a report of figures with no judgement suggests informing; "should", "must" and a call to action suggest persuading; words like "failure", "neglect" or "unfortunately" suggest criticism. Many texts have a main purpose and a secondary one.', 'purpose হলো লেখক কেন লিখেছেন: তথ্য দেওয়া, ব্যাখ্যা, প্ররোচিত করা, সমালোচনা বা বিনোদন। সূত্র: বিচারহীন তথ্য = তথ্য দেওয়া; "should", "must" = প্ররোচনা; "failure", "neglect" = সমালোচনা।'),
      bi('Tone is the writer\'s attitude, shown by word choice. Compare "The project was delayed" (neutral), "The project was, predictably, delayed again" (critical, ironic) and "Despite delays, the project is moving forward" (optimistic). Use precise tone words: neutral, objective, cautious, critical, sceptical, optimistic, concerned, ironic. Avoid vague words like "good tone" or "nice tone".', 'tone হলো লেখকের মনোভাব, যা শব্দচয়নে প্রকাশ পায়। নির্দিষ্ট শব্দ ব্যবহার করুন: neutral, cautious, critical, sceptical, optimistic, concerned, ironic; "good tone"-এর মতো অস্পষ্ট শব্দ নয়।'),
    ],
    examples: [
      ex(null, '"Yet another flyover has been opened, and yet the traffic is no better." Tone: critical and ironic ("yet another", "and yet").', 'Repetition of "yet" signals the writer\'s frustration.', '"yet"-এর পুনরাবৃত্তি লেখকের বিরক্তি প্রকাশ করে।'),
    ],
    mistakes: [
      ex('The tone of the passage is good.', 'The tone of the passage is cautiously optimistic: the writer welcomes the reform but warns that "much depends on implementation".', 'Name the tone precisely and give evidence.', 'tone নির্দিষ্টভাবে বলুন এবং প্রমাণ দিন।'),
    ],
    guided: [
      mcq('"The government must act now to protect coastal farmers from salinity." The main purpose is to…', ['entertain', 'inform without judgement', 'persuade', 'describe a place'], 2, '"Must act now" urges action: persuasion.', '"must act now" কাজের আহ্বান: প্ররোচনা।', 'tone'),
      mcq('"Exports rose by 5 percent last year, according to the bureau." The tone is…', ['angry', 'neutral', 'ironic', 'sentimental'], 1, 'It reports a figure with a source and no judgement.', 'সূত্রসহ তথ্য, কোনো বিচার নেই: নিরপেক্ষ।', 'tone'),
    ],
    independent: [task('Read: "The scheme has helped thousands of families, although critics rightly ask whether the benefits will last once funding ends." In 3–4 sentences, state the writer\'s purpose and tone and quote two phrases as evidence.', 'The writer\'s purpose is mainly to evaluate the scheme. The tone is balanced and cautious: the writer praises the results ("has helped thousands of families") but accepts the critics\' concern ("critics rightly ask"). The word "rightly" shows the writer shares some of that doubt.')],
    test: [
      mcq('Which word best signals a sceptical tone?', ['clearly', 'supposedly', 'successfully', 'recently'], 1, '"Supposedly" suggests the writer doubts the claim.', '"supposedly" দাবির প্রতি সন্দেহ বোঝায়।', 'tone'),
      mcq('A passage explaining step by step how mobile banking works mainly aims to…', ['persuade', 'explain', 'criticise', 'entertain'], 1, 'Showing how something works is explanation.', 'কীভাবে কাজ করে তা দেখানো = ব্যাখ্যা।', 'tone'),
      mcq('"Despite years of promises, the canal remains choked with waste." The tone is…', ['optimistic', 'critical', 'neutral', 'humorous'], 1, '"Despite years of promises" and "choked" criticise the failure to act.', '"despite years of promises" ও "choked" ব্যর্থতার সমালোচনা করে।', 'tone'),
    ],
  }),
  L10(15, {
    title: 'Fact, Opinion and Claim', titleBn: 'তথ্য, মতামত ও দাবি', level: 4, minutes: 15,
    objectives: ['Distinguish facts (checkable), opinions (judgements) and claims (arguable statements presented as true).', 'Recognise opinion signals and evaluative words.', 'Treat claims as needing evidence.'],
    explain: [
      bi('A fact can be checked and is true or false: "The Padma Bridge opened in 2022." An opinion expresses a judgement or preference: "It is the most beautiful bridge in the country." A claim is a statement that the writer presents as true but that needs support: "The bridge will double the region\'s growth." Claims look like facts but are predictions, interpretations or causal statements that require evidence.', 'fact যাচাই করা যায়: সত্য বা মিথ্যা। opinion হলো বিচার বা পছন্দ। claim হলো এমন বক্তব্য যা লেখক সত্য বলে উপস্থাপন করেন কিন্তু প্রমাণ দরকার — যেমন ভবিষ্যদ্বাণী বা কার্যকারণ।'),
      bi('Signals: opinions often use evaluative words (best, terrible, should, unfair, impressive) or phrases like "I believe" and "in my view". Claims often use causal or predictive language (causes, leads to, will, proves). In your own writing, label opinions honestly, support claims with evidence, and state facts only when you are sure of them.', 'সূত্র: opinion-এ মূল্যায়নমূলক শব্দ (best, unfair, should); claim-এ কার্যকারণ বা ভবিষ্যৎ (causes, will, proves)। নিজের লেখায় মতামত সৎভাবে চিহ্নিত করুন, দাবির পক্ষে প্রমাণ দিন, এবং নিশ্চিত হলেই তথ্য লিখুন।'),
    ],
    examples: [
      ex(null, 'Fact: "The meeting was held on 12 May." Opinion: "The meeting was a waste of time." Claim: "The meeting caused the policy change."', 'Only the first can be checked directly; the third needs evidence of cause.', 'শুধু প্রথমটি সরাসরি যাচাইযোগ্য; তৃতীয়টির জন্য কার্যকারণের প্রমাণ লাগে।'),
    ],
    mistakes: [
      ex('"Online classes are the best way to learn" is a fact because many people say it.', '"Online classes are the best way to learn" is an opinion; popularity does not make a judgement a fact.', 'Many people agreeing does not turn an opinion into a fact.', 'অনেকে একমত হলেও মতামত তথ্যে পরিণত হয় না।'),
    ],
    guided: [
      mcq('Which is a fact?', ['Dhaka is the most exciting city in Asia.', 'Dhaka is the capital of Bangladesh.', 'Dhaka should limit private cars.', 'Dhaka will become a megacity of 40 million.'], 1, 'Only this can be checked directly.', 'শুধু এটি সরাসরি যাচাই করা যায়।', 'factopinion'),
      mcq('"Higher fuel prices will reduce traffic in the city." This is best described as…', ['a fact', 'an opinion of taste', 'a claim needing evidence', 'a definition'], 2, 'It predicts an effect, so it needs evidence.', 'এটি একটি ফলের ভবিষ্যদ্বাণী, তাই প্রমাণ দরকার।', 'factopinion'),
    ],
    independent: [task('Write one fact, one opinion and one claim about public transport in your city, and explain in one sentence what evidence the claim would need.', 'Fact: Buses in our city stop running at 11 pm. Opinion: The buses are uncomfortable. Claim: More buses at night would reduce accidents on the highway. Evidence needed: accident figures at night before and after extra buses were added.')],
    test: [
      mcq('Which word most strongly signals an opinion?', ['reported', 'unfair', 'increased', 'located'], 1, '"Unfair" expresses a judgement.', '"unfair" একটি বিচার প্রকাশ করে।', 'factopinion'),
      mcq('"Microcredit lifts families out of poverty." In an essay, this should be…', ['accepted as a fact', 'supported with evidence or qualified', 'removed', 'written in capitals'], 1, 'A causal claim needs support or a hedge ("can help…").', 'কার্যকারণ দাবির জন্য প্রমাণ বা সতর্ক ভাষা দরকার।', 'factopinion'),
      mcq('"The new rule came into force on 1 July." This is…', ['a fact', 'an opinion', 'a prediction', 'a recommendation'], 0, 'A checkable date and event.', 'যাচাইযোগ্য তারিখ ও ঘটনা।', 'factopinion'),
    ],
  }),
  L10(16, {
    title: 'Identifying the Structure of an Argument', titleBn: 'যুক্তির কাঠামো চিহ্নিত করা', level: 5, minutes: 20,
    objectives: ['Find the conclusion, the reasons and the evidence in an argument.', 'Use indicator words (therefore, because, since, so) to map an argument.', 'Restate an argument briefly in your own words.'],
    explain: [
      bi('Most arguments have three parts: a conclusion (what the writer wants you to accept), reasons (why it should be accepted) and evidence (facts, examples or data that support the reasons). Indicator words help: conclusions often follow "therefore", "so", "thus", "this shows that"; reasons often follow "because", "since", "as", "given that". The conclusion is not always first or last; ask "what is the writer trying to prove?"', 'বেশিরভাগ যুক্তির তিন অংশ: সিদ্ধান্ত (লেখক কী মানাতে চান), কারণ (কেন মানা উচিত) এবং প্রমাণ (তথ্য, উদাহরণ)। "therefore", "so" সাধারণত সিদ্ধান্তের আগে; "because", "since" কারণের আগে।'),
      bi('Mapping technique: write the conclusion in one line, then list each reason beneath it with its evidence. This makes gaps visible: a reason with no evidence, or evidence that supports a different point. In exams (BCS comprehension, IBA critical reasoning) and in your own essays, an argument you can map in three lines is usually clear; one you cannot map is usually muddled.', 'ম্যাপিং: এক লাইনে সিদ্ধান্ত লিখুন, তার নিচে প্রতিটি কারণ ও প্রমাণ। এতে ফাঁক দেখা যায়: প্রমাণহীন কারণ বা অন্য বিষয়ের প্রমাণ।'),
    ],
    examples: [
      ex(null, '"Since most accidents happen at night and many trucks drive without lights, the highway authority should enforce lighting checks." Conclusion: enforce lighting checks. Reasons: most accidents happen at night; many trucks lack lights.', '"Since" introduces the reasons; "should" marks the conclusion.', '"since" কারণ শুরু করে; "should" সিদ্ধান্ত চিহ্নিত করে।'),
    ],
    mistakes: [
      ex('The conclusion is "many trucks drive without lights".', 'The conclusion is "the highway authority should enforce lighting checks"; "many trucks drive without lights" is a reason.', 'A reason supports the conclusion; it is not the conclusion itself.', 'কারণ সিদ্ধান্তকে সমর্থন করে; এটি নিজে সিদ্ধান্ত নয়।'),
    ],
    guided: [
      mcq('"The library should open on Fridays, because students have no classes that day and the reading rooms are full on other days." The conclusion is…', ['students have no classes on Friday', 'the reading rooms are full', 'the library should open on Fridays', 'students like the library'], 2, 'The other statements are reasons for it.', 'বাকি বক্তব্যগুলো এর কারণ।', 'argument'),
      mcq('Which word most often introduces a conclusion?', ['because', 'since', 'therefore', 'as'], 2, '"Therefore" signals that what follows is concluded from what came before.', '"therefore" বোঝায় পরের অংশটি আগের থেকে টানা সিদ্ধান্ত।', 'argument'),
    ],
    independent: [task('Map this argument in three lines (conclusion, reasons, evidence): "Rooftop gardens should be required in new buildings. They lower indoor temperatures, as studies in several hot cities have shown, and they absorb rainwater that would otherwise flood the streets."', 'Conclusion: rooftop gardens should be required in new buildings. Reason 1: they lower indoor temperatures — evidence: studies in several hot cities. Reason 2: they absorb rainwater that would otherwise cause street flooding — no specific evidence given.')],
    test: [
      mcq('"Because exports depend on a single industry, the economy is vulnerable; diversification is therefore urgent." The conclusion is…', ['exports depend on a single industry', 'the economy is vulnerable', 'diversification is urgent', 'there is one industry'], 2, '"Therefore" marks it; the other parts lead to it.', '"therefore" এটিকে চিহ্নিত করে; বাকিগুলো এর দিকে নিয়ে যায়।', 'argument'),
      mcq('An argument whose reason has no evidence is…', ['always false', 'weaker until evidence is given', 'a fact', 'a fallacy by definition'], 1, 'Unsupported reasons weaken an argument but do not make it false.', 'প্রমাণহীন কারণ যুক্তিকে দুর্বল করে, তবে মিথ্যা করে না।', 'argument'),
      mcq('In "Given that prices have doubled, many families now skip meals," the phrase "given that" introduces…', ['the conclusion', 'a reason', 'an example', 'a counterargument'], 1, '"Given that" introduces a reason or premise.', '"given that" কারণ বা ভিত্তি উপস্থাপন করে।', 'argument'),
    ],
  }),
]
