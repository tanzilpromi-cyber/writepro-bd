// Sync between the learner's own devices through a file in their own private GitHub repository.
// No server and no login system: each device stores a GitHub token that can access only that one
// repository (a fine-grained token with "Contents: read and write"). The token stays in this
// browser only; it is never exported, synced or sent anywhere except api.github.com.
//
// The file holds the same JSON as a progress export, plus `stamp` (ms since epoch of the last
// change). Rules: on open, and whenever the app comes back into view, the newer copy wins. Before
// uploading, the app checks whether another device saved in the meantime; if so, the other
// device's newer copy is kept and this device's copy is saved locally as a backup to restore.
import type { UserState } from '../types'

export interface GhConfig { token: string; owner: string; repo: string; path: string }
export interface Remote { state: UserState; stamp: number; sha: string; device?: string; savedAt?: string }

const CFG_KEY = 'writepro-bd:ghsync'
const BACKUP_KEY = 'writepro-bd:ghsync-backup'

export function getConfig(): GhConfig | null {
  try { const c = JSON.parse(localStorage.getItem(CFG_KEY) ?? 'null'); return c && c.token && c.owner && c.repo ? { path: 'progress.json', ...c } : null } catch { return null }
}
export function setConfig(c: GhConfig | null) {
  try { if (c) localStorage.setItem(CFG_KEY, JSON.stringify(c)); else localStorage.removeItem(CFG_KEY) } catch { /* storage unavailable */ }
}

/** "owner/repo", a github.com URL, or "owner/repo.git" → owner and repo. */
export function parseRepo(input: string): { owner: string; repo: string } | null {
  const m = input.trim().replace(/\.git$/, '').replace(/\/+$/, '').match(/(?:github\.com\/)?([A-Za-z0-9-]+)\/([A-Za-z0-9._-]+)$/)
  return m ? { owner: m[1], repo: m[2] } : null
}

export function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(bin)
}
export function fromBase64(b64: string): string {
  const bin = atob(b64.replace(/\s/g, ''))
  return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)))
}

export type SyncCode = 'auth' | 'not_found' | 'network' | 'conflict' | 'bad_file' | 'http'
export class SyncError extends Error {
  code: SyncCode
  constructor(code: SyncCode, message: string) { super(message); this.code = code }
}

const url = (c: GhConfig) => `https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}/contents/${c.path.split('/').map(encodeURIComponent).join('/')}`
const headers = (c: GhConfig, accept = 'application/vnd.github+json') => ({ Authorization: `Bearer ${c.token}`, Accept: accept, 'X-GitHub-Api-Version': '2022-11-28' })

async function call(input: string, init: RequestInit): Promise<Response> {
  try { return await fetch(input, { ...init, cache: 'no-store' }) } catch { throw new SyncError('network', 'GitHub could not be reached. Check your internet connection.') }
}
function fail(res: Response): never {
  if (res.status === 401) throw new SyncError('auth', 'GitHub rejected the token. Create a new token and connect again.')
  if (res.status === 403) throw new SyncError('auth', 'The token is not allowed to change this repository. Give it "Contents: Read and write" access to the repository.')
  if (res.status === 404) throw new SyncError('not_found', 'Repository not found. Check the name, and that the token has access to it.')
  throw new SyncError('http', `GitHub returned an error (${res.status}). Try again later.`)
}

/** Reads the progress file. Returns null when the repository has no progress file yet. */
export async function ghLoad(c: GhConfig): Promise<Remote | null> {
  const res = await call(url(c), { headers: headers(c) })
  if (res.status === 404) {
    // Distinguish "no file yet" from "no repository / no access".
    const repo = await call(`https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}`, { headers: headers(c) })
    if (repo.ok) return null
    fail(repo)
  }
  if (!res.ok) fail(res)
  const meta = await res.json() as { sha: string; content?: string; encoding?: string }
  let text: string
  if (meta.content && meta.encoding === 'base64') text = fromBase64(meta.content)
  else {
    // Files over 1 MB come without content; fetch the raw file.
    const raw = await call(url(c), { headers: headers(c, 'application/vnd.github.raw') })
    if (!raw.ok) fail(raw)
    text = await raw.text()
  }
  let data: { app?: string; state?: UserState; stamp?: number; device?: string; savedAt?: string }
  try { data = JSON.parse(text) } catch { throw new SyncError('bad_file', 'The progress file on GitHub is damaged.') }
  if (data.app !== 'writepro-bd' || !data.state || typeof data.stamp !== 'number') throw new SyncError('bad_file', 'The file on GitHub is not a WritePro BD progress file.')
  return { state: data.state, stamp: data.stamp, sha: meta.sha, device: data.device, savedAt: data.savedAt }
}

/** Uploads this device's progress. `knownSha` is the version this device last saw; if another
 *  device has saved since then, nothing is overwritten and a 'conflict' error is thrown. */
export async function ghSave(c: GhConfig, state: UserState, stamp: number, knownSha: string | null, device: string): Promise<string> {
  const { apiKey: _omit, ...rest } = state // eslint-disable-line @typescript-eslint/no-unused-vars
  const body = JSON.stringify({ app: 'writepro-bd', format: 1, stamp, device, savedAt: new Date(stamp).toISOString(), state: rest })
  const res = await call(url(c), {
    method: 'PUT', headers: { ...headers(c), 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: `Progress from ${device}`, content: toBase64(body), ...(knownSha ? { sha: knownSha } : {}) }),
  })
  if (res.status === 409 || res.status === 422) throw new SyncError('conflict', 'Another device saved progress first.')
  if (!res.ok) fail(res)
  const out = await res.json() as { content?: { sha?: string } }
  return out.content?.sha ?? ''
}

export function saveBackup(state: UserState) {
  try { localStorage.setItem(BACKUP_KEY, JSON.stringify({ at: new Date().toISOString(), state })) } catch { /* ignore */ }
}
export function getBackup(): { at: string; state: UserState } | null {
  try { return JSON.parse(localStorage.getItem(BACKUP_KEY) ?? 'null') } catch { return null }
}
export function clearBackup() { try { localStorage.removeItem(BACKUP_KEY) } catch { /* ignore */ } }

/** A short device label for commit messages and the status line ("Android phone", "Windows PC"). */
export function deviceName(ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''): string {
  if (/Android/i.test(ua)) return 'Android phone'
  if (/iPhone|iPad/i.test(ua)) return 'iPhone'
  if (/Windows/i.test(ua)) return 'Windows PC'
  if (/Mac OS X/i.test(ua)) return 'Mac'
  if (/Linux/i.test(ua)) return 'Linux PC'
  return 'device'
}
