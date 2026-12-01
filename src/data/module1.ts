import type { Lesson, Module } from '../types'
import { bi, ex, fix, mcq, task } from './helpers'

const M = 'm1'
const L = (n: number, l: Omit<Lesson, 'id' | 'moduleId'>): Lesson => ({ id: `${M}-l${String(n).padStart(2, '0')}`, moduleId: M, ...l })

export const module1: Module = {
  id: M, num: 1, title: 'Sentence Construction Mastery', titleBn: 'বাক্য গঠনে দক্ষতা', skill: 'sentence',
  summary: bi('Build every kind of English sentence correctly, from a three-word sentence to a controlled compound-complex sentence.', 'তিন শব্দের সরল বাক্য থেকে শুরু করে জটিল যৌগিক বাক্য পর্যন্ত সঠিকভাবে গঠন করতে শিখুন।'),
  lessons: [
    L(1, {
      title: 'Subject, Verb and Object', titleBn: 'কর্তা, ক্রিয়া ও কর্ম', level: 1, minutes: 15,
      objectives: ['Identify the subject, verb and object in a sentence.', 'Write sentences in English S–V–O order.', 'Avoid Bangla S–O–V word order in English.'],
      explain: [
        bi('Almost every English sentence is built around a subject (who or what does the action) and a verb (the action or state). Many sentences also have an object (who or what receives the action).',
          'প্রায় প্রতিটি ইংরেজি বাক্যে একটি subject (কে কাজটি করে) এবং একটি verb (কাজ বা অবস্থা) থাকে। অনেক বাক্যে object-ও থাকে (কাজটি কার ওপর হয়)।'),
        bi('English order is Subject → Verb → Object: "Rahim reads newspapers." Bangla usually puts the verb at the end ("রহিম পত্রিকা পড়ে"). If you translate word by word, you get "Rahim newspapers reads", which is wrong in English.',
          'ইংরেজির ক্রম: Subject → Verb → Object। বাংলায় সাধারণত verb শেষে বসে ("রহিম পত্রিকা পড়ে")। শব্দে শব্দে অনুবাদ করলে "Rahim newspapers reads" হয়, যা ইংরেজিতে ভুল। তাই verb-কে subject-এর ঠিক পরে আনুন।'),
      ],
      examples: [
        ex(null, 'The government (S) introduced (V) a new policy (O).', 'Subject first, then verb, then object.', 'প্রথমে subject, তারপর verb, শেষে object।'),
        ex(null, 'Prices (S) rose (V).', 'Some verbs need no object. "Rose" is complete by itself.', 'কিছু verb-এর object লাগে না; "rose" একাই সম্পূর্ণ।'),
        ex(null, 'Banks (S) give (V) farmers (indirect O) loans (direct O).', 'Some verbs take two objects: the receiver and the thing given.', 'কিছু verb-এর দুটি object থাকে: যে পায় এবং যা দেওয়া হয়।'),
      ],
      mistakes: [
        ex('I English very much like.', 'I like English very much.', 'Move the verb next to the subject. Adverbs like "very much" usually come after the object.', 'verb-কে subject-এর পরে আনুন; "very much" সাধারণত object-এর পরে বসে।'),
        ex('Every day newspaper I read.', 'I read the newspaper every day.', 'Start with the subject. Time expressions usually go at the end.', 'subject দিয়ে শুরু করুন; সময়বাচক শব্দ সাধারণত শেষে বসে।'),
      ],
      guided: [
        mcq('Which word is the subject? "The new bridge reduced travel time."', ['new', 'bridge', 'reduced', 'travel time'], 1, 'The subject is "the new bridge" (the main word is "bridge"). It is the thing that did the action.', 'যে কাজটি করেছে সেটি subject: "the new bridge"।', 'svo'),
        mcq('Choose the correct word order.', ['Students the exam passed.', 'Passed the students the exam.', 'The students passed the exam.', 'The exam the students passed.'], 2, 'Subject (the students) + verb (passed) + object (the exam).', 'Subject + Verb + Object ক্রম মানতে হবে।', 'svo'),
        fix('Rewrite in correct English word order.', 'My father every morning tea drinks.', ['My father drinks tea every morning.', 'Every morning, my father drinks tea.', 'Every morning my father drinks tea.'], 'S + V + O, with the time phrase at the end (or at the start with a comma).', 'বাংলার মতো verb শেষে নয়; subject-এর পরেই verb।', 'svo'),
      ],
      independent: [task('Write five sentences about your daily routine. Underline (mentally) the subject, verb and object in each.', 'I wake up at six. I read the newspaper after breakfast. My sister prepares tea for the family. We discuss the news together. I study English for one hour every evening.', 'Start each sentence with "I", "My …" or "We", and put the verb immediately after.', 'প্রতিটি বাক্য subject দিয়ে শুরু করুন এবং ঠিক পরেই verb দিন।')],
      test: [
        mcq('Identify the verb: "Remittances support millions of families."', ['Remittances', 'support', 'millions', 'families'], 1, '"Support" is the action.', '"support" কাজটি নির্দেশ করে।', 'svo'),
        mcq('Which sentence has NO object?', ['She wrote a letter.', 'The economy grew.', 'They built schools.', 'He bought a book.'], 1, '"The economy grew" is complete without an object.', '"grew"-এর কোনো object নেই।', 'svo'),
        fix('Correct the word order.', 'We the problem solved quickly.', ['We solved the problem quickly.', 'We quickly solved the problem.'], 'Verb (solved) after the subject (we).', 'subject-এর পরে verb বসান।', 'svo'),
        mcq('Choose the natural sentence.', ['Bangladesh rice produces.', 'Rice Bangladesh produces.', 'Bangladesh produces rice.', 'Produces Bangladesh rice.'], 2, 'S–V–O: Bangladesh (S) produces (V) rice (O).', 'S–V–O ক্রম।', 'svo'),
      ],
    }),
    L(2, {
      title: 'Understanding Sentence Structures', titleBn: 'বাক্যের কাঠামো বোঝা', level: 1, minutes: 15,
      objectives: ['Recognise clauses and phrases.', 'Tell an independent clause from a dependent clause.', 'Know the four sentence types by their clauses.'],
      explain: [
        bi('A clause is a group of words with its own subject and verb. A phrase is a group of words without a subject–verb pair ("in the morning", "after the meeting").',
          'Clause হলো এমন শব্দগুচ্ছ যার নিজস্ব subject ও verb আছে। Phrase-এ subject–verb জোড়া থাকে না।'),
        bi('An independent clause can stand alone as a sentence ("Prices rose"). A dependent clause cannot stand alone because it starts with a word like because, although, when, which or if ("because demand increased"). The four sentence types are built from these: simple (1 independent), compound (2+ independent), complex (1 independent + 1+ dependent), compound-complex (2+ independent + 1+ dependent).',
          'Independent clause একা বাক্য হতে পারে। Dependent clause একা দাঁড়াতে পারে না, কারণ এটি because, although, when, which, if দিয়ে শুরু হয়। এ দুটি মিলিয়েই চার ধরনের বাক্য তৈরি হয়।'),
      ],
      examples: [
        ex(null, 'Prices rose [independent] because demand increased [dependent].', 'One independent + one dependent clause = a complex sentence.', 'একটি independent ও একটি dependent clause = complex sentence।'),
        ex(null, 'After the meeting [phrase], the manager [S] signed [V] the report.', '"After the meeting" has no subject–verb pair, so it is a phrase.', '"After the meeting"-এ subject–verb নেই, তাই এটি phrase।'),
        ex(null, 'The bank raised rates, and inflation slowed.', 'Two independent clauses joined by "and" = a compound sentence.', 'দুটি independent clause "and" দিয়ে যুক্ত = compound sentence।'),
      ],
      mistakes: [
        ex('Because the roads were flooded.', 'Many people stayed at home because the roads were flooded.', 'A dependent clause alone is a fragment. Attach it to an independent clause.', 'Dependent clause একা পূর্ণ বাক্য নয়; এর সঙ্গে independent clause যোগ করুন।'),
      ],
      guided: [
        mcq('Which is a clause?', ['during the pandemic', 'in Dhaka city', 'when the factory closed', 'with great effort'], 2, '"When the factory closed" has a subject (the factory) and a verb (closed).', 'এতে subject ও verb আছে, তাই এটি clause।', 'clause'),
        mcq('Which clause can stand alone?', ['although exports fell', 'exports fell', 'which exports fell', 'if exports fell'], 1, 'Without a joining word in front, "exports fell" is independent.', 'সামনে কোনো সংযোজক শব্দ নেই, তাই এটি স্বাধীন।', 'clause'),
        mcq('"I applied for the job, but I was not selected." This sentence is…', ['simple', 'compound', 'complex', 'compound-complex'], 1, 'Two independent clauses joined by "but".', '"but" দিয়ে দুটি independent clause যুক্ত।', 'clause'),
      ],
      independent: [task('Write one sentence of each type (simple, compound, complex, compound-complex) about the education system.', 'Simple: Many students attend coaching centres. Compound: Schools teach theory, but students need practical skills. Complex: Although enrolment has increased, the quality of education remains uneven. Compound-complex: Although enrolment has increased, many classrooms are overcrowded, and teachers struggle to give individual attention.')],
      test: [
        mcq('"Although she was tired, she finished the report." This is…', ['simple', 'compound', 'complex', 'compound-complex'], 2, 'One dependent clause (although…) + one independent clause.', 'একটি dependent ও একটি independent clause।', 'clause'),
        mcq('Which is a phrase?', ['because it rained', 'on the second floor', 'the river flooded', 'when we arrived'], 1, 'No subject–verb pair.', 'subject–verb জোড়া নেই।', 'clause'),
        mcq('Which is a fragment?', ['The meeting ended.', 'Since the budget was approved.', 'We left early.', 'The rain stopped.'], 1, 'It starts with "since" and does not finish the thought.', '"since" দিয়ে শুরু, ভাবটি অসম্পূর্ণ।', 'fragment'),
      ],
    }),
    L(3, {
      title: 'Simple Sentences', titleBn: 'সরল বাক্য', level: 1, minutes: 12,
      objectives: ['Write clear simple sentences.', 'Expand a simple sentence with phrases without breaking it.', 'Use simple sentences for emphasis.'],
      explain: [
        bi('A simple sentence has one independent clause. It can still be long if you add phrases: "During the monsoon, heavy rain floods many low-lying areas of the city."',
          'Simple sentence-এ একটি মাত্র independent clause থাকে। Phrase যোগ করে এটিকে দীর্ঘ করা যায়, তবুও এটি simple sentence।'),
        bi('Good writers use short simple sentences on purpose, for emphasis, after a long explanation: "The plan failed."',
          'দক্ষ লেখকেরা জোর দেওয়ার জন্য ইচ্ছাকৃতভাবে ছোট simple sentence ব্যবহার করেন।'),
      ],
      ladder: { basic: 'Farmers grow rice.', improved: 'Farmers in northern Bangladesh grow two rice crops a year.', advanced: 'Despite erratic rainfall, farmers in northern Bangladesh now grow two rice crops a year.', why: bi('Each version is still one clause. Details are added with phrases (in northern Bangladesh, despite erratic rainfall), which makes the sentence informative without making it complicated.', 'প্রতিটি রূপে একটিই clause। Phrase যোগ করে তথ্য বাড়ানো হয়েছে, বাক্যটি জটিল হয়নি।') },
      examples: [
        ex(null, 'The committee approved the proposal.', 'One subject, one verb, one object.', 'একটি subject, একটি verb।'),
        ex(null, 'Students and teachers attended the seminar.', 'A compound subject is still one clause.', 'দুটি subject থাকলেও clause একটি।'),
      ],
      mistakes: [ex('The price of rice it increased.', 'The price of rice increased.', 'Do not repeat the subject with a pronoun.', 'subject-এর পরে আবার "it" বসানো যাবে না।')],
      guided: [
        fix('Remove the extra subject.', 'My brother he works in a bank.', 'My brother works in a bank.', 'The subject is "my brother"; "he" repeats it.', '"he" অপ্রয়োজনীয়, কারণ subject আগেই আছে।', 'svo'),
        mcq('Which is a simple sentence?', ['I studied because I had an exam.', 'After a long debate, Parliament passed the bill.', 'I studied, and I passed.', 'If you study, you will pass.'], 1, 'One clause; "after a long debate" is a phrase.', 'একটিই clause।', 'clause'),
      ],
      independent: [task('Expand "Traffic is a problem." into one longer simple sentence using at least two phrases.', 'During rush hour, traffic congestion on Dhaka\'s main roads wastes millions of working hours.', 'Add a time phrase and a place phrase. Keep only one verb.', 'একটি সময়বাচক ও একটি স্থানবাচক phrase যোগ করুন; verb একটিই রাখুন।')],
      test: [
        mcq('How many independent clauses does a simple sentence have?', ['none', 'one', 'two', 'at least two'], 1, 'Exactly one.', 'ঠিক একটি।'),
        fix('Correct the sentence.', 'The students they protested peacefully.', 'The students protested peacefully.', 'Remove the repeated subject "they".', 'অতিরিক্ত "they" বাদ দিন।', 'svo'),
        mcq('Which sentence is simple?', ['Exports rose, but imports fell.', 'With better roads, rural trade has expanded rapidly.', 'Because roads improved, trade expanded.', 'Roads improved, so trade expanded.'], 1, 'One clause with an introductory phrase.', 'শুরুর অংশটি phrase।', 'clause'),
      ],
    }),
    L(4, {
      title: 'Compound Sentences', titleBn: 'যৌগিক বাক্য', level: 2, minutes: 15,
      objectives: ['Join two independent clauses with FANBOYS.', 'Use a comma correctly before the conjunction.', 'Use a semicolon and a conjunctive adverb.'],
      explain: [
        bi('A compound sentence joins two complete ideas of equal importance. Use a comma + a coordinating conjunction: for, and, nor, but, or, yet, so (FANBOYS). Example: "The budget increased, but the deficit widened."',
          'Compound sentence সমান গুরুত্বের দুটি পূর্ণ ভাবকে যুক্ত করে। comma + FANBOYS (for, and, nor, but, or, yet, so) ব্যবহার করুন।'),
        bi('You can also use a semicolon, often with a word like however, therefore or moreover: "The budget increased; however, the deficit widened."',
          'Semicolon দিয়েও যুক্ত করা যায়, সঙ্গে প্রায়ই however, therefore ইত্যাদি বসে।'),
      ],
      ladder: { basic: 'I studied hard. I failed.', improved: 'I studied hard, but I failed.', advanced: 'I studied hard; nevertheless, I failed because my preparation lacked direction.', why: bi('"But" shows the contrast that two separate sentences only implied. The advanced version adds a reason, turning a statement into an explanation.', '"but" দুটি ভাবের বৈপরীত্য স্পষ্ট করে। শেষ রূপে কারণ যোগ করে বাক্যটিকে ব্যাখ্যামূলক করা হয়েছে।') },
      examples: [
        ex(null, 'Remittances increased, so foreign reserves improved.', '"So" shows a result.', '"so" ফলাফল বোঝায়।'),
        ex(null, 'You can apply online, or you can submit the form in person.', '"Or" shows a choice.', '"or" বিকল্প বোঝায়।'),
      ],
      mistakes: [
        ex('The project was delayed, the cost increased.', 'The project was delayed, and the cost increased.', 'A comma alone cannot join two sentences (comma splice). Add a conjunction or use a semicolon.', 'শুধু comma দিয়ে দুটি পূর্ণ বাক্য জোড়া যায় না; conjunction বা semicolon লাগবে।'),
        ex('Prices rose, however wages did not.', 'Prices rose; however, wages did not.', '"However" is not a conjunction. Use a semicolon before it and a comma after it.', '"however" conjunction নয়; আগে semicolon, পরে comma দিন।'),
      ],
      guided: [
        mcq('Choose the best conjunction: "The road was blocked, ___ we took another route."', ['but', 'so', 'or', 'nor'], 1, 'Taking another route is the result.', 'অন্য পথ নেওয়া হলো ফলাফল।', 'conjunction'),
        mcq('Which is punctuated correctly?', ['Inflation fell, therefore, people spent more.', 'Inflation fell; therefore, people spent more.', 'Inflation fell therefore people spent more.', 'Inflation fell, therefore people spent more.'], 1, 'Semicolon before "therefore", comma after it.', '"therefore"-এর আগে semicolon, পরে comma।', 'runon'),
        fix('Join with a suitable FANBOYS conjunction.', 'The factory was modern. It was unsafe.', ['The factory was modern, but it was unsafe.', 'The factory was modern, yet it was unsafe.'], 'The ideas contrast, so use "but" or "yet".', 'ভাব দুটি বিপরীত, তাই "but" বা "yet"।', 'conjunction'),
      ],
      independent: [task('Write three compound sentences about remittances: one with "but", one with "so", one with a semicolon + "however".', 'Remittances support millions of families, but many migrant workers pay excessive recruitment fees. Remittance inflows rose last year, so foreign exchange reserves improved. Formal channels are safer; however, many workers still use hundi because it is faster.')],
      test: [
        mcq('Which sentence is compound?', ['When I arrived, the meeting had started.', 'I arrived late, and the meeting had started.', 'Arriving late, I missed the start.', 'I arrived late.'], 1, 'Two independent clauses + "and".', 'দুটি independent clause।', 'clause'),
        fix('Correct the comma splice.', 'Exports grew, imports grew faster.', ['Exports grew, but imports grew faster.', 'Exports grew; imports grew faster.', 'Exports grew, yet imports grew faster.'], 'Add a conjunction or use a semicolon.', 'conjunction যোগ করুন বা semicolon দিন।', 'runon'),
        mcq('Which conjunction shows a reason?', ['so', 'for', 'or', 'yet'], 1, '"For" (formal) means "because".', '"for" আনুষ্ঠানিকভাবে "কারণ" অর্থে।', 'conjunction'),
      ],
    }),
    L(5, {
      title: 'Complex Sentences', titleBn: 'জটিল বাক্য', level: 2, minutes: 18,
      objectives: ['Join a main idea and a supporting idea with a subordinating conjunction.', 'Choose the conjunction that shows the right relationship.', 'Punctuate complex sentences correctly.'],
      explain: [
        bi('A complex sentence has one main (independent) clause and at least one dependent clause. The dependent clause gives a reason (because, since), contrast (although, while), time (when, after, before), or condition (if, unless).',
          'Complex sentence-এ একটি প্রধান clause ও অন্তত একটি অধীন clause থাকে। অধীন clause কারণ, বৈপরীত্য, সময় বা শর্ত প্রকাশ করে।'),
        bi('If the dependent clause comes first, put a comma after it: "Although the economy grew, unemployment remained high." If it comes second, usually no comma: "Unemployment remained high although the economy grew."',
          'অধীন clause আগে থাকলে তারপর comma দিন। পরে থাকলে সাধারণত comma লাগে না।'),
      ],
      ladder: { basic: 'I study hard. I want to get a good job.', improved: 'I study hard because I want to secure a good job.', advanced: 'Recognising the importance of consistent preparation, I dedicate several hours each day to developing the skills required for a successful career.', why: bi('"Because" makes the relationship between the two ideas explicit (cause → effect). "Secure" is more precise than "get". The advanced version replaces the clause with a participial phrase and names the actual skills goal, so it says more in a controlled way. You do not need the advanced version every time; the improved one is already excellent.', '"because" দুটি ভাবের কারণ–ফল সম্পর্ক স্পষ্ট করে। "secure" শব্দটি "get"-এর চেয়ে নির্দিষ্ট। শেষ রূপটি participial phrase ব্যবহার করে; তবে প্রতিবার এটির প্রয়োজন নেই, দ্বিতীয় রূপটিই চমৎকার।') },
      examples: [
        ex(null, 'If the government invests in training, youth unemployment will fall.', 'Condition first, so a comma follows it.', 'শর্ত আগে, তাই পরে comma।'),
        ex(null, 'The bank rejected the loan because the documents were incomplete.', 'Reason second, so no comma.', 'কারণ পরে, তাই comma নেই।'),
        ex(null, 'While cities are growing quickly, rural areas are losing young workers.', '"While" shows contrast here.', 'এখানে "while" বৈপরীত্য বোঝায়।'),
      ],
      mistakes: [
        ex('Although he worked hard, but he failed.', 'Although he worked hard, he failed.', 'Use either "although" or "but", not both. Bangla "যদিও… কিন্তু" does not carry over into English.', 'বাংলায় "যদিও… কিন্তু" চলে, ইংরেজিতে although ও but একসঙ্গে বসে না।'),
        ex('Because of he was ill, he stayed home.', 'Because he was ill, he stayed home.', '"Because of" is followed by a noun ("because of his illness"); "because" is followed by a clause.', '"because of"-এর পরে noun, "because"-এর পরে clause বসে।'),
      ],
      guided: [
        mcq('Choose the correct conjunction: "___ the price is high, demand remains strong."', ['Because', 'Although', 'If', 'So'], 1, 'High price but strong demand is a contrast.', 'দাম বেশি অথচ চাহিদা বেশি, অর্থাৎ বৈপরীত্য।', 'conjunction'),
        fix('Correct the sentence.', 'Although the policy was good, but it was poorly implemented.', 'Although the policy was good, it was poorly implemented.', 'Remove "but".', '"but" বাদ দিন।', 'conjunction'),
        fix('Combine using "because".', 'Many graduates are unemployed. Their skills do not match market needs.', ['Many graduates are unemployed because their skills do not match market needs.', 'Because their skills do not match market needs, many graduates are unemployed.'], 'The second sentence gives the reason.', 'দ্বিতীয় বাক্যটি কারণ।', 'conjunction'),
      ],
      independent: [task('Write four complex sentences about climate change in Bangladesh using because, although, if and when.', 'Coastal families are migrating to cities because salinity has destroyed their farmland. Although Bangladesh contributes little to global emissions, it suffers some of the worst effects. If sea levels rise by one metre, millions of people may be displaced. When cyclones strike, early-warning systems save thousands of lives.')],
      test: [
        mcq('Which is correctly punctuated?', ['When the budget was announced the market reacted.', 'When the budget was announced, the market reacted.', 'When, the budget was announced the market reacted.', 'When the budget, was announced the market reacted.'], 1, 'Comma after the opening dependent clause.', 'শুরুর অধীন clause-এর পরে comma।', 'punctuation'),
        mcq('"Unless" means…', ['because', 'if not', 'although', 'after'], 1, '"Unless you apply" = "if you do not apply".', '"unless" = "যদি না"।', 'conjunction'),
        fix('Correct the error.', 'Because of the roads were damaged, transport stopped.', ['Because the roads were damaged, transport stopped.', 'Because of the damaged roads, transport stopped.'], '"Because" + clause, or "because of" + noun.', '"because" + clause অথবা "because of" + noun।', 'conjunction'),
      ],
    }),
    L(6, {
      title: 'Compound-Complex Sentences', titleBn: 'যৌগিক-জটিল বাক্য', level: 3, minutes: 18,
      objectives: ['Build sentences with two main clauses and a dependent clause.', 'Keep long sentences readable.', 'Know when not to use them.'],
      explain: [
        bi('A compound-complex sentence has at least two independent clauses and at least one dependent clause: "Although the floods receded, many families had lost their homes, and they moved to the city."',
          'এতে অন্তত দুটি independent clause ও একটি dependent clause থাকে।'),
        bi('These sentences show connected reasoning, but they are easy to overload. Use them for one or two key points per paragraph, and keep each clause short and clear.',
          'এ ধরনের বাক্য যুক্তির সম্পর্ক দেখায়, কিন্তু অতিরিক্ত বড় হয়ে যেতে পারে। প্রতি অনুচ্ছেদে এক-দুটির বেশি ব্যবহার করবেন না।'),
      ],
      examples: [
        ex(null, 'Because exports fell, the taka weakened, and import costs rose.', '1 dependent (because…) + 2 independent clauses.', 'একটি অধীন + দুটি স্বাধীন clause।'),
        ex(null, 'The policy succeeded in cities, but it failed in villages where internet access was poor.', '2 independent + 1 relative clause.', 'দুটি স্বাধীন + একটি relative clause।'),
      ],
      mistakes: [ex('Because the cost rose, and the project was delayed, the government which had promised completion by 2020 it faced criticism and the opposition protested.', 'Because the cost rose and the project was delayed, the government faced criticism. The opposition, which had warned about these risks, organised protests.', 'Overloaded sentences confuse readers and invite errors (here a repeated subject "it"). Split them.', 'অতিরিক্ত দীর্ঘ বাক্যে ভুল হয় (এখানে অতিরিক্ত "it")। দুটি বাক্যে ভাগ করুন।')],
      guided: [
        mcq('Which is compound-complex?', ['The bank opened a branch, and customers arrived.', 'When the bank opened a branch, customers arrived, and deposits grew.', 'When the bank opened a branch, customers arrived.', 'The bank opened a branch.'], 1, 'One dependent clause + two independent clauses.', 'একটি অধীন ও দুটি স্বাধীন clause।', 'clause'),
        fix('Combine into one compound-complex sentence (use "because" and "but").', 'The project was delayed. The contractor lacked funds. The ministry extended the deadline.', ['The project was delayed because the contractor lacked funds, but the ministry extended the deadline.', 'Because the contractor lacked funds, the project was delayed, but the ministry extended the deadline.'], 'Two independent clauses ("the project was delayed", "the ministry extended the deadline") are joined with "but", and one dependent clause begins with "because". (Avoid "although … but" in one clause pair: English uses only one of them.)', 'দুটি স্বাধীন clause "but" দিয়ে যুক্ত, আর "because" দিয়ে একটি অধীন clause। মনে রাখুন: একই জোড়ায় "although" ও "but" একসঙ্গে বসে না।', 'clause'),
      ],
      independent: [task('Write one compound-complex sentence about digital banking, then rewrite it as two shorter sentences. Which reads better?', 'Although mobile banking has reached remote villages, many users still lack digital literacy, and fraud cases have increased. → Mobile banking has reached remote villages. However, because many users lack digital literacy, fraud cases have increased.')],
      test: [
        mcq('How many independent clauses are in a compound-complex sentence?', ['exactly one', 'at least two', 'none', 'exactly three'], 1, 'At least two, plus at least one dependent clause.', 'অন্তত দুটি।', 'clause'),
        mcq('What is the main risk of compound-complex sentences?', ['They are informal.', 'They become long and confusing.', 'They are grammatically wrong.', 'Examiners dislike them.'], 1, 'They are correct, but they overload easily.', 'এগুলো সঠিক, তবে সহজেই ভারী হয়ে যায়।', 'runon'),
      ],
    }),
    L(7, {
      title: 'Subject–Verb Agreement', titleBn: 'কর্তা ও ক্রিয়ার মিল', level: 1, minutes: 20,
      objectives: ['Match singular subjects with singular verbs and plural with plural.', 'Handle tricky subjects: everyone, each, one of, the number of.', 'Find the true subject when phrases come between subject and verb.'],
      explain: [
        bi('A singular subject generally takes a singular verb, while a plural subject takes a plural verb. In the present simple, a singular third-person subject (he, she, it, the bank) adds -s/-es to the verb: "He goes", "The bank lends".',
          'Subject একবচন হলে সাধারণত singular verb এবং বহুবচন হলে plural verb ব্যবহার করতে হয়। Present simple-এ he/she/it বা একবচন noun-এর পরে verb-এর সঙ্গে s/es যোগ হয়।'),
        bi('Watch for traps: (1) "People", "police" and "children" are plural. (2) "Everyone", "each", "nobody" are singular. (3) In "One of the students is…", the subject is "one". (4) In "The quality of the roads is…", the subject is "quality", not "roads". (5) "The number of students has risen" (singular) but "A number of students have left" (plural).',
          'ফাঁদগুলো খেয়াল করুন: People, police, children বহুবচন। everyone, each, nobody একবচন। "One of the students is"-এ subject "one"। মাঝখানের phrase দেখে বিভ্রান্ত হবেন না। "The number of" একবচন, "A number of" বহুবচন।'),
      ],
      examples: [
        ex('He go to university.', 'He goes to university.', '"He" is singular, so the present-simple verb takes -es.', 'He একটি singular subject, তাই present simple tense-এ verb-এর সঙ্গে "es" যোগ হয়েছে।'),
        ex('People is becoming more dependent on technology.', 'People are becoming more dependent on technology.', '"People" is plural, so use "are".', 'এখানে People একটি plural noun। তাই এর সঙ্গে is নয়, are ব্যবহার করতে হবে।'),
        ex('The price of essential goods are rising.', 'The price of essential goods is rising.', 'The subject is "price" (singular); "of essential goods" is just a phrase.', 'আসল subject হলো "price" (একবচন); "of essential goods" শুধু একটি phrase।'),
      ],
      mistakes: [
        ex('Everyone have a responsibility.', 'Everyone has a responsibility.', '"Everyone" is singular.', '"Everyone" অর্থে সবাই হলেও ব্যাকরণে একবচন।'),
        ex('One of my friend work in a bank.', 'One of my friends works in a bank.', 'Plural noun after "one of"; singular verb for "one".', '"one of"-এর পরে plural noun, কিন্তু verb একবচন।'),
        ex('The police has arrested the suspect.', 'The police have arrested the suspect.', '"Police" is always plural.', '"police" সবসময় বহুবচন।'),
      ],
      guided: [
        mcq('Choose: "The number of mobile users ___ grown rapidly."', ['have', 'has', 'are', 'were'], 1, '"The number" is singular.', '"The number" একবচন।', 'sva'),
        mcq('Choose: "Each of the candidates ___ a written test."', ['take', 'takes', 'are taking', 'have taken'], 1, '"Each" is singular.', '"Each" একবচন।', 'sva'),
        fix('Correct the sentence.', 'The children plays in the park.', 'The children play in the park.', '"Children" is plural, so no -s on the verb.', '"children" বহুবচন, তাই verb-এ s হবে না।', 'sva'),
        fix('Correct the sentence.', 'The quality of our roads need improvement.', 'The quality of our roads needs improvement.', 'Subject = "quality" (singular).', 'subject হলো "quality"।', 'sva'),
      ],
      independent: [task('Write six sentences about your university or workplace. Use: everyone, the number of, one of, people, each, the quality of.', 'Everyone in my department works long hours. The number of students in my class has doubled. One of my colleagues teaches statistics. People in Dhaka spend hours in traffic. Each employee receives training. The quality of the canteen food has improved.')],
      test: [
        mcq('Choose: "A number of banks ___ reduced interest rates."', ['has', 'have', 'is', 'was'], 1, '"A number of" means "many", so plural.', '"A number of" = অনেক, তাই বহুবচন।', 'sva'),
        mcq('Choose: "Neither the manager nor the employees ___ satisfied."', ['is', 'are', 'was', 'has'], 1, 'With neither…nor, the verb agrees with the nearer subject (employees).', 'neither…nor-এ কাছের subject অনুযায়ী verb।', 'sva'),
        fix('Correct the sentence.', 'She have completed her degree.', 'She has completed her degree.', '"She" takes "has".', '"She"-এর সঙ্গে "has"।', 'sva'),
        fix('Correct the sentence.', 'Nowadays people is very busy.', ['Nowadays, people are very busy.', 'Nowadays people are very busy.'], '"People" is plural.', '"people" বহুবচন।', 'sva'),
        mcq('Choose: "Mathematics ___ my favourite subject."', ['are', 'is', 'were', 'have'], 1, 'Subjects of study ending in -s (mathematics, economics) are singular.', 'Mathematics, economics একবচন।', 'sva'),
      ],
    }),
    L(8, {
      title: 'Tense Consistency', titleBn: 'কালের সামঞ্জস্য', level: 2, minutes: 18,
      objectives: ['Keep one main tense through a paragraph.', 'Shift tense only when the time actually changes.', 'Use present perfect for actions continuing to now.'],
      explain: [
        bi('Choose a main tense for your passage and stay in it. A narrative about last year stays in the past; a general argument stays in the present. Change tense only when the time you are talking about changes.',
          'লেখার মূল একটি tense বেছে নিন এবং সেটি বজায় রাখুন। শুধু সময় পরিবর্তন হলে tense পরিবর্তন করুন।'),
        bi('Bangladeshi learners often write "I am living here since 2015" (from "আমি ২০১৫ সাল থেকে এখানে থাকছি"). English uses the present perfect for something that started in the past and continues now: "I have lived / have been living here since 2015."',
          'বাংলা "২০১৫ সাল থেকে থাকছি" থেকে "I am living since" লেখা ভুল। অতীত থেকে এখন পর্যন্ত চলমান কাজে present perfect (continuous) বসে।'),
      ],
      examples: [
        ex('Last year, the company hires 200 people and expanded to Chattogram.', 'Last year, the company hired 200 people and expanded to Chattogram.', '"Last year" fixes the time in the past; both verbs must be past.', '"Last year" অতীত বোঝায়, তাই দুটি verb-ই past।'),
        ex('Bangladesh is a lower-middle-income country since 2015.', 'Bangladesh has been a lower-middle-income country since 2015.', 'A state continuing from 2015 to now: present perfect.', '২০১৫ থেকে এখন পর্যন্ত চলমান অবস্থা: present perfect।'),
      ],
      mistakes: [
        ex('I am working here for five years.', 'I have been working here for five years.', 'Duration up to now needs the present perfect continuous.', 'এখন পর্যন্ত চলমান সময়কাল: present perfect continuous।'),
        ex('When I reached the station, the train already left.', 'When I reached the station, the train had already left.', 'The earlier of two past actions uses the past perfect.', 'অতীতের দুটি কাজের আগেরটিতে past perfect।'),
      ],
      guided: [
        mcq('Choose: "She ___ in this bank since 2019."', ['works', 'is working', 'has worked', 'worked'], 2, 'Since 2019 up to now: present perfect.', '২০১৯ থেকে এখন পর্যন্ত।', 'tense'),
        fix('Fix the tense shift.', 'Yesterday I go to the office and met my manager.', 'Yesterday I went to the office and met my manager.', '"Yesterday" requires past tense throughout.', '"Yesterday" থাকায় past tense।', 'tense'),
        mcq('Choose: "By the time the ambulance arrived, the patient ___."', ['died', 'has died', 'had died', 'dies'], 2, 'The death happened before the arrival.', 'অ্যাম্বুলেন্স আসার আগে ঘটনাটি ঘটেছিল।', 'tense'),
      ],
      independent: [task('Write a short paragraph (5–6 sentences) about how your town has changed over the last ten years. Use the present perfect for changes up to now and the past simple for specific past events.', 'My hometown has changed significantly over the last ten years. A new highway has reduced travel time to Dhaka. In 2018, the government built a modern hospital. Several garment factories have opened, and many young people have found jobs there. However, traffic and pollution have also increased.')],
      test: [
        fix('Correct the tense.', 'He is living in Dhaka since 2010.', ['He has been living in Dhaka since 2010.', 'He has lived in Dhaka since 2010.'], 'Present perfect (continuous) with "since".', '"since" থাকলে present perfect।', 'tense'),
        mcq('Which sentence is consistent?', ['The minister arrives and gave a speech.', 'The minister arrived and gave a speech.', 'The minister arrived and gives a speech.', 'The minister arriving and gave a speech.'], 1, 'Both verbs in the past.', 'দুটি verb-ই past।', 'tense'),
        mcq('Choose: "Inflation ___ steadily over the past six months."', ['rose', 'has risen', 'rises', 'is rising since'], 1, '"Over the past six months" continues to now.', 'এখন পর্যন্ত চলমান সময়।', 'tense'),
      ],
    }),
    L(9, {
      title: 'Active and Passive Voice', titleBn: 'কর্তৃবাচ্য ও কর্মবাচ্য', level: 2, minutes: 18,
      objectives: ['Form the passive with be + past participle.', 'Choose active or passive for the right reason.', 'Avoid passive forms of intransitive verbs.'],
      explain: [
        bi('Active voice: the subject does the action ("The government built the bridge"). Passive voice: the subject receives the action ("The bridge was built by the government"). Form: be (in the right tense) + past participle.',
          'Active: subject কাজটি করে। Passive: subject-এর ওপর কাজটি হয়। গঠন: be (সঠিক tense-এ) + past participle।'),
        bi('Prefer active voice for clear, direct writing. Use passive when the doer is unknown, unimportant or obvious ("The suspect was arrested"), or in reports where the action matters more than the actor.',
          'সাধারণত active voice স্পষ্ট ও শক্তিশালী। কর্তা অজানা বা অপ্রাসঙ্গিক হলে, অথবা রিপোর্টে passive ব্যবহার করুন।'),
      ],
      examples: [
        ex(null, 'Active: Bangladesh Bank raised the policy rate. → Passive: The policy rate was raised by Bangladesh Bank.', 'Object becomes subject; verb becomes "was raised".', 'object subject হয়েছে; verb হয়েছে "was raised"।'),
        ex(null, 'The new rules will be implemented next month.', 'Future passive: will be + past participle. The actor (the authority) is obvious.', 'Future passive; কর্তা স্পষ্ট বলে উল্লেখ নেই।'),
      ],
      mistakes: [
        ex('The accident was happened last night.', 'The accident happened last night.', '"Happen" has no object, so it cannot be passive.', '"happen"-এর object নেই, তাই passive হয় না।'),
        ex('The report was write by the committee.', 'The report was written by the committee.', 'Passive needs the past participle (written), not the base form.', 'Passive-এ past participle (written) লাগে।'),
      ],
      guided: [
        fix('Change to passive.', 'The committee approved the budget.', ['The budget was approved by the committee.', 'The budget was approved.'], 'be (was) + past participle (approved).', 'was + approved।', 'voice'),
        fix('Change to active.', 'The exam was conducted by the PSC.', 'The PSC conducted the exam.', 'The doer becomes the subject.', 'কর্তা subject হয়।', 'voice'),
        mcq('Which is correct?', ['The meeting was occurred at noon.', 'The meeting occurred at noon.', 'The meeting is occurred at noon.', 'The meeting was occur at noon.'], 1, '"Occur" is intransitive.', '"occur" intransitive।', 'verbform'),
      ],
      independent: [task('Write a 4-sentence news-style report about a new flyover opening. Use passive voice twice, where the actor is unimportant.', 'A new flyover was opened in Chattogram yesterday. The project was completed six months ahead of schedule. Commuters welcomed the reduced travel time. City planners expect congestion to fall by thirty percent.')],
      test: [
        mcq('Passive of "They are building a school."', ['A school is built.', 'A school is being built.', 'A school was built.', 'A school has built.'], 1, 'Present continuous passive: is being + past participle.', 'is being + past participle।', 'voice'),
        fix('Correct the sentence.', 'Many people were died in the cyclone.', 'Many people died in the cyclone.', '"Die" cannot be passive.', '"die" passive হয় না।', 'verbform'),
        mcq('When is passive voice most appropriate?', ['Always, in formal writing', 'When the doer is unknown or unimportant', 'Never', 'Only in questions'], 1, 'Passive focuses on the action or result.', 'কর্তা অজানা বা অপ্রাসঙ্গিক হলে।', 'voice'),
      ],
    }),
    L(10, {
      title: 'Direct and Indirect Speech', titleBn: 'প্রত্যক্ষ ও পরোক্ষ উক্তি', level: 2, minutes: 18,
      objectives: ['Report statements, questions and commands.', 'Shift tense, pronouns and time words correctly.', 'Choose precise reporting verbs.'],
      explain: [
        bi('In indirect (reported) speech, we usually move the tense one step back (is → was, will → would, has → had), change pronouns, and change time/place words (today → that day, here → there).',
          'পরোক্ষ উক্তিতে সাধারণত tense এক ধাপ পিছিয়ে যায়, pronoun পরিবর্তন হয় এবং সময়/স্থানবাচক শব্দ পরিবর্তন হয়।'),
        bi('Questions become statements: He asked, "Where do you work?" → He asked where I worked (no question mark, no "do"). Commands use "to": She said, "Submit the form." → She told me to submit the form. Replace "said" with precise verbs: explained, claimed, warned, urged, denied.',
          'প্রশ্ন পরোক্ষে বিবৃতিতে পরিণত হয় (প্রশ্নবোধক চিহ্ন ও "do" থাকে না)। আদেশে "to" বসে। "said"-এর বদলে explained, warned, urged-এর মতো নির্দিষ্ট verb ব্যবহার করুন।'),
      ],
      examples: [
        ex(null, 'He said, "I am busy today." → He said that he was busy that day.', 'am → was; I → he; today → that day.', 'am → was; I → he; today → that day।'),
        ex(null, 'The officer asked, "Have you paid the fee?" → The officer asked whether I had paid the fee.', 'Yes/no question → whether/if + statement order.', 'হ্যাঁ/না প্রশ্নে whether/if।'),
      ],
      mistakes: [
        ex('He asked me where do I live.', 'He asked me where I lived.', 'Reported questions use statement word order and no "do".', 'পরোক্ষ প্রশ্নে "do" বসে না, বিবৃতির ক্রম থাকে।'),
        ex('She said me to wait.', 'She told me to wait.', '"Say" does not take a person as object; use "tell".', '"say"-এর পরে ব্যক্তি বসে না; "tell" ব্যবহার করুন।'),
      ],
      guided: [
        fix('Change to indirect speech.', 'She said, "I will apply tomorrow."', ['She said that she would apply the next day.', 'She said she would apply the next day.', 'She said that she would apply the following day.'], 'will → would; tomorrow → the next day.', 'will → would; tomorrow → the next day।', 'speech'),
        mcq('Choose the correct reported question.', ['He asked what was my name.', 'He asked what my name was.', 'He asked what is my name?', 'He asked me what is my name.'], 1, 'Statement order: subject (my name) before verb (was).', 'subject আগে, verb পরে।', 'speech'),
      ],
      independent: [task('Report this dialogue in indirect speech: Manager: "Why are you late?" Officer: "The roads were flooded." Manager: "Leave earlier next time."', 'The manager asked the officer why he was late. The officer explained that the roads had been flooded. The manager told him to leave earlier the next time.')],
      test: [
        fix('Change to indirect speech.', 'He said, "I have finished the report."', ['He said that he had finished the report.', 'He said he had finished the report.'], 'have finished → had finished.', 'present perfect → past perfect।', 'speech'),
        mcq('Which reporting verb fits: He said, "Don\'t touch the wire!"', ['He explained me not to touch the wire.', 'He warned me not to touch the wire.', 'He said me not touch the wire.', 'He told that not to touch the wire.'], 1, '"Warn + object + not to" fits a warning.', 'সতর্কতায় "warned … not to"।', 'speech'),
      ],
    }),
    L(11, {
      title: 'Conditional Sentences', titleBn: 'শর্তবাচক বাক্য', level: 3, minutes: 20,
      objectives: ['Use zero, first, second and third conditionals.', 'Match the verb forms in both clauses.', 'Use conditionals to argue about policy.'],
      explain: [
        bi('Zero (general truths): If + present, present. "If you heat ice, it melts." First (real future): If + present, will + base. "If the government invests, jobs will grow." Second (unreal present/future): If + past, would + base. "If I were the minister, I would reform the exam system." Third (unreal past): If + had + past participle, would have + past participle. "If the dam had been maintained, the flood would have been prevented."',
          'Zero: সাধারণ সত্য। First: সম্ভাব্য ভবিষ্যৎ। Second: কাল্পনিক বর্তমান। Third: অতীতে যা ঘটেনি। প্রতিটির verb গঠন মুখস্থ নয়, অর্থ বুঝে ব্যবহার করুন।'),
        bi('Never put "will" in the if-clause: "If it will rain" is wrong. Bangla "যদি বৃষ্টি হবে" pushes learners toward this error.',
          'If-clause-এ "will" বসে না। বাংলার প্রভাবে "If it will rain" লেখা একটি সাধারণ ভুল।'),
      ],
      examples: [
        ex('If the government will reduce taxes, businesses will invest.', 'If the government reduces taxes, businesses will invest.', 'Present tense in the if-clause, "will" in the result clause.', 'if-clause-এ present, ফলাফলে will।'),
        ex('If I was the governor, I will change the policy.', 'If I were the governor, I would change the policy.', 'Second conditional: past (were) + would.', 'Second conditional: were + would।'),
      ],
      mistakes: [ex('If he had studied, he would pass.', 'If he had studied, he would have passed.', 'Third conditional needs "would have + past participle".', 'Third conditional-এ would have + past participle।')],
      guided: [
        mcq('Choose: "If the rains ___ late, the harvest will suffer."', ['will come', 'come', 'came', 'had come'], 1, 'First conditional: present in the if-clause.', 'if-clause-এ present।', 'conditional'),
        mcq('Choose: "If Bangladesh ___ more engineers, it would attract more tech investment."', ['trains', 'trained', 'will train', 'has trained'], 1, 'Second conditional: past + would.', 'past + would।', 'conditional'),
        fix('Correct the conditional.', 'If the building had been inspected, the collapse would be avoided.', 'If the building had been inspected, the collapse would have been avoided.', 'Third conditional: would have been + past participle.', 'would have been + past participle।', 'conditional'),
      ],
      independent: [task('Write three conditional sentences about traffic in Dhaka: one first, one second, one third conditional.', 'If the metro rail network expands, travel times will fall. If every office allowed flexible hours, rush-hour congestion would ease. If planners had built ring roads twenty years ago, the city would not have become so congested.')],
      test: [
        mcq('"If you mix red and blue, you get purple." This is…', ['zero conditional', 'first', 'second', 'third'], 0, 'A general truth.', 'সাধারণ সত্য।', 'conditional'),
        fix('Correct the sentence.', 'If it will rain tomorrow, the match will be cancelled.', 'If it rains tomorrow, the match will be cancelled.', 'No "will" in the if-clause.', 'if-clause-এ will নয়।', 'conditional'),
        mcq('Choose: "Had they acted earlier, the crisis ___."', ['would be avoided', 'would have been avoided', 'will be avoided', 'was avoided'], 1, 'Inverted third conditional (Had they = If they had).', 'Had they = If they had।', 'conditional'),
      ],
    }),
    L(12, {
      title: 'Relative Clauses', titleBn: 'সম্বন্ধবাচক উপবাক্য', level: 3, minutes: 18,
      objectives: ['Use who, which, that, whose, where correctly.', 'Tell defining from non-defining clauses.', 'Combine sentences with relative clauses.'],
      explain: [
        bi('A relative clause describes a noun. Use "who" for people, "which" for things, "that" for people or things in defining clauses, "whose" for possession, "where" for places.',
          'Relative clause একটি noun সম্পর্কে তথ্য দেয়। মানুষের জন্য who, বস্তুর জন্য which, অধিকার বোঝাতে whose, স্থানের জন্য where।'),
        bi('A defining clause identifies which one (no commas): "Students who practise daily improve faster." A non-defining clause adds extra information (with commas, never "that"): "Dhaka, which has over 20 million people, faces severe congestion."',
          'Defining clause নির্দিষ্ট করে কোনটি (comma ছাড়া)। Non-defining clause অতিরিক্ত তথ্য দেয় (comma সহ, "that" নয়)।'),
      ],
      examples: [
        ex(null, 'The bank, which opened in 1972, now has 900 branches.', 'Non-defining: extra information, commas, "which".', 'অতিরিক্ত তথ্য, তাই comma।'),
        ex(null, 'Farmers whose land was flooded received compensation.', '"Whose" shows possession.', '"whose" অধিকার বোঝায়।'),
      ],
      mistakes: [
        ex('The man which helped me was a doctor.', 'The man who helped me was a doctor.', '"Who" for people.', 'মানুষের জন্য "who"।'),
        ex('Padma Bridge, that connects 21 districts, is a landmark.', 'Padma Bridge, which connects 21 districts, is a landmark.', 'Non-defining clauses never use "that".', 'comma-যুক্ত clause-এ "that" বসে না।'),
      ],
      guided: [
        fix('Combine with a relative clause.', 'I met an economist. She works for the World Bank.', ['I met an economist who works for the World Bank.', 'I met an economist that works for the World Bank.'], 'Replace "she" with "who".', '"she"-এর বদলে "who"।', 'relative'),
        mcq('Choose: "Sylhet, ___ is famous for tea, attracts many tourists."', ['that', 'which', 'who', 'where'], 1, 'Non-defining, thing → which.', 'comma-যুক্ত, বস্তু → which।', 'relative'),
      ],
      independent: [task('Write three sentences about public figures or places in Bangladesh using who, which and where.', 'Begum Rokeya, who founded schools for girls, is remembered as a pioneer of women\'s education. The Sundarbans, which is the largest mangrove forest in the world, protects the coast from cyclones. Cox\'s Bazar is the place where I first saw the sea.')],
      test: [
        mcq('Choose: "This is the village ___ I was born."', ['which', 'where', 'who', 'whose'], 1, 'Place → where.', 'স্থান → where।', 'relative'),
        mcq('Which sentence is correct?', ['My brother, that lives abroad, sends money.', 'My brother, who lives abroad, sends money.', 'My brother who, lives abroad sends money.', 'My brother, which lives abroad, sends money.'], 1, 'Non-defining, person → who with commas.', 'মানুষ, comma-সহ → who।', 'relative'),
      ],
    }),
    L(13, {
      title: 'Participial Phrases', titleBn: 'পার্টিসিপল ফ্রেজ', level: 4, minutes: 18,
      objectives: ['Open or close sentences with -ing and -ed phrases.', 'Avoid dangling modifiers.', 'Use participial phrases to reduce wordiness.'],
      explain: [
        bi('A participial phrase begins with a present participle (-ing) or past participle (-ed/-en) and describes a noun: "Facing rising costs, many factories cut production." "Built in 1971, the bridge needs repair."',
          'Participial phrase -ing বা -ed দিয়ে শুরু হয় এবং একটি noun-কে বর্ণনা করে।'),
        bi('The phrase must describe the subject that comes right after it. "Walking to the office, the rain started" is wrong (the rain was not walking). This error is called a dangling modifier.',
          'Phrase-টি ঠিক পরের subject-কে বর্ণনা করতে হবে। "Walking to the office, the rain started" ভুল, কারণ বৃষ্টি হাঁটছিল না। একে dangling modifier বলে।'),
      ],
      ladder: { basic: 'The government recognised the problem. It launched a new programme.', improved: 'Recognising the problem, the government launched a new programme.', advanced: 'Recognising that youth unemployment threatens social stability, the government launched a nationwide skills programme.', why: bi('The participial phrase removes a repeated subject and a full stop, and the sentence flows. The advanced version states what exactly was recognised.', 'Participial phrase পুনরাবৃত্তি কমায় এবং বাক্যকে প্রবাহময় করে।') },
      examples: [
        ex(null, 'Located on the coast, Chattogram is the main port city.', '"Located on the coast" describes Chattogram.', 'phrase-টি Chattogram-কে বর্ণনা করে।'),
        ex('Having finished the report, the computer was shut down.', 'Having finished the report, I shut down the computer.', 'The person who finished the report must be the subject.', 'যে রিপোর্ট শেষ করেছে, সে-ই subject হবে।'),
      ],
      mistakes: [ex('Being a rainy day, I stayed home.', 'Because it was a rainy day, I stayed home.', '"Being a rainy day" seems to describe "I". Rewrite with a clause.', 'phrase-টি "I"-কে বর্ণনা করছে মনে হয়; clause দিয়ে লিখুন।')],
      guided: [
        fix('Combine using a participial phrase.', 'She realised her mistake. She apologised immediately.', 'Realising her mistake, she apologised immediately.', 'Turn the first sentence into an -ing phrase.', 'প্রথম বাক্যকে -ing phrase-এ রূপান্তর করুন।', 'participle'),
        mcq('Which sentence has a dangling modifier?', ['Running late, he took a rickshaw.', 'Exhausted, the workers rested.', 'Driving through the city, the buildings looked tall.', 'Written in 1952, the poem is famous.'], 2, 'The buildings were not driving.', 'ভবনগুলো গাড়ি চালাচ্ছিল না।', 'participle'),
      ],
      independent: [task('Rewrite each pair as one sentence with a participial phrase: (1) The bank expanded. It opened 50 rural branches. (2) The report was published last week. It criticises the tax system.', 'Expanding its network, the bank opened 50 rural branches. Published last week, the report criticises the tax system.')],
      test: [
        fix('Correct the dangling modifier.', 'After reading the newspaper, the tea became cold.', ['After I read the newspaper, the tea had become cold.', 'After reading the newspaper, I found that the tea had become cold.', 'While I was reading the newspaper, the tea became cold.'], 'The reader must be the subject, or use a full clause.', 'পাঠককে subject করুন বা clause ব্যবহার করুন।', 'participle'),
        mcq('Choose the best combination.', ['Encouraged by the results, the team expanded the project.', 'The results encouraged, the team expanded.', 'Encouraging by the results, the team expanded.', 'Encouraged the results, the team expanded.'], 0, 'Past participle "encouraged" describes the team.', '"encouraged" দলটিকে বর্ণনা করে।', 'participle'),
      ],
    }),
    L(14, {
      title: 'Parallel Structure', titleBn: 'সমান্তরাল গঠন', level: 3, minutes: 15,
      objectives: ['Keep items in a list in the same grammatical form.', 'Balance paired structures (not only… but also, both… and).', 'Use parallelism for rhetorical force.'],
      explain: [
        bi('Items joined by and, or, but, or in a list must share the same form: all nouns, all -ing forms, all "to" infinitives, or all clauses.',
          'and, or দিয়ে যুক্ত বা তালিকার সব অংশ একই গঠনে হতে হবে: সব noun, সব -ing, সব to-infinitive।'),
        bi('Parallel structure makes writing clearer and more forceful: "Education empowers individuals, strengthens communities and drives growth."',
          'সমান্তরাল গঠন লেখাকে স্পষ্ট ও শক্তিশালী করে।'),
      ],
      examples: [
        ex('The job requires reading, to write reports and analysis of data.', 'The job requires reading documents, writing reports and analysing data.', 'All three are now -ing forms.', 'তিনটিই এখন -ing।'),
        ex('Not only he is intelligent but also hardworking.', 'He is not only intelligent but also hardworking.', '"Not only" and "but also" must be followed by the same type of word (adjectives).', '"not only" ও "but also"-এর পরে একই ধরনের শব্দ।'),
      ],
      mistakes: [ex('The policy aims to reduce poverty, improving health and education expansion.', 'The policy aims to reduce poverty, improve health and expand education.', 'Make all three "to" infinitives (the "to" is shared).', 'তিনটিই infinitive।')],
      guided: [
        fix('Make the list parallel.', 'She is smart, honest and works hard.', ['She is smart, honest and hardworking.', 'She is smart, honest and hard-working.'], 'Three adjectives.', 'তিনটি adjective।', 'parallel'),
        mcq('Which is parallel?', ['I like swimming, to run and cycling.', 'I like swimming, running and cycling.', 'I like to swim, running and cycle.', 'I like swim, run and cycling.'], 1, 'All -ing forms.', 'সব -ing।', 'parallel'),
      ],
      independent: [task('Write two sentences about the benefits of digital Bangladesh, each with a parallel list of three items.', 'Digital services save time, reduce corruption and increase transparency. Citizens can now pay bills, apply for licences and check land records online.')],
      test: [
        fix('Correct the parallel structure.', 'The manager wants us to arrive early, working hard and be polite.', 'The manager wants us to arrive early, work hard and be polite.', 'All base forms after "to".', '"to"-এর পরে সব base form।', 'parallel'),
        mcq('Choose the parallel version.', ['Both in cities and villages', 'Both in cities and in villages', 'In both cities and in villages', 'Both cities and in villages'], 1, 'Both + in cities / and + in villages.', 'উভয় অংশে "in"।', 'parallel'),
      ],
    }),
    L(15, {
      title: 'Sentence Variety', titleBn: 'বাক্যের বৈচিত্র্য', level: 3, minutes: 15,
      objectives: ['Mix sentence lengths and types.', 'Vary sentence openings.', 'Remove monotony and repetition.'],
      explain: [
        bi('Writing where every sentence has the same length and starts with the subject feels mechanical. Mix short and long sentences, and vary how they begin: with a phrase, a dependent clause or a transition.',
          'সব বাক্য একই দৈর্ঘ্যের ও subject দিয়ে শুরু হলে লেখা একঘেয়ে হয়। ছোট-বড় বাক্য মেশান এবং শুরুতে বৈচিত্র্য আনুন।'),
        bi('Variety is a tool for meaning, not decoration: a short sentence after a long one creates emphasis; a complex sentence shows how two ideas relate.',
          'বৈচিত্র্য অর্থ প্রকাশের হাতিয়ার, সাজসজ্জা নয়।'),
      ],
      examples: [
        ex('Bangladesh is a developing country. Bangladesh has a large population. Bangladesh has a growing economy. Bangladesh faces many challenges.', 'With more than 170 million people, Bangladesh has one of the fastest-growing economies in Asia. Yet its progress is fragile. Climate change, inequality and weak institutions threaten to reverse hard-won gains.', 'Different openings, lengths and types; the short middle sentence adds emphasis.', 'ভিন্ন শুরু, ভিন্ন দৈর্ঘ্য; মাঝের ছোট বাক্যটি জোর তৈরি করে।'),
      ],
      mistakes: [ex('Education is important. Education gives knowledge. Education gives jobs.', 'Education matters because it builds knowledge and opens doors to employment.', 'Combine repeated subjects and show the relationship.', 'পুনরাবৃত্ত subject একত্র করুন।')],
      guided: [
        mcq('Which opening adds variety?', ['The farmers…', 'Despite the drought, the farmers…', 'The farmers, the farmers…', 'Farmers farmers…'], 1, 'An introductory phrase varies the rhythm.', 'শুরুর phrase ছন্দে বৈচিত্র্য আনে।', 'variety'),
        fix('Combine the three sentences into one or two varied sentences.', 'The flood came. The flood destroyed crops. The farmers lost income.', ['The flood destroyed crops, and the farmers lost their income.', 'When the flood destroyed their crops, the farmers lost their income.', 'The flood destroyed crops, so the farmers lost income.'], 'Join related ideas and avoid repeating "the flood".', 'সম্পর্কিত ভাব যুক্ত করুন।', 'variety'),
      ],
      independent: [task('Rewrite this paragraph with varied sentences: "Mobile phones are useful. Mobile phones help people communicate. Mobile phones help farmers get prices. Mobile phones can be addictive."', 'Mobile phones have transformed daily life in Bangladesh. Beyond helping families stay in touch, they allow farmers to check market prices before selling their crops. However, they carry a cost: excessive use can become addictive.')],
      test: [mcq('What is the main purpose of sentence variety?', ['To make writing longer', 'To show complex vocabulary', 'To keep readers engaged and show relationships between ideas', 'To avoid simple sentences'], 2, 'Variety serves clarity and emphasis.', 'স্পষ্টতা ও জোর।', 'variety')],
    }),
    L(16, {
      title: 'Avoiding Sentence Fragments', titleBn: 'অসম্পূর্ণ বাক্য এড়ানো', level: 2, minutes: 12,
      objectives: ['Recognise fragments.', 'Fix fragments by attaching or completing them.'],
      explain: [
        bi('A fragment is punctuated like a sentence but is incomplete: it lacks a subject, a main verb, or it is only a dependent clause. "Because of the high price." "Which was a big problem." "For example, the garment sector."',
          'Fragment দেখতে বাক্যের মতো কিন্তু অসম্পূর্ণ: subject বা মূল verb নেই, অথবা শুধু একটি dependent clause।'),
        bi('Fix a fragment by attaching it to the sentence before or after it, or by adding the missing subject or verb.',
          'আগের বা পরের বাক্যের সঙ্গে যুক্ত করে অথবা অনুপস্থিত subject/verb যোগ করে ঠিক করুন।'),
      ],
      examples: [
        ex('Many industries depend on exports. For example, the garment sector.', 'Many industries, such as the garment sector, depend on exports.', 'The example is now inside a complete sentence.', 'উদাহরণটি পূর্ণ বাক্যের ভেতরে আনা হয়েছে।'),
        ex('The project was delayed. Which increased the cost.', 'The project was delayed, which increased the cost.', 'Attach the "which" clause with a comma.', '"which" clause-কে comma দিয়ে যুক্ত করুন।'),
      ],
      mistakes: [ex('Students working late every night.', 'Students are working late every night.', 'An -ing word alone is not a main verb; add "are".', 'শুধু -ing মূল verb নয়; "are" যোগ করুন।')],
      guided: [
        mcq('Which is a fragment?', ['The bridge opened in 2022.', 'Although the bridge opened in 2022.', 'The bridge, which opened in 2022, is busy.', 'It opened in 2022.'], 1, 'An "although" clause alone is incomplete.', '"although" clause একা অসম্পূর্ণ।', 'fragment'),
        fix('Fix the fragment.', 'Prices rose sharply. Especially food prices.', ['Prices rose sharply, especially food prices.', 'Prices, especially food prices, rose sharply.'], 'Attach the phrase.', 'phrase-টি যুক্ত করুন।', 'fragment'),
      ],
      independent: [task('Find and fix two fragments: "The government launched a programme. To help unemployed youth. It offers training. In IT and electronics."', 'The government launched a programme to help unemployed youth. It offers training in IT and electronics.')],
      test: [fix('Fix the fragment.', 'Many people moved to Dhaka. In search of work.', ['Many people moved to Dhaka in search of work.', 'In search of work, many people moved to Dhaka.'], 'Attach the phrase.', 'phrase যুক্ত করুন।', 'fragment')],
    }),
    L(17, {
      title: 'Avoiding Run-on Sentences', titleBn: 'রান-অন বাক্য এড়ানো', level: 2, minutes: 15,
      objectives: ['Recognise fused sentences and comma splices.', 'Fix them in four ways.'],
      explain: [
        bi('A run-on joins two complete sentences without correct punctuation. A fused sentence has no punctuation ("Prices rose people suffered"). A comma splice uses only a comma ("Prices rose, people suffered").',
          'দুটি পূর্ণ বাক্য সঠিক যতিচিহ্ন ছাড়া জোড়া দিলে run-on হয়। শুধু comma দিয়ে জোড়া দিলে তাকে comma splice বলে।'),
        bi('Four fixes: (1) a full stop; (2) a semicolon; (3) a comma + FANBOYS; (4) make one clause dependent (because, although, when). Bangladeshi students often write long chains joined with commas because Bangla allows longer chains; in English, end the sentence.',
          'চারটি সমাধান: দাঁড়ি, semicolon, comma + FANBOYS, অথবা একটি clause-কে অধীন করা।'),
      ],
      examples: [
        ex('The economy is growing, however inequality is rising.', 'The economy is growing; however, inequality is rising.', 'Semicolon before "however".', '"however"-এর আগে semicolon।'),
        ex('I went to the bank it was closed.', 'I went to the bank, but it was closed.', 'Add a comma and conjunction.', 'comma ও conjunction যোগ করুন।'),
      ],
      mistakes: [ex('Dhaka is overcrowded, the roads are congested, the air is polluted, people are suffering.', 'Dhaka is overcrowded. Its roads are congested and its air is polluted, so residents suffer daily.', 'Break the comma chain into sentences with clear relationships.', 'comma-র শিকল ভেঙে স্পষ্ট বাক্য তৈরি করুন।')],
      guided: [
        mcq('Which is a comma splice?', ['It rained, so we stayed in.', 'It rained, we stayed in.', 'Because it rained, we stayed in.', 'It rained; we stayed in.'], 1, 'Only a comma joins two sentences.', 'শুধু comma দিয়ে যুক্ত।', 'runon'),
        fix('Fix the run-on.', 'The exam was difficult many students failed.', ['The exam was difficult, so many students failed.', 'The exam was difficult. Many students failed.', 'The exam was difficult; many students failed.', 'Because the exam was difficult, many students failed.'], 'Use any of the four fixes.', 'চারটি পদ্ধতির যেকোনোটি।', 'runon'),
      ],
      independent: [task('Fix this run-on in two different ways: "Remittance is important for our economy many families depend on it."', '1) Remittance is important for our economy because many families depend on it. 2) Remittance is important for our economy; many families depend on it.')],
      test: [fix('Fix the comma splice.', 'The bank approved my loan, I bought a machine.', ['The bank approved my loan, so I bought a machine.', 'The bank approved my loan. I bought a machine.', 'After the bank approved my loan, I bought a machine.', 'The bank approved my loan; I bought a machine.'], 'Use a conjunction, full stop, semicolon or dependent clause.', 'conjunction, দাঁড়ি, semicolon বা অধীন clause।', 'runon')],
    }),
    L(18, {
      title: 'Sentence Transformation', titleBn: 'বাক্য রূপান্তর', level: 3, minutes: 20,
      objectives: ['Transform between simple, compound and complex.', 'Transform affirmative/negative, degrees of comparison and voice without changing meaning.', 'Handle BCS and bank-exam transformation items.'],
      explain: [
        bi('Transformation means changing the form of a sentence while keeping its meaning. Exams test: simple ↔ complex ↔ compound; affirmative ↔ negative; degree of comparison; active ↔ passive; direct ↔ indirect.',
          'রূপান্তর মানে অর্থ ঠিক রেখে বাক্যের গঠন পরিবর্তন।'),
        bi('Key links: "because of + noun" (simple) ↔ "because + clause" (complex) ↔ "…, so …" (compound). "Too … to" ↔ "so … that … cannot". "No other … as … as" ↔ "the most …".',
          'গুরুত্বপূর্ণ সম্পর্ক: because of (simple) ↔ because (complex) ↔ so (compound)। too … to ↔ so … that … cannot।'),
      ],
      examples: [
        ex(null, 'Simple: Because of his illness, he could not attend. → Complex: Because he was ill, he could not attend. → Compound: He was ill, so he could not attend.', 'Same meaning, three structures.', 'একই অর্থ, তিনটি গঠন।'),
        ex(null, 'He is too weak to walk. → He is so weak that he cannot walk.', '"Too … to" ↔ "so … that … cannot".', 'too … to ↔ so … that … cannot।'),
        ex(null, 'Dhaka is the largest city in Bangladesh. → No other city in Bangladesh is as large as Dhaka.', 'Superlative ↔ positive degree.', 'Superlative ↔ positive।'),
      ],
      mistakes: [ex('He is too poor that he cannot pay.', 'He is so poor that he cannot pay. / He is too poor to pay.', 'Do not mix "too" with "that".', '"too"-এর সঙ্গে "that" বসে না।')],
      guided: [
        fix('Make it complex.', 'In spite of his poverty, he is honest.', ['Although he is poor, he is honest.', 'Though he is poor, he is honest.', 'Even though he is poor, he is honest.'], '"In spite of + noun" → "although + clause".', '"in spite of" → "although"।', 'transform'),
        fix('Make it compound.', 'Being tired, she went to bed early.', ['She was tired, so she went to bed early.', 'She was tired, and she went to bed early.'], 'Participle phrase → clause + so.', 'participle → clause + so।', 'transform'),
        fix('Make it negative without changing meaning.', 'He is always punctual.', ['He is never late.', 'He is never unpunctual.'], 'always punctual = never late.', 'always punctual = never late।', 'transform'),
      ],
      independent: [task('Transform: (1) "Only the brave can win." (negative) (2) "As soon as the minister arrived, the meeting began." (simple)', '(1) None but the brave can win. (2) On the minister\'s arrival, the meeting began.')],
      test: [
        fix('Make it simple.', 'If you work hard, you will succeed.', ['By working hard, you will succeed.', 'Working hard, you will succeed.'], '"If + clause" → "By + -ing".', '"if" → "by + -ing"।', 'transform'),
        fix('Change the degree (to comparative).', 'Padma is the longest river in Bangladesh.', ['Padma is longer than any other river in Bangladesh.'], 'Superlative → "longer than any other".', 'superlative → "than any other"।', 'transform'),
        mcq('Choose the complex form of "He confessed his guilt."', ['He confessed that he was guilty.', 'He confessed and was guilty.', 'He was guilty, so he confessed.', 'Guilty, he confessed.'], 0, 'Noun phrase → noun clause (that…).', 'noun phrase → that-clause।', 'transform'),
      ],
    }),
  ],
}
