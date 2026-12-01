const { chromium } = require('playwright')
;(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage()
  const errs = []; p.on('pageerror', e => errs.push(e.message))
  await p.goto('http://localhost:4173/index.html#lesson-m1-l07'); await p.waitForTimeout(300)
  await p.click('nav[aria-label="Lesson steps"] >> text=Short test'); await p.waitForTimeout(200)
  const cards = p.locator('main div.rounded-lg.border.border-line.bg-surface')
  const n = await cards.count(); let finds = 0, foundFirstTry = 0
  for (let i = 0; i < n; i++) {
    const c = cards.nth(i)
    const words = c.locator('div.flex-wrap.bg-sunken > button')
    if (await words.count()) {
      finds++
      const texts = await words.allInnerTexts()
      const target = texts.findIndex(t => /^(have|plays|are|is|works|go)$/i.test(t))
      await words.nth(target >= 0 ? target : 0).click()
      if (await c.locator('text=You found the error').count()) foundFirstTry++
      else if (await words.count()) await words.nth(0).click()
      const fixes = { 'She have completed her degree.': 'She has completed her degree.' }
      await c.locator('textarea').fill('She has completed her degree.'); await c.locator('button:has-text("Check answer")').click()
    } else if (await c.locator('textarea').count()) { await c.locator('textarea').fill('Nowadays, people are very busy.'); await c.locator('button:has-text("Check answer")').click() }
    else await c.locator('> div.grid > button').first().click()
  }
  await p.waitForTimeout(300)
  console.log('find-the-error cards:', finds, '| error found on first tap:', foundFirstTry, '| test score shown:', await p.locator('.font-display.text-2xl.tnum').first().innerText().catch(() => 'none'), '| page errors:', errs.length)
  await b.close() })()
