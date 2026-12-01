// M5 browser checks: the Critical Reading library (topic filter, skill report), a full passage
// (seven skill questions with evidence, a wrong answer with guidance, the written response with
// model answer and self-check), progress saved, and a reading-phase session day.
const { chromium } = require('playwright')
const { buildSync } = require('esbuild')
const path = require('path')
const URL = 'http://localhost:4173/index.html', ST = 'writepro-bd:v1'
const log = (...a) => console.log(...a)
let failures = 0
const expect = (label, ok) => { log(`  ${ok ? 'ok  ' : 'FAIL'} ${label}`); if (!ok) failures++ }
const load = f => { const code = buildSync({ entryPoints: [path.join(__dirname, '../../src', f)], bundle: true, platform: 'node', format: 'cjs', write: false }).outputFiles[0].text; const m = { exports: {} }; new Function('module', 'exports', 'require', code)(m, m.exports, require); return m.exports }
const { criticalById } = load('data/critical.ts')
const { buildCurriculum } = load('engine/curriculum.ts')
const firstReadingDay = buildCurriculum('BCS').find(d => d.reading.kind === 'critical' && d.reading.task === 'questions')

;(async () => {
  const browser = await chromium.launch()
  for (const [w, h, scheme] of [[390, 844, 'light'], [1280, 900, 'dark']]) {
    log(`[${w}]`)
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme })
    const page = await ctx.newPage(); const errs = []
    page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errs.push(m.text()) })
    const overflow = async label => { const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (o > 1) { log(`  OVERFLOW ${o}px at ${label}`); failures++ } }
    const state = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), ST)
    const answer = async (pid, skill, right) => {
      const q = criticalById(pid).qs.find(x => x.skill === skill)
      const opt = right ? q.q.options[q.q.answer] : q.q.options.find((_, i) => i !== q.q.answer)
      await page.locator(`[data-q="${pid}-${skill}"]`).getByRole('button', { name: opt, exact: true }).click()
    }

    await page.goto(URL); await page.waitForTimeout(300)
    await page.fill('#w-name', 'Tania'); await page.click('button:has-text("Skip for now")')
    await page.goto(URL + '#reading'); await page.waitForTimeout(300)
    expect('library lists 20 passages', await page.locator('span:text-is("20 passages")').count() === 1)
    await page.selectOption('#cr-topic', 'International Relations')
    expect('topic filter works (2 international-relations passages)', await page.locator('span:text-is("2 passages")').count() === 1)
    await overflow('library')

    // A full passage, all answers correct.
    await page.goto(URL + '#reading-cr01'); await page.waitForTimeout(300)
    expect('passage opens with its text and the practice notice', await page.locator('article:has-text("coaching centres")').count() === 1 && await page.locator('text=names, surveys and figures in it are illustrative').count() === 1)
    for (const s of ['main', 'inference', 'purpose', 'tone', 'factOpinion', 'assumption', 'weakness']) await answer('cr01', s, true)
    expect('seven correct answers, each with evidence from the passage', await page.locator('text=Correct.').count() === 7 && await page.locator('text=Evidence in the passage').count() === 7)
    await page.fill('#resp-cr01', 'The writer argues that changing exams would reduce coaching more than a ban. This targets the cause, but coaching centres might adapt and teach application questions, so reform must come with better teaching.')
    await page.click('button:has-text("Compare with the model answer")')
    expect('model answer shown after writing', await page.locator('text=One possible answer').count() === 1)
    const boxes = page.locator('input[type=checkbox]'); for (let i = 0; i < await boxes.count(); i++) await boxes.nth(i).check()
    await page.click('button:has-text("Record my self-check")')
    expect('self-check recorded', await page.locator('text=Self-check: all points met.').count() === 1)
    let s = await state()
    expect('results saved (7 correct first attempts, response self-checked)', Object.values(s.criticalDone.cr01.skills).filter(Boolean).length === 7 && s.criticalDone.cr01.response.by === 'self')
    await overflow('passage')

    // A wrong answer shows guidance; first attempts are kept.
    await page.goto(URL + '#reading-cr02'); await page.waitForTimeout(300)
    await answer('cr02', 'assumption', false)
    expect('wrong answer: explanation, evidence and how-to guidance', await page.locator('[data-q="cr02-assumption"] >> text=Not quite.').count() === 1 && await page.locator('[data-q="cr02-assumption"] >> text=How to answer assumption questions').count() === 1)
    s = await state()
    expect('wrong first attempt recorded', s.criticalDone.cr02.skills.assumption === false)
    await page.goto(URL + '#reading'); await page.waitForTimeout(300)
    expect('skill report shows counts', await page.locator('li:has-text("Assumption") >> text=1/2').count() === 1)

    // Reading-phase session day.
    await page.goto(URL + '#program'); await page.waitForTimeout(200)
    await page.locator('input[name=track]').first().check(); await page.click('button:has-text("Begin Day")'); await page.waitForTimeout(300)
    await page.evaluate(([k, d]) => { const s = JSON.parse(localStorage.getItem(k)); s.program.day = d; localStorage.setItem(k, JSON.stringify(s)) }, [ST, firstReadingDay.day])
    await page.reload(); await page.goto(URL + '#today'); await page.waitForTimeout(400)
    await page.click('[aria-label="Session blocks"] button:has-text("Reading")'); await page.waitForTimeout(200)
    const p = criticalById(firstReadingDay.reading.id)
    expect(`session day ${firstReadingDay.day} shows the Critical Reading questions`, await page.locator(`text=${p.title}`).count() >= 1 && await page.locator('text="Seven reading skills"').count() === 1 && await page.locator('text="Written response"').count() === 0)
    await overflow('session reading')

    expect('no console errors', errs.length === 0); if (errs.length) log(errs.slice(0, 3))
    await ctx.close()
  }
  await browser.close()
  log(failures ? `${failures} failure(s)` : 'reading: all passed'); process.exit(failures ? 1 : 0)
})()
