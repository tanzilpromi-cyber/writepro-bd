// M6 browser checks: a full composition through all seven stages on the Composition page (order
// enforced, earlier work carried forward, unchanged revision refused, detected errors listed and
// counted), and the first two plan days of a composition week in the daily session.
const { chromium } = require('playwright')
const { buildSync } = require('esbuild')
const path = require('path')
const URL = 'http://localhost:4173/index.html', ST = 'writepro-bd:v1'
const log = (...a) => console.log(...a)
let failures = 0
const expect = (label, ok) => { log(`  ${ok ? 'ok  ' : 'FAIL'} ${label}`); if (!ok) failures++ }
const load = f => { const code = buildSync({ entryPoints: [path.join(__dirname, '../../src', f)], bundle: true, platform: 'node', format: 'cjs', write: false }).outputFiles[0].text; const m = { exports: {} }; new Function('module', 'exports', 'require', code)(m, m.exports, require); return m.exports }
const { buildCurriculum } = load('engine/curriculum.ts')
const compDays = buildCurriculum('BCS').filter(d => d.writing.composition)
const day1 = compDays.find(d => d.writing.composition.day === 1)
const sentence = 'Private tuition has become common because many families believe that classroom teaching alone cannot secure good results in public examinations.'
const wcount = t => (t || '').trim().split(/\s+/).filter(Boolean).length
const essay = n => Array.from({ length: n }, () => sentence).join(' ')

;(async () => {
  const browser = await chromium.launch()
  for (const [w, h, scheme] of [[390, 844, 'light'], [1280, 900, 'dark']]) {
    log(`[${w}]`)
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme })
    const page = await ctx.newPage(); const errs = []
    page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errs.push(m.text()) })
    const overflow = async label => { const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (o > 1) { log(`  OVERFLOW ${o}px at ${label}`); failures++ } }
    const state = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), ST)
    const current = () => page.locator('[aria-label="Writing process stages"] [aria-current=step]').innerText()

    await page.goto(URL); await page.waitForTimeout(300)
    await page.fill('#w-name', 'Arif'); await page.click('button:has-text("Skip for now")')
    await page.goto(URL + '#compose'); await page.waitForTimeout(300)
    await page.click('[aria-label="Composition type"] button:has-text("Academic")')
    expect('composition page lists academic tasks', await page.locator('text=Data Commentary: Adult Literacy by Division').count() === 1)
    await page.goto(URL + '#compose-d01'); await page.waitForTimeout(300)
    expect('seven stages shown, brainstorm first', await page.locator('[aria-label="Writing process stages"] li').count() === 7 && (await current()).includes('Brainstorm'))

    await page.fill('#comp-brainstorm', 'for a ban: inequality, weaker classrooms, costs for poor families; against: parents choose, tuition goes underground; cause: memorised exams; teacher pay is low; answer: reform assessment and teaching'); await page.click('button:has-text("Save brainstorm")')
    await page.fill('#comp-outline', 'Thesis: a ban treats the symptom; reform exams and teaching instead. Intro: scale of tuition. Body 1: case for a ban. Body 2: case against. Body 3: judgement on reform. Conclusion: what to change first.'); await page.click('button:has-text("Save outline")')
    expect('draft stage opens with the outline shown', (await current()).includes('Draft') && await page.locator('details[open] summary:has-text("Outline")').count() === 1)
    await page.fill('#comp-draft', essay(14)); await page.click('button:has-text("Save draft")')
    expect('evaluation stage opens after the draft', (await current()).includes('Evaluate'))
    const boxes = page.locator('input[type=checkbox]'); await boxes.nth(0).check(); await boxes.nth(1).check()
    await page.fill('#comp-weakest', 'body paragraph two has no specific example'); await page.click('button:has-text("Save evaluation")')
    expect('revision starts from the draft', (await page.inputValue('#comp-revise')) === essay(14))
    await page.click('button:has-text("Save revise")')
    expect('an unchanged revision is refused', await page.locator('text=Your revision is identical to the draft').count() === 1)
    await page.fill('#comp-revise', essay(13) + ' He go to the coaching centre every evening, and his parents pay a large fee for it.'); await page.click('button:has-text("Save revise")')
    expect('proofreading lists a detected error in the revision', (await current()).includes('Proofread') && await page.locator('text=Detected errors').count() >= 1)
    await page.fill('#comp-proofread', essay(13) + ' He goes to the coaching centre every evening, and his parents pay a large fee for it.'); await page.click('button:has-text("Save proofread")')
    await page.click('button:has-text("Submit final version")'); await page.waitForTimeout(200)
    const p = (await state()).compositions['free-d01']
    expect('submitted with all seven stages and error counts', !!p.submittedAt && Object.keys(p.stages).length === 7 && p.errorsBefore >= 1 && p.errorsAfter === 0)
    expect('submitted view shows the before/after counts', await page.locator('text=Detectable errors before proofreading').count() === 1)
    await overflow('composition submitted')

    // Plan days: composition week, steps 1 and 2.
    await page.goto(URL + '#program'); await page.waitForTimeout(200)
    await page.locator('input[name=track]').first().check(); await page.click('button:has-text("Begin Day")'); await page.waitForTimeout(300)
    const goDay = async d => { await page.evaluate(([k, d]) => { const s = JSON.parse(localStorage.getItem(k)); s.program.day = d; localStorage.setItem(k, JSON.stringify(s)) }, [ST, d]); await page.reload(); await page.goto(URL + '#today'); await page.waitForTimeout(400); await page.click('[aria-label="Session blocks"] button:has-text("Writing")'); await page.waitForTimeout(200) }
    await goDay(day1.day)
    expect(`day ${day1.day}: writing block shows the process workspace`, await page.locator('text=Writing process').count() >= 1 && (await current()).includes('Brainstorm'))
    await page.fill('#comp-brainstorm', 'ideas: both views, examples from Dhaka and the districts, causes and effects, a clear judgement at the end, evidence from recent news reports'); await page.click('button:has-text("Save brainstorm")')
    await page.fill('#comp-outline', 'Thesis: a clear position on the question. Introduction with context and the question. Body one with the first view and an example. Body two with the second view and an example. Judgement and conclusion with implications.'); await page.click('button:has-text("Save outline")')
    expect('day 1: saving the outline completes the writing block and moves to feedback', await page.locator('text=Get feedback on today\'s writing').count() === 1)
    await page.click('[aria-label="Session blocks"] button:has-text("Writing")'); await page.waitForTimeout(200)
    expect('day 1 complete: step saved, drafting waits for the next session', await page.locator('text=Today\'s step saved').count() === 1 && await page.locator('text=Today\'s step is complete').count() === 1)
    const planKey = Object.keys((await state()).compositions).find(k => k.startsWith('w'))
    expect('plan composition saved under its week', !!planKey && !!(await state()).compositions[planKey].stages.outline)
    await goDay(day1.day + 1)
    expect('day 2: drafting with the outline from day 1', (await current()).includes('Draft') && await page.locator('details[open] summary:has-text("Outline")').count() === 1)
    await page.fill('#comp-draft', essay(9)); await page.click('button:has-text("Save today\'s draft")')
    expect('day 2 complete after reaching the partial-draft target', await page.locator('text=Get feedback on today\'s writing').count() === 1 && wcount((await state()).compositions[planKey].draftWork) >= 100)
    await overflow('plan composition')

    expect('no console errors', errs.length === 0); if (errs.length) log(errs.slice(0, 3))
    await ctx.close()
  }
  await browser.close()
  log(failures ? `${failures} failure(s)` : 'composition: all passed'); process.exit(failures ? 1 : 0)
})()
