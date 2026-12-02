// Google Gemini as an AI provider (for the website, where the claude.ai runtime is not available).
// The learner enters their own Gemini API key in Settings. The key is kept in this browser only:
// never in the code, never in exports, never in the GitHub progress file. Calls go straight from
// the browser to Google's Generative Language API.
//
// The model is not hard-coded: the app asks Google which models this key can use and picks a
// "flash" model that supports generateContent (fast and in Google's free tier), falling back to
// any model that supports it. The learner can override the choice in Settings.

const KEY = 'writepro-bd:gemini'
const BASE = 'https://generativelanguage.googleapis.com/v1beta'

export interface GeminiConfig { key: string; model?: string }

export function getGemini(): GeminiConfig | null {
  try { const c = JSON.parse(localStorage.getItem(KEY) ?? 'null'); return c && typeof c.key === 'string' && c.key ? c : null } catch { return null }
}
export function setGemini(c: GeminiConfig | null) {
  try { if (c) localStorage.setItem(KEY, JSON.stringify(c)); else localStorage.removeItem(KEY) } catch { /* storage unavailable */ }
}

type ModelInfo = { name: string; supportedGenerationMethods?: string[] }

/** Prefer a stable "flash" model with the highest version number; avoid preview, experimental,
 *  "-lite", "-thinking", image or audio variants when a plain one exists. */
export function chooseModel(models: ModelInfo[]): string | null {
  const usable = models.filter(m => (m.supportedGenerationMethods ?? []).includes('generateContent')).map(m => m.name.replace(/^models\//, ''))
  if (!usable.length) return null
  const version = (n: string) => Number(n.match(/(\d+(?:\.\d+)?)/)?.[1] ?? 0)
  const plain = (n: string) => !/(preview|exp|experimental|lite|thinking|image|audio|tts|live|embedding|vision|8b|nano)/i.test(n)
  const rank = (n: string) => (/flash/i.test(n) ? 2 : 0) + (plain(n) ? 1 : 0)
  return [...usable].sort((a, b) => rank(b) - rank(a) || version(b) - version(a) || a.length - b.length)[0]
}

export class GeminiError extends Error {
  code: string
  constructor(code: string, message: string) { super(message); this.code = code }
}

async function call(url: string, key: string, init: RequestInit = {}, signal?: AbortSignal): Promise<Response> {
  try { return await fetch(url, { ...init, signal, headers: { 'x-goog-api-key': key, ...(init.headers ?? {}) } }) }
  catch (e) {
    if ((e as Error)?.name === 'AbortError') throw new GeminiError('cancelled', 'Cancelled')
    throw new GeminiError('network', 'Google AI could not be reached. Check your internet connection.')
  }
}
function fail(status: number, body: { error?: { message?: string; status?: string } }): never {
  if (status === 400 && /API key/i.test(body.error?.message ?? '')) throw new GeminiError('http_401', 'Google rejected the API key. Check it in Settings.')
  if (status === 401 || status === 403) throw new GeminiError('http_401', 'Google rejected the API key, or it is not allowed to use this API. Check it in Settings.')
  if (status === 429) throw new GeminiError('rate_limited', 'The free Gemini limit has been reached for now. Wait a minute (or until tomorrow for the daily limit) and try again.')
  throw new GeminiError(`http_${status}`, body.error?.message ?? `Google AI returned an error (${status}).`)
}

/** Lists the models this key can use and returns the chosen one. */
export async function pickModel(key: string, signal?: AbortSignal): Promise<string> {
  const res = await call(`${BASE}/models?pageSize=200`, key, {}, signal)
  const body = await res.json().catch(() => ({})) as { models?: ModelInfo[]; error?: { message?: string } }
  if (!res.ok) fail(res.status, body)
  const m = chooseModel(body.models ?? [])
  if (!m) throw new GeminiError('unavailable', 'This key has no Gemini model that can generate text.')
  return m
}

/** One request. `json` asks Gemini to answer with JSON only. Returns the text of the answer. */
export async function geminiGenerate(prompt: string, opts: { json?: boolean; maxTokens?: number; signal?: AbortSignal } = {}): Promise<string> {
  const cfg = getGemini()
  if (!cfg) throw new GeminiError('unavailable', 'No Gemini key is set.')
  let model = cfg.model
  if (!model) { model = await pickModel(cfg.key, opts.signal); setGemini({ ...cfg, model }) }
  const res = await call(`${BASE}/models/${encodeURIComponent(model)}:generateContent`, cfg.key, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { maxOutputTokens: opts.maxTokens ?? 8192, temperature: 0.2, ...(opts.json ? { responseMimeType: 'application/json' } : {}) },
    }),
  }, opts.signal)
  const body = await res.json().catch(() => ({})) as { candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[]; promptFeedback?: { blockReason?: string }; error?: { message?: string } }
  if (!res.ok) {
    // A saved model that no longer exists: forget it so the next call picks a current one.
    if (res.status === 404) setGemini({ ...cfg, model: undefined })
    fail(res.status, body)
  }
  if (body.promptFeedback?.blockReason) throw new GeminiError('refused', 'Gemini declined this request.')
  const c = body.candidates?.[0]
  const text = (c?.content?.parts ?? []).map(p => p.text ?? '').join('')
  if (!text) throw new GeminiError(c?.finishReason === 'SAFETY' ? 'refused' : 'invalid_json', 'Gemini returned no answer.')
  return text
}
