// M2 browser checks: the eight-phase plan, the teaching step on every day type, and the
// curriculum-version upgrade path (catch-up + notice) for a learner already in the program.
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
    const setState = async fn => { await page.evaluate(([k, f]) => { const s = JSON.parse(localStorage.getItem(k)); new Function('s', f)(s); localStorage.setItem(k, JSON.stringify(s)) }, [ST, fn]); await page.reload(); await page.waitForTimeout(300) }
    const goDay = async d => { await setState(`s.program.day = ${d}`); await page.goto(URL + '#today'); await page.waitForTimeout(400) }

    await page.goto(URL); await page.waitForTimeout(300)
    await page.fill('#w-name', 'Mitu'); await page.click('button:has-text("Skip for now")')
    await page.goto(URL + '#program'); await page.waitForTimeout(200)
    await page.locator('input[name=track]').first().check(); await page.click('button:has-text("Begin Day")'); await page.waitForTimeout(300)
    expect('new program records the current curriculum version', await page.evaluate(k => JSON.parse(localStorage.getItem(k)).program.contentVersion === 3, ST))
    expect('program shows the phase map with day ranges', await page.locator('text=Phase 5 · days 166–205: Reading and Critical Thinking').count() === 1 && await page.locator('text=Vocabulary and Natural Expression').count() >= 1)
    await page.goto(URL + '#dashboard'); await page.waitForTimeout(300)
    expect('no "curriculum updated" notice for a new learner', await page.locator('text=The curriculum was updated.').count() === 0)
    expect('dashboard names the phase', await page.locator('text=English Foundations').count() >= 1)

    await goDay(2)
    expect('apply day: recap with worked example and common mistake', await page.locator('text=Worked example').count() >= 1 && await page.locator('text=Common mistake').count() >= 1)
    await overflow('apply day')
    await goDay(7)
    expect('review day: error review', await page.locator('text=The rules behind your recent mistakes').count() === 1)
    await goDay(29)
    expect('consolidation day: month recap', await page.locator('text=Key rules from this month').count() === 1)
    await goDay(273)
    expect('exam-phase practice day: technique recap', await page.locator('text=Technique recap').count() === 1)
    expect('exam-phase practice day names the phase', await page.locator('text=Competitive Examination Excellence').count() >= 1)
    await overflow('exam phase day')

    // Upgrade path: a learner on curriculum version 2 at day 40 who has met only two lessons.
    await setState(`s.program.contentVersion = 2; s.program.day = 40; s.program.versionLog = []; s.program.catchUp = []; s.mastery = {}; s.program.sessions = { 1: { day: 1, date: '2026-01-01', blocks: {}, snapshot: { v: 2, type: 'learn', stage: 1, focusTitle: 'Parts of Speech for Writers', focusId: 'm1-l19', prompt: 'p1' } }, 3: { day: 3, date: '2026-01-03', blocks: {}, snapshot: { v: 2, type: 'learn', stage: 1, focusTitle: 'SVO', focusId: 'm1-l01', prompt: 'p3' } } }`)
    await page.goto(URL + '#dashboard'); await page.waitForTimeout(500)
    const st = await page.evaluate(k => JSON.parse(localStorage.getItem(k)).program, ST)
    expect(`upgrade: version 2 → 3 with ${st.catchUp?.length ?? 0} catch-up lessons, earlier sessions kept`, st.contentVersion === 3 && st.catchUp.length > 0 && st.sessions[1]?.snapshot?.focusId === 'm1-l19' && st.sessions[3]?.snapshot?.focusId === 'm1-l01' && !st.catchUp.includes('m1-l19'))
    expect('upgrade: learner sees the one-time notice', await page.locator('text=The curriculum was updated.').count() === 1)
    await page.click('button:has-text("OK")'); await page.waitForTimeout(200)
    expect('upgrade: notice can be dismissed', await page.locator('text=The curriculum was updated.').count() === 0)
    await page.goto(URL + '#today'); await page.waitForTimeout(400)
    expect('upgrade: today starts with a catch-up lesson', await page.locator('text=Catch-up:').count() >= 1)
    await overflow('catch-up day')

    expect('no console errors', errs.length === 0); if (errs.length) log('   ', errs.slice(0, 3).join(' | '))
    await ctx.close()
  }
  await browser.close()
  log(failures ? `${failures} FAILED` : 'all phase checks passed')
  process.exit(failures ? 1 : 0)
})()
