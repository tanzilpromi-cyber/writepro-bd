const { chromium } = require('playwright')
const URL = 'http://localhost:4173/index.html'
const out = []
const log = (...a) => { out.push(a.join(' ')); console.log(...a) }
;(async () => {
  const browser = await chromium.launch()
  for (const [w, h, scheme] of [[1280, 900, 'light'], [390, 844, 'dark']]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme })
    const page = await ctx.newPage()
    const errs = []
    page.on('console', m => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errs.push(m.text()) })
    page.on('pageerror', e => errs.push('PAGEERROR ' + e.message))
    const overflow = async (label) => {
      const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      if (o > 1) log(`  OVERFLOW ${o}px at ${label} (${w})`)
      const crash = await page.locator('text=Something went wrong on this page').count()
      if (crash) log(`  CRASH at ${label}`)
    }
    await page.goto(URL); await page.waitForTimeout(400)
    // Phase 1: welcome → assessment
    await page.fill('#w-name', 'Rafi'); await page.click('text=Take the baseline assessment')
    await page.click('text=Begin')
    for (let part = 0; part < 5; part++) {
      const radios = page.locator('main input[type=radio]')
      const groups = new Set(await radios.evaluateAll(els => els.map(e => e.name)))
      for (const g of groups) await page.locator(`main input[name="${g}"]`).nth(1).check()
      const tas = page.locator('main textarea')
      for (let i = 0; i < await tas.count(); i++) await tas.nth(i).fill('Although he was tired, he finished the report.')
      await overflow('assessment part ' + (part + 1))
      await page.click('main button:has-text("Next")')
    }
    await page.fill('#assess-essay', 'I believe students should do an internship before graduating. First, an internship teaches practical skills that classrooms cannot teach, such as teamwork and professional communication. For example, a student who works in a bank learns how customers are served. Second, employers prefer graduates with experience, so internships improve job prospects. However, some students cannot afford unpaid internships, so companies should pay interns. Therefore, internships should be required, but they must be fair and paid.')
    await page.click('text=Finish and see my level'); await page.waitForSelector('text=Skill profile', { timeout: 20000 })
    log(`[${w}] assessment result:`, (await page.locator('h1').first().innerText()).replace(/\n/g, ' '))
    await overflow('assessment result')
    // Dashboard
    await page.goto(URL + '#dashboard'); await page.waitForTimeout(300); await overflow('dashboard')
    log(`[${w}] continue btn:`, await page.locator('text=Continue learning').count())
    // Phase 2: lesson
    await page.goto(URL + '#lesson-m1-l07'); await page.waitForTimeout(200); await overflow('lesson learn')
    await page.click('nav[aria-label="Lesson steps"] >> text=Short test')
    const cards = page.locator('main .grid.gap-4 > div.rounded-lg')
    const n = await cards.count()
    for (let i = 0; i < n; i++) {
      const c = cards.nth(i)
      if (await c.locator('textarea').count()) { await c.locator('textarea').fill('She has completed her degree.'); await c.locator('button:has-text("Check answer")').click() }
      else await c.locator('button').nth(1).click()
    }
    await page.waitForTimeout(200)
    log(`[${w}] lesson test score:`, await page.locator('.font-display.text-2xl.tnum').first().innerText().catch(() => 'none'))
    await overflow('lesson test')
    for (const r of ['path', 'grammar', 'vocab', 'lab', 'essay', 'essay-e001', 'translate', 'practice', 'coach', 'mock', 'mock-bcs-a', 'progress', 'preferences', 'daily']) {
      await page.goto(URL + '#' + r); await page.waitForTimeout(250); await overflow(r)
    }
    // Grammar drill
    await page.goto(URL + '#grammar'); await page.click('text=Start 10-question drill'); await page.waitForTimeout(150); await overflow('grammar drill')
    // Vocab review flip + grade
    await page.goto(URL + '#vocab'); await page.click('text=Show meaning'); await page.click('button:has-text("Good")'); await overflow('vocab review')
    for (const tab of ['Word bank', 'Practice', 'Notebook', 'Revision', 'My progress', 'Precision']) { await page.click(`[role=tab]:has-text("${tab}")`); await page.waitForTimeout(100); await overflow('vocab ' + tab) }
    // Coach with example (rule engine — no AI here)
    await page.goto(URL + '#coach'); await page.waitForTimeout(300)
    await page.click('text=Load an example with typical mistakes'); await page.click('main button:has-text("Get feedback")')
    // M7: the revision loop comes first; the full report (with the clinic) is in a details element.
    await page.waitForSelector('[data-loop]', { timeout: 15000 })
    await page.click('summary:has-text("Full report")'); await page.waitForSelector('text=Sentence clinic', { timeout: 5000 })
    log(`[${w}] coach clinic rows:`, await page.locator('textarea[id^=clinic-]').count())
    await overflow('coach result')
    // Practice: new paragraph, type, autosave
    await page.goto(URL + '#practice-new-paragraph-3'); await page.waitForSelector('#doc-text')
    await page.fill('#doc-text', 'Mobile banking has changed rural life in Bangladesh. People can now send money quickly and safely.'); await page.waitForTimeout(1600)
    log(`[${w}] studio saved:`, await page.locator('text=Saved').count()); await overflow('studio')
    // Sentence lab
    await page.goto(URL + '#lab'); await page.fill('textarea[id^=lab-]', 'Because I want to secure a good job, I study hard every day.'); await page.click('text=Check my version'); await overflow('lab checked')
    // Translation trainer
    await page.goto(URL + '#translate'); await page.click('[role=tab]:has-text("Thinking trainer")'); await overflow('trainer')
    // Mock: start + submit (rule mode)
    await page.goto(URL + '#mock-iba-1'); await page.check('text=I have read the instructions'); await page.click('text=Start the exam'); await page.waitForTimeout(200); await overflow('mock running')
    await page.locator('main input[type=radio]').first().check()
    await page.click('nav[aria-label=Tasks] >> text=Part 2: Composition'); await page.fill('#mw-i2', 'I agree that internships matter more than grades for most jobs. Internships show how a graduate works with others and solves real problems. However, grades still show discipline. Therefore companies should consider both, and they should offer paid internships.')
    await page.click('header ~ main button:has-text("Submit"), .sticky button:has-text("Submit")'); await page.click('button:has-text("Submit now")'); await page.waitForSelector('text=Previous attempts, text=About this paper, text=Result', { timeout: 20000 }).catch(() => {})
    await page.waitForTimeout(500)
    log(`[${w}] mock result:`, (await page.locator('.font-display.text-4xl').first().innerText().catch(() => 'n/a')).replace(/\n/g, ' '))
    await overflow('mock review')
    // Bangla UI toggle
    await page.click('button:has-text("বাংলা")'); await page.goto(URL + '#dashboard'); await page.waitForTimeout(200)
    log(`[${w}] bn nav label present:`, await page.locator('text=ড্যাশবোর্ড').count() > 0)
    await page.screenshot({ path: `${require('os').tmpdir()}/dash-${w}.png`, fullPage: false })
    // Persistence across reload
    await page.reload(); await page.waitForTimeout(300)
    log(`[${w}] persisted name:`, await page.locator('text=Rafi').count() > 0)
    log(`[${w}] console errors:`, errs.length ? errs.slice(0, 5).join(' | ') : 'none')
    await ctx.close()
  }
  await browser.close()
})().catch(e => { console.error('E2E FAILED', e.message); process.exit(1) })
