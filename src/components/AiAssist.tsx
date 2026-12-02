import { useEffect, useState } from 'react'
import { useStore } from '../store/store'
import { AI_PROXY_URL, aiErrorMessage, aiText, getSample } from '../engine/coach'
import { getGemini } from '../lib/gemini'
import { Icon } from './Icon'

/** Hook: whether real AI feedback is reachable in this view (runtime or API key). */
export function useAiAvailable() {
  const { state } = useStore()
  const [rt, setRt] = useState<boolean | null>(null)
  useEffect(() => { let alive = true; getSample().then(s => { if (alive) setRt(!!s) }); return () => { alive = false } }, [])
  const gem = !!getGemini()
  return { available: !!rt || !!AI_PROXY_URL || !!state.apiKey || gem, checking: rt === null && !state.apiKey && !AI_PROXY_URL && !gem, via: rt ? 'claude.ai' : AI_PROXY_URL ? 'WRITEPRO server' : state.apiKey ? 'API key' : gem ? 'Google Gemini' : null }
}

/** The name of the AI that will answer, for labels. */
export const aiName = (via: string | null) => (via === 'Google Gemini' ? 'Gemini' : via ? 'Claude' : 'AI')

/** A button that asks the AI a short teaching question and shows the answer inline. Hidden when AI is unavailable. */
export function AskClaude({ label, prompt, disabled }: { label: string; prompt: () => string; disabled?: boolean }) {
  const { state } = useStore()
  const ai = useAiAvailable()
  const [out, setOut] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  if (!ai.available) return null
  return (
    <div className="grid gap-2">
      <div><button className="btn-ghost" disabled={busy || disabled} onClick={async () => {
        setBusy(true); setErr(''); setOut('')
        try { setOut(await aiText(prompt(), state.apiKey)) } catch (e) { setErr(aiErrorMessage(e)) }
        setBusy(false)
      }}><Icon name="sparkle" size={16} />{busy ? `Asking ${aiName(ai.via)}…` : label.replace(/Claude/g, aiName(ai.via))}</button></div>
      {err && <p className="text-sm text-warn">{err}</p>}
      {out && <div className="fade-in whitespace-pre-wrap rounded-lg border border-navy/25 bg-navy-soft/40 p-4 text-[0.95rem]"><div className="eyebrow mb-1">AI feedback · {aiName(ai.via)}</div>{out}</div>}
    </div>
  )
}

export const bnInstruction = (support: string) => support === 'advanced' ? 'Reply in English only.' : 'Reply in simple English, and add a short explanation in natural Bangla after each point.'
