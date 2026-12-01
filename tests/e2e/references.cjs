// Post-M10 browser checks: the new vocabulary-for-writing lessons open with their references
// (consistent / differs, with the explanation); the daily session length setting changes the
// planned minutes of today's session.
const { chromium } = require('playwright')
const URL = 'http://localhost:4173/index.html', ST = 'writepro-bd:v1'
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

    await page.goto(URL + '#lesson-m3-l06'); await page.waitForTimeout(400)
    expect('new lesson opens with its title', await page.locator('text=Conceding and Contrasting in an Argument').count() >= 1)
    expect('references show unit, pages and "consistent"', await page.locator('text=Unit 64, pp. 134–135').count() === 1 && await page.locator('text=consistent with this lesson').count() === 1)
    await page.goto(URL + '#lesson-m3-l01'); await page.waitForTimeout(400)
    expect('a difference from the reference book is shown with its explanation', await page.locator('text=differs from this lesson').count() === 1 && await page.locator('text=/plainer word in exam essays/').count() >= 1)
    await overflow('lesson references')
    await page.goto(URL + '#path'); await page.waitForTimeout(300)
    expect('the learning path lists the new lessons', await page.locator('text=Working Out Meaning from Context').count() >= 1 && await page.locator('text=Verb Collocations: do, make, take, give, have').count() >= 1)

    await page.goto(URL + '#program'); await page.waitForTimeout(200)
    await page.locator('input[name=track]').first().check(); await page.click('button:has-text("Begin Day")'); await page.waitForTimeout(300)
    await page.goto(URL + '#preferences'); await page.waitForTimeout(300)
    await page.check('input[name=session-min] >> nth=0'); await page.waitForTimeout(300)
    const st = await page.evaluate(k => JSON.parse(localStorage.getItem(k)).sessionMinutes, ST)
    expect('choosing 30 minutes is saved', st === 30)
    await page.goto(URL + '#today'); await page.waitForTimeout(400)
    expect('today\'s session explains the shorter blocks', await page.locator('text=Your daily time is 30 minutes').count() >= 1)
    await page.goto(URL + '#dashboard'); await page.waitForTimeout(300)
    expect('the dashboard shows a 30-minute plan', await page.locator('text=Today\'s 30-minute plan').count() === 1)
    await overflow('dashboard 30 min')

    expect('no console errors', errs.length === 0); if (errs.length) log(errs.slice(0, 3))
    await ctx.close()
  }
  await browser.close()
  log(failures ? `${failures} failure(s)` : 'references: all passed'); process.exit(failures ? 1 : 0)
})()
