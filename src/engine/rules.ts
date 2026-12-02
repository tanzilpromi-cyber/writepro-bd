// Rule-based writing analysis.
// It is deterministic and transparent: it finds surface patterns (agreement, articles,
// common Bangladeshi-English errors, punctuation, formality) and measures text
// features. It cannot understand meaning or judge the quality of an argument,
// and the UI says so wherever its scores are shown.
import type { Bi } from '../types'

export type IssueKind = 'grammar' | 'vocabulary' | 'structure' | 'style'

export interface Issue {
  id: string
  kind: IssueKind
  severity: 'error' | 'suggestion'
  tag: string
  start: number
  end: number
  original: string
  replacement?: string
  sentence: string
  explain: Bi
}

interface Rule {
  tag: string
  kind: IssueKind
  severity: 'error' | 'suggestion'
  re: RegExp
  fix?: (m: RegExpExecArray) => string | undefined
  explain: (m: RegExpExecArray) => Bi
  skip?: (m: RegExpExecArray, text: string) => boolean
}

const cap = (orig: string, rep: string) => (orig[0] && orig[0] === orig[0].toUpperCase() && /[a-z]/i.test(orig[0]) ? rep[0].toUpperCase() + rep.slice(1) : rep)

const thirdPerson: Record<string, string> = {
  go: 'goes', do: 'does', have: 'has', want: 'wants', like: 'likes', need: 'needs', say: 'says', make: 'makes',
  take: 'takes', play: 'plays', live: 'lives', work: 'works', study: 'studies', think: 'thinks', know: 'knows',
  come: 'comes', get: 'gets', give: 'gives', try: 'tries', use: 'uses', write: 'writes', read: 'reads', help: 'helps',
  believe: 'believes', play_: 'plays', teach: 'teaches', watch: 'watches', become: 'becomes', provide: 'provides', create: 'creates',
}
const pastToBase: Record<string, string> = {
  went: 'go', came: 'come', saw: 'see', did: 'do', took: 'take', gave: 'give', wrote: 'write', made: 'make', said: 'say',
  got: 'get', ate: 'eat', knew: 'know', thought: 'think', bought: 'buy', told: 'tell', found: 'find', began: 'begin', left: 'leave', felt: 'feel', brought: 'bring',
}
const uncountable = 'information|advice|money|furniture|equipment|knowledge|news|evidence|progress|research|homework|luggage|baggage|machinery|scenery|traffic|feedback'
const uncountPlural: Record<string, string> = {
  informations: 'information', advices: 'advice', knowledges: 'knowledge', furnitures: 'furniture', equipments: 'equipment',
  evidences: 'evidence', sceneries: 'scenery', machineries: 'machinery', luggages: 'luggage', feedbacks: 'feedback',
}
const spelling: Record<string, string> = {
  alot: 'a lot', 'off course': 'of course', inspite: 'in spite', eachother: 'each other', infact: 'in fact', atleast: 'at least',
  upto: 'up to', incase: 'in case', untill: 'until', becuase: 'because', goverment: 'government', enviroment: 'environment',
  developement: 'development', recieve: 'receive', occured: 'occurred', begining: 'beginning', beleive: 'believe', seperate: 'separate',
  definately: 'definitely', neccessary: 'necessary', unemployement: 'unemployment', responsiblity: 'responsibility', oppurtunity: 'opportunity',
  knowladge: 'knowledge', socity: 'society', economical_: 'economic',
}

// Milestone 2 additions: common Bangladeshi-learner errors that the evaluation test set showed were missed.
const ingForm = (v: string) => {
  const w = v.toLowerCase()
  const special: Record<string, string> = { meet: 'meeting', see: 'seeing', be: 'being', get: 'getting', put: 'putting', run: 'running', plan: 'planning', stop: 'stopping', begin: 'beginning', sit: 'sitting', set: 'setting', win: 'winning', swim: 'swimming', die: 'dying', lie: 'lying', agree: 'agreeing' }
  if (special[w]) return special[w]
  if (w.endsWith('ie')) return w.slice(0, -2) + 'ying'
  if (w.endsWith('e') && !w.endsWith('ee')) return w.slice(0, -1) + 'ing'
  return w + 'ing'
}
const NOT_VERB = /^(the|a|an|your|my|our|his|her|their|its|this|that|these|those|it|you|him|them|us|me|any|some|all|more|such|each|every|working|seeing|hearing)$/i
const baseToPast: Record<string, string> = { go: 'went', come: 'came', see: 'saw', buy: 'bought', eat: 'ate', take: 'took', meet: 'met', visit: 'visited', write: 'wrote', have: 'had', get: 'got', give: 'gave', make: 'made', tell: 'told', say: 'said', leave: 'left', find: 'found' }
const pastOnlyToBase: Record<string, string> = { went: 'go', came: 'come', saw: 'see', took: 'take', gave: 'give', wrote: 'write', ate: 'eat', knew: 'know', began: 'begin', spoke: 'speak', did: 'do' }
const AUX = '(?:is|are|was|were|has|have|had|will|would|can|could|should|must|may|might|does|do|did)'

const BE_BEFORE = /\b(am|is|are|was|were|be|been|being)\s+$/i
const COMPARATIVES = 'taller|bigger|smaller|wider|longer|shorter|higher|lower|cheaper|faster|stronger|richer|poorer|easier|better|worse|larger|older|younger|cleverer|greater|harder|happier|busier|safer|nearer|heavier|deeper'
const PARTICIPLE: Record<string, string> = { build: 'built', write: 'written', wrote: 'written', took: 'taken', gave: 'given', ate: 'eaten', did: 'done', saw: 'seen', began: 'begun', broke: 'broken', chose: 'chosen', drove: 'driven', spoke: 'spoken', stole: 'stolen', bring: 'brought', buy: 'bought', catch: 'caught', teach: 'taught', sell: 'sold', send: 'sent', make: 'made', give: 'given', take: 'taken', hold: 'held', find: 'found' }
// A wrong sentence quoted as a teaching example ("… have risen" → has risen) is not the writer's error.
const quotedExample = (m: RegExpExecArray, text: string) => { const after = text.slice(m.index + m[0].length, m.index + m[0].length + 160); const q = after.indexOf('"'); return q >= 0 && /^"\s*(→|->)/.test(after.slice(q)) && !after.slice(0, q).includes('\n') }
const P = (tag: string, kind: IssueKind, re: RegExp, fix: (m: RegExpExecArray) => string, en: string, bn: string, skip?: Rule['skip']): Rule => ({ tag, kind, severity: 'error', re, fix, explain: () => ({ en, bn }), skip: (m, text) => quotedExample(m, text) || (skip ? skip(m, text) : false) })
const PACK_RULES: Rule[] = [
  P('sva', 'grammar', /\bthere (is|was) (many|several|few|various|numerous|two|three|four|five|some reasons|many reasons)\b/gi, m => `there ${m[1].toLowerCase() === 'is' ? 'are' : 'were'} ${m[2]}`, 'Use "there are / there were" before a plural noun.', 'বহুবচন noun-এর আগে "there are/were"।'),
  P('sva', 'grammar', /\bthe number of (\w+) (have|are|were)\b/gi, m => `the number of ${m[1]} ${({ have: 'has', are: 'is', were: 'was' } as Record<string, string>)[m[2].toLowerCase()]}`, '"The number of…" takes a singular verb. ("A number of…" takes a plural verb.)', '"the number of"-এর সঙ্গে একবচন verb।'),
  P('sva', 'grammar', /\b(mathematics|economics|physics|statistics|politics as a subject|news) (are|were|have)\b/gi, m => `${m[1]} ${({ are: 'is', were: 'was', have: 'has' } as Record<string, string>)[m[2].toLowerCase()]}`, 'Subjects ending in -ics, and "news", take a singular verb.', '-ics দিয়ে শেষ বিষয় ও "news" একবচন verb নেয়।'),
  P('preposition', 'grammar', /\b(good|bad|weak|poor|excellent|strong) in (English|Bangla|mathematics|maths|math|science|physics|chemistry|history|accounting|sports)\b/gi, m => `${m[1]} at ${m[2]}`, 'We are good (or bad) AT a subject or skill.', 'বিষয় বা দক্ষতায় ভালো/খারাপ বোঝাতে "at"।'),
  P('preposition', 'grammar', /\b(reach|reached|reaches|reaching) to (?=the |a |an |his |her |our |their |my |home|school|office|[A-Z])/g, m => `${m[1]} `, '"Reach" takes a direct object: "reach the station".', '"reach"-এর পরে "to" বসে না।'),
  P('preposition', 'grammar', /\b(married|engaged) with\b/gi, m => `${m[1]} to`, 'We are married (or engaged) TO someone.', '"married to"।'),
  P('preposition', 'grammar', /\bon (\d{1,2}(?::\d{2})?\s?(?:am|pm|a\.m\.|p\.m\.|o'clock))/gi, m => `at ${m[1]}`, 'Clock times take "at".', 'ঘড়ির সময়ের আগে "at"।'),
  P('preposition', 'grammar', /\b(enter|entered|enters|entering) into (the |a |his |her |our |their |my )(room|house|office|building|class|classroom|hall|shop|bank|station)\b/gi, m => `${m[1]} ${m[2]}${m[3]}`, 'We enter a place without "into". ("Enter into an agreement" is correct.)', 'স্থানে প্রবেশ বোঝাতে "enter"-এর পরে "into" নয়।'),
  P('preposition', 'grammar', /\bcomply to\b/gi, () => 'comply with', '"Comply with" a rule or law.', '"comply with"।'),
  P('comparative', 'grammar', /\b(senior|junior|superior|inferior|prior) than\b/gi, m => `${m[1]} to`, 'These Latin comparatives take "to", not "than".', 'এগুলোর পরে "than" নয়, "to"।'),
  P('comparative', 'grammar', new RegExp(`\\bmore (${COMPARATIVES})\\b`, 'gi'), m => m[1], 'Do not combine "more" with an -er comparative.', '"more" ও -er একসঙ্গে নয়।'),
  P('tense', 'grammar', /\bif it will\b/gi, () => 'if it', 'In the if-clause of a first conditional, use the present: "If it rains…".', 'first conditional-এর if-clause-এ present: "If it rains"।'),
  P('tense', 'grammar', /\b(have|has) (\w+(?:ed|en|ght|wn|ne|t)) [^.!?]{0,40}?\b(yesterday|last (?:week|month|year|night)|\w+ (?:days?|weeks?|months?|years?) ago)\b/gi, m => m[0], 'A finished past time (yesterday, last week, …ago) needs the simple past, not the present perfect.', 'নির্দিষ্ট অতীত সময়ে (yesterday, last week, ago) simple past।',
    (m, text) => /\bsince\b/i.test(m[0]) || /\bsince\s*$/i.test(text.slice(Math.max(0, m.index - 10), m.index))),
  P('verbform', 'grammar', new RegExp(`\\b(was|were|is|are|been|being) (${Object.keys(PARTICIPLE).join('|')})\\b`, 'gi'), m => `${m[1]} ${PARTICIPLE[m[2].toLowerCase()]}`, 'The passive needs the past participle (built, written, taken).', 'passive-এ past participle (V3) লাগে।',
    (m, text) => /^(make|give|take|find|hold|send|sell|buy|bring|catch|teach)$/i.test(m[2]) && /^\s+(to|of)\b/i.test(text.slice(m.index + m[0].length))),
  P('gerund', 'grammar', /\b(suggest|suggested|suggests|avoid|avoided|avoids|enjoy|enjoyed|enjoys|finish|finished|finishes|deny|denied|denies|mind|minded) to ([a-z]+)\b/gi, m => `${m[1]} ${m[2].endsWith('e') && !m[2].endsWith('ee') ? m[2].slice(0, -1) : m[2]}ing`, 'These verbs take the -ing form: "suggest visiting", "avoid answering".', 'এই verb-গুলোর পরে -ing বসে।',
    m => NOT_VERB.test(m[2]) || /^(me|him|her|us|them|everyone)$/i.test(m[2])),
  P('countable', 'grammar', /\bless (people|students|friends|books|cars|jobs|children|workers|teachers|members|items|cases|accidents|mistakes|errors|vehicles|customers)\b/gi, m => `fewer ${m[1]}`, 'Use "fewer" with plural countable nouns, "less" with uncountable nouns.', 'গণনীয় বহুবচনের সঙ্গে "fewer"।'),
  P('countable', 'grammar', /\bone of (my|his|her|our|their|these|those) (friend|reason|student|problem|teacher|member|country|city|cause|brother|sister|colleague|neighbour|neighbor)\b(?!s)/gi, m => `one of ${m[1]} ${m[2]}s`, '"One of…" is followed by a plural noun: "one of my friends".', '"one of"-এর পরে বহুবচন noun।'),
  P('conjunction', 'grammar', /(?:^|(?<=[.!?]\s))Because\b([^.!?;,]{3,100}),\s*so\b/g, m => `Because${m[1]},`, 'Use "because" or "so", not both in one sentence.', '"because" ও "so" একসঙ্গে নয়।'),
  P('conjunction', 'grammar', /\bno sooner\b([^.!?]{3,100}?)\bwhen\b/gi, m => `no sooner${m[1]}than`, '"No sooner… than" (not "when").', '"no sooner… than"।'),
  P('conjunction', 'grammar', /\b(hardly|scarcely) had\b([^.!?]{3,100}?)\bthan\b/gi, m => `${m[1]} had${m[2]}when`, '"Hardly/Scarcely… when" (not "than").', '"hardly… when"।'),
  P('redundancy', 'style', /\b(returned|returns|returning) back\b/gi, m => m[1], '"Return" already means "go back".', '"return" মানেই ফিরে আসা।'),
  P('redundancy', 'style', /\b(repeat|repeated|repeats|repeating) (it|this|that|them) again\b/gi, m => `${m[1]} ${m[2]}`, '"Repeat" already means "do or say again".', '"repeat" মানেই আবার করা বা বলা।'),
  P('redundancy', 'style', /\b(very|more|most|quite|so) unique\b/gi, () => 'unique', '"Unique" means "the only one", so it cannot be graded.', '"unique"-এর আগে very/more বসে না।'),
  P('redundancy', 'style', /\breason (is|was) because\b/gi, m => `reason ${m[1]} that`, 'Say "the reason is that…" ("because" repeats the idea of "reason").', '"the reason is that…"।'),
  P('pronoun', 'grammar', /\bbetween you and I\b/gi, () => 'between you and me', 'After a preposition, use the object pronoun: "between you and me".', 'preposition-এর পরে object pronoun: "me"।'),
  P('pronoun', 'grammar', /(?:^|(?<=[.!?]\s))Me and (my|his|her|our|their) (\w+)/g, m => `${m[1][0].toUpperCase() + m[1].slice(1)} ${m[2]} and I`, 'As a subject, use "I", and put it last: "My brother and I".', 'subject হিসেবে "I", এবং শেষে।'),
  P('pronoun', 'grammar', /\bit's (own|policy|policies|role|members|value|name|staff|budget|decision|capital|economy|population|history|employees|customers|goals?|citizens)\b/gi, m => `its ${m[1]}`, '"Its" is the possessive; "it\'s" means "it is".', '"its" অধিকারবাচক; "it\'s" = it is।'),
  P('word-form', 'grammar', /\bthe (develop|improve|achieve|employ|manage|establish|announce|govern|able|important|confident) of\b/gi, m => `the ${({ develop: 'development', improve: 'improvement', achieve: 'achievement', employ: 'employment', manage: 'management', establish: 'establishment', announce: 'announcement', govern: 'government', able: 'ability', important: 'importance', confident: 'confidence' } as Record<string, string>)[m[1].toLowerCase()]} of`, 'After "the", a noun is needed: "the development of".', '"the"-এর পরে noun লাগে।'),
  P('word-form', 'grammar', /\bvery (confidence|importance|patience|independence|difference|intelligence)\b/gi, m => `very ${({ confidence: 'confident', importance: 'important', patience: 'patient', independence: 'independent', difference: 'different', intelligence: 'intelligent' } as Record<string, string>)[m[1].toLowerCase()]}`, 'After "very", use an adjective: "very confident".', '"very"-এর পরে adjective।'),
  P('collocation', 'vocabulary', /\b(do|does|did|doing|done) (a |the |many |some |more )?(mistakes?|decisions?|progress|efforts?)\b/gi, m => `${({ do: 'make', does: 'makes', did: 'made', doing: 'making', done: 'made' } as Record<string, string>)[m[1].toLowerCase()]} ${m[2] ?? ''}${m[3]}`, 'We MAKE a mistake, a decision, progress and an effort.', 'mistake, decision, progress, effort-এর সঙ্গে "make"।'),
  P('collocation', 'vocabulary', /\b(do|does|did|doing) (the |some |necessary |the necessary |urgent )?(steps|measures)\b/gi, m => `${({ do: 'take', does: 'takes', did: 'took', doing: 'taking' } as Record<string, string>)[m[1].toLowerCase()]} ${m[2] ?? ''}${m[3]}`, 'We TAKE steps or measures.', 'steps/measures-এর সঙ্গে "take"।'),
  P('collocation', 'vocabulary', /\b(give|gives|gave|giving|given) (more |much |special |great )?importance on\b/gi, m => `${m[1]} ${m[2] ?? ''}importance to`, '"Give importance to" (or "attach importance to").', '"give importance to"।'),
  P('collocation', 'vocabulary', /\bstrong rain\b/gi, () => 'heavy rain', 'The natural collocation is "heavy rain".', 'স্বাভাবিক collocation: "heavy rain"।'),
  P('word-choice', 'vocabulary', /\b(told) that\b/gi, () => 'said that', '"Tell" needs a person ("told me that"); otherwise use "say that".', '"tell"-এর পরে ব্যক্তি লাগে; নইলে "say that"।', (m, text) => BE_BEFORE.test(text.slice(Math.max(0, m.index - 12), m.index))),
  P('word-choice', 'vocabulary', /\bborrow (me|him|her|us|them)\b/gi, m => `lend ${m[1]}`, '"Lend" = give for a time; "borrow" = take for a time.', '"lend" = ধার দেওয়া; "borrow" = ধার নেওয়া।'),
  P('word-choice', 'vocabulary', /\bred hand\b/gi, () => 'red-handed', 'The idiom is "caught red-handed".', 'idiom: "red-handed"।'),
  P('word-choice', 'vocabulary', /\bcousin (brother|sister)\b/gi, () => 'cousin', '"Cousin" already means a male or female cousin.', '"cousin" ছেলে ও মেয়ে উভয়কেই বোঝায়।'),
  P('speech', 'grammar', /\basked (me|him|her|them|us) (where|what|why|when|how) (was|were|is|are|did|do|does) (I|he|she|they|we|you|it)\b/gi, m => `asked ${m[1]} ${m[2]} ${m[4]} ${m[3]}`, 'In a reported question, the subject comes before the verb.', 'reported প্রশ্নে subject verb-এর আগে বসে।'),
  P('speech', 'grammar', /\bsaid (me|him|us|them)\b/gi, m => `told ${m[1]}`, '"Tell someone" or "say to someone"; not "say someone".', '"tell" + ব্যক্তি, অথবা "say to" + ব্যক্তি।'),
  P('question', 'grammar', /(?:^|(?<=[.!?]\s))(Why|What|Where|When|How) (you|he|she|they|we|I) (are|is|am|was|were)\b(?=[^.!?]*\?)/g, m => `${m[1]} ${m[3]} ${m[2]}`, 'In a direct question, the verb comes before the subject: "Why are you late?"', 'প্রশ্নে verb subject-এর আগে বসে।'),
  P('question', 'grammar', /\b(you|they|we) (are|were) ([^.?!,]{1,60}), isn't it\?/gi, m => `${m[1]} ${m[2]} ${m[3]}, ${m[2] === 'are' ? "aren't" : "weren't"} ${m[1].toLowerCase()}?`, 'A question tag repeats the auxiliary and the subject: "You are coming, aren\'t you?"', 'question tag-এ auxiliary ও subject আবার বসে।'),
]

// M10: a plural noun straight after a preposition is the object of the preposition, not the subject
// ("The effect of these policies on children depends…", "The number of students has…").
const AFTER_PREP = /\b(of|on|for|to|with|by|from|in|among|about|between|than|at|into|over|under|against|without|like)\s+$/i

const RULES: Rule[] = [
  // ── Subject–verb agreement ──
  {
    tag: 'sva', kind: 'grammar', severity: 'error',
    re: /\b(people|children|police|men|women|students|citizens|they|we|you)\s+(is|was|has)\b/gi,
    skip: (m, text) => /\b(each|one|either|neither|none|every one)\s+of\s+(the|these|those|our|their|my|his|her)\s+$/i.test(text.slice(Math.max(0, m.index - 30), m.index)) || AFTER_PREP.test(text.slice(Math.max(0, m.index - 12), m.index)),
    fix: m => `${m[1]} ${({ is: 'are', was: 'were', has: 'have' } as Record<string, string>)[m[2].toLowerCase()]}`,
    explain: m => ({
      en: `"${m[1]}" is plural, so it takes a plural verb ("${({ is: 'are', was: 'were', has: 'have' } as Record<string, string>)[m[2].toLowerCase()]}"), not "${m[2]}".`,
      bn: `"${m[1]}" বহুবচন (plural), তাই এর সঙ্গে "${m[2]}" নয়, plural verb ব্যবহার করতে হবে।`,
    }),
  },
  {
    tag: 'sva', kind: 'grammar', severity: 'error',
    skip: (m, text) => /\b(each|one|either|neither|none|every one)\s+of\s+(the|these|those|our|their|my|his|her)\s+$/i.test(text.slice(Math.max(0, m.index - 30), m.index)) || AFTER_PREP.test(text.slice(Math.max(0, m.index - 12), m.index)),
    re: /\b(people|children|students|they|we|farmers|workers|citizens|families|teachers|many people|most people)\s+(goes|does|has|wants|makes|says|takes|gets|comes|needs|works|lives|faces|thinks|believes|depends|uses|spends|feels|knows)\b/gi,
    fix: m => `${m[1]} ${({ goes: 'go', does: 'do', has: 'have' } as Record<string, string>)[m[2].toLowerCase()] ?? m[2].replace(/ies$/, 'y').replace(/(ss|sh|ch|x|o)es$/, '$1').replace(/s$/, '')}`,
    explain: m => ({ en: `"${m[1]}" is plural, so the verb takes no -s: "${m[1]} ${({ goes: 'go', does: 'do', has: 'have' } as Record<string, string>)[m[2].toLowerCase()] ?? m[2].replace(/s$/, '')}".`, bn: `"${m[1]}" বহুবচন, তাই verb-এর সঙ্গে s/es যোগ হবে না।` }),
  },
  {
    tag: 'sva', kind: 'grammar', severity: 'error',
    re: /\b((?:my|his|her|our|their|the|a|this|that|every)\s+(?:mother|father|brother|sister|friend|teacher|manager|company|government|bank|family|country|city|student|officer|neighbour|neighbor|boss|son|daughter|uncle|aunt))\s+(go|do|have|want|like|need|say|make|take|play|live|work|study|think|know|come|get|give|try|use|write|read|help|believe|teach|watch|become|provide|create|prepare|cook|travel|earn|run|own|sell|buy|walk|drive|visit|support|spend)\b/gi,
    skip: (m, text) => /\b(did|does|do|will|would|can|could|should|shall|may|might|must|to|let|make|makes|help|helps|and|or)\s+$/i.test(text.slice(Math.max(0, m.index - 12), m.index)),
    fix: m => `${m[1]} ${({ go: 'goes', do: 'does', have: 'has', study: 'studies', try: 'tries', teach: 'teaches', watch: 'watches' } as Record<string, string>)[m[2].toLowerCase()] ?? m[2] + 's'}`,
    explain: m => ({ en: `"${m[1]}" is a singular subject, so the present-simple verb takes -s/-es.`, bn: `"${m[1]}" একবচন subject, তাই present simple-এ verb-এর সঙ্গে s/es যোগ হয়।` }),
  },
  {
    tag: 'sva', kind: 'grammar', severity: 'error',
    re: /\b(I|you|we|they)\s+(goes|does|reads|writes|works|lives|wants|needs|likes|makes|takes|gets|comes|thinks|knows|studies|plays|helps|uses|says)\b/g,
    fix: m => `${m[1]} ${({ goes: 'go', does: 'do', studies: 'study', says: 'say' } as Record<string, string>)[m[2]] ?? m[2].replace(/s$/, '')}`,
    explain: m => ({ en: `With "${m[1]}", the present-simple verb has no -s: "${m[1]} ${({ goes: 'go', does: 'do', studies: 'study' } as Record<string, string>)[m[2]] ?? m[2].replace(/s$/, '')}".`, bn: `"${m[1]}"-এর সঙ্গে verb-এ s/es বসে না।` }),
  },
  {
    tag: 'sva', kind: 'grammar', severity: 'error',
    re: /\b(I)\s+(is|has)\b/g,
    fix: m => `I ${m[2] === 'is' ? 'am' : 'have'}`,
    explain: () => ({ en: '"I" always takes "am" (be) and "have" (have) in the present tense.', bn: '"I"-এর সঙ্গে present tense-এ "am" এবং "have" বসে, "is" বা "has" নয়।' }),
  },
  {
    tag: 'sva', kind: 'grammar', severity: 'error',
    re: /(?<!\b(?:did|does|do|will|would|can|could|should|shall|may|might|must|to|let|make|makes|help|helps)\s)\b(he|she|it)\s+(go|do|have|want|like|need|say|make|take|play|live|work|study|think|know|come|get|give|try|use|write|read|help|believe|teach|watch|become|provide|create)\b(?!\s+(?:to\b)?\s*$)/gi,
    fix: m => `${m[1]} ${thirdPerson[m[2].toLowerCase()]}`,
    explain: m => ({
      en: `With "${m[1]}" (third person singular) in the present simple, the verb takes -s/-es: "${m[1]} ${thirdPerson[m[2].toLowerCase()]}".`,
      bn: `"${m[1]}" third person singular, তাই present simple tense-এ verb-এর সঙ্গে s/es যোগ হয়: "${thirdPerson[m[2].toLowerCase()]}"।`,
    }),
  },
  {
    tag: 'sva', kind: 'grammar', severity: 'error',
    re: /\b(everyone|everybody|each|nobody|someone|somebody|anyone|anybody|every student|every citizen)\s+(are|were|have)\b/gi,
    fix: m => `${m[1]} ${({ are: 'is', were: 'was', have: 'has' } as Record<string, string>)[m[2].toLowerCase()]}`,
    explain: m => ({ en: `"${m[1]}" is grammatically singular, so it takes a singular verb.`, bn: `"${m[1]}" অর্থে অনেকজন বোঝালেও ব্যাকরণগতভাবে একবচন; তাই singular verb বসবে।` }),
  },
  {
    tag: 'sva', kind: 'grammar', severity: 'error',
    re: /\b(he|she|it)\s+(don't|do not)\b/gi,
    fix: m => `${m[1]} ${m[2].toLowerCase() === "don't" ? "doesn't" : 'does not'}`,
    explain: m => ({ en: `With "${m[1]}", the auxiliary is "does": "${m[1]} doesn't / does not", not "${m[2]}".`, bn: `"${m[1]}"-এর সঙ্গে auxiliary "does" বসে: "doesn't" বা "does not"।` }),
  },
  {
    tag: 'sva', kind: 'grammar', severity: 'error',
    re: /\b(each|either|neither|one|every one)\s+of\s+(the|these|those|our|their|my|his|her|its)\s+(\w+)\s+(have|are|were|do)\b/gi,
    fix: m => `${m[1]} of ${m[2]} ${m[3]} ${({ have: 'has', are: 'is', were: 'was', do: 'does' } as Record<string, string>)[m[4].toLowerCase()]}`,
    explain: m => ({ en: `The subject is "${m[1]}" (singular), not "${m[3]}", so the verb is singular.`, bn: `এখানে subject হলো "${m[1]}" (একবচন), "${m[3]}" নয়; তাই verb একবচন হবে।` }),
  },
  {
    tag: 'sva', kind: 'grammar', severity: 'error',
    re: /\b(the|this|that|such)\s+(news|information|advice|evidence|furniture|equipment)\s+(are|were|have)\b/gi,
    fix: m => `${m[1]} ${m[2]} ${({ are: 'is', were: 'was', have: 'has' } as Record<string, string>)[m[3].toLowerCase()]}`,
    explain: m => ({ en: `"${m[2]}" is uncountable and takes a singular verb, even though "news" ends in -s.`, bn: `"${m[2]}" অগণনীয়, তাই এর সঙ্গে একবচন verb বসে ("news" শেষে s থাকলেও)।` }),
  },
  // ── Tense / verb form ──
  {
    tag: 'verbform', kind: 'grammar', severity: 'error',
    re: /\b(did|didn't|does|doesn't|do|don't)\s+(not\s+)?(went|came|saw|took|gave|wrote|made|said|got|ate|knew|thought|bought|told|found|began|left|felt|brought)\b/gi,
    fix: m => `${m[1]} ${m[2] ?? ''}${pastToBase[m[3].toLowerCase()]}`.replace(/\s+/g, ' '),
    explain: m => ({ en: `After "${m[1]}", use the base form of the verb: "${pastToBase[m[3].toLowerCase()]}", not the past form "${m[3]}".`, bn: `"${m[1]}"-এর পরে verb-এর মূল রূপ (base form) বসে। "${m[1]}" নিজেই tense বহন করে, তাই "${m[3]}" নয়।` }),
  },
  {
    tag: 'verbform', kind: 'grammar', severity: 'error',
    re: /\b(am|is|are)\s+(agree|disagree)\b/gi,
    fix: m => m[2],
    explain: () => ({ en: '"Agree" is a verb, so we say "I agree", not "I am agree".', bn: '"agree" নিজেই একটি verb। তাই "I am agree" নয়, "I agree" লিখতে হবে। বাংলার "আমি একমত" সরাসরি অনুবাদ করলে এই ভুল হয়।' }),
  },
  {
    tag: 'verbform', kind: 'grammar', severity: 'error',
    re: /\b(is|are|am|was|were)\s+(consist|depend|belong|contain|exist|occur|seem|mean|matter)\b/gi,
    fix: m => {
      const v = m[2].toLowerCase(), b = m[1].toLowerCase()
      if (b === 'was' || b === 'were') return v === 'occur' ? 'occurred' : v.endsWith('e') ? v + 'd' : v + 'ed'
      return b === 'is' ? (v.endsWith('s') ? v + 'es' : v + 's') : v
    },
    explain: m => ({ en: `"${m[2]}" is a full verb and does not need "${m[1]}" before it.`, bn: `"${m[2]}" নিজেই পূর্ণ verb, এর আগে "${m[1]}" বসে না।` }),
  },
  {
    tag: 'verbform', kind: 'grammar', severity: 'error',
    re: /\b(is|are|was|were)\s+(happened|occurred|died|arrived|existed|emerged|appeared)\b/gi,
    fix: m => m[2],
    explain: m => ({ en: `"${m[2].replace(/ed$|d$/, '')}" is intransitive (it takes no object), so it cannot be made passive. Write "${m[2]}".`, bn: `এই verb-এর কোনো object নেই (intransitive), তাই passive voice হয় না। শুধু "${m[2]}" লিখুন।` }),
  },
  {
    tag: 'modal', kind: 'grammar', severity: 'error',
    re: /\b(can|could)\s+able\s+to\b/gi,
    fix: m => (m[1].toLowerCase() === 'can' ? 'can' : 'could'),
    explain: () => ({ en: '"Can" already means "be able to". Use one of them: "can do" or "is able to do".', bn: '"can" মানেই "পারা"; তাই "can able to" লিখলে একই অর্থ দুবার হয়।' }),
  },
  {
    tag: 'tense', kind: 'grammar', severity: 'error',
    re: /\b(am|is|are)\s+(\w+ing)\s+(here\s+|there\s+|in\s+\w+\s+)?(since|for\s+(?:\d+|two|three|four|five|six|many|several)\s+(?:years|months|days|weeks))\b/gi,
    fix: m => `${m[1].toLowerCase() === 'is' ? 'has' : 'have'} been ${m[2]} ${m[3] ?? ''}${m[4]}`.replace(/\s+/g, ' '),
    explain: () => ({ en: 'An action that started in the past and continues now uses the present perfect continuous: "have/has been + -ing".', bn: 'অতীতে শুরু হয়ে এখনও চলছে এমন কাজে present perfect continuous (have/has been + -ing) বসে। "since/for" দেখলে এটি মনে রাখুন।' }),
  },
  {
    tag: 'tense', kind: 'grammar', severity: 'error',
    re: /\bsince\s+((?:\d+|two|three|four|five|six|seven|eight|nine|ten|many|several)\s+(?:years|months|days|weeks|hours))\b/gi,
    fix: m => `for ${m[1]}`,
    explain: () => ({ en: 'Use "for" with a length of time (for five years) and "since" with a starting point (since 2019).', bn: 'সময়ের দৈর্ঘ্য বোঝাতে "for" (for five years), আর শুরুর সময় বোঝাতে "since" (since 2019)।' }),
  },
  {
    tag: 'modal', kind: 'grammar', severity: 'error',
    re: /\b(should|must|can|could|will|would|may|might|shall)\s+to\s+([a-z]+)\b/gi,
    skip: (m, text) => /\b(the|a|his|her|their|our|my|political|free|good)\s+$/i.test(text.slice(Math.max(0, m.index - 12), m.index)),
    fix: m => `${m[1]} ${m[2]}`,
    explain: m => ({ en: `A modal verb is followed by the base form without "to": "${m[1]} ${m[2]}". (Only "ought to" and "have to" take "to".)`, bn: `modal verb-এর পরে "to" ছাড়া base form বসে: "${m[1]} ${m[2]}"। শুধু "ought to" ও "have to"-তে "to" থাকে।` }),
  },
  {
    tag: 'verbform', kind: 'grammar', severity: 'error',
    re: /\b(will|would|can|could|should|must|may|might|shall)\s+(not\s+)?(went|came|saw|took|gave|wrote|ate|knew|began|spoke|did|held|made|told|found|left|felt|brought|bought|kept|sent|paid)\b/gi,
    // Past-only forms are fixed to the base form. Forms that are also past participles
    // ("held", "made") are not auto-fixed: the writer may have meant the passive ("will be held").
    fix: m => pastOnlyToBase[m[3].toLowerCase()] ? `${m[1]} ${m[2] ?? ''}${pastOnlyToBase[m[3].toLowerCase()]}`.replace(/\s+/g, ' ') : undefined,
    explain: m => pastOnlyToBase[m[3].toLowerCase()]
      ? ({ en: `After "${m[1]}", use the base form: "${pastOnlyToBase[m[3].toLowerCase()]}", not "${m[3]}".`, bn: `"${m[1]}"-এর পরে verb-এর base form বসে: "${pastOnlyToBase[m[3].toLowerCase()]}"।` })
      : ({ en: `After "${m[1]}", use either the base form (active: "${m[1]} hold/make…") or "be + ${m[3]}" (passive: "${m[1]} be ${m[3]}"). Choose the one that matches your meaning.`, bn: `"${m[1]}"-এর পরে হয় base form (active), নয়তো "be + ${m[3]}" (passive) বসে — যেমন "will be held"। আপনার অর্থ অনুযায়ী বেছে নিন।` }),
  },
  {
    tag: 'gerund', kind: 'grammar', severity: 'error',
    re: /\b(look(?:ing|s|ed)?\s+forward\s+to|with\s+a\s+view\s+to|object(?:s|ed)?\s+to|(?:am|is|are|was|were)\s+committed\s+to)\s+([a-z]+)\b/gi,
    skip: m => /ing$/i.test(m[2]) || NOT_VERB.test(m[2]),
    fix: m => `${m[1]} ${ingForm(m[2])}`,
    explain: m => ({ en: `In "${m[1].toLowerCase()}", "to" is a preposition, so it is followed by the -ing form: "${ingForm(m[2])}".`, bn: `"${m[1].toLowerCase()}"-এ "to" একটি preposition, তাই পরে -ing রূপ বসে: "${ingForm(m[2])}"।` }),
  },
  {
    tag: 'tense', kind: 'grammar', severity: 'error',
    re: /\b(yesterday|last\s+(?:night|week|month|year|summer|winter|friday|saturday|sunday|monday)|(?:two|three|four|five|\d+)\s+(?:days|weeks|months|years)\s+ago),?\s+(I|we|they|you|he|she)\s+(go|come|see|buy|eat|take|meet|visit|write|have|get|give|make|tell|say|leave|find)\b/gi,
    skip: (m, text) => /\bsince\s+$/i.test(text.slice(Math.max(0, m.index - 7), m.index)),
    fix: m => `${m[1]}${m[0].includes(',') ? ',' : ''} ${m[2]} ${baseToPast[m[3].toLowerCase()]}`,
    explain: m => ({ en: `"${m[1]}" refers to finished past time, so use the past simple: "${baseToPast[m[3].toLowerCase()]}".`, bn: `"${m[1]}" অতীতের নির্দিষ্ট সময় বোঝায়, তাই past simple: "${baseToPast[m[3].toLowerCase()]}"।` }),
  },
  // ── Comparatives ──
  {
    tag: 'comparative', kind: 'grammar', severity: 'error',
    re: /\b(more|most)\s+(better|worse|easier|bigger|higher|lower|larger|smaller|best|worst|easiest|biggest|cleverer|cheaper|faster|stronger|richer|poorer|older|younger|greater|longer|shorter|wider|safer|healthier|happier|harder|simpler|busier|cleverest|cheapest|fastest|strongest|richest|poorest|oldest|youngest|greatest|longest|highest|lowest|largest|smallest|safest|happiest|hardest|simplest)\b/gi,
    fix: m => m[2],
    explain: m => ({ en: `"${m[2]}" is already comparative/superlative, so "${m[1]}" is not needed.`, bn: `"${m[2]}" নিজেই তুলনাবাচক রূপ; এর আগে "${m[1]}" বসালে দ্বিগুণ তুলনা হয়ে যায়।` }),
  },
  // ── Articles ──
  {
    tag: 'article', kind: 'grammar', severity: 'error',
    re: /\b(a)\s+(?!(?:uni|use|usu|eu|one|once|ewe|uk\b|us\b))([aeio]\w*|hour\w*|honest\w*|honou?r\w*|heir\w*)\b/gi,
    fix: m => `${cap(m[1], 'an')} ${m[2]}`,
    explain: m => ({ en: `Use "an" before a vowel sound: "an ${m[2]}".`, bn: `স্বরধ্বনি (vowel sound) দিয়ে শুরু হওয়া শব্দের আগে "an" বসে: "an ${m[2]}"। লক্ষ করুন, নিয়মটি অক্ষর নয়, উচ্চারণের ওপর নির্ভর করে।` }),
  },
  {
    tag: 'article', kind: 'grammar', severity: 'error',
    re: /\b(an)\s+(?!(?:hour|honest|honou?r|heir|mba|mp|ngo|sme|fbi|mri|x-ray|nsu|rmg|sdg|llb|mbbs|fdi|lc|hsc|ssc))([b-df-hj-np-tv-z]\w*|uni\w*|use\w*|euro\w*|one\b)/gi,
    fix: m => `${cap(m[1], 'a')} ${m[2]}`,
    explain: m => ({ en: `Use "a" before a consonant sound: "a ${m[2]}".`, bn: `ব্যঞ্জনধ্বনি (consonant sound) দিয়ে শুরু হলে "a" বসে: "a ${m[2]}"। "university"-র উচ্চারণ "ইউ" দিয়ে, তাই "a university"।` }),
  },
  {
    tag: 'article', kind: 'grammar', severity: 'error',
    re: /\bthe\s+(Bangladesh|Dhaka|Chattogram|Chittagong|India|China|Japan|Asia|Europe|Africa|Sylhet|Khulna|Rajshahi)\b/g,
    fix: m => m[1],
    explain: () => ({ en: 'Most country and city names take no article: "Bangladesh", not "the Bangladesh". (Exceptions include "the United States" and "the Netherlands".)', bn: 'বেশিরভাগ দেশ ও শহরের নামের আগে "the" বসে না। ব্যতিক্রম: the United States, the United Kingdom, the Netherlands।' }),
  },
  // ── Countable / uncountable ──
  {
    tag: 'countable', kind: 'grammar', severity: 'error',
    re: new RegExp(`\\b(many|several|a few|few|these|those)\\s+(${Object.keys(uncountPlural).join('|')})\\b`, 'gi'),
    fix: m => {
      const n = uncountPlural[m[2].toLowerCase()], q = m[1].toLowerCase()
      return cap(m[1], q === 'many' || q === 'several' ? `a lot of ${n}` : q === 'few' ? `little ${n}` : q === 'a few' ? `a little ${n}` : `this ${n}`)
    },
    explain: m => ({ en: `"${uncountPlural[m[2].toLowerCase()]}" is uncountable: no plural, and no "many/few/these". Use "a lot of / much / a little ${uncountPlural[m[2].toLowerCase()]}".`, bn: `"${uncountPlural[m[2].toLowerCase()]}" অগণনীয়; এর বহুবচন হয় না এবং many/few বসে না। "a lot of" বা "much" ব্যবহার করুন।` }),
  },
  {
    tag: 'countable', kind: 'grammar', severity: 'error',
    re: new RegExp(`\\b(${Object.keys(uncountPlural).join('|')})\\b`, 'gi'),
    fix: m => cap(m[1], uncountPlural[m[1].toLowerCase()]),
    explain: m => ({ en: `"${uncountPlural[m[1].toLowerCase()]}" is uncountable in English and has no plural form. To count it, say "pieces of ${uncountPlural[m[1].toLowerCase()]}".`, bn: `ইংরেজিতে "${uncountPlural[m[1].toLowerCase()]}" অগণনীয় (uncountable), তাই এর বহুবচন হয় না। বাংলায় "তথ্যগুলো" বলা গেলেও ইংরেজিতে "informations" ভুল।` }),
  },
  {
    tag: 'countable', kind: 'grammar', severity: 'error',
    re: new RegExp(`\\bmany\\s+(${uncountable})\\b`, 'gi'),
    fix: m => `${cap(m[0], 'much')} ${m[1]}`,
    explain: m => ({ en: `"${m[1]}" is uncountable, so use "much" or "a great deal of", not "many".`, bn: `অগণনীয় শব্দের (${m[1]}) আগে "many" নয়, "much" বা "a great deal of" বসে।` }),
  },
  {
    tag: 'countable', kind: 'grammar', severity: 'error',
    re: /\bmuch\s+(people|problems|students|countries|jobs|opportunities|challenges|books|citizens)\b/gi,
    fix: m => `${cap(m[0], 'many')} ${m[1]}`,
    explain: m => ({ en: `"${m[1]}" is countable, so use "many", not "much".`, bn: `গণনাযোগ্য বহুবচন শব্দের (${m[1]}) আগে "many" বসে, "much" নয়।` }),
  },
  {
    tag: 'countable', kind: 'grammar', severity: 'error',
    re: /\bevery\s+(students|citizens|countries|members|teachers|employees|banks|sectors|people|days)\b/gi,
    fix: m => `${m[0].split(/\s+/)[0]} ${({ students: 'student', citizens: 'citizen', countries: 'country', members: 'member', teachers: 'teacher', employees: 'employee', banks: 'bank', sectors: 'sector', people: 'person', days: 'day' } as Record<string, string>)[m[1].toLowerCase()]}`,
    explain: () => ({ en: '"Every" is followed by a singular noun: "every student", not "every students".', bn: '"every"-এর পরে সবসময় একবচন noun বসে।' }),
  },
  {
    tag: 'countable', kind: 'grammar', severity: 'error',
    re: /\bone of the (student|country|problem|reason|factor|cause|issue|sector|challenge|city|bank|example|member|leader|method|step|way)\b(?!s)/gi,
    fix: m => `one of the ${m[1].endsWith('y') && !/[aeiou]y$/i.test(m[1]) ? m[1].slice(0, -1) + 'ies' : m[1] + 's'}`,
    explain: () => ({ en: '"One of the…" is followed by a plural noun, because you pick one from a group: "one of the problems".', bn: '"One of the"-এর পরে plural noun বসে, কারণ একটি দলের মধ্য থেকে একটিকে বোঝানো হয়।' }),
  },
  {
    tag: 'countable', kind: 'grammar', severity: 'error',
    re: /\b(an?)\s+(advice|information|news|furniture|equipment|luggage|baggage|evidence|homework|feedback)\b(?=\s*(?:[.,;:!?]|$|\s+(?:about|on|for|from|to|that|which|is|was|and|or|in|of|regarding)\b))/gi,
    fix: m => `${cap(m[1], 'a')} piece of ${m[2]}`,
    explain: m => ({ en: `"${m[2]}" is uncountable, so it cannot take "a/an". Say "a piece of ${m[2]}", "some ${m[2]}", or just "${m[2]}".`, bn: `"${m[2]}" অগণনীয়, তাই এর আগে a/an বসে না। "a piece of ${m[2]}" বা "some ${m[2]}" লিখুন।` }),
  },
  // ── Redundancy / preposition errors common in Bangladesh ──
  ...([
    ['discuss about', 'discuss', 'preposition', '"Discuss" takes a direct object: "discuss the issue", not "discuss about the issue".', '"discuss" মানেই "নিয়ে আলোচনা করা"; তাই "about" লাগে না।'],
    ['discussed about', 'discussed', 'preposition', '"Discuss" takes a direct object without "about".', '"discuss"-এর পরে "about" বসে না।'],
    ['mention about', 'mention', 'preposition', '"Mention" takes a direct object: "mention the problem".', '"mention"-এর পরে "about" বসে না।'],
    ['emphasize on', 'emphasize', 'preposition', 'The verb "emphasize" takes a direct object. ("Emphasis on" is correct for the noun.)', 'verb "emphasize"-এর পরে "on" বসে না; noun "emphasis"-এর পরে "on" বসে।'],
    ['emphasise on', 'emphasise', 'preposition', 'The verb "emphasise" takes a direct object.', 'verb "emphasise"-এর পরে "on" বসে না।'],
    ['return back', 'return', 'redundancy', '"Return" already means "go back".', '"return" মানেই ফিরে আসা, তাই "back" অপ্রয়োজনীয়।'],
    ['revert back', 'revert', 'redundancy', '"Revert" already contains the idea of "back". In formal emails, "reply" is clearer.', '"revert" মানেই আগের অবস্থায় ফেরা; "back" লাগে না। ইমেইলে "reply" লিখুন।'],
    ['cope up with', 'cope with', 'preposition', 'The phrase is "cope with", without "up".', 'সঠিক phrase হলো "cope with"; "up" বসে না।'],
    ['repeat again', 'repeat', 'redundancy', '"Repeat" already means "do again".', '"repeat" মানেই আবার করা।'],
    ['despite of', 'despite', 'preposition', 'Use "despite" or "in spite of", never "despite of".', '"despite" অথবা "in spite of" — দুটোর মিশ্রণ "despite of" ভুল।'],
    ['in my opinion i think', 'In my opinion,', 'redundancy', '"In my opinion" and "I think" say the same thing. Keep one.', '"In my opinion" ও "I think" একই অর্থ বহন করে; একটি রাখুন।'],
    ['according to me', 'in my view', 'vocabulary', '"According to" introduces another source. For your own view, write "In my view" or "I believe".', '"According to" অন্যের মত উল্লেখ করতে ব্যবহৃত হয়। নিজের মতের জন্য "In my view" লিখুন।'],
    ['the both', 'both', 'article', 'Write "both" or "both the"; "the both" is incorrect.', '"the both" ভুল; "both" লিখুন।'],
    ['very much important', 'very important', 'vocabulary', '"Very much" does not modify adjectives like "important". Write "very important" or "crucial".', '"very much important" ভুল গঠন; "very important" বা "crucial" লিখুন।'],
    ['each and every', 'every', 'redundancy', '"Each and every" is wordy. "Every" or "each" is enough in formal writing.', '"each and every" অপ্রয়োজনীয়ভাবে দীর্ঘ; "every" যথেষ্ট।'],
  ] as const).map(([from, to, tag, en, bn]): Rule => ({
    tag, kind: tag === 'vocabulary' ? 'vocabulary' : 'grammar', severity: 'error',
    re: new RegExp(`\\b${from}\\b`, 'gi'),
    fix: m => cap(m[0], to), explain: () => ({ en, bn }),
  })),
  {
    tag: 'preposition', kind: 'grammar', severity: 'error',
    re: /\b(we|they|i|you|he|she|it|people|bangladesh|students|youths?)\s+(lack|lacks|lacked)\s+of\b/gi,
    fix: m => `${m[1]} ${m[2]}`,
    explain: () => ({ en: 'The verb "lack" takes a direct object: "We lack skills". ("A lack of skills" is correct for the noun.)', bn: 'verb "lack"-এর পরে "of" বসে না; noun "a lack of"-এর পরে বসে।' }),
  },
  {
    tag: 'conjunction', kind: 'grammar', severity: 'error',
    re: /\b(although|though)\b([^.!?]{3,120}?),\s*but\b/gi,
    fix: m => `${m[1]}${m[2]},`,
    explain: () => ({ en: '"Although" and "but" both show contrast. Use only one of them in a sentence.', bn: 'বাংলায় "যদিও... কিন্তু" একসঙ্গে বলা যায়, কিন্তু ইংরেজিতে "although" ও "but" একই বাক্যে বসে না।' }),
  },
  {
    tag: 'redundancy', kind: 'style', severity: 'suggestion',
    re: /\bsuch as\b([^.!?]{3,120}?),?\s*etc\.?/gi,
    fix: m => `such as${m[1]}`,
    explain: () => ({ en: '"Such as" already signals that the list is incomplete, so "etc." is unnecessary.', bn: '"such as" বললেই বোঝা যায় তালিকাটি অসম্পূর্ণ; তাই "etc." লাগে না।' }),
  },
  // ── Spelling ──
  {
    tag: 'spelling', kind: 'vocabulary', severity: 'error',
    re: new RegExp(`\\b(${Object.keys(spelling).filter(k => !k.endsWith('_')).join('|')})\\b`, 'gi'),
    fix: m => cap(m[1], spelling[m[1].toLowerCase()]),
    explain: m => ({ en: `Spelling: "${spelling[m[1].toLowerCase()]}".`, bn: `সঠিক বানান: "${spelling[m[1].toLowerCase()]}"।` }),
  },
  {
    tag: 'spelling', kind: 'grammar', severity: 'error',
    re: /\bit's\s+(own|role|impact|effect|people|citizens|economy|growth|importance)\b/gi,
    fix: m => `its ${m[1]}`,
    explain: () => ({ en: '"It\'s" means "it is". The possessive form is "its" (no apostrophe).', bn: '"it\'s" = "it is"। অধিকার বোঝাতে apostrophe ছাড়া "its" লিখুন।' }),
  },
  {
    tag: 'spelling', kind: 'grammar', severity: 'error',
    re: /\b(its)\s+(not|true|clear|obvious|necessary|time|high time|important that|difficult to|easy to|possible to|impossible to)\b/gi,
    fix: m => `${cap(m[1], "it's")} ${m[2]}`,
    explain: () => ({ en: '"Its" is possessive (its role). For "it is", write "it\'s", or better in formal writing, "it is".', bn: '"its" অধিকার বোঝায়। "it is" বোঝাতে "it\'s" বা আনুষ্ঠানিক লেখায় "it is" লিখুন।' }),
  },
  // ── Mechanics ──
  {
    tag: 'capital', kind: 'grammar', severity: 'error',
    re: /(?<=^|\s)i(?=\s|'m|'ve|'d|'ll|[,.!?])/g,
    fix: () => 'I',
    explain: () => ({ en: 'The pronoun "I" is always a capital letter.', bn: '"I" সবসময় বড় হাতের অক্ষরে লেখা হয়।' }),
  },
  {
    tag: 'repeat', kind: 'grammar', severity: 'error',
    re: /\b(\w+)\s+\1\b/gi,
    skip: m => ['that', 'had', 'very'].includes(m[1].toLowerCase()) || /^\d+$/.test(m[1]),
    fix: m => m[1],
    explain: m => ({ en: `The word "${m[1]}" is repeated.`, bn: `"${m[1]}" শব্দটি দুবার লেখা হয়েছে।` }),
  },
  {
    tag: 'punctuation', kind: 'grammar', severity: 'error',
    re: new RegExp(`(^|[.!?]\\s+|\\n)(${['However', 'Moreover', 'Furthermore', 'In conclusion', 'In addition', 'For example', 'For instance', 'Consequently', 'As a result', 'On the other hand', 'Additionally', 'In contrast', 'Nevertheless'].map(w => `[${w[0]}${w[0].toLowerCase()}]${w.slice(1)}`).join('|')})(\\s+)(?=[a-z])(?!(?:of|to)\\b)`, 'g'),
    fix: m => `${m[1]}${m[2][0].toUpperCase()}${m[2].slice(1)},${m[3]}`,
    explain: m => ({ en: `Put a comma after an introductory word or phrase: "${m[2]}, …".`, bn: `বাক্যের শুরুতে transition word (${m[2]}) থাকলে এর পরে comma বসে।` }),
  },
  {
    // A comma after a short opening adverb is common but optional, so this is only a suggestion.
    tag: 'punctuation', kind: 'style', severity: 'suggestion',
    re: new RegExp(`(^|[.!?]\\s+|\\n)(${['Nowadays', 'Therefore', 'Finally', 'Firstly', 'Secondly', 'Thus'].map(w => `[${w[0]}${w[0].toLowerCase()}]${w.slice(1)}`).join('|')})(\\s+)(?=[a-z])`, 'g'),
    fix: m => `${m[1]}${m[2][0].toUpperCase()}${m[2].slice(1)},${m[3]}`,
    explain: m => ({ en: `Optional: a comma after "${m[2]}" often makes the sentence easier to read. It is not an error to leave it out.`, bn: `ঐচ্ছিক: "${m[2]}"-এর পরে comma দিলে পড়া সহজ হয়; না দিলে ভুল নয়।` }),
  },
  {
    // Comma splice: two complete clauses joined only by a comma ("Prices are rising, people are suffering").
    tag: 'runon', kind: 'structure', severity: 'error',
    re: new RegExp(`(^|[.!?]\\s+|\\n)((?:the|a|an|my|our|their|his|her|this|these|prices|people|i|we|they|he|she|it)\\b[^,.;!?\\n]*?\\b${AUX}\\b[^,.;!?\\n]*?),\\s+((?:i|we|they|he|she|it|people|there|this|many people)\\s+${AUX}\\b)`, 'gi'),
    skip: m => /\b(who|which|that|if|when|because|although|though|while|since|as|unless|after|before|where|whether)\b/i.test(m[2]),
    fix: m => `${m[1]}${m[2]}; ${m[3]}`,
    explain: () => ({ en: 'Two complete sentences are joined only by a comma (a comma splice). Use a full stop, a semicolon, or a linking word such as "and", "so" or "because".', bn: 'দুটি পূর্ণ বাক্য শুধু comma দিয়ে যুক্ত হয়েছে (comma splice)। full stop, semicolon অথবা "and/so/because"-এর মতো সংযোজক ব্যবহার করুন।' }),
  },
  {
    tag: 'capital', kind: 'grammar', severity: 'error',
    re: /(?<![@/.\w])\b(dhaka|bangladesh|chattogram|chittagong|sylhet|khulna|rajshahi|barishal|rangpur|mymensingh|cumilla|comilla|english|bangla|bengali|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|april|june|july|september|october|november|december)\b(?!\.\w)/g,
    fix: m => m[1][0].toUpperCase() + m[1].slice(1),
    explain: m => ({ en: `Names of places, languages, days and months always begin with a capital letter: "${m[1][0].toUpperCase() + m[1].slice(1)}".`, bn: `স্থান, ভাষা, দিন ও মাসের নাম সবসময় বড় হাতের অক্ষরে শুরু হয়: "${m[1][0].toUpperCase() + m[1].slice(1)}"।` }),
  },
  {
    tag: 'runon', kind: 'structure', severity: 'error',
    re: /,\s+(however|therefore|moreover|furthermore|consequently|nevertheless|thus)\s*,?\s+(?=[a-z])/gi,
    // Not a comma splice when the adverb interrupts one clause: "The result, however, is clear."
    // Heuristics: a verb straight after it (the subject came before), or only a one/two-word subject before it.
    skip: (m, text) => {
      const before = text.slice(0, m.index).split(/[.!?;:\n]/).pop() ?? ''
      const after = (text.slice(m.index + m[0].length).match(/^[a-z']+/i)?.[0] ?? '').toLowerCase()
      if (/^(i|we|they|he|she|it|there|this|these|those|you)$/.test(after)) return false
      // A leading dependent clause ("Even where enrolment has risen, however, …") is not a full sentence.
      if (/^\s*(even\s+)?(where|when|if|although|though|because|since|while|as|unless|after|before|once)\b/i.test(before)) return true
      // M10: the adverb interrupts one clause ("it is not, however, unrealistic") or is followed by a
      // subordinate clause ("These benefits are limited, however, because …"): not a comma splice.
      if (/\b(is|are|was|were|be|been|being|not|very|so|too|more|less|also)\s*$/i.test(before)) return true
      // A short opening phrase with no verb ("Two decades later, however, …") is not a clause.
      const bw = before.trim().split(/\s+/).filter(Boolean)
      if (bw.length <= 4 && !/\b(is|are|was|were|am|has|have|had|will|would|can|could|should|must|may|might|do|does|did|\w+ed)\b/i.test(before)) return true
      if (/^(because|since|although|though|when|if|unless|while|whereas|as|that|which|who|whose|so|in|on|at|for|with|by|to|from)$/.test(after)) return true
      return before.trim().split(/\s+/).filter(Boolean).length <= 2 || /ed$/.test(after) || /^(is|are|was|were|has|have|had|can|could|will|would|may|might|must|should|shall|does|do|did|remains?|seems?|appears?|depends?|requires?|varies|vary|differs?)$/.test(after)
    },
    fix: m => `; ${m[1].toLowerCase()}, `,
    explain: m => ({ en: `"${m[1]}" cannot join two complete sentences with only a comma (a comma splice). Use a semicolon before it, or start a new sentence.`, bn: `দুটি পূর্ণ বাক্যকে শুধু comma দিয়ে "${m[1]}" সহ যুক্ত করা যায় না। আগে semicolon (;) দিন অথবা নতুন বাক্য শুরু করুন।` }),
  },
  {
    tag: 'punctuation', kind: 'grammar', severity: 'error',
    re: /\s+([,.;:!?])(?=\s|$)/g,
    fix: m => m[1],
    explain: () => ({ en: 'No space goes before a punctuation mark.', bn: 'যতিচিহ্নের আগে space বসে না।' }),
  },
  {
    tag: 'punctuation', kind: 'grammar', severity: 'error',
    re: /([,;:])(?=[A-Za-z])/g,
    skip: (m, text) => /\d/.test(text[m.index - 1] ?? ''),
    fix: m => `${m[1]} `,
    explain: () => ({ en: 'Put a space after a comma, semicolon or colon.', bn: 'comma, semicolon বা colon-এর পরে একটি space দিন।' }),
  },

  {
    tag: 'preposition', kind: 'grammar', severity: 'error',
    re: /\baware about\b/gi,
    fix: m => cap(m[0], 'aware of'),
    explain: () => ({ en: 'The phrase is "aware of", not "aware about".', bn: 'সঠিক রূপ "aware of"।' }),
  },
  {
    tag: 'article', kind: 'grammar', severity: 'error',
    re: /\b(in|on)\s+(road|street|market|bus|train)\b(?!s)/gi,
    fix: m => `${m[1].toLowerCase() === 'in' && /road|street/i.test(m[2]) ? 'on' : m[1]} the ${m[2]}`,
    explain: m => ({ en: `A singular countable noun needs an article: "${m[1].toLowerCase() === 'in' && /road|street/i.test(m[2]) ? 'on' : m[1]} the ${m[2]}". (We say "on the road", not "in road".)`, bn: `একবচন গণনাযোগ্য noun-এর আগে article লাগে: "on the ${m[2]}"।` }),
  },
  {
    tag: 'preposition', kind: 'grammar', severity: 'error',
    re: /\bproblem of (Dhaka|Bangladesh|our country|the city|our city|our society)\b/gi,
    fix: m => `problem in ${m[1]}`,
    explain: () => ({ en: 'A problem exists "in" a place: "a major problem in Dhaka".', bn: 'স্থানের ক্ষেত্রে "problem in"।' }),
  },
  ...([
    ['burning question', 'Cliché: examiners see it constantly. Name the specific issue instead.', 'অতিব্যবহৃত বাক্যাংশ; নির্দিষ্ট বিষয়টি লিখুন।'],
    ['a curse for', 'Emotional cliché. State the concrete harm.', 'আবেগী গতানুগতিক বাক্যাংশ; বাস্তব ক্ষতি লিখুন।'],
    ['since the dawn of civilisation', 'Cliché opening. Start with a specific fact or tension.', 'গতানুগতিক সূচনা; নির্দিষ্ট তথ্য দিয়ে শুরু করুন।'],
    ['since the dawn of civilization', 'Cliché opening. Start with a specific fact or tension.', 'গতানুগতিক সূচনা।'],
    ['we all should be aware', 'Moralising without content. Say who should do what.', 'উপদেশ নয়; কে কী করবে তা লিখুন।'],
    ['is very bad for us', 'Vague judgement. Explain how it causes harm.', 'অস্পষ্ট; কীভাবে ক্ষতি করে তা লিখুন।'],
  ] as const).map(([from, en, bn]): Rule => ({ tag: 'cliche', kind: 'style', severity: 'suggestion', re: new RegExp(`\\b${from}\\b`, 'gi'), explain: () => ({ en, bn }) })),
  // ── Formality / vocabulary suggestions (optional, never counted as errors) ──
  {
    tag: 'formality', kind: 'style', severity: 'suggestion',
    re: /\b(don't|doesn't|didn't|can't|won't|isn't|aren't|wasn't|weren't|haven't|hasn't|shouldn't|wouldn't|couldn't|it's|that's|there's|I'm|we're|they're|you're|let's)\b/gi,
    fix: m => cap(m[1], ({
      "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "can't": 'cannot', "won't": 'will not', "isn't": 'is not', "aren't": 'are not',
      "wasn't": 'was not', "weren't": 'were not', "haven't": 'have not', "hasn't": 'has not', "shouldn't": 'should not', "wouldn't": 'would not',
      "couldn't": 'could not', "it's": 'it is', "that's": 'that is', "there's": 'there is', "i'm": 'I am', "we're": 'we are', "they're": 'they are', "you're": 'you are', "let's": 'let us',
    } as Record<string, string>)[m[1].toLowerCase().replace('’', "'")] ?? m[1]),
    explain: () => ({ en: 'Contractions are correct but informal. In exam essays and formal letters, write the full form.', bn: 'Contraction ব্যাকরণগতভাবে ভুল নয়, তবে অনানুষ্ঠানিক। পরীক্ষার রচনা ও দাপ্তরিক চিঠিতে পূর্ণ রূপ লিখুন।' }),
  },
  ...([
    ['a lot of', 'a large number of / a great deal of', 'Correct but conversational. In formal writing, "a large number of" (countable) or "a great deal of" (uncountable) is more precise.', 'ভুল নয়, তবে কথ্য। গণনাযোগ্যের জন্য "a large number of", অগণনীয়ের জন্য "a great deal of"।'],
    ['lots of', 'many / much', '"Lots of" is informal. Use "many" or "much", or give a number.', '"lots of" কথ্য রীতি; লিখিত ইংরেজিতে "many/much" বা নির্দিষ্ট সংখ্যা দিন।'],
    ['kids', 'children', '"Kids" is informal; "children" suits formal writing.', '"kids" কথ্য; দাপ্তরিক লেখায় "children"।'],
    ['gonna', 'going to', '"Gonna" is spoken English only.', '"gonna" শুধু কথ্য ইংরেজি।'],
    ['wanna', 'want to', '"Wanna" is spoken English only.', '"wanna" শুধু কথ্য ইংরেজি।'],
    ['stuff', 'materials / matters', '"Stuff" is vague and informal. Name the actual thing.', '"stuff" অস্পষ্ট ও কথ্য; নির্দিষ্ট জিনিসটির নাম লিখুন।'],
    ['nowadays', 'today / in recent years', 'Correct, but heavily overused in exam essays. "In recent years" or a specific time often reads better.', 'ভুল নয়, তবে পরীক্ষার খাতায় অতিরিক্ত ব্যবহৃত। "In recent years" বা নির্দিষ্ট সময় উল্লেখ করুন।'],
    ['take necessary steps', 'name the specific steps', 'A common cliché. Say which steps: e.g. "expand vocational training" or "simplify loan approval".', 'একটি গতানুগতিক বাক্যাংশ। কোন পদক্ষেপ, তা নির্দিষ্ট করে লিখুন।'],
    ['very important', 'crucial / essential', 'Correct. If you want a stronger, more precise word, try "crucial" or "essential". Keep "very important" if it fits your tone.', 'সঠিক। চাইলে "crucial" বা "essential" ব্যবহার করতে পারেন।'],
    ['very big', 'major / substantial', 'Correct but plain. "Major" or "substantial" is more precise.', 'সঠিক, তবে সাধারণ। "major" বা "substantial" বেশি নির্দিষ্ট।'],
    ['very bad', 'severe / harmful', 'Correct but vague. Say how it is bad: "severe", "harmful", "damaging".', 'অস্পষ্ট; কীভাবে খারাপ তা বোঝাতে "severe", "harmful" লিখুন।'],
  ] as const).map(([from, to, en, bn]): Rule => ({
    tag: 'word-choice', kind: 'vocabulary', severity: 'suggestion',
    re: new RegExp(`\\b${from}\\b`, 'gi'),
    explain: () => ({ en: `${en} Suggested: ${to}.`, bn }),
  })),
  // Inflated vocabulary: rare or pompous words used where a common word is clearer. Never an error,
  // but it is flagged and lowers the vocabulary score slightly, so showy words are not rewarded.
  ...([
    ['plethora of', 'many'], ['myriad of', 'many'], ['utili[sz]e[sd]?', 'use'], ['quotidian', 'daily'], ['necessitates?', 'needs / requires'],
    ['ameliorate', 'improve'], ['inasmuch as', 'because'], ['expeditious(?:ly)?', 'quick / quickly'], ['impecunious', 'poor'], ['antecedent year', 'previous year'],
    ['omnibus(?:es)?', 'bus(es)'], ['metropolis', 'city'], ['thoroughfares?', 'road(s)'],
    ['agriculturalists', 'farmers'], ['precipitously', 'sharply'], ['afflicted', 'affected / harmed'], ['of paramount significance', 'essential / very important'],
  ] as const).map(([from, to]): Rule => ({
    tag: 'inflated', kind: 'vocabulary', severity: 'suggestion',
    re: new RegExp(`\\b${from}\\b`, 'gi'),
    explain: m => ({ en: `"${m[0]}" is correct but inflated here; a common word is clearer and examiners reward precision, not rarity. Suggested: ${to}.`, bn: `"${m[0]}" ভুল নয়, তবে এখানে অপ্রয়োজনীয়ভাবে কঠিন; সহজ শব্দ বেশি স্পষ্ট। পরীক্ষক দুর্লভ শব্দ নয়, নির্ভুলতাকে মূল্য দেন। বিকল্প: ${to}।` }),
  })),
  // ── Practice Pack 1: common errors from the error-correction bank. Narrow fixed patterns only,
  // so that correct sentences are not flagged (checked against every correct sample in the tests).
  ...PACK_RULES,

]

// ───────────── Text features ─────────────

const TRANSITIONS = ['however', 'moreover', 'furthermore', 'therefore', 'consequently', 'in addition', 'for example', 'for instance', 'as a result', 'on the other hand', 'in contrast', 'similarly', 'nevertheless', 'in conclusion', 'to sum up', 'first', 'firstly', 'secondly', 'finally', 'thus', 'hence', 'meanwhile', 'likewise', 'instead', 'in particular', 'above all', 'admittedly', 'to illustrate', 'in short', 'by contrast', 'additionally', 'subsequently', 'accordingly']
const SUBORDINATORS = ['because', 'although', 'though', 'while', 'whereas', 'which', 'who', 'whom', 'whose', 'when', 'if', 'unless', 'since', 'so that', 'even though', 'as long as', 'provided that', 'despite', 'whether', 'until', 'once', 'where']
const ACADEMIC = ['significant', 'crucial', 'essential', 'substantial', 'considerable', 'consequently', 'furthermore', 'moreover', 'therefore', 'analysis', 'approach', 'assess', 'context', 'contribute', 'demonstrate', 'emerge', 'enhance', 'ensure', 'establish', 'evaluate', 'evidence', 'factor', 'framework', 'impact', 'implement', 'indicate', 'infrastructure', 'initiative', 'institution', 'integrate', 'interpret', 'maintain', 'mechanism', 'policy', 'potential', 'priority', 'promote', 'resource', 'strategy', 'sustainable', 'transform', 'vulnerable', 'accountability', 'transparency', 'governance', 'inclusive', 'productivity', 'equitable', 'mitigate', 'facilitate', 'allocate', 'objective', 'perspective', 'principle', 'regulation', 'sector', 'stakeholder', 'undermine', 'viable', 'widespread', 'phenomenon', 'consequence', 'underlying', 'adequate', 'comprehensive', 'diverse', 'efficient', 'fundamental', 'inevitable', 'persistent', 'prevalent', 'resilience', 'disparity', 'empower', 'foster', 'acknowledge', 'address', 'alleviate']
const EVIDENCE = /\b(according to|data|statistics|survey|report|percent|per cent|%|study|research shows|estimated|figures?|\d{2,})\b/gi
const EXAMPLE = /\b(for example|for instance|such as|to illustrate|in the case of|a case in point|e\.g\.)/gi
const REASONING = /\b(because|since|therefore|thus|hence|as a result|consequently|this means|which means|so that|due to|owing to)\b/gi
const COUNTER = /\b(however|although|critics|some argue|some people argue|on the other hand|admittedly|it is true that|opponents|despite|nevertheless|whereas|while it)\b/gi
const VAGUE = /\b(thing|things|good|bad|nice|very|really|big|get|got)\b/gi

export function splitSentences(text: string): { s: string; start: number }[] {
  const out: { s: string; start: number }[] = []
  // A full stop followed by a digit is a decimal point ("49.6"), not a sentence boundary.
  const re = /(?:[^.!?\n]|\.(?=\d))+(?:[.!?]+|$)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    const raw = m[0]
    const s = raw.trim()
    if (s.length > 1) out.push({ s, start: m.index + raw.indexOf(s) })
  }
  return out
}

export interface Analysis {
  words: number
  sentences: number
  paragraphs: number
  avgLen: number
  lenStd: number
  complexShare: number
  transitions: string[]
  academic: string[]
  ttr: number
  evidence: number
  examples: number
  reasoning: number
  counter: number
  vague: number
  longSentences: string[]
  passive: number
  issues: Issue[]
}

export function analyse(text: string): Analysis {
  const lower = text.toLowerCase()
  const words = (text.match(/[A-Za-z'’-]+/g) ?? [])
  const sents = splitSentences(text)
  const lens = sents.map(x => (x.s.match(/[A-Za-z'’-]+/g) ?? []).length)
  const avgLen = lens.length ? lens.reduce((a, b) => a + b, 0) / lens.length : 0
  const lenStd = lens.length > 1 ? Math.sqrt(lens.reduce((a, b) => a + (b - avgLen) ** 2, 0) / lens.length) : 0
  const complex = sents.filter(x => SUBORDINATORS.some(w => new RegExp(`\\b${w}\\b`, 'i').test(x.s))).length
  const firstWords = words.slice(0, 200).map(w => w.toLowerCase())
  const ttr = firstWords.length ? new Set(firstWords).size / firstWords.length : 0
  const issues: Issue[] = []

  for (const rule of RULES) {
    rule.re.lastIndex = 0
    let m: RegExpExecArray | null
    while ((m = rule.re.exec(text))) {
      if (m[0].length === 0) { rule.re.lastIndex++; continue }
      if (rule.skip?.(m, text)) continue
      const start = m.index, end = m.index + m[0].length
      if (issues.some(i => start < i.end && end > i.start)) continue // first rule wins on overlap
      const sentence = sents.find(x => start >= x.start && start < x.start + x.s.length)?.s ?? ''
      issues.push({
        id: `${rule.tag}-${start}`, kind: rule.kind, severity: rule.severity, tag: rule.tag, start, end,
        original: m[0], replacement: rule.fix?.(m), sentence, explain: rule.explain(m),
      })
    }
  }

  // Sentence-level checks
  for (const x of sents) {
    const first = x.s.match(/[A-Za-z]/)
    // A split after an abbreviation ("10 a.m. the", "no. 5521", "(adj.) growth") is not a new sentence.
    const afterAbbrev = /(\b[a-z]\.\s*$)|\b(a\.m|p\.m|no|nos|adj|adv|n|v|prep|conj|pron|e\.g|i\.e|etc|vs|mr|mrs|ms|dr|st|approx|ref|govt|dept|tk)\.\)?\s*$/i.test(text.slice(Math.max(0, x.start - 8), x.start))
    if (first && first[0] === first[0].toLowerCase() && !/^(e\.g|i\.e)/.test(x.s) && !afterAbbrev && !/^\)/.test(x.s)) {
      const idx = x.start + x.s.indexOf(first[0])
      if (!issues.some(i => i.severity === 'error' && idx >= i.start && idx < i.end))
        issues.push({ id: `capital-${idx}`, kind: 'grammar', severity: 'error', tag: 'capital', start: idx, end: idx + 1, original: first[0], replacement: first[0].toUpperCase(), sentence: x.s, explain: { en: 'Start every sentence with a capital letter.', bn: 'প্রতিটি বাক্য বড় হাতের অক্ষর দিয়ে শুরু করুন।' } })
    }
  }
  const longSentences = sents.filter((_, i) => lens[i] > 38).map(x => x.s)
  for (const s of longSentences) {
    const start = text.indexOf(s)
    issues.push({ id: `long-${start}`, kind: 'structure', severity: 'suggestion', tag: 'runon', start, end: start + s.length, original: s.length > 90 ? s.slice(0, 90) + '…' : s, sentence: s,
      explain: { en: 'This sentence is over 38 words. Long sentences often hide a run-on or lose the reader. Consider splitting it at a natural break.', bn: 'বাক্যটি ৩৮ শব্দের বেশি। দীর্ঘ বাক্যে run-on ভুল হওয়ার ঝুঁকি থাকে; স্বাভাবিক বিরতিতে দুটি বাক্যে ভাগ করুন।' } })
  }
  const trimmed = text.trim()
  // A missing final full stop — except after an ellipsis, a Bangla dari, or a short closing line
  // such as a signature or sign-off ("Yours faithfully,\nRahim Uddin").
  if (trimmed.length > 20 && needsFinalStop(trimmed)) {
    const s = sents[sents.length - 1]?.s ?? ''
    issues.push({ id: 'endpunct', kind: 'grammar', severity: 'error', tag: 'punctuation', start: text.lastIndexOf(trimmed.slice(-1)), end: text.lastIndexOf(trimmed.slice(-1)) + 1, original: '…' + trimmed.split(/\s+/).slice(-4).join(' '), replacement: undefined, sentence: s, explain: { en: 'The last sentence has no full stop.', bn: 'শেষ বাক্যে দাঁড়ি (full stop) নেই।' } })
  }

  const passive = (text.match(/\b(is|are|was|were|been|being|be)\s+\w+ed\b/gi) ?? []).length

  return {
    words: words.length, sentences: sents.length,
    paragraphs: text.split(/\n\s*\n|\n/).filter(p => p.trim().split(/\s+/).length > 4).length,
    avgLen, lenStd, complexShare: sents.length ? complex / sents.length : 0,
    transitions: TRANSITIONS.filter(t => new RegExp(`\\b${t}\\b`, 'i').test(lower)),
    academic: ACADEMIC.filter(w => new RegExp(`\\b${w}`, 'i').test(lower)),
    ttr, evidence: (text.match(EVIDENCE) ?? []).length, examples: (text.match(EXAMPLE) ?? []).length,
    reasoning: (text.match(REASONING) ?? []).length, counter: (text.match(COUNTER) ?? []).length,
    vague: (text.match(VAGUE) ?? []).length, longSentences, passive,
    issues: issues.sort((a, b) => a.start - b.start),
  }
}

/** Apply only error-level fixes: keeps the learner's own words and meaning. */
/** True when a text should end with a full stop but does not. Ellipses, a Bangla dari and short
 *  closing lines (a signature such as "Yours faithfully,\nRahim Uddin" or "— Branch Manager") are fine. */
export function needsFinalStop(text: string) {
  const t = text.trim()
  if (!t || /[.!?"”)…।:]$/.test(t)) return false
  const lastLine = t.split('\n').pop()!.trim()
  const signOff = (t.includes('\n') && lastLine.split(/\s+/).length <= 5 && !/^(and|but|so|because|the|a|an)\b/i.test(lastLine)) || /[.!?]\s*[—–-]\s*[^.!?—–]{1,40}$/.test(t)
  return !signOff
}

export function applyFixes(text: string, issues: Issue[], include: (i: Issue) => boolean) {
  let out = '', pos = 0
  for (const i of [...issues].sort((a, b) => a.start - b.start)) {
    if (!include(i) || i.replacement === undefined || i.start < pos) continue
    out += text.slice(pos, i.start) + i.replacement
    pos = i.end
  }
  out += text.slice(pos)
  const t = out.trim()
  return t && needsFinalStop(t) ? out.replace(/\s*$/, '.') : out
}
