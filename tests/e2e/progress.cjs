// M9 browser checks: the Writing levels page (8 task types, two levels side by side, all six
// listed); the Progress page's growth table (answer-key skills compared, writing not compared when
// marked differently), weakness trends and vocabulary knowledge with a saved weekly snapshot; the
// learner report's growth and trends sections.
const { chromium } = require('playwright')
const URL = 'http://localhost:4173/index.html', ST = 'writepro-bd:v1'
const log = (...a) => console.log(...a)
let failures = 0
const expect = (label, ok) => { log(`  ${ok ? 'ok  ' : 'FAIL'} ${label}`); if (!ok) failures++ }

const F = (at, words, tags) => ({ id: at, at, engine: 'rule', words, overall: null, categories: {}, errorTags: tags })
const seed = k => {
  const s = JSON.parse(localStorage.getItem(k))
  s.assessment = { date: '2026-01-01T10:00:00.000Z', level: 2, weaknesses: [], essayWords: 120, writingBasis: 'self', scores: { grammar: 50, sentence: 40, vocabulary: 45, paragraph: null, reading: 60, essay: 40 } }
  s.program = { startedAt: '2026-01-01', startMonth: 1, track: 'BCS', day: 60, sessions: {}, weekly: [], monthly: [{ month: 2, date: '2026-03-01T10:00:00.000Z', level: 3, engine: 'ai', writingBasis: 'ai', writingScore: 55, writingCategories: {}, objective: { correct: 0, total: 0 }, complexity: { avgLen: 0, complexShare: 0, transitions: 0, words: 0 }, scores: { grammar: 62, sentence: 48, vocabulary: 45, paragraph: null, reading: 58, essay: 55 } }] }
  s.feedback = [
    { id: 'a', at: '2026-01-01T10:00:00.000Z', engine: 'rule', words: 200, overall: null, categories: {}, errorTags: ['sva', 'sva', 'sva', 'article', 'tense', 'tense'] },
    { id: 'b', at: '2026-01-02T10:00:00.000Z', engine: 'rule', words: 200, overall: null, categories: {}, errorTags: ['sva', 'sva', 'article'] },
    { id: 'c', at: '2026-02-01T10:00:00.000Z', engine: 'rule', words: 200, overall: null, categories: {}, errorTags: ['article', 'spelling'] },
    { id: 'd', at: '2026-02-02T10:00:00.000Z', engine: 'rule', words: 200, overall: null, categories: {}, errorTags: ['sva', 'article'] },
  ]
  localStorage.setItem(k, JSON.stringify(s))
}

;(async () => {
  const browser = await chromium.launch()
  for (const [w, h, scheme] of [[390, 844, 'light'], [1280, 900, 'dark']]) {
    log(`[${w}]`)
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme })
    const page = await ctx.newPage(); const errs = []
    page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errs.push(m.text()) })
    const overflow = async label => { const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (o > 1) { log(`  OVERFLOW ${o}px at ${label}`); failures++ } }
    const state = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), ST)

    await page.goto(URL); await page.waitForTimeout(300)
    await page.fill('#w-name', 'Arif'); await page.click('button:has-text("Skip for now")')

    await page.goto(URL + '#levels'); await page.waitForTimeout(300)
    expect('eight task types', await page.locator('[role=tablist][aria-label="Task type"] [role=tab]').count() === 8)
    const cmp = page.locator('[data-compare-levels]')
    expect('two levels compared side by side, starting at your level', await cmp.locator('> div').count() === 2 && await cmp.locator('text=your level').count() === 1)
    await page.click('[role=tab]:has-text("Short report")')
    await page.selectOption('select[aria-label="Left level"]', '1'); await page.selectOption('select[aria-label="Right level"]', '6')
    const t = await cmp.innerText()
    expect('choosing levels 1 and 6 shows those scripts and reasons', /Level 1/.test(t) && /Level 6/.test(t) && /Why level 1:/.test(t) && /Why level 6:/.test(t) && t.includes('Reducing month-end waiting times'))
    expect('all six levels listed with the review note', await page.locator('summary:has-text("Level ")').count() === 6 && await page.locator('text=Pending review by a teacher').count() === 1)
    await page.click('[role=tab]:has-text("Translation")')
    expect('translation task shows the Bangla source', await page.locator('p.bn[lang=bn]').count() >= 1)
    await overflow('levels')

    // Seed while on a page that does not save, reload so the app reads it, then open Progress.
    await page.waitForTimeout(800); await page.evaluate(seed, ST); await page.reload(); await page.waitForTimeout(400)
    await page.goto(URL + '#progress'); await page.waitForTimeout(600)
    const growth = page.locator('table[aria-label="Growth since baseline"]')
    const row = async l => (await growth.locator(`tr:has-text("${l}")`).innerText()).replace(/\s+/g, ' ')
    expect('growth: grammar +12 from answer keys', /50 62 \+12 answer keys/.test(await row('Grammar')))
    expect('growth: writing not compared (self-assessed vs AI-marked), with the reason', /Not compared: the baseline was self-assessed and the latest was AI-marked/.test(await row('Writing')))
    const trends = page.locator('table[aria-label="Weakness trends"]')
    const trow = async n => (await trends.locator('tbody tr').nth(n).innerText()).replace(/\s+/g, ' ')
    const all = await trends.innerText()
    expect('weakness trends shown with statuses', /Improving/.test(all) && /No longer detected/.test(all) && /New/.test(all) && /Persistent/.test(all))
    expect('trend rates are per 1,000 words', /12\.5/.test(all))
    expect('vocabulary knowledge at four levels', await page.locator('text=Controlled use').count() >= 1 && await page.locator('text=Productive use').count() >= 1)
    await overflow('progress')

    await page.goto(URL + '#learnerreport'); await page.waitForTimeout(400)
    expect('learner report: growth and trends sections', await page.locator('h2:has-text("Growth since the baseline")').count() === 1 && await page.locator('h2:has-text("Weakness trends")').count() === 1 && await page.locator('text=not compared').count() >= 1)
    await overflow('learner report')

    expect('no console errors', errs.length === 0); if (errs.length) log(errs.slice(0, 3))
    await ctx.close()
  }
  await browser.close()
  log(failures ? `${failures} failure(s)` : 'progress: all passed'); process.exit(failures ? 1 : 0)
})()
