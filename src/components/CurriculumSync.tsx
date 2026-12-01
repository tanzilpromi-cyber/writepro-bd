// Applies curriculum-version reconciliation once per load (see engine/versioning.ts).
import { useEffect } from 'react'
import { useStore } from '../store/store'
import { CURRICULUM_VERSION, reconcileCurriculum } from '../engine/versioning'

export function CurriculumSync() {
  const { state, update } = useStore()
  const v = state.program?.contentVersion
  useEffect(() => { if (state.program && (v ?? 0) < CURRICULUM_VERSION) update(s => { reconcileCurriculum(s) }) }, [v]) // eslint-disable-line react-hooks/exhaustive-deps
  return null
}
