// Practice Pack 1 browser checks: the English→Bangla drill shows a Bangla model answer after
// submission; the Grammar Lab offers the new error types and draws drills from the error bank;
// the Writing Studio lists the new précis passages.
const { chromium } = require('playwright')
const URL = 'http://localhost:4173/index.html'
const log = (...a) => console.log(...a)
let failures = 0
const expect = (label, ok) => { log(`  ${ok ? 'ok  ' : 'FAIL'} ${label}`); if (!ok) failures++ }

;(async () => {
  const browser = await chromium.launch()
  for (const [w, h, scheme] of [[390, 844, 'light'], [1280, 900, 'dark']]) {
    log(`[${w}]`)
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme })
    const page = await ctx.newPage(); const errs = []
    page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errs.push(m.text()) })
    const overflow = async label => { const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (o > 1) { log(`  OVERFLOW ${o}px at ${label}`); failures++ } }
    await page.goto(URL); await page.waitForTimeout(300)
    await page.fill('#w-name', 'Arif'); await page.click('button:has-text("Skip for now")')

    await page.goto(URL + '#mock-drill-bcs-eb'); await page.waitForTimeout(300)
    await page.click('text=Start the 20-minute drill'); await page.waitForTimeout(200)
    await page.fill('#drill-text', 'স্বাস্থ্যই সকল সুখের মূল। সুস্থ মানুষ কঠোর পরিশ্রম করতে পারে এবং জীবন উপভোগ করতে পারে। সুস্থ থাকতে হলে সুষম খাবার খেতে হবে, নিয়মিত ব্যায়াম করতে হবে এবং পর্যাপ্ত ঘুমাতে হবে।')
    await page.locator('.sticky button:has-text("Submit")').click(); await page.waitForSelector('text=Model answer', { timeout: 15000 })
    const model = page.locator('section:has(h2:has-text("Model answer")) p[lang=bn], div:has(> h2:has-text("Model answer")) p[lang=bn]').first()
    expect('English→Bangla drill shows a Bangla model answer', await model.count() === 1 && /[ঀ-৿]/.test(await model.innerText()))
    await overflow('translation drill')

    await page.goto(URL + '#grammar'); await page.waitForTimeout(300)
    const opts = await page.locator('#drill-focus option').allInnerTexts()
    expect('Grammar Lab offers word forms and collocations', opts.includes('Word forms') && opts.includes('Collocations'))
    await page.selectOption('#drill-focus', { label: 'Collocations' }); await page.click('button:has-text("Start 10-question drill")'); await page.waitForTimeout(300)
    expect('a collocation drill is built (items from the lessons and the error bank)', await page.locator('.rounded-lg.border.bg-surface').count() >= 5)
    await overflow('grammar drill')

    await page.goto(URL + '#practice'); await page.waitForTimeout(300)
    expect('Writing Studio lists the new précis passages', await page.locator('text=Cities for Pedestrians').count() >= 1 && await page.locator('text=Small Farms, Big Questions').count() >= 1)
    await overflow('practice')

    expect('no console errors', errs.length === 0); if (errs.length) log(errs.slice(0, 3))
    await ctx.close()
  }
  await browser.close()
  log(failures ? `${failures} failure(s)` : 'practice: all passed'); process.exit(failures ? 1 : 0)
})()
