// WRITEPRO BD — optional server-side AI proxy (decision D1, option b).
//
// The website calls this server; the server holds the Anthropic API key. No key is ever sent to,
// stored in, or built into the frontend.
//
//   ANTHROPIC_API_KEY=… ALLOWED_ORIGIN=https://your-site.example node server/ai-proxy.mjs
//   then build the website with VITE_AI_PROXY_URL=https://your-proxy.example/api/ai
//
// Environment:
//   ANTHROPIC_API_KEY   required; read by the SDK, never logged or returned
//   ALLOWED_ORIGIN      the website's origin (CORS); requests from other origins are refused
//   PORT                default 8787
//   AI_RATE_PER_HOUR    requests per client IP per hour (default 20)
//   AI_DAILY_CAP        requests per day for all clients together (default 500) — a cost ceiling
//   AI_MODEL            default claude-opus-5-5
//   TRUST_PROXY         set to 1 only behind a reverse proxy you control; then X-Forwarded-For is
//                       used for the per-IP limit (otherwise it could be forged to dodge the limit)
//
// Limits of this design (stated honestly): prompts are built in the browser, so a determined
// person could send their own prompt. The protections are the origin check, a system prompt that
// restricts the assistant to English-writing tutoring, the per-IP rate limit, the daily cap and a
// maximum prompt size. A stricter design would build every prompt on the server.
import http from 'node:http'
import Anthropic from '@anthropic-ai/sdk'

const PORT = Number(process.env.PORT ?? 8787)
const ORIGIN = process.env.ALLOWED_ORIGIN ?? ''
const PER_HOUR = Number(process.env.AI_RATE_PER_HOUR ?? 20)
const DAILY_CAP = Number(process.env.AI_DAILY_CAP ?? 500)
const MODEL = process.env.AI_MODEL ?? 'claude-opus-5-5'
const MAX_PROMPT_CHARS = 40_000
const MAX_TOKENS = 16_000
const TRUST_PROXY = process.env.TRUST_PROXY === '1'
const AI_TIMEOUT_MS = 120_000

const SYSTEM = 'You are the writing tutor inside WRITEPRO BD, an English-writing course for Bangladeshi learners preparing for BCS, bank and IBA examinations. Only help with English language learning: evaluating, explaining and giving practice on English writing, reading, grammar and vocabulary. Politely decline anything else. Follow the output format the request asks for.'

if (!process.env.ANTHROPIC_API_KEY) { console.error('ANTHROPIC_API_KEY is not set.'); process.exit(1) }
if (!ORIGIN) console.warn('ALLOWED_ORIGIN is not set: every origin will be refused except requests without an Origin header (e.g. curl).')

const client = new Anthropic()
const hits = new Map() // ip -> timestamps (ms) in the last hour
let day = new Date().toISOString().slice(0, 10), dayCount = 0

function allow(ip, now = Date.now()) {
  const today = new Date(now).toISOString().slice(0, 10)
  if (today !== day) { day = today; dayCount = 0 }
  if (dayCount >= DAILY_CAP) return 'daily_cap'
  const recent = (hits.get(ip) ?? []).filter(t => now - t < 3_600_000)
  if (recent.length >= PER_HOUR) { hits.set(ip, recent); return 'rate_limited' }
  recent.push(now); hits.set(ip, recent); dayCount++
  return null
}

// Forget old rate-limit entries so memory does not grow without bound.
setInterval(() => { const now = Date.now(); for (const [ip, ts] of hits) { const keep = ts.filter(t => now - t < 3_600_000); if (keep.length) hits.set(ip, keep); else hits.delete(ip) } }, 600_000).unref()

function send(res, status, body, origin) {
  res.writeHead(status, {
    'content-type': 'application/json',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    ...(origin && origin === ORIGIN ? { 'access-control-allow-origin': ORIGIN, vary: 'Origin' } : {}),
  })
  res.end(JSON.stringify(body))
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin
  if (origin && origin !== ORIGIN) return send(res, 403, { error: { code: 'forbidden_origin', message: 'This origin may not use the AI proxy.' } })
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { 'access-control-allow-origin': ORIGIN, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' })
    return res.end()
  }
  if (req.method !== 'POST' || !req.url?.startsWith('/api/ai')) return send(res, 404, { error: { code: 'not_found', message: 'Not found' } }, origin)

  if (!String(req.headers['content-type'] ?? '').startsWith('application/json')) return send(res, 415, { error: { code: 'bad_request', message: 'Send JSON.' } }, origin)
  let body = '', bytes = 0
  for await (const chunk of req) { bytes += chunk.length; if (bytes > MAX_PROMPT_CHARS * 4) { req.destroy(); return send(res, 413, { error: { code: 'too_large', message: 'Request too large.' } }, origin) } body += chunk }
  let prompt, maxTokens
  try { ({ prompt, maxTokens } = JSON.parse(body)) } catch { return send(res, 400, { error: { code: 'bad_request', message: 'Invalid JSON.' } }, origin) }
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > MAX_PROMPT_CHARS) return send(res, 400, { error: { code: 'bad_request', message: 'Missing or oversized prompt.' } }, origin)

  const ip = TRUST_PROXY ? String(req.headers['x-forwarded-for'] ?? req.socket.remoteAddress ?? '').split(',')[0].trim() : String(req.socket.remoteAddress ?? '')
  const limited = allow(ip)
  if (limited) return send(res, 429, { error: { code: 'rate_limited', message: limited === 'daily_cap' ? 'The daily AI limit has been reached. Try again tomorrow.' : 'Too many AI requests. Try again later.' } }, origin)

  try {
    const stream = client.messages.stream({
      model: MODEL,
      max_tokens: Math.min(Math.max(Number(maxTokens) || 8000, 256), MAX_TOKENS),
      system: SYSTEM,
      thinking: { type: 'adaptive' },
      messages: [{ role: 'user', content: prompt }],
    }, { signal: AbortSignal.timeout(AI_TIMEOUT_MS) })
    const msg = await stream.finalMessage()
    if (msg.stop_reason === 'refusal') return send(res, 200, { error: { code: 'refused', message: 'The request was declined.' } }, origin)
    const text = msg.content.filter(b => b.type === 'text').map(b => b.text).join('')
    send(res, 200, { text }, origin)
  } catch (e) {
    const status = e instanceof Anthropic.APIError ? e.status ?? 502 : 502
    console.error('AI proxy error', status, e instanceof Error ? e.message : '')
    send(res, status === 429 ? 429 : 502, { error: { code: status === 429 ? 'rate_limited' : `http_${status}`, message: 'The AI service could not answer. Try again later.' } }, origin)
  }
})

server.requestTimeout = 150_000
server.headersTimeout = 20_000
server.listen(PORT, () => console.log(`AI proxy on :${PORT}`))
