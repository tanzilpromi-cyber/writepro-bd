// Device sync browser checks with two separate browsers (a desktop and a phone) sharing one
// simulated GitHub repository: the desktop connects and uploads its progress; the phone connects
// and receives it (its own new profile is kept as a backup, not uploaded over the real progress);
// progress made on the phone reaches the desktop when the desktop comes back into view; a wrong
// token shows a clear error.
const { chromium, devices } = require('playwright')
const URL = 'http://localhost:4173/index.html', ST = 'writepro-bd:v1'
const log = (...a) => console.log(...a)
let failures = 0
const expect = (label, ok) => { log(`  ${ok ? 'ok  ' : 'FAIL'} ${label}`); if (!ok) failures++ }

// One shared in-memory "repository".
const files = new Map(); let n = 0
async function route(r) {
  const req = r.request(), url = req.url(), auth = req.headers()['authorization']
  const json = (status, body) => r.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) })
  if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,PUT' } })
  if (auth !== 'Bearer good-token' && auth !== 'Bearer read-only-token') return json(401, {})
  if (auth === 'Bearer read-only-token' && req.method() === 'PUT') return json(403, {})
  const m = url.match(/repos\/([^/]+)\/([^/]+)(?:\/contents\/(.+))?$/)
  if (!m || `${m[1]}/${m[2]}` !== 'tanzil/writepro-progress') return json(404, {})
  if (!m[3]) return json(200, {})
  const f = files.get(m[3])
  if (req.method() === 'GET') return f ? json(200, { sha: f.sha, encoding: 'base64', content: f.content }) : json(404, {})
  const body = JSON.parse(req.postData())
  if (f && body.sha !== f.sha) return json(409, {})
  const nf = { sha: `s${++n}`, content: body.content }; files.set(m[3], nf)
  return json(201, { content: { sha: nf.sha } })
}
const remoteName = () => { const f = files.get('progress.json'); return f ? JSON.parse(Buffer.from(f.content, 'base64').toString('utf8')).state.name : null }

async function device(browser, opts, name) {
  const ctx = await browser.newContext(opts)
  await ctx.route('https://api.github.com/**', route)
  const page = await ctx.newPage(); const errs = []
  page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|401|403|404|409/.test(m.text())) errs.push(m.text()) })
  await page.goto(URL); await page.waitForTimeout(300)
  await page.fill('#w-name', name); await page.click('button:has-text("Skip for now")'); await page.waitForTimeout(300)
  return { ctx, page, errs }
}
async function connect(page, token) {
  await page.goto(URL + '#preferences'); await page.waitForTimeout(300)
  await page.fill('#gh-repo', 'https://github.com/tanzil/writepro-progress.git'); await page.fill('#gh-token', token)
  await page.click('button:has-text("Connect")'); await page.waitForTimeout(800)
}

;(async () => {
  const browser = await chromium.launch()
  const desk = await device(browser, { viewport: { width: 1280, height: 900 }, colorScheme: 'dark' }, 'Tanzil')
  const phone = await device(browser, { ...devices['Pixel 7'] }, 'New phone user')

  log('[desktop]')
  await connect(desk.page, 'wrong-token')
  expect('a wrong token shows a clear error and does not connect', await desk.page.locator('text=GitHub rejected the token').count() === 1 && await desk.page.locator('[data-ghsync]').count() === 0)
  await connect(desk.page, 'read-only-token'); await desk.page.waitForTimeout(2500)
  const pill = await desk.page.locator('[data-ghsync] span.rounded').first().innerText()
  expect('a read-only token ends on "Sync problem" with the reason (not stuck on "Syncing")', pill === 'Sync problem' && await desk.page.locator('text=The token is not allowed to change this repository').count() === 1)
  await desk.page.click('button:has-text("Disconnect this device")'); await desk.page.waitForTimeout(300)
  await connect(desk.page, 'good-token')
  expect('connected: status shows Synced', await desk.page.locator('[data-ghsync] >> text=Synced').count() >= 1)
  expect('the desktop progress was uploaded', remoteName() === 'Tanzil')
  const token = await desk.page.evaluate(() => localStorage.getItem('writepro-bd:ghsync'))
  expect('the token is stored only in this browser, not in the progress file', token.includes('good-token') && !Buffer.from(files.get('progress.json').content, 'base64').toString('utf8').includes('good-token'))
  await desk.page.fill('#p-name', 'Tanzil Promi'); await desk.page.waitForTimeout(9000)
  expect('a change on the desktop uploads within seconds', remoteName() === 'Tanzil Promi')

  log('[phone]')
  await connect(phone.page, 'good-token')
  expect('the phone loads the desktop progress on connect (not overwritten by the new phone profile)', await phone.page.inputValue('#p-name') === 'Tanzil Promi' && remoteName() === 'Tanzil Promi')
  expect('the phone reports where the progress came from', await phone.page.locator('text=/Loaded your progress saved on your (Windows PC|Linux PC|Mac|device)/').count() === 1)
  await phone.page.fill('#p-name', 'Tanzil (phone edit)'); await phone.page.waitForTimeout(9000)
  expect('a change on the phone uploads', remoteName() === 'Tanzil (phone edit)')
  const o = await phone.page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect('no horizontal overflow on the phone settings page', o <= 1)

  log('[desktop again]')
  await desk.page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')) })
  await desk.page.waitForTimeout(1200)
  expect('the desktop receives the phone change when it comes back into view', await desk.page.inputValue('#p-name') === 'Tanzil (phone edit)')
  expect('the sidebar says the devices are synced', await desk.page.locator('text=Synced with your devices').count() >= 1)

  expect('no console errors', desk.errs.length === 0 && phone.errs.length === 0); if (desk.errs.length || phone.errs.length) log([...desk.errs, ...phone.errs].slice(0, 3))
  await browser.close()
  log(failures ? `${failures} failure(s)` : 'sync: all passed'); process.exit(failures ? 1 : 0)
})()
