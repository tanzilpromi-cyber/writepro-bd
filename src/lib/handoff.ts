// In-memory handoff of a draft to the AI Writing Coach or Writing Studio (survives navigation, not reloads).
import type { WritingKind } from '../engine/coach'

let pending: { text: string; kind: WritingKind; task?: string; docId?: string } | null = null
export const sendToCoach = (text: string, kind: WritingKind, task?: string, docId?: string) => { pending = { text, kind, task, docId }; location.hash = 'coach' }
export const takeCoachDraft = () => { const p = pending; pending = null; return p }
