// The Critical Reading library (M5): all passages, ordered by level.
import { CRITICAL_A, type CPassage } from './readingCritical'
import { CRITICAL_B } from './readingCritical2'

export const CRITICAL: CPassage[] = [...CRITICAL_A, ...CRITICAL_B].sort((a, b) => a.level - b.level || a.id.localeCompare(b.id))
export const criticalById = (id: string) => CRITICAL.find(p => p.id === id)
