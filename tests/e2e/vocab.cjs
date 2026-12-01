// M4 browser checks: word bank with the new fields and categories, words-often-confused and
// word-form practice recording evidence, the notebook, the knowledge report (including use in
// the learner's own writing), weekly revision and the monthly retention check.
const { chromium } = require('playwright')
const { buildSync } = require('esbuild')
const path = require('path')
const URL = 'http://localhost:4173/index.html', ST = 'writepro-bd:v1'
const log = (...a) => console.log(...a)
let failures = 0
const expect = (label, ok) => { log(`  ${ok ? 'ok  ' : 'FAIL'} ${label}`); if (!ok) failures++ }

const code = buildSync({ entryPoints: [path.join(__dirname, '../../src/data/vocab.ts')], bundle: true, platform: 'node', format: 'cjs', write: false }).outputFiles[0].text
const mod = { exports: {} }; new Function('module', 'exports', 'require', code)(mod, mod.exports, require)
const DEF = Object.fromEntries(mod.exports.VOCAB.map(w => [w.word, w.def]))
const ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10) }

;(async () => {
  const browser = await chromium.launch()
  for (const [w, h, scheme] of [[390, 844, 'light'], [1280, 900, 'dark']]) {
    log(`[${w}]`)
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme })
    const page = await ctx.newPage(); const errs = []
    page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errs.push(m.text()) })
    const overflow = async label => { const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (o > 1) { log(`  OVERFLOW ${o}px at ${label}`); failures++ } }
    const state = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), ST)
    const setState = async fn => { await page.evaluate(([k, f]) => { const s = JSON.parse(localStorage.getItem(k)); new Function('s', f)(s); localStorage.setItem(k, JSON.stringify(s)) }, [ST, fn]); await page.reload(); await page.waitForTimeout(300) }
    const tab = async name => { await page.click(`[role=tablist] button:has-text("${name}")`); await page.waitForTimeout(150) }
    const answerMeaningItems = async () => {
      const items = page.locator('[data-item^="r-"]'); const n = await items.count()
      for (let i = 0; i < n; i++) { const it = items.nth(i); const word = (await it.locator('p').first().innerText()).match(/"(.+)"/)[1]; await it.getByRole('button', { name: DEF[word], exact: true }).click() }
      return n
    }

    await page.goto(URL); await page.waitForTimeout(300)
    await page.fill('#w-name', 'Nadia'); await page.click('button:has-text("Skip for now")')
    await page.goto(URL + '#vocab'); await page.waitForTimeout(300)
    expect('header states the word count', await page.locator('text=/252 exam-relevant words/').count() === 1)

    // Word bank: new category and new fields.
    await tab('Word bank')
    await page.selectOption('#vocab-cat', 'Public Administration')
    expect('public administration category has 50 words', await page.locator('text=50 words').count() === 1)
    await page.fill('#vocab-search', 'procurement'); await page.click('li button:has-text("procurement")')
    expect('entry shows common mistake, exam context and word family', await page.locator('text=Common mistake:').count() === 1 && await page.locator('dt:has-text("In exams")').count() === 1 && await page.locator('dt:has-text("Word family")').count() === 1)
    await overflow('word bank')

    // Practice: words often confused + word forms record controlled-use evidence.
    await tab('Practice')
    await page.click('[aria-label="Practice type"] button:has-text("Words often confused")')
    await page.locator('[data-item="cf01-0"]').getByRole('button', { name: 'affect', exact: true }).click()
    expect('confusable answer marked correct with Bangla note', await page.locator('[data-item="cf01-0"] >> text=Correct.').count() === 1 && await page.locator('[data-item="cf01-0"] >> text=সাধারণত verb').count() >= 1)
    await page.locator('[data-item="cf01-1"]').getByRole('button', { name: 'affect', exact: true }).click()
    expect('wrong answer marked and explained', await page.locator('[data-item="cf01-1"] >> text=Not quite.').count() === 1)
    await page.click('[aria-label="Practice type"] button:has-text("Word forms")')
    await page.locator('[data-item="wf01"]').getByRole('button', { name: 'analysis', exact: true }).click()
    await page.locator('[data-item="wf02"]').getByRole('button', { name: 'analytical', exact: true }).click()
    let s = await state()
    expect('evidence recorded (affect: 1 right, 1 wrong; analyse: 2 right)', s.wordEvidence.affect?.useOk === 1 && s.wordEvidence.effect?.useMiss === 1 && s.wordEvidence.analyse?.useOk === 2)
    await overflow('practice')

    // Notebook.
    await tab('Notebook')
    await page.fill('#nb-word', 'resilient'); await page.fill('#nb-meaning', 'able to recover quickly'); await page.fill('#nb-example', 'Coastal families rebuild after every cyclone.')
    expect('notebook warns when the example lacks the word', await page.locator('text=Your example does not contain "resilient" yet.').count() === 1)
    await page.fill('#nb-example', 'Coastal families are remarkably resilient after cyclones.'); await page.click('button:has-text("Add to notebook")')
    s = await state()
    expect('notebook entry saved with a review card', s.notebook.length === 1 && !!s.vocab['nb:' + s.notebook[0].id])
    expect('notebook lists the word', await page.locator('li b:has-text("resilient")').count() === 1)

    // Productive use from the learner's own writing, and the knowledge report.
    await setState(`s.docs.push({ id: 'x', kind: 'Free', title: 'Letter', text: 'Weak oversight of public procurement wastes money every year. Officials must be accountable for every contract.', revisions: [], createdAt: '2026-01-01', updatedAt: '2026-01-01' })`)
    await page.goto(URL + '#vocab'); await page.waitForTimeout(300); await tab('My progress')
    expect('knowledge report shows controlled use (level 3)', await page.locator('li:has-text("Level 3: Controlled use") span.tnum').first().innerText() !== '0')
    expect('words used in own writing are listed', await page.locator('text=Words you have used in your writing').count() === 1 && await page.locator('li:has(b:text-is("procurement"))').count() === 1)
    await overflow('my progress')

    // Weekly revision and monthly retention check.
    const card = (added, interval) => `{ ease: 2.5, interval: ${interval}, due: '${new Date().toISOString().slice(0, 10)}', reps: 2, lapses: 0, added: '${added}' }`
    await setState(`s.vocab.significant = ${card(ago(0), 0)}; for (const w of ['analyse','evaluate','substantial','phenomenon','perspective']) s.vocab[w] = ${card(ago(45), 0)}`)
    await page.goto(URL + '#vocab'); await page.waitForTimeout(300); await tab('Revision')
    await page.click('button:has-text("Start weekly revision")')
    let n = await answerMeaningItems()
    expect('weekly revision: all answered correctly', n >= 1 && await page.locator(`text=Result: ${n} of ${n} correct.`).count() === 1)
    await page.goto(URL + '#vocab'); await page.waitForTimeout(300); await tab('Revision')
    await page.click('button:has-text("Start retention check")')
    n = await answerMeaningItems(); await page.waitForTimeout(200)
    s = await state()
    expect('retention check saved', s.retentionChecks.length === 1 && s.retentionChecks[0].asked === n && s.retentionChecks[0].correct === n && n === 5)
    await page.goto(URL + '#vocab'); await page.waitForTimeout(300)
    expect('header shows the measured retention result', await page.locator('text=Retention check 100%').count() === 1)
    await overflow('revision')

    expect('no console errors', errs.length === 0); if (errs.length) log(errs.slice(0, 3))
    await ctx.close()
  }
  await browser.close()
  log(failures ? `${failures} failure(s)` : 'vocab: all passed'); process.exit(failures ? 1 : 0)
})()
