const { chromium } = require('playwright')
const URL = 'http://localhost:4173/index.html'
const log = (...a) => console.log(...a)
const ST = 'writepro-bd:v1'
;(async () => {
  const browser = await chromium.launch()
  for (const [w, h, scheme] of [[390, 844, 'light'], [1280, 900, 'dark']]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme })
    const page = await ctx.newPage()
    const errs = []
    page.on('console', m => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errs.push(m.text()) })
    page.on('pageerror', e => errs.push('PAGEERROR ' + e.message))
    const check = async (label) => {
      const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      if (o > 1) log(`  OVERFLOW ${o}px at ${label} (${w})`)
      if (await page.locator('text=Something went wrong on this page').count()) log(`  CRASH at ${label}`)
    }
    const st = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), ST)
    // Answer every interactive card in main (MCQ, find-the-error, rewrite)
    const answerCards = async () => {
      for (let pass = 0; pass < 3; pass++) {
        const cards = page.locator('main div.rounded-lg.border.border-line.bg-surface')
        const n = await cards.count()
        for (let i = 0; i < n; i++) {
          const c = cards.nth(i)
          const tap = c.locator('div.flex-wrap.gap-1\\.5.rounded-md.bg-sunken > button')
          if (await tap.count()) { for (let k = 0; k < 2 && await tap.count(); k++) await tap.nth(k).click().catch(() => {}) }
          const ta = c.locator('textarea')
          if (await ta.count() && await ta.first().isEditable().catch(() => false)) { await ta.first().fill('She has completed her degree.'); const b = c.locator('button:has-text("Check answer")'); if (await b.count()) await b.click() }
          else { const opts = c.locator('> div.grid > button:not([disabled])'); if (await opts.count() > 1) await opts.nth(1).click() }
        }
      }
    }
    await page.goto(URL); await page.waitForTimeout(300)
    await page.fill('#w-name', 'Mitu'); await page.click('button:has-text("Skip for now")')
    await page.goto(URL + '#program'); await page.waitForTimeout(200)
    log(`[${w}] placement options (no baseline):`, await page.locator('#start-month option').count())
    await page.locator('input[name=track]').first().check(); await page.click('button:has-text("Begin Day")'); await page.waitForTimeout(200); await check('program')
    // exam lock
    await page.goto(URL + '#exam-1'); await page.waitForTimeout(200)
    log(`[${w}] exam locked on day 1:`, await page.locator('text=The Month 1 exam opens on Day 30').count() === 1)
    // session
    await page.goto(URL + '#today'); await page.waitForTimeout(300)
    log(`[${w}] find-the-error steps visible:`, await page.locator('text=Step 1: tap the word').count())
    await answerCards(); await check('grammar')
    log(`[${w}] follow-up offered:`, await page.locator('text=Practise the same point again').count())
    await page.click('nav[aria-label="Session blocks"] button >> nth=1'); await page.waitForTimeout(150)
    for (let i = 0; i < 8; i++) { const b = page.locator('main button:has-text("Recall the meaning")').first(); if (await b.count()) await b.click(); const g = page.locator('main button:has-text("Good"), main button:has-text("Add to my review queue"), main button:has-text("Add to review"), main button:has-text("Remembered")').first(); if (await g.count()) await g.click(); else break }
    log(`[${w}] vocab application items:`, await page.locator('text=Use it in context').count() + await page.locator('text=Collocation: which word').count())
    await answerCards()
    const target = await page.locator('main section p.text-sm b').last().innerText()
    await page.fill('#v-sent', `The government considered the ${target} issue carefully last week.`); await page.click('text=Check sentence'); await check('vocab')
    await page.click('nav[aria-label="Session blocks"] button >> nth=2'); await page.waitForTimeout(150)
    const chips = page.locator('main section button.rounded-md.border.border-line.bg-surface'); const cn = await chips.count(); for (let i = 0; i < cn; i++) await chips.nth(i).click()
    if (await page.locator('main button:has-text("Check")').count()) await page.locator('main button:has-text("Check")').first().click()
    log(`[${w}] month-1 free translation present:`, await page.locator('#t-tr').count())
    if (await page.locator('#t-tr').count()) { await page.fill('#t-tr', 'My father is a banker.'); await page.locator('section:has(#t-tr) button:has-text("Check")').click() }
    await answerCards(); await check('transform')
    await page.click('nav[aria-label="Session blocks"] button >> nth=3'); await page.waitForTimeout(150); await answerCards(); await check('reading')
    await page.click('nav[aria-label="Session blocks"] button >> nth=4'); await page.waitForTimeout(150)
    await page.click('#w-text'); await page.keyboard.type('I wake up at six every morning. My mother prepare tea for the family. I reads the newspaper after breakfast. My brother go to university by bus. We discuss about the news in the evening.', { delay: 25 })
    await page.waitForTimeout(1500); await page.click('text=Submit for feedback'); await page.waitForTimeout(300)
    await page.click('text=Evaluate my writing'); await page.waitForTimeout(500)
    const rows = await page.locator('main ol li textarea[id^=clinic-]').count()
    log(`[${w}] clinic sentences to rewrite:`, rows, '| corrected shown before attempt:', await page.locator('main ol li:has(textarea) >> text=Corrected').count())
    for (let i = 0; i < rows; i++) {
      for (let t = 0; t < 2; t++) {
        const ta = page.locator(`#clinic-${i}`); if (!(await ta.count())) break
        await ta.fill(['My brother goes to university by bus.', 'I read the newspaper after breakfast.', 'We discuss the news in the evening.', 'My mother prepares tea for the family.'][i % 4]); await page.locator(`li:has(#clinic-${i}) button:has-text("Check my sentence")`).click(); await page.waitForTimeout(100)
      }
    }
    log(`[${w}] after clinic: original/corrected/improved rows:`, await page.locator('main ol li >> text=Corrected').count())
    await check('feedback')
    let s = await st()
    const r = s.program.sessions[s.program.day]
    const act = s.activity[s.activity.length - 1]
    log(`[${w}] blocks done:`, Object.values(r.blocks).filter(b => b.done).length, '/6 | completed:', !!r.completedAt, '| mastery lessons:', Object.keys(s.mastery).length, '| typing s today:', act.typingSeconds ?? 0, '| words today:', act.words, '| writing typingSeconds:', r.writing.typingSeconds)
    // dashboard evidence + consistency
    await page.goto(URL + '#dashboard'); await page.waitForTimeout(300); await check('dashboard')
    log(`[${w}] evidence skills shown:`, await page.locator('text=Your writing skills (evidence-based)').count(), '| typing minutes label:', (await page.locator('text=min of typing').first().innerText()))
    // review day / weekly assessment
    await page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); s.program.day = 7; localStorage.setItem(k, JSON.stringify(s)) }, ST)
    await page.goto(URL + '#today'); await page.reload(); await page.waitForTimeout(300)
    await page.click('nav[aria-label="Session blocks"] button >> nth=4'); await page.waitForTimeout(150)
    log(`[${w}] weekly assessment task:`, await page.locator('text=Weekly writing assessment').count() > 0, '| hints offered:', await page.locator('text=Show hint').count())
    await page.click('#w-text'); await page.keyboard.type('My best teacher taught me patience. She explained every rule clearly. She believed in her students. Because of her, I love reading. I still remember her lessons. She changed my life.', { delay: 5 })
    await page.click('text=Submit for feedback'); await page.waitForTimeout(200); await page.click('text=Evaluate my writing'); await page.waitForTimeout(400)
    s = await st(); log(`[${w}] weekly results recorded:`, s.program.weekly.length)
    await page.goto(URL + '#program'); await page.waitForTimeout(250); await check('program weekly')
    // drill
    await page.goto(URL + '#mock'); await page.waitForTimeout(200); log(`[${w}] drills listed:`, await page.locator('a[href^="#mock-drill-"]').count()); await check('mock')
    await page.goto(URL + '#mock-drill-bcs-summary'); await page.waitForTimeout(200); await page.click('text=Start the 20-minute drill')
    await page.fill('#drill-text', 'The city needs more trees because they cool streets and clean the air. Planners want space for trees in new road projects. However, young trees need water and protection, so planting alone is not enough.')
    await page.locator('.sticky button:has-text("Submit")').click(); await page.waitForSelector('text=Exam criterion', { timeout: 15000 })
    log(`[${w}] drill criteria rows:`, await page.locator('table tbody tr').count()); await check('drill')
    // Learning path mastery labels
    await page.goto(URL + '#path'); await page.waitForTimeout(200); log(`[${w}] mastery labels:`, await page.locator('text=/Learning \\d+%|Mastered|Not started/').count() > 0); await check('path')
    // Bangla
    await page.goto(URL + '#dashboard'); await page.click('button:has-text("বাংলা")'); await page.waitForTimeout(200)
    log(`[${w}] bn dashboard heading:`, await page.locator('text=সাপ্তাহিক লেখার অগ্রগতি').count() > 0, '| html lang:', await page.evaluate(() => document.documentElement.lang))
    await page.screenshot({ path: `${require('os').tmpdir()}/bn-dash-${w}.png`, fullPage: w === 390 })
    await page.goto(URL + '#today'); await page.waitForTimeout(200); log(`[${w}] bn session tabs:`, await page.locator('nav[aria-label="Session blocks"] >> text=ব্যাকরণ').count()); await check('bn session')
    for (const rt of ['coach', 'vocab', 'lab', 'translate', 'essay', 'practice', 'progress', 'preferences', 'grammar', 'mock-bcs-a', 'lesson-m1-l07']) { await page.goto(URL + '#' + rt); await page.waitForTimeout(150); await check(rt) }
    await page.click('button:has-text("English")')
    log(`[${w}] console errors:`, errs.length ? errs.slice(0, 4).join(' | ') : 'none')
    await ctx.close()
  }
  await browser.close()
})().catch(e => { console.error('E2E FAILED', e.message); process.exit(1) })
