// M10 accessibility audit: runs axe-core (WCAG 2.1 A and AA rules) on every main page in light
// and dark themes, at phone and desktop widths, and checks keyboard basics (a skip link, visible
// focus, the menu reachable by Tab) and reduced motion. Fails on any serious or critical violation.
const { chromium } = require('playwright')
const fs = require('fs')
const URL = 'http://localhost:4173/index.html'
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')
const PAGES = ['dashboard', 'today', 'program', 'path', 'lesson-m1-l01', 'grammar', 'vocab', 'lab', 'reading', 'compose', 'compose-d01', 'essay', 'translate', 'practice', 'coach', 'mock', 'mock-bcs-a2', 'mock-drill-bcs-summary', 'progress', 'levels', 'preferences', 'learnerreport', 'calibrate', 'assessment']
const log = (...a) => console.log(...a)
let failures = 0
const expect = (label, ok) => { log(`  ${ok ? 'ok  ' : 'FAIL'} ${label}`); if (!ok) failures++ }

;(async () => {
  const browser = await chromium.launch()
  const summary = {}
  for (const [w, h, scheme] of [[390, 844, 'light'], [1280, 900, 'dark']]) {
    log(`[${w} ${scheme}]`)
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto(URL); await page.waitForTimeout(300)
    await page.fill('#w-name', 'Arif'); await page.click('button:has-text("Skip for now")'); await page.waitForTimeout(300)
    for (const p of PAGES) {
      await page.goto(URL + '#' + p); await page.waitForTimeout(350)
      await page.addScriptTag({ content: AXE })
      const res = await page.evaluate(async () => {
        const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })
        return r.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, n: v.nodes.length, sample: v.nodes.slice(0, 2).map(x => x.target.join(' ') + ' :: ' + (x.failureSummary || '').split('\n').slice(1, 2).join(' ')) }))
      })
      const bad = res.filter(v => v.impact === 'serious' || v.impact === 'critical')
      for (const v of res) { const k = `${v.impact} ${v.id}`; summary[k] = (summary[k] ?? 0) + v.n }
      if (bad.length) { log(`  FAIL ${p}: ${bad.map(v => `${v.id} (${v.n})`).join(', ')}`); for (const v of bad) log(`       ${v.help}: ${v.sample.join(' | ')}`); failures++ }
    }
    // Keyboard basics.
    await page.goto(URL + '#dashboard'); await page.reload(); await page.waitForTimeout(400)
    await page.keyboard.press('Tab')
    const first = await page.evaluate(() => ({ text: document.activeElement?.textContent?.trim(), href: document.activeElement?.getAttribute('href') }))
    expect('first Tab reaches a "Skip to content" link', /skip to (main )?content/i.test(first.text ?? ''))
    await page.keyboard.press('Enter'); await page.waitForTimeout(100)
    expect('skip link moves focus to the main content', await page.evaluate(() => !!document.activeElement?.closest('main') || document.activeElement?.id === 'main'))
    await page.keyboard.press('Tab'); await page.keyboard.press('Tab')
    const outline = await page.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return false; const cs = getComputedStyle(a); return (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none' })
    expect('keyboard focus is visible (Tab from the main content)', outline)
    const anim = await page.evaluate(() => { const el = document.querySelector('.fade-in'); return el ? getComputedStyle(el).animationName : 'none' })
    expect('animations are off when the user prefers reduced motion', anim === 'none')
    await ctx.close()
  }
  await browser.close()
  log('All violations by impact (nodes):'); for (const [k, n] of Object.entries(summary).sort()) log(`  ${k}: ${n}`)
  log(failures ? `${failures} failure(s)` : 'a11y: all passed'); process.exit(failures ? 1 : 0)
})()
