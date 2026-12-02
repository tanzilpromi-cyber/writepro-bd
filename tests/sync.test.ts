// Device sync tests against a simulated GitHub contents API: Bangla text survives the round trip,
// a missing file is reported as "no progress yet", bad tokens and missing repositories give clear
// errors, a stale upload is refused as a conflict instead of overwriting, and the API key is never
// uploaded.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SyncError, deviceName, fromBase64, ghLoad, ghSave, parseRepo, toBase64, type GhConfig } from '../src/lib/githubSync'
import { defaultState } from '../src/store/store'

type File = { sha: string; content: string }
function fakeGitHub(opts: { token: string; repo: string; big?: boolean }) {
  const files = new Map<string, File>()
  let n = 0
  const handler = async (input: string | URL, init?: RequestInit) => {
    const url = String(input), h = (init?.headers ?? {}) as Record<string, string>
    if (h.Authorization !== `Bearer ${opts.token}`) return new Response('{}', { status: 401 })
    const m = url.match(/^https:\/\/api\.github\.com\/repos\/([^/]+)\/([^/]+)(?:\/contents\/(.+))?$/)
    if (!m || `${m[1]}/${m[2]}` !== opts.repo) return new Response('{}', { status: 404 })
    if (!m[3]) return new Response('{}', { status: 200 })
    const f = files.get(m[3])
    if ((init?.method ?? 'GET') === 'GET') {
      if (!f) return new Response('{}', { status: 404 })
      if (h.Accept === 'application/vnd.github.raw') return new Response(fromBase64(f.content), { status: 200 })
      return new Response(JSON.stringify({ sha: f.sha, encoding: 'base64', content: opts.big ? '' : f.content }), { status: 200 })
    }
    const body = JSON.parse(String(init!.body))
    if (f && body.sha !== f.sha) return new Response('{}', { status: 409 })
    if (!f && body.sha) return new Response('{}', { status: 422 })
    const nf = { sha: `sha${++n}`, content: body.content }
    files.set(m[3], nf)
    return new Response(JSON.stringify({ content: { sha: nf.sha } }), { status: 201 })
  }
  return { files, handler }
}
const cfg: GhConfig = { token: 'tok', owner: 'me', repo: 'writepro-progress', path: 'progress.json' }
function withFetch(fake: ReturnType<typeof fakeGitHub>['handler']) { (globalThis as unknown as { fetch: unknown }).fetch = fake }

test('base64 round trip keeps Bangla and English text', () => {
  const t = 'আমি প্রতিদিন লিখি। I write every day — “quotes” and Tk 1,200.'
  assert.equal(fromBase64(toBase64(t)), t)
})

test('repository input accepts owner/name, a URL, or a .git URL', () => {
  assert.deepEqual(parseRepo('me/writepro-progress'), { owner: 'me', repo: 'writepro-progress' })
  assert.deepEqual(parseRepo('https://github.com/me/writepro-progress.git'), { owner: 'me', repo: 'writepro-progress' })
  assert.deepEqual(parseRepo('https://github.com/me/writepro-progress/'), { owner: 'me', repo: 'writepro-progress' })
  assert.equal(parseRepo('not a repo'), null)
})

test('first device uploads; second device downloads the same progress; the API key is never uploaded', async () => {
  const gh = fakeGitHub({ token: 'tok', repo: 'me/writepro-progress' }); withFetch(gh.handler)
  assert.equal(await ghLoad(cfg), null, 'an empty repository means no progress yet')
  const s = defaultState(); s.name = 'Tanzil'; s.apiKey = 'sk-secret'; s.docs.push({ id: 'd1', title: 'নমুনা', kind: 'Paragraph', text: 'বাংলা ও English', createdAt: '', updatedAt: '', revisions: [] } as never)
  const sha = await ghSave(cfg, s, 1000, null, 'Windows PC')
  assert.ok(sha)
  assert.ok(!fromBase64(gh.files.get('progress.json')!.content).includes('sk-secret'), 'API key must not be uploaded')
  const remote = await ghLoad(cfg)
  assert.equal(remote!.state.name, 'Tanzil'); assert.equal(remote!.stamp, 1000); assert.equal(remote!.device, 'Windows PC')
  assert.equal((remote!.state.docs[0] as { text: string }).text, 'বাংলা ও English')
})

test('an upload based on an old version is refused as a conflict, not overwritten', async () => {
  const gh = fakeGitHub({ token: 'tok', repo: 'me/writepro-progress' }); withFetch(gh.handler)
  const s = defaultState()
  const first = await ghSave(cfg, s, 1000, null, 'Android phone')
  await ghSave(cfg, s, 2000, first, 'Android phone')
  await assert.rejects(ghSave(cfg, s, 1500, first, 'Windows PC'), (e: unknown) => e instanceof SyncError && e.code === 'conflict')
  assert.equal((await ghLoad(cfg))!.stamp, 2000, 'the newer upload is untouched')
})

test('clear errors for a wrong token, a missing repository and a damaged file', async () => {
  const gh = fakeGitHub({ token: 'tok', repo: 'me/writepro-progress' }); withFetch(gh.handler)
  await assert.rejects(ghLoad({ ...cfg, token: 'wrong' }), (e: unknown) => e instanceof SyncError && e.code === 'auth')
  await assert.rejects(ghLoad({ ...cfg, repo: 'missing' }), (e: unknown) => e instanceof SyncError && e.code === 'not_found')
  gh.files.set('progress.json', { sha: 'x', content: toBase64('{"app":"other"}') })
  await assert.rejects(ghLoad(cfg), (e: unknown) => e instanceof SyncError && e.code === 'bad_file')
})

test('large files (over 1 MB, no inline content) are fetched raw', async () => {
  const gh = fakeGitHub({ token: 'tok', repo: 'me/writepro-progress', big: true }); withFetch(gh.handler)
  const s = defaultState(); s.name = 'Big'
  await ghSave(cfg, s, 5, null, 'Mac')
  assert.equal((await ghLoad(cfg))!.state.name, 'Big')
})

test('device names are friendly', () => {
  assert.equal(deviceName('Mozilla/5.0 (Linux; Android 14; SM-A146)'), 'Android phone')
  assert.equal(deviceName('Mozilla/5.0 (Windows NT 10.0; Win64; x64)'), 'Windows PC')
  assert.equal(deviceName('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)'), 'iPhone')
})
