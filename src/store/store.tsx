import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { ActivityDay, UserState } from '../types'
import { cloud } from '../lib/cloud'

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
}

const StoreCtx = createContext<Ctx | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<UserState>(() => readLocal() ?? defaultState())
  const [syncStatus, setSyncStatus] = useState<Ctx['syncStatus']>('local')
  const stamp = useRef<number>(Number(localStorageGet(KEY + ':stamp')) || 0)
  const cloudReady = useRef(false)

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
    if (!cloudReady.current) return
    window.clearTimeout(timer.current)
    setSyncStatus('syncing')
    timer.current = window.setTimeout(() => {
      cloud.save(s, stamp.current).then(() => setSyncStatus('synced')).catch(() => setSyncStatus('error'))
    }, 2500)
  }, [])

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

  const value = useMemo(() => ({ state, update, replace, syncStatus }), [state, update, replace, syncStatus])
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
