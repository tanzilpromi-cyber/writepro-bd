import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { ActivityDay, UserState } from '../types'
import { cloud } from '../lib/cloud'
import { SyncError, deviceName, getConfig, ghLoad, ghSave, saveBackup, setConfig, type GhConfig } from '../lib/githubSync'

const KEY = 'writepro-bd:v1'

export const today = () => localDate(new Date())
export function localDate(d: Date) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function defaultState(): UserState {
  return {
    version: 1, name: '', goal: 'General', uiLang: 'en', support: 'beginner', supportAuto: true, theme: 'system',
    createdAt: new Date().toISOString(), lessons: {}, vocab: {}, docs: [], feedback: [], activity: [],
    mistakeTags: {}, dailyHistory: {}, mocks: [], labDone: {}, translationDone: {}, weeklyGoal: 1500, itemSrs: {}, mistakeLog: [], mastery: {}, typing: {}, drills: {}, wordEvidence: {}, notebook: [], retentionChecks: [], criticalDone: {}, compositions: {}, revisions: [], weaknessReview: {}, vocabHistory: [],
  }
}

/** Fill fields added in later releases so older saved progress keeps working. */
export function migrate(s: UserState): UserState {
  if (s.program && !s.program.weekly) s.program = { ...s.program, weekly: [] }
  // Programs saved before versioning existed were already on the Milestone 2 order (version 2).
  if (s.program && s.program.contentVersion === undefined) s.program = { ...s.program, contentVersion: 2 }
  s.mastery ??= {}; s.typing ??= {}; s.drills ??= {}; s.itemSrs ??= {}; s.mistakeLog ??= []
  s.wordEvidence ??= {}; s.notebook ??= []; s.retentionChecks ??= []; s.criticalDone ??= {}; s.compositions ??= {}; s.revisions ??= []; s.weaknessReview ??= {}; s.vocabHistory ??= []
  return s
}

function readLocal(): UserState | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed?.version !== 1) return null
    return migrate({ ...defaultState(), ...parsed })
  } catch { return null }
}
function writeLocal(s: UserState) {
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* storage unavailable: state stays in memory */ }
}

type Mutator = (draft: UserState) => void

interface Ctx {
  state: UserState
  update: (fn: Mutator) => void
  replace: (s: UserState) => void
  syncStatus: 'local' | 'synced' | 'syncing' | 'error'
  /** Device-to-device sync through the learner's own GitHub repository (see lib/githubSync). */
  gh: { enabled: boolean; status: 'off' | 'syncing' | 'synced' | 'error'; message: string; lastSync: string | null; connect: (c: GhConfig) => Promise<boolean>; disconnect: () => void; syncNow: () => Promise<void> }
}

const StoreCtx = createContext<Ctx | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<UserState>(() => readLocal() ?? defaultState())
  const [syncStatus, setSyncStatus] = useState<Ctx['syncStatus']>('local')
  const stamp = useRef<number>(Number(localStorageGet(KEY + ':stamp')) || 0)
  const cloudReady = useRef(false)
  const stateRef = useRef(state)
  stateRef.current = state

  // ── GitHub device sync ──
  const [gh, setGh] = useState<{ enabled: boolean; status: Ctx['gh']['status']; message: string; lastSync: string | null }>(() => ({ enabled: !!getConfig(), status: getConfig() ? 'syncing' : 'off', message: '', lastSync: localStorageGet(KEY + ':ghlast') }))
  const ghSha = useRef<string | null>(localStorageGet(KEY + ':ghsha'))
  const ghTimer = useRef<number | undefined>(undefined)
  const ghPushRef = useRef<() => Promise<void>>(async () => {})
  const ghBusy = useRef(false)
  const ghDone = (msg = '') => { const at = new Date().toISOString(); localStorageSet(KEY + ':ghlast', at); setGh(g => ({ ...g, status: 'synced', message: msg, lastSync: at })) }
  const ghFail = (e: unknown) => setGh(g => ({ ...g, status: 'error', message: e instanceof SyncError ? e.message : 'Sync failed. It will try again.' }))
  const setSha = (sha: string | null) => { ghSha.current = sha; localStorageSet(KEY + ':ghsha', sha ?? '') }
  const adopt = (remote: { state: UserState; stamp: number }) => {
    stamp.current = remote.stamp; localStorageSet(KEY + ':stamp', String(remote.stamp))
    setState(prev => { const next = migrate({ ...defaultState(), ...remote.state, apiKey: prev.apiKey }); writeLocal(next); return next })
  }

  /** Upload this device's copy. If another device saved first, the newer copy wins; the older
   *  copy from this device is kept as a local backup that can be restored in Settings. */
  const ghPush = useCallback(async () => {
    const cfg = getConfig(); if (!cfg) return
    // Another sync is running: try again shortly instead of dropping this upload (which left the
    // status stuck on "Syncing…").
    if (ghBusy.current) { window.clearTimeout(ghTimer.current); ghTimer.current = window.setTimeout(() => { ghPushRef.current() }, 1500); return }
    ghBusy.current = true; setGh(g => ({ ...g, status: 'syncing', message: '' }))
    try {
      setSha(await ghSave(cfg, stateRef.current, stamp.current, ghSha.current, deviceName()))
      ghDone()
    } catch (e) {
      if (e instanceof SyncError && e.code === 'conflict') {
        try {
          const remote = await ghLoad(cfg)
          if (remote && remote.stamp > stamp.current) {
            saveBackup(stateRef.current); setSha(remote.sha); adopt(remote)
            ghDone(`Newer progress from your ${remote.device ?? 'other device'} was loaded. This device's version was kept as a backup (Settings → Restore).`)
          } else { setSha(remote?.sha ?? null); setSha(await ghSave(cfg, stateRef.current, stamp.current, remote?.sha ?? null, deviceName())); ghDone() }
        } catch (e2) { ghFail(e2) }
      } else ghFail(e)
    } finally { ghBusy.current = false }
  }, [])

  ghPushRef.current = ghPush

  /** Download: the newer copy wins. Runs on open and when the app comes back into view. */
  const ghPull = useCallback(async () => {
    const cfg = getConfig(); if (!cfg || ghBusy.current) return
    ghBusy.current = true; setGh(g => ({ ...g, status: 'syncing', message: '' }))
    let pushAfter = false
    try {
      const remote = await ghLoad(cfg)
      if (!remote) pushAfter = true
      else if (remote.stamp > stamp.current) { setSha(remote.sha); adopt(remote); ghDone(`Loaded progress saved on your ${remote.device ?? 'other device'}.`) }
      else { setSha(remote.sha); if (remote.stamp < stamp.current) pushAfter = true; else ghDone() }
    } catch (e) { ghFail(e) } finally { ghBusy.current = false }
    if (pushAfter) await ghPush()
  }, [ghPush])

  useEffect(() => {
    if (getConfig()) ghPull()
    // Registered even when sync is off, so a device connected later also pulls when it comes back into view.
    const onVis = () => { if (document.visibilityState === 'visible' && getConfig()) ghPull() }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [ghPull])

  // Pull the cloud copy once (when running as a published artifact).
  useEffect(() => {
    let alive = true
    cloud.load().then(remote => {
      if (!alive) return
      cloudReady.current = cloud.available()
      if (!cloud.available()) return
      setSyncStatus('synced')
      if (remote && remote.stamp > stamp.current) {
        stamp.current = remote.stamp
        setState(prev => migrate({ ...defaultState(), ...remote.state, apiKey: prev.apiKey }))
      }
    }).catch(() => { if (alive) setSyncStatus('error') })
    return () => { alive = false }
  }, [])

  // Persist locally at once, and to the cloud after a quiet period.
  const timer = useRef<number | undefined>(undefined)
  const persist = useCallback((s: UserState) => {
    writeLocal(s)
    stamp.current = Date.now()
    localStorageSet(KEY + ':stamp', String(stamp.current))
    if (getConfig()) { window.clearTimeout(ghTimer.current); ghTimer.current = window.setTimeout(() => { ghPush() }, 4000) }
    if (!cloudReady.current) return
    window.clearTimeout(timer.current)
    setSyncStatus('syncing')
    timer.current = window.setTimeout(() => {
      cloud.save(s, stamp.current).then(() => setSyncStatus('synced')).catch(() => setSyncStatus('error'))
    }, 2500)
  }, [ghPush])

  const update = useCallback((fn: Mutator) => {
    setState(prev => {
      const next = structuredClone(prev)
      fn(next)
      persist(next)
      return next
    })
  }, [persist])

  const replace = useCallback((s: UserState) => { setState(s); persist(s) }, [persist])

  // Theme + document language follow the settings.
  useEffect(() => {
    const root = document.documentElement
    if (state.theme === 'system') root.removeAttribute('data-theme')
    else root.setAttribute('data-theme', state.theme)
    root.lang = state.uiLang === 'bn' ? 'bn' : 'en'
  }, [state.theme, state.uiLang])

  const connect = useCallback(async (c: GhConfig) => {
    setConfig(c); setSha(null); setGh(g => ({ ...g, enabled: true, status: 'syncing', message: '' }))
    let remote: Awaited<ReturnType<typeof ghLoad>>
    try { remote = await ghLoad(c) } catch (e) { setConfig(null); setGh(g => ({ ...g, enabled: false, status: 'error', message: e instanceof SyncError ? e.message : 'Could not connect.' })); return false }
    if (!remote) { await ghPush(); return true }
    // Connecting a device to a repository that already holds progress: that progress is loaded,
    // even if this device's (often brand-new) copy has a later timestamp. Anything this device had
    // is kept as a backup that can be restored in Settings.
    const cur = stateRef.current
    if (cur.activity.length || cur.program || cur.docs.length || cur.feedback.length) saveBackup(cur)
    setSha(remote.sha); adopt(remote)
    ghDone(`Connected. Loaded your progress saved on your ${remote.device ?? 'other device'}.`)
    return true
  }, [ghPush])
  const disconnect = useCallback(() => { setConfig(null); setSha(null); window.clearTimeout(ghTimer.current); setGh({ enabled: false, status: 'off', message: '', lastSync: null }) }, [])
  const ghValue = useMemo(() => ({ ...gh, connect, disconnect, syncNow: ghPull }), [gh, connect, disconnect, ghPull])

  const value = useMemo(() => ({ state, update, replace, syncStatus, gh: ghValue }), [state, update, replace, syncStatus, ghValue])
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

export function useStore() {
  const c = useContext(StoreCtx)
  if (!c) throw new Error('useStore outside provider')
  return c
}

function localStorageGet(k: string) { try { return localStorage.getItem(k) } catch { return null } }
function localStorageSet(k: string, v: string) { try { localStorage.setItem(k, v) } catch { /* ignore */ } }

// ───────────── Shared mutators ─────────────

export function dayEntry(s: UserState, date = today()): ActivityDay {
  let d = s.activity.find(a => a.date === date)
  if (!d) { d = { date, words: 0, answered: 0, correct: 0, minutes: 0 }; s.activity.push(d); s.activity.sort((a, b) => a.date.localeCompare(b.date)) }
  return d
}

export function logAnswers(s: UserState, answered: number, correct: number, tags: string[] = []) {
  const d = dayEntry(s)
  d.answered += answered; d.correct += correct
  for (const t of tags) { s.mistakeTags[t] = (s.mistakeTags[t] ?? 0) + 1; s.mistakeLog.push({ date: today(), tag: t }) }
  if (s.mistakeLog.length > 600) s.mistakeLog = s.mistakeLog.slice(-600)
}

export function logWords(s: UserState, words: number) {
  if (words > 0) dayEntry(s).words += words
}

export function streak(s: UserState): number {
  const active = new Set(s.activity.filter(a => a.answered > 0 || a.words > 0).map(a => a.date))
  let n = 0
  const d = new Date()
  if (!active.has(localDate(d))) d.setDate(d.getDate() - 1) // today not done yet: count up to yesterday
  while (active.has(localDate(d))) { n++; d.setDate(d.getDate() - 1) }
  return n
}
