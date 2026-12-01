// Optional cloud persistence via the claude.ai artifact runtime (`db` + `user`).
// Layout (all private to the viewer, under data/users/<id>/):
//   state        — progress, settings, scores (no long writing text)
//   texts-m<N>   — the learner's daily writing for program month N
// Outside that runtime every call is a no-op and the app works from browser storage.
import type { SessionRecord, UserState } from '../types'

interface DocSnap { data(): Record<string, unknown> | undefined }
interface DocRef { get(): Promise<DocSnap>; set(d: Record<string, unknown>): Promise<void> }
interface DbNs { doc(path: string): DocRef }
interface UserNs { id(): Promise<string | null> }
type ClaudeRuntime = { use(name: string): Promise<unknown> }

declare global { interface Window { claude?: ClaudeRuntime } }

let db: DbNs | null = null
let base: string | null = null
let ready = false
const lastTexts: Record<number, string> = {}

async function init() {
  if (ready) return
  ready = true
  try {
    if (!window.claude?.use) return
    const [d, u] = await Promise.all([window.claude.use('db'), window.claude.use('user')]) as [DbNs | null, UserNs | null]
    if (!d || !u) return
    const id = await u.id()
    if (!id) return
    db = d
    base = `data/users/${id}`
  } catch { db = null }
}

type Texts = Record<number, { text?: string; revisedText?: string }>
const monthOf = (day: number) => Math.min(12, Math.floor((day - 1) / 30) + 1)

/** Split long writing text out of the state so the main document stays small. */
function split(s: UserState): { core: UserState; texts: Record<number, Texts> } {
  const texts: Record<number, Texts> = {}
  const core: UserState = { ...s, apiKey: undefined, docs: s.docs.map(d => ({ ...d, revisions: d.revisions.slice(-3) })) }
  if (s.program) {
    const sessions: Record<number, SessionRecord> = {}
    for (const [k, r] of Object.entries(s.program.sessions)) {
      if (r.writing) {
        const m = monthOf(r.day)
        ;(texts[m] ??= {})[r.day] = { text: r.writing.text, revisedText: r.writing.revisedText }
        sessions[Number(k)] = { ...r, writing: { ...r.writing, text: '', revisedText: undefined } }
      } else sessions[Number(k)] = r
    }
    core.program = { ...s.program, sessions }
  }
  let json = JSON.stringify(core)
  while (json.length > 230_000 && core.docs.length) { core.docs = core.docs.slice(0, -1); json = JSON.stringify(core) }
  return { core, texts }
}

export const cloud = {
  available: () => !!db,
  async load(): Promise<{ state: UserState; stamp: number } | null> {
    await init()
    if (!db || !base) return null
    const snap = await db.doc(`${base}/state`).get()
    const data = snap.data()
    if (!data || typeof data.json !== 'string') return null
    let state: UserState
    try { state = JSON.parse(data.json) } catch { return null }
    if (state.program) {
      const months = [...new Set(Object.values(state.program.sessions).map(r => monthOf(r.day)))]
      const docs = await Promise.all(months.map(m => db!.doc(`${base}/texts-m${m}`).get().catch(() => null)))
      docs.forEach((d, i) => {
        const raw = d?.data()?.json
        if (typeof raw !== 'string') return
        lastTexts[months[i]] = raw
        try {
          const t: Texts = JSON.parse(raw)
          for (const [day, v] of Object.entries(t)) { const r = state.program!.sessions[Number(day)]; if (r?.writing) { r.writing.text = v.text ?? ''; r.writing.revisedText = v.revisedText } }
        } catch { /* ignore a damaged month document */ }
      })
    }
    return { state, stamp: Number(data.stamp) || 0 }
  },
  async save(s: UserState, stamp: number) {
    if (!db || !base) return
    const { core, texts } = split(s)
    for (const [m, t] of Object.entries(texts)) {
      const json = JSON.stringify(t)
      if (lastTexts[Number(m)] === json) continue // only write months that changed
      await db.doc(`${base}/texts-m${m}`).set({ json })
      lastTexts[Number(m)] = json
    }
    await db.doc(`${base}/state`).set({ json: JSON.stringify(core), stamp })
  },
}
