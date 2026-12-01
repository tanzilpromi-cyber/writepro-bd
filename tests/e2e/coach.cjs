// M7 browser checks: the eight-step revision loop on the Coach page (steps open in order, the
// rewrite must change the text, the comparison, a transfer exercise per weakness, scheduling),
// due weaknesses shown again later, the loop in the daily session's feedback block, the
// calibration page, and the server-side AI proxy's refusals (no API call is made).
const { chromium } = require('playwright')
const { spawn } = require('child_process')
const path = require('path')
const URL = 'http://localhost:4173/index.html', ST = 'writepro-bd:v1'
const log = (...a) => console.log(...a)
let failures = 0
const expect = (label, ok) => { log(`  ${ok ? 'ok  ' : 'FAIL'} ${label}`); if (!ok) failures++ }
const TEXT = 'My brother go to school every day. My mother cook rice for the family. He gave me an advice about the exam. Yesterday I go to the market with my father.'

async function answerCards(page, section) {
  const cards = section.locator('.rounded-lg.border.bg-surface')
  for (let i = 0; i < await cards.count(); i++) {
    const c = cards.nth(i)
    const words = c.locator('.bg-sunken.flex-wrap button')
    if (await words.count()) { await words.nth(0).click(); if (await words.count() && await c.locator('textarea').count() === 0) await words.nth(1).click() }
    if (await c.locator('textarea[aria-label="Your answer"]').count()) { await c.locator('textarea[aria-label="Your answer"]').fill('I do not know.'); await c.locator('button.btn-primary').first().click() }
    else { const opt = c.locator('.grid.gap-2 > button'); if (await opt.count()) await opt.first().click() }
  }
}

async function proxyChecks() {
  log('[proxy]')
  const port = 8799
  const p = spawn(process.execPath, [path.join(__dirname, '../../server/ai-proxy.mjs')], { env: { ...process.env, ANTHROPIC_API_KEY: 'test-dummy', ALLOWED_ORIGIN: 'https://site.example', PORT: String(port), AI_RATE_PER_HOUR: '0' }, stdio: 'pipe' })
  await new Promise(r => { p.stdout.on('data', d => { if (/AI proxy on/.test(d)) r() }); setTimeout(r, 3000) })
  const call = (opts) => fetch(`http://127.0.0.1:${port}/api/ai`, { method: 'POST', headers: { 'content-type': 'application/json', ...(opts.origin ? { origin: opts.origin } : {}) }, body: opts.body ?? JSON.stringify({ prompt: 'hello' }) })
  try {
    expect('foreign origin refused (403)', (await call({ origin: 'https://evil.example' })).status === 403)
    const pre = await fetch(`http://127.0.0.1:${port}/api/ai`, { method: 'OPTIONS', headers: { origin: 'https://site.example' } })
    expect('preflight from the site allowed', pre.status === 204 && pre.headers.get('access-control-allow-origin') === 'https://site.example')
    expect('invalid JSON refused (400)', (await call({ origin: 'https://site.example', body: '{' })).status === 400)
    expect('oversized prompt refused (400)', (await call({ origin: 'https://site.example', body: JSON.stringify({ prompt: 'x'.repeat(40_001) }) })).status === 400)
    const lim = await call({ origin: 'https://site.example' })
    expect('rate limit applies before any API call (429)', lim.status === 429 && (await lim.json()).error.code === 'rate_limited')
    const plain = await fetch(`http://127.0.0.1:${port}/api/ai`, { method: 'POST', headers: { 'content-type': 'text/plain', origin: 'https://site.example' }, body: 'hello' })
    expect('non-JSON requests refused (415)', plain.status === 415)
    expect('responses are not cached and not sniffed', plain.headers.get('cache-control') === 'no-store' && plain.headers.get('x-content-type-options') === 'nosniff')
    const big = await call({ origin: 'https://site.example', body: JSON.stringify({ prompt: 'x'.repeat(200_000) }) }).catch(() => ({ status: 413 }))
    expect('very large bodies are cut off (413)', big.status === 413)
    const wrong = await fetch(`http://127.0.0.1:${port}/other`, { method: 'POST' })
    expect('other paths are 404', wrong.status === 404)
  } finally { p.kill() }
}

;(async () => {
  await proxyChecks()
  const browser = await chromium.launch()
  for (const [w, h, scheme] of [[390, 844, 'light'], [1280, 900, 'dark']]) {
    log(`[${w}]`)
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme })
    const page = await ctx.newPage(); const errs = []
    page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errs.push(m.text()) })
    const overflow = async label => { const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (o > 1) { log(`  OVERFLOW ${o}px at ${label}`); failures++ } }
    const state = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), ST)
    const current = () => page.locator('[aria-label="Revision loop steps"] [aria-current=step]').first().innerText()

    await page.goto(URL); await page.waitForTimeout(300)
    await page.fill('#w-name', 'Arif'); await page.click('button:has-text("Skip for now")')
    await page.goto(URL + '#coach'); await page.waitForTimeout(300)
    await page.fill('#coach-text', TEXT)
    await page.click('button:has-text("Get feedback")'); await page.waitForTimeout(400)
    const loop = page.locator('[data-loop]').first()
    expect('loop shown first, at step 3 (weaknesses)', await loop.count() === 1 && (await current()).includes('Weaknesses'))
    expect('hints, rewrite and compare are locked at first', await page.locator('text=Step 4: Hints').count() === 0 && await page.locator('#loop-revised').count() === 0)
    await page.click('button:has-text("Show hints")')
    expect('hints mark the wrong words without corrections', await loop.locator('mark').count() >= 1 && !(await loop.innerText()).includes('goes to school'))
    await page.click('button:has-text("Rewrite my text")')
    expect('compare is disabled until the text changes', await page.locator('button:has-text("Compare with my original")').isDisabled())
    await page.fill('#loop-revised', TEXT.replace('brother go', 'brother goes').replace('mother cook', 'mother cooks').replace('an advice', 'some advice').replace('Yesterday I go', 'Yesterday I went'))
    await page.click('button:has-text("Compare with my original")'); await page.waitForTimeout(300)
    expect('comparison shows verdicts and before/after counts', await page.locator('text=Step 6: Original and revision compared').count() === 1 && await loop.locator('text=Improved').count() >= 1 && await page.locator('text=/Detected errors: [1-9]\\d* before, 0 after/').count() === 1)
    const s7 = page.locator('section:has(h2:has-text("Step 7")), div:has(> h2:has-text("Step 7"))').last()
    expect('a transfer exercise per weakness', await page.locator('text=Step 7: Apply it to a new sentence').count() === 1 && await page.locator('text=No practice item for this weakness yet').count() === 0)
    const sched = page.locator('button:has-text("Schedule these weaknesses for review")')
    expect('scheduling waits for the transfer exercises', await sched.isDisabled())
    await answerCards(page, s7.count ? page.locator('[data-loop]') : s7)
    await page.waitForTimeout(200)
    expect('scheduling opens after answering', !(await sched.isDisabled()))
    await sched.click(); await page.waitForTimeout(300)
    const st = await state()
    expect('revision record and weakness reviews saved', st.revisions.length === 1 && st.revisions[0].comparison.by === 'rule' && Object.keys(st.weaknessReview).length >= 1 && await page.locator('text=Step 8: Scheduled for review').count() === 1)
    await overflow('coach loop finished')

    // Due weaknesses come back on the Coach page.
    await page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); for (const t in s.weaknessReview) s.weaknessReview[t].due = '2000-01-01'; localStorage.setItem(k, JSON.stringify(s)) }, ST)
    await page.reload(); await page.waitForTimeout(400)
    expect('due weaknesses shown with exercises', await page.locator('text=Weaknesses due for review').count() === 1)
    await answerCards(page, page.locator('section:has-text("Weaknesses due for review")').first()); await page.waitForTimeout(300)
    expect('answering reschedules the weakness', Object.values((await state()).weaknessReview).some(c => c.due > '2000-01-01'))

    // The loop in the daily session.
    await page.goto(URL + '#program'); await page.waitForTimeout(200)
    await page.locator('input[name=track]').first().check(); await page.click('button:has-text("Begin Day")'); await page.waitForTimeout(300)
    await page.goto(URL + '#today'); await page.waitForTimeout(400)
    await page.evaluate(([k, t]) => { const s = JSON.parse(localStorage.getItem(k)); const r = s.program.sessions[s.program.day]; r.writing = { text: t, words: t.split(/\s+/).length }; r.blocks.writing = { seconds: 60, done: true, correct: 0, total: 0, planned: 15 }; localStorage.setItem(k, JSON.stringify(s)) }, [ST, TEXT])
    await page.reload(); await page.goto(URL + '#today'); await page.waitForTimeout(400)
    await page.click('[aria-label="Session blocks"] button:has-text("Feedback")'); await page.waitForTimeout(200)
    await page.click('button:has-text("Evaluate my writing")'); await page.waitForTimeout(400)
    expect('session: revision loop offered after evaluation', await page.locator('text=Revise it yourself (revision loop)').count() === 1)
    await page.click('button:has-text("Show hints")'); await page.click('button:has-text("Rewrite my text")')
    await page.fill('#loop-revised', TEXT.replace('brother go', 'brother goes').replace('mother cook', 'mother cooks'))
    await page.click('button:has-text("Compare with my original")'); await page.waitForTimeout(300)
    await answerCards(page, page.locator('[data-loop]')); await page.waitForTimeout(200)
    await page.click('button:has-text("Schedule these weaknesses for review")'); await page.waitForTimeout(300)
    const ss = await state(); const rec = ss.program.sessions[ss.program.day]
    expect('session: finishing the loop completes the feedback block and saves the revision', rec.blocks.feedback.done === true && rec.writing.revisedText.includes('brother goes'))
    await overflow('session loop')

    // Calibration page without AI.
    await page.goto(URL + '#calibrate'); await page.waitForTimeout(300)
    expect('calibration page explains its limits and that AI is unavailable here', await page.locator('text=no teacher-scored scripts exist yet').count() === 1 && await page.locator('text=AI is not available here').count() === 1)
    await overflow('calibration')

    expect('no console errors', errs.length === 0); if (errs.length) log(errs.slice(0, 3))
    await ctx.close()
  }
  // Calibration run with a stand-in AI that never reports an error: every correct text agrees,
  // every learner error is missed, and equal scores never reward inflated vocabulary.
  log('[calibration with a stand-in AI]')
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } })
    await ctx.addInitScript(() => {
      const reply = { overall: 60, categories: {}, corrected: '', improved: '', errors: [], vocabulary: [], sentences: [], weaknesses: [], strengths: [] }
      const fn = async () => ({ text: JSON.stringify(reply) }); fn.json = async () => reply
      window.claude = { use: async n => (n === 'sample' ? fn : null) }
    })
    const page = await ctx.newPage()
    await page.goto(URL); await page.waitForTimeout(300)
    await page.fill('#w-name', 'Arif'); await page.click('button:has-text("Skip for now")')
    await page.goto(URL + '#calibrate'); await page.waitForTimeout(400)
    await page.click('button:has-text("Run calibration")'); await page.waitForSelector('text=Individual results'); await page.waitForTimeout(800)
    const row = async label => (await page.locator(`tr:has-text("${label}")`).innerText()).replace(/\s+/g, ' ')
    expect('correct texts: all agree', /26 \/ 26/.test(await row('Correct English')))
    expect('held-out errors: all missed', /0 \/ 20/.test(await row('held-out')))
    expect('inflated pairs: none rewarded', /4 \/ 4/.test(await row('Inflated vocabulary')))
    await ctx.close()
  }
  await browser.close()
  log(failures ? `${failures} failure(s)` : 'coach: all passed'); process.exit(failures ? 1 : 0)
})()
