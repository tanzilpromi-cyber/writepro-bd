// M1-R browser checks: no invented scores without AI, self-marking, honest reading checks,
// legacy-data labelling, export/import and the printable report. AI is unavailable in this
// environment, so every flow below exercises the no-AI path.
const { chromium } = require('playwright')
const fs = require('fs'), os = require('os'), path = require('path')
const URL = 'http://localhost:4173/index.html', ST = 'writepro-bd:v1'
const log = (...a) => console.log(...a)
let failures = 0
const expect = (label, ok) => { log(`  ${ok ? 'ok  ' : 'FAIL'} ${label}`); if (!ok) failures++ }

;(async () => {
  const browser = await chromium.launch()
  for (const [w, h, scheme] of [[390, 844, 'light'], [1280, 900, 'dark']]) {
    log(`[${w}]`)
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, acceptDownloads: true })
    const page = await ctx.newPage(); const errs = []
    page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errs.push(m.text()) })
    const overflow = async label => { const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (o > 1) { log(`  OVERFLOW ${o}px at ${label}`); failures++ } }
    // Write to storage, then reload so the app picks it up (hash navigation alone keeps in-memory state).
    const setState = async fn => { await page.evaluate(([k, f]) => { const s = JSON.parse(localStorage.getItem(k)); new Function('s', f)(s); localStorage.setItem(k, JSON.stringify(s)) }, [ST, fn]); await page.reload(); await page.waitForTimeout(300) }

    await page.goto(URL); await page.waitForTimeout(300)
    await page.fill('#w-name', 'Mitu'); await page.click('button:has-text("Skip for now")')

    // 1. Coach without AI: no score, detected errors, list of what was not assessed.
    await page.goto(URL + '#coach'); await page.waitForTimeout(200)
    await page.locator('#coach-text').fill('My brother go to school every day. He like football very much. Yesterday I go to the market and buy many vegetables for my family.')
    await page.locator('main button.btn-primary').filter({ hasText: "Get feedback" }).first().click(); await page.waitForTimeout(800)
    expect('coach: no "out of 100" score', await page.locator('text=out of 100').count() === 0)
    expect('coach: errors detected shown', await page.locator('text=errors detected').count() > 0)
    expect('coach: "Not assessed without AI" list', await page.locator('text=Not assessed without AI').count() > 0)
    await overflow('coach')

    // 2. Baseline assessment: provisional placement, then self-marking.
    await page.goto(URL + '#assessment'); await page.waitForTimeout(200)
    await page.click('text=Begin')
    for (let part = 0; part < 5; part++) {
      const radios = page.locator('main input[type=radio]')
      const groups = new Set(await radios.evaluateAll(els => els.map(e => e.name)))
      for (const g of groups) await page.locator(`main input[name="${g}"]`).nth(1).check()
      const tas = page.locator('main textarea')
      for (let i = 0; i < await tas.count(); i++) await tas.nth(i).fill('Although he was tired, he finished the report.')
      await page.click('main button:has-text("Next")')
    }
    await page.fill('#assess-essay', 'I believe students should do an internship before graduating. An internship teaches practical skills that classrooms cannot teach. Employers prefer graduates with experience, so internships improve job prospects. Some students cannot afford unpaid internships, so companies should pay interns.')
    await page.click('text=Finish and see my level'); await page.waitForSelector('text=Skill profile', { timeout: 20000 })
    expect('assessment: provisional banner', await page.locator('text=Provisional level.').count() === 1)
    const lvl = await page.locator('h1').first().innerText()
    expect(`assessment: level capped at 3 without marked writing (${lvl.split(':')[0]})`, /Level [123]\b/.test(lvl))
    for (const k of ['grammar', 'vocabulary', 'structure', 'organization', 'coherence', 'argument']) await page.locator(`input[name="self-${k}"]`).nth(2).check()
    await page.click('button:has-text("Save my self-assessment")'); await page.waitForTimeout(200)
    expect('assessment: self-assessed banner after marking', await page.locator('text=Self-assessed essay.').count() === 1)
    await overflow('assessment result')

    // 3. Program: monthly report pending → self-mark; legacy estimate labelled.
    await page.goto(URL + '#program'); await page.waitForTimeout(200)
    await page.locator('input[name=track]').first().check(); await page.click('button:has-text("Begin Day")'); await page.waitForTimeout(200)
    await setState(`s.program.monthly = [
      { month: 1, date: '2026-01-30T00:00:00Z', scores: { sentence: 60, grammar: 70, vocabulary: 55, paragraph: 72, reading: 66, essay: 70 }, writingScore: 70, writingCategories: { grammar: 80 }, complexity: { avgLen: 12, complexShare: 0.3, transitions: 3, words: 150 }, level: 3, engine: 'rule', objective: { correct: 10, total: 15 }, readingCorrect: 2, weaknesses: [], roadmap: ['x'], writingText: 'legacy text' },
      { month: 2, date: '2026-03-01T00:00:00Z', scores: { sentence: 70, grammar: 70, vocabulary: 60, paragraph: null, reading: 67, essay: null }, items: { grammar: 70, sentence: 70, vocab: 60, reading: 67 }, writingScore: null, writingCategories: {}, writingBasis: 'pending', provisional: true, complexity: { avgLen: 12, complexShare: 0.3, transitions: 3, words: 150 }, level: 3, engine: 'rule', objective: { correct: 12, total: 15 }, readingCorrect: 2, weaknesses: [], roadmap: ['y'], writingText: 'pending text' }]`)
    await page.goto(URL + '#report-1'); await page.waitForTimeout(300)
    expect('legacy monthly report labelled as an estimate', await page.locator('text=Estimated result.').count() === 1)
    await page.goto(URL + '#report-2'); await page.waitForTimeout(300)
    expect('pending monthly report: provisional + self-marking form', await page.locator('text=Provisional level.').count() === 1 && await page.locator('input[name="self-grammar"]').count() === 5)
    for (const k of ['grammar', 'vocabulary', 'structure', 'organization', 'coherence', 'argument']) await page.locator(`input[name="self-${k}"]`).nth(1).check()
    await page.click('button:has-text("Save my self-assessment")'); await page.waitForTimeout(300)
    const st2 = await page.evaluate(k => JSON.parse(localStorage.getItem(k)).program.monthly[1], ST)
    expect(`self-marked month 2 saved (basis ${st2.writingBasis}, level ${st2.level} ≤ 4)`, st2.writingBasis === 'self' && st2.level <= 4 && st2.writingScore === 82)
    await overflow('monthly report')

    // 4. Reading: open summary answer is checked against the model, not by length.
    await setState(`s.program.day = 3`)
    await page.goto(URL + '#today'); await page.waitForTimeout(400)
    await page.locator('button:has-text("Reading")').first().click(); await page.waitForTimeout(200)
    const qcards = page.locator('main div.rounded-lg.border.border-line.bg-surface')
    for (let k = 0; k < await qcards.count(); k++) await qcards.nth(k).locator('> div.grid > button:not([disabled])').nth(1).click().catch(() => {})
    await page.fill('#r-write', 'Every Tuesday farmers bring vegetables fish and rice to the market in our village and people meet there.')
    await page.click('main button:has-text("Submit")'); await page.waitForTimeout(200)
    expect('reading: copied phrases flagged', await page.locator('text=Copied from the passage').count() === 1)
    expect('reading: self-check list instead of a length verdict', await page.locator('text=Record my self-check').count() === 1)
    await page.click('button:has-text("Record my self-check")'); await page.waitForTimeout(200)
    expect('reading: unticked self-check is not counted as correct', await page.locator('text=0 of 3 points met').count() === 1)
    await overflow('reading')

    // 5. Export, import, printable report.
    await page.goto(URL + '#preferences'); await page.waitForTimeout(300)
    await setState(`s.apiKey = 'sk-ant-should-not-export'`)
    await page.reload(); await page.waitForTimeout(300)
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('button:has-text("Export progress")')])
    const file = path.join(os.tmpdir(), `wp-export-${w}.json`); await dl.saveAs(file)
    const text = fs.readFileSync(file, 'utf8')
    expect(`export file ${dl.suggestedFilename()} has data and no API key`, text.includes('"app":"writepro-bd"') && !text.includes('sk-ant-should-not-export'))
    const data = JSON.parse(text); data.state.name = 'Imported Learner'; fs.writeFileSync(file, JSON.stringify(data))
    await page.setInputFiles('input[type=file]', file); await page.waitForTimeout(200)
    expect('import asks for confirmation first', await page.locator('text=Replace your current progress').count() === 1)
    await page.click('button:has-text("Yes, import")'); await page.waitForTimeout(300)
    expect('import replaced the state and kept the local key', await page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); return s.name === 'Imported Learner' && s.apiKey === 'sk-ant-should-not-export' }, ST))
    await page.goto(URL + '#learnerreport'); await page.waitForTimeout(300)
    expect('learner report renders with assessments and print button', await page.locator('text=learner progress report').count() === 1 && await page.locator('button:has-text("Print or save as PDF")').count() === 1)
    await overflow('learner report')

    expect('no console errors', errs.length === 0); if (errs.length) log('   ', errs.slice(0, 3).join(' | '))
    await ctx.close()
  }
  await browser.close()
  log(failures ? `${failures} FAILED` : 'all integrity checks passed')
  process.exit(failures ? 1 : 0)
})()
