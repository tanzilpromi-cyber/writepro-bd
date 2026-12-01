// Export and import of learner progress (M1-R, P0-6). The file is plain JSON so it can be kept
// as a backup, moved to another device, or shared with a teacher. API keys are never exported.
import type { UserState } from '../types'
import { defaultState, migrate } from '../store/store'

export const EXPORT_FORMAT = 1

export function buildExport(s: UserState) {
  const { apiKey: _omit, ...rest } = s // eslint-disable-line @typescript-eslint/no-unused-vars
  return JSON.stringify({ app: 'writepro-bd', format: EXPORT_FORMAT, exportedAt: new Date().toISOString(), state: rest })
}

export const exportFileName = (s: UserState) => `writepro-bd-progress-${(s.name || 'learner').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'learner'}-${new Date().toISOString().slice(0, 10)}.json`

export type ImportResult = { ok: true; state: UserState; summary: string } | { ok: false; error: string }

/** Validate an export file. Unknown or damaged files are rejected rather than partly loaded. */
export function parseImport(text: string, keepApiKey?: string): ImportResult {
  let data: { app?: string; format?: number; exportedAt?: string; state?: Partial<UserState> }
  try { data = JSON.parse(text) } catch { return { ok: false, error: 'This is not a WritePro BD progress file (it is not valid JSON).' } }
  if (data?.app !== 'writepro-bd' || typeof data.state !== 'object' || !data.state) return { ok: false, error: 'This file was not exported from WritePro BD.' }
  if ((data.format ?? 0) > EXPORT_FORMAT) return { ok: false, error: 'This file comes from a newer version of WritePro BD. Update the app first.' }
  if (data.state.version !== 1) return { ok: false, error: 'This progress file uses an unknown data version.' }
  // M10: a damaged or hand-edited file must not crash the app. Each top-level field must have the
  // same kind of value as the default (array, object, string, number, boolean); others are reset.
  const def = defaultState() as unknown as Record<string, unknown>
  const kind = (v: unknown) => (Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v)
  const clean: Record<string, unknown> = {}
  const reset: string[] = []
  for (const [k, v] of Object.entries(data.state as Record<string, unknown>)) {
    if (k === 'apiKey' || k === '__proto__' || k === 'constructor' || k === 'prototype') continue
    if (k in def && def[k] !== undefined && def[k] !== null && kind(def[k]) !== kind(v)) { reset.push(k); continue }
    clean[k] = v
  }
  const state = migrate({ ...defaultState(), ...clean, apiKey: keepApiKey } as UserState)
  if (reset.length) console.warn(`Import: reset damaged field(s): ${reset.join(', ')}`)
  const days = Object.keys(state.program?.sessions ?? {}).length
  const summary = `${state.name || 'Unnamed learner'} · exported ${data.exportedAt ? new Date(data.exportedAt).toLocaleDateString() : 'on an unknown date'} · ${days} program day(s), ${state.docs.length} writing piece(s), ${state.program?.monthly.length ?? 0} monthly exam(s)`
  return { ok: true, state, summary }
}

/** Save a file. Plain downloads work on the website and the installed app; inside the claude.ai
 *  viewer they are blocked, so the caller falls back to copying the text. */
export function downloadText(name: string, text: string) {
  try {
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
    const a = document.createElement('a'); a.href = url; a.download = name
    document.body.appendChild(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
    return true
  } catch { return false }
}

export const inFrame = () => { try { return window.self !== window.top } catch { return true } }
