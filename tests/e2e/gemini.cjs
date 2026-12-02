// Gemini browser checks with a simulated Google API: a wrong key is refused with a clear message;
// a valid key is tested and saved (in this browser only, not in the progress data); the Coach then
// evaluates writing with Gemini and labels it; removing the key turns AI off again.
const { chromium } = require('playwright')
const URL = 'http://localhost:4173/index.html', ST = 'writepro-bd:v1'
const KEY = 'AIzaFAKE_key_for_browser_tests_000000000000'
const log = (...a) => console.log(...a)
let failures = 0
const expect = (label, ok) => { log(`  ${ok ? 'ok  ' : 'FAIL'} ${label}`); if (!ok) failures++ }
const reply = JSON.stringify({ overall: 62, categories: { grammar: 60, vocabulary: 65 }, corrected: 'My brother goes to school every day.', improved: 'My brother goes to school every day.', errors: [{ kind: 'grammar', severity: 'error', original: 'go', correction: 'goes', tag: 'sva', sentence: 'My brother go to school every day.', explain: { en: 'A singular subject takes -s.', bn: 'একবচন subject-এর পরে -s।' } }], vocabulary: [], sentences: [], weaknesses: [{ area: 'Subject–verb agreement', tag: 'sva', detail: { en: 'Check -s.', bn: '-s দেখুন।' } }], strengths: ['Clear idea'] })

async function route(r) {
  const req = r.request(), url = req.url(), key = req.headers()['x-goog-api-key']
  const json = (status, body) => r.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) })
  if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,POST' } })
  if (key !== KEY) return json(400, { error: { message: 'API key not valid. Please pass a valid API key.' } })
  if (url.includes('/models?')) return json(200, { models: [{ name: 'models/gemini-9.0-flash', supportedGenerationMethods: ['generateContent'] }] })
  return json(200, { candidates: [{ content: { parts: [{ text: reply }] } }] })
}

;(async () => {
  const browser = await chromium.launch()
  for (const [w, h, scheme] of [[390, 844, 'light'], [1280, 900, 'dark']]) {
    log(`[${w}]`)
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme })
    await ctx.route('https://generativelanguage.googleapis.com/**', route)
    const page = await ctx.newPage(); const errs = []
    page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|400/.test(m.text())) errs.push(m.text()) })
    await page.goto(URL); await page.waitForTimeout(300)
    await page.fill('#w-name', 'Arif'); await page.click('button:has-text("Skip for now")')
    await page.goto(URL + '#preferences'); await page.waitForTimeout(300)
    await page.fill('#p-gemini', 'AIzaWRONG_wrong_wrong_wrong_wrong_wrong_wrong'); await page.click('button:has-text("Save and test")'); await page.waitForTimeout(500)
    expect('a wrong key is refused with a clear message', await page.locator('text=Google rejected the API key').count() >= 1)
    await page.fill('#p-gemini', KEY); await page.click('button:has-text("Save and test")'); await page.waitForTimeout(500)
    expect('a valid key is tested and saved, with the model named', await page.locator('text=/Gemini key saved on this device. Model: gemini-9.0-flash/').count() === 1)
    expect('the settings say AI is active with Gemini', await page.locator('text=AI evaluation is active with your Google Gemini key').count() === 1)
    const st = await page.evaluate(k => localStorage.getItem(k), ST)
    expect('the key is not in the saved progress data', !st.includes(KEY))

    await page.goto(URL + '#coach'); await page.waitForTimeout(300)
    await page.fill('#coach-text', 'My brother go to school every day. He likes his teachers and studies hard for the exam.')
    await page.click('button:has-text("Get feedback")'); await page.waitForTimeout(800)
    expect('the Coach evaluates with Gemini and says so', await page.locator('text=/AI evaluation by Google Gemini/').count() >= 1 || await page.locator('text=Google Gemini').count() >= 1)
    expect('the revision loop uses the AI\'s weakness', await page.locator('[data-loop] >> text=Subject–verb agreement').count() >= 1)

    await page.goto(URL + '#preferences'); await page.waitForTimeout(300)
    await page.click('summary:has-text("Google Gemini key: saved on this device")'); await page.click('button:has-text("Remove key")'); await page.waitForTimeout(200)
    expect('removing the key turns AI off', await page.locator('text=AI evaluation is not available in this view').count() === 1)
    const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect('no horizontal overflow', o <= 1)
    expect('no console errors', errs.length === 0); if (errs.length) log(errs.slice(0, 3))
    await ctx.close()
  }
  await browser.close()
  log(failures ? `${failures} failure(s)` : 'gemini: all passed'); process.exit(failures ? 1 : 0)
})()
