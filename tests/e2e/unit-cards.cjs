const { chromium } = require('playwright')
const URL = 'http://localhost:4173/index.html', ST = 'writepro-bd:v1'
;(async () => {
  const browser = await chromium.launch()
  for (const [w, h, scheme] of [[390, 844, 'light'], [1280, 900, 'dark']]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, deviceScaleFactor: 2 })
    const page = await ctx.newPage(); const errs = []
    page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errs.push(m.text()) })
    await page.goto(URL); await page.waitForTimeout(300)
    await page.fill('#w-name', 'Mitu'); await page.click('button:has-text("Skip for now")')
    await page.goto(URL + '#program'); await page.waitForTimeout(200)
    await page.locator('input[name=track]').first().check(); await page.click('button:has-text("Begin Day")'); await page.waitForTimeout(200)
    // Day 1 now teaches the new Parts of Speech lesson
    await page.goto(URL + '#today'); await page.waitForTimeout(300)
    console.log(`[${w}] day-1 lesson:`, await page.locator('text=Parts of Speech for Writers').count() > 0)
    // Jump to a unit learn day (137: Cohesion Across a Paragraph)
    await page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); s.program.day = 137; localStorage.setItem(k, JSON.stringify(s)) }, ST)
    await page.reload(); await page.goto(URL + '#today'); await page.waitForTimeout(400)
    const card = page.locator('text=Cohesion Across a Paragraph').first()
    console.log(`[${w}] unit title shown:`, await card.count() > 0, '| Weak/Strong/Why:', await page.locator('text=Weak').count() > 0, await page.locator('text=Strong').count() > 0, await page.locator('text=Why:').count() > 0)
    const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (o > 1) console.log('  OVERFLOW', o)
    const sec = page.locator('section, div').filter({ has: page.locator('text=Weak') }).last()
    await page.locator('text=Cohesion Across a Paragraph').first().scrollIntoViewIfNeeded()
    await page.screenshot({ path: require('os').tmpdir() + `/unitcard-${w}.png`, fullPage: false })
    // Bangla mode
    await page.click('button:has-text("বাংলা")').catch(() => {}); await page.waitForTimeout(300)
    console.log(`[${w}] bn card text:`, await page.locator('text=সংযুক্ত লেখায়').count() > 0)
    console.log(`[${w}] errors:`, errs.length ? errs.join(' | ') : 'none')
    await ctx.close()
  }
  await browser.close()
})()
