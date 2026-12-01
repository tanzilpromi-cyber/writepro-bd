// M3 browser checks: the Sentence Engineering Lab page (operation filters, method notes, a
// failing and a passing attempt, the three-stage ladder, progress saved) and the lab exercise
// inside a sentence-phase session.
const { chromium } = require('playwright')
const { buildSync } = require('esbuild')
const path = require('path')
const URL = 'http://localhost:4173/index.html', ST = 'writepro-bd:v1'
const log = (...a) => console.log(...a)
let failures = 0
const expect = (label, ok) => { log(`  ${ok ? 'ok  ' : 'FAIL'} ${label}`); if (!ok) failures++ }

// Load the lab content itself, so the test can type a model answer for whichever exercise appears.
const code = buildSync({ entryPoints: [path.join(__dirname, '../../src/data/sentenceLab.ts')], bundle: true, platform: 'node', format: 'cjs', write: false }).outputFiles[0].text
const mod = { exports: {} }; new Function('module', 'exports', 'require', code)(mod, mod.exports, require)
const byId = id => mod.exports.labById(id)

;(async () => {
  const browser = await chromium.launch()
  for (const [w, h, scheme] of [[390, 844, 'light'], [1280, 900, 'dark']]) {
    log(`[${w}]`)
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme })
    const page = await ctx.newPage(); const errs = []
    page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errs.push(m.text()) })
    const overflow = async label => { const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (o > 1) { log(`  OVERFLOW ${o}px at ${label}`); failures++ } }
    const current = async () => { const id = await page.locator('textarea[id^=lab-]').first().getAttribute('id'); const m = id.match(/^lab-(.+)-(\d+)$/); return { ex: byId(m[1]), stage: +m[2] } }

    await page.goto(URL); await page.waitForTimeout(300)
    await page.fill('#w-name', 'Rafi'); await page.click('button:has-text("Skip for now")')
    await page.goto(URL + '#lab'); await page.waitForTimeout(300)
    expect('lab page lists all eleven operations', await page.locator('[aria-label=Operation] button').count() === 12)
    expect('lab page states the size of the lab', await page.locator('text=/\\d+ exercises, \\d+ checked steps/').count() === 1)

    // Compression: an unchanged answer fails with a reason; the model reveal explains the change in Bangla.
    await page.click('[aria-label=Operation] button:has-text("Sentence compression")'); await page.waitForTimeout(150)
    expect('method note shown for the chosen operation', await page.locator('text=Find the core statement').count() === 1)
    let { ex } = await current()
    expect('compression exercise shown', ex.op === 'compress')
    await page.locator('textarea[id^=lab-]').fill(ex.base); await page.click('button:has-text("Check my version")')
    expect('unchanged answer is not accepted, with a reason', await page.locator('text=Not yet').count() === 1 && await page.locator('text=same as the sentence you started from').count() === 1)
    expect('reason also given in Bangla', await page.locator('text=শুরুর বাক্যের মতোই').count() === 1)
    await page.click('button:has-text("Show the model")'); await page.waitForTimeout(100)
    expect('model and explanation of the change shown', await page.getByText(ex.stages[0].model, { exact: true }).count() === 1 && await page.getByText('What changed and why').count() >= 1)
    await page.click('button:has-text("Finish this exercise")')
    expect('result says the model was used', await page.locator('text=0 of 1 stage(s) passed').count() === 1)
    await overflow('compression finished')

    // A correct answer passes.
    await page.click('button:has-text("Next exercise")'); await page.waitForTimeout(150)
    ;({ ex } = await current())
    await page.locator('textarea[id^=lab-]').fill(ex.stages[0].model); await page.click('button:has-text("Check my version")')
    expect('a correct answer passes all checks', await page.locator('text=All checks passed').count() === 1)
    await page.click('button:has-text("Finish this exercise")')
    expect('every stage passed message', await page.locator('text=Every stage passed its checks.').count() === 1)

    // Expansion ladder: three stages, each building on the learner's previous version.
    await page.click('[aria-label=Operation] button:has-text("Sentence expansion")'); await page.waitForTimeout(150)
    ;({ ex } = await current())
    let guard = 0
    while (ex.stages.length !== 3 && guard++ < 20) { await page.click('button:has-text("Skip")'); await page.waitForTimeout(100); ({ ex } = await current()) }
    expect('ladder exercise has three stages', ex.stages.length === 3 && await page.locator('[aria-label=Stages] li').count() === 3)
    for (let i = 0; i < 3; i++) {
      const { stage } = await current()
      expect(`ladder stage ${i + 1} is active`, stage === i)
      await page.locator('textarea[id^=lab-]').fill(ex.stages[i].model); await page.click('button:has-text("Check my version")')
      expect(`ladder stage ${i + 1} model passes`, await page.locator('text=All checks passed').count() === 1)
      await page.click(i < 2 ? 'button:has-text("Next stage")' : 'button:has-text("Finish this exercise")'); await page.waitForTimeout(100)
      if (i === 0) expect('stage 2 builds on the stage 1 version', await page.locator(`text=Build on this version`).count() === 1)
    }
    expect('ladder complete', await page.locator('text=Every stage passed its checks.').count() === 1)
    await overflow('ladder finished')
    const done = await page.evaluate(k => JSON.parse(localStorage.getItem(k)).labDone, ST)
    expect('completed exercises saved to progress', Object.keys(done).length === 3 && done[ex.id] === 1)

    // Session: a sentence-phase day uses a phase-appropriate lab exercise.
    await page.goto(URL + '#program'); await page.waitForTimeout(200)
    await page.locator('input[name=track]').first().check(); await page.click('button:has-text("Begin Day")'); await page.waitForTimeout(300)
    await page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); s.program.day = 70; localStorage.setItem(k, JSON.stringify(s)) }, ST)
    await page.reload(); await page.goto(URL + '#today'); await page.waitForTimeout(400)
    await page.click('[aria-label="Session blocks"] button:has-text("Transformation")'); await page.waitForTimeout(200)
    expect('session shows the sentence engineering exercise', await page.locator('text=Sentence engineering').count() === 1)
    ;({ ex } = await current())
    expect('session exercise fits the sentence phase', ['combine', 'clause', 'transform', 'voice', 'expand'].includes(ex.op))
    await overflow('session lab')

    expect('no console errors', errs.length === 0); if (errs.length) log(errs.slice(0, 3))
    await ctx.close()
  }
  await browser.close()
  log(failures ? `${failures} failure(s)` : 'labs: all passed'); process.exit(failures ? 1 : 0)
})()
