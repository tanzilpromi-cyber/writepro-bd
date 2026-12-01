// M8 browser checks: three or more papers per pathway; exam-day instructions that must be read
// before starting; a submit check that counts unanswered items; and, after submitting, each
// writing answer shown beside the benchmark (with its marks and reasons) and the model, with
// counted measures, a self-placement against the benchmark and a suggested mark range.
const { chromium } = require('playwright')
const URL = 'http://localhost:4173/index.html', ST = 'writepro-bd:v1'
const log = (...a) => console.log(...a)
let failures = 0
const expect = (label, ok) => { log(`  ${ok ? 'ok  ' : 'FAIL'} ${label}`); if (!ok) failures++ }
const SUMMARY = 'Dhaka\'s rivers were once central to the city, but factories and sewage have polluted them and encroachment has narrowed them. Government action has helped only partly. Lasting recovery needs constant enforcement, published results, protected boundaries and more sewage treatment.'

;(async () => {
  const browser = await chromium.launch()
  for (const [w, h, scheme] of [[390, 844, 'light'], [1280, 900, 'dark']]) {
    log(`[${w}]`)
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme })
    const page = await ctx.newPage(); const errs = []
    page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errs.push(m.text()) })
    const overflow = async label => { const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (o > 1) { log(`  OVERFLOW ${o}px at ${label}`); failures++ } }
    const state = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), ST)

    await page.goto(URL); await page.waitForTimeout(300)
    await page.fill('#w-name', 'Arif'); await page.click('button:has-text("Skip for now")')
    await page.goto(URL + '#mock'); await page.waitForTimeout(300)
    const count = async re => page.locator('a[href^="#mock-"]:not([href^="#mock-drill-"])').filter({ hasText: re }).count()
    expect('three or more papers per pathway', await count(/BCS Written English — Part A/) >= 3 && await count(/Part B/) >= 3 && await count(/Bank Recruitment/) >= 3 && await count(/IBA MBA/) >= 3)

    await page.goto(URL + '#mock-bcs-a2'); await page.waitForTimeout(300)
    expect('exam-day instructions shown', await page.locator('text=Exam-day instructions').count() === 1 && await page.locator('text=the summary must not exceed 100 words').count() === 1)
    expect('start is locked until the instructions are confirmed', await page.locator('button:has-text("Start the exam")').isDisabled())
    await page.check('text=I have read the instructions'); await page.click('button:has-text("Start the exam")'); await page.waitForTimeout(300)
    await page.click('nav[aria-label=Tasks] >> text=1(b) Grammar and usage')
    await page.fill('textarea[id^="mq-a2-"] >> nth=0', 'Thousands of factories along the river still discharge chemicals.')
    await page.click('nav[aria-label=Tasks] >> text=2. Summary'); await page.fill('#mw-a3', SUMMARY)
    await page.click('.sticky button:has-text("Submit")')
    const dlg = page.locator('[role=alertdialog]')
    expect('submit check counts unanswered items', await dlg.count() === 1 && /\b15 of 17 item\(s\) are unanswered/.test(await dlg.innerText()))
    await page.click('button:has-text("Keep working")')
    expect('"Keep working" returns to the paper', await dlg.count() === 0 && await page.locator('#mw-a3').count() === 1)
    await overflow('exam running')
    await page.click('.sticky button:has-text("Submit")'); await page.click('button:has-text("Submit now")')
    await page.waitForSelector('[data-compare]', { timeout: 20000 }); await page.waitForTimeout(300)
    const cmp = page.locator('[data-compare]').first()
    expect('summary shown beside the benchmark (marks and reasons) and the model', await cmp.locator('text=/Benchmark answer · about \\d+\\/20/').count() === 1 && await cmp.locator('text=/Why about \\d+:/').count() === 1 && await cmp.locator('text=Model answer · top band').count() === 1)
    expect('counted measures for all three answers, labelled as not marks', await cmp.locator('tbody tr').count() === 3 && await cmp.locator('text=These are not marks').count() === 1)
    await cmp.locator('button[role=radio]:has-text("About the same as the benchmark")').click(); await page.waitForTimeout(200)
    const a = (await state()).mocks.find(m => m.examId === 'bcs-a2' && m.submitted)
    expect('placement saved with the attempt', a && a.placement && a.placement.a3 === 'near')
    expect('placement suggests a mark range for self-marking', await cmp.locator('text=/Your placement suggests about \\d+(\\.5)?–\\d+(\\.5)? of 20 marks/').count() === 1)
    await cmp.locator('input[aria-label=Marks]').fill('10'); await cmp.locator('button:has-text("Save")').click(); await page.waitForTimeout(200)
    expect('self-marks saved and agreement with the placement reported', (await state()).mocks.find(m => m.id === a.id).taskScores.a3 === 10 && await cmp.locator('text=agree with your placement').count() === 1)
    const letter = page.locator('[data-compare]').nth(1)
    expect('blank letter: benchmark and model still shown, format parts counted', await letter.locator('text=(blank)').count() === 1 && await letter.locator('text=Format parts').count() === 1)
    await overflow('exam review')

    // A Bangla translation: errors are not counted.
    await page.goto(URL + '#mock-bcs-b2'); await page.waitForTimeout(300)
    await page.check('text=I have read the instructions'); await page.click('button:has-text("Start the exam")'); await page.waitForTimeout(200)
    await page.click('.sticky button:has-text("Submit")'); await page.click('button:has-text("Submit now")')
    await page.waitForSelector('[data-compare]', { timeout: 20000 })
    expect('Bangla answer comparison says errors are not counted', await page.locator('text=Errors are not counted for Bangla answers').count() === 1 && await page.locator('[data-compare] .bn').count() >= 2)
    await overflow('translation review')

    expect('no console errors', errs.length === 0); if (errs.length) log(errs.slice(0, 3))
    await ctx.close()
  }
  await browser.close()
  log(failures ? `${failures} failure(s)` : 'exams: all passed'); process.exit(failures ? 1 : 0)
})()
