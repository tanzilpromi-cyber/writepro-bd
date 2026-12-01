import { useEffect, useRef } from 'react'
import { useStore, dayEntry } from '../store/store'

/** Counts real typing time in any text box in the app: one second is counted only
 *  if the learner typed in the last 3 s and the page is visible. Saved every 10 s. */
export function TypingTracker() {
  const { update } = useStore()
  const last = useRef(0)
  const pending = useRef(0)
  useEffect(() => {
    const onInput = (e: Event) => {
      const t = e.target as HTMLElement
      if (t && (t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && (t as HTMLInputElement).type === 'text'))) last.current = Date.now()
    }
    document.addEventListener('input', onInput, true)
    const h = setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - last.current < 3000) pending.current++
      if (pending.current >= 10) { const n = pending.current; pending.current = 0; update(s => { const d = dayEntry(s); d.typingSeconds = (d.typingSeconds ?? 0) + n }) }
    }, 1000)
    return () => { document.removeEventListener('input', onInput, true); clearInterval(h); const n = pending.current; if (n) update(s => { const d = dayEntry(s); d.typingSeconds = (d.typingSeconds ?? 0) + n }) }
  }, [update])
  return null
}
