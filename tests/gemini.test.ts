// Gemini provider tests against a simulated Google API: the key is sent in a header (not the URL),
// never stored in the learner's state or exports, a suitable model is discovered rather than
// hard-coded, JSON mode is requested for evaluations, limits and bad keys give clear messages, and
// the coach uses Gemini when its key is the available provider.
import { test } from 'node:test'
import assert from 'node:assert/strict'

const store = new Map<string, string>()
;(globalThis as unknown as { localStorage: Storage }).localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => { store.set(k, String(v)) }, removeItem: k => { store.delete(k) }, clear: () => store.clear(), key: () => null, length: 0 }

const { chooseModel, geminiGenerate, getGemini, pickModel, setGemini, GeminiError } = await import('../src/lib/gemini')
const { aiEvaluate, aiErrorMessage } = await import('../src/engine/coach')
const { buildExport } = await import('../src/lib/exportData')
const { defaultState } = await import('../src/store/store')

const KEY = 'AIzaTEST_key_for_unit_tests_only_000000000'
type Call = { url: string; headers: Record<string, string>; body?: { generationConfig?: { responseMimeType?: string } } }
function fakeGoogle(opts: { status?: number; reply?: string; models?: string[] } = {}) {
  const calls: Call[] = []
  ;(globalThis as unknown as { fetch: unknown }).fetch = async (url: string, init: RequestInit = {}) => {
    calls.push({ url, headers: init.headers as Record<string, string>, body: init.body ? JSON.parse(String(init.body)) : undefined })
    if ((init.headers as Record<string, string>)['x-goog-api-key'] !== KEY) return new Response(JSON.stringify({ error: { message: 'API key not valid' } }), { status: 400 })
    if (url.includes('/models?')) return new Response(JSON.stringify({ models: (opts.models ?? ['models/gemini-9.0-flash', 'models/gemini-9.0-pro', 'models/gemini-9.5-flash-preview', 'models/text-embedding-9']).map(name => ({ name, supportedGenerationMethods: name.includes('embedding') ? ['embedContent'] : ['generateContent'] })) }), { status: 200 })
    if (opts.status && opts.status !== 200) return new Response(JSON.stringify({ error: { message: 'limit' } }), { status: opts.status })
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: opts.reply ?? 'OK' }] } }] }), { status: 200 })
  }
  return calls
}

test('model choice: a stable flash model that can generate text, not preview, pro-only or embedding', () => {
  assert.equal(chooseModel([{ name: 'models/gemini-9.0-flash', supportedGenerationMethods: ['generateContent'] }, { name: 'models/gemini-9.5-flash-preview', supportedGenerationMethods: ['generateContent'] }, { name: 'models/gemini-9.0-pro', supportedGenerationMethods: ['generateContent'] }]), 'gemini-9.0-flash')
  assert.equal(chooseModel([{ name: 'models/gemini-8.0-flash', supportedGenerationMethods: ['generateContent'] }, { name: 'models/gemini-9.0-flash', supportedGenerationMethods: ['generateContent'] }]), 'gemini-9.0-flash')
  assert.equal(chooseModel([{ name: 'models/text-embedding-9', supportedGenerationMethods: ['embedContent'] }]), null)
})

test('the key goes in a header, never in the URL; JSON mode is requested when asked', async () => {
  store.clear(); const calls = fakeGoogle({ reply: '{"a":1}' })
  setGemini({ key: KEY })
  assert.equal(await geminiGenerate('hello', { json: true }), '{"a":1}')
  assert.ok(calls.every(c => !c.url.includes(KEY) && c.headers['x-goog-api-key'] === KEY))
  assert.equal(calls[1].body?.generationConfig?.responseMimeType, 'application/json')
  assert.equal(getGemini()!.model, 'gemini-9.0-flash', 'the discovered model is remembered')
})

test('the key is never part of the learner\'s state or exported progress', () => {
  store.clear(); setGemini({ key: KEY })
  const s = defaultState()
  assert.ok(!JSON.stringify(s).includes(KEY)); assert.ok(!buildExport(s).includes(KEY))
})

test('clear messages for a bad key and for the free-tier limit; a removed model is forgotten', async () => {
  store.clear(); fakeGoogle()
  await assert.rejects(pickModel('AIzaWRONG_wrong_wrong_wrong_wrong_wrong_00'), (e: unknown) => e instanceof GeminiError && e.code === 'http_401')
  fakeGoogle({ status: 429 }); setGemini({ key: KEY, model: 'gemini-9.0-flash' })
  await assert.rejects(geminiGenerate('x'), (e: unknown) => { assert.match(aiErrorMessage(e), /free Gemini limit/); return true })
  fakeGoogle({ status: 404 }); setGemini({ key: KEY, model: 'gemini-old-flash' })
  await assert.rejects(geminiGenerate('x'))
  assert.equal(getGemini()!.model, undefined, 'a model that no longer exists is forgotten')
})

test('the coach evaluates with Gemini when its key is the available provider', async () => {
  store.clear()
  const reply = JSON.stringify({ overall: 64, categories: { grammar: 60 }, corrected: 'He goes to school.', improved: 'He goes to school every day.', errors: [{ kind: 'grammar', severity: 'error', original: 'go', correction: 'goes', tag: 'sva', explain: { en: 'Agreement.', bn: 'মিল।' } }], vocabulary: [], sentences: [], weaknesses: [{ area: 'Agreement', tag: 'sva', detail: { en: 'x', bn: 'x' } }], strengths: [] })
  fakeGoogle({ reply }); setGemini({ key: KEY, model: 'gemini-9.0-flash' })
  const r = await aiEvaluate('He go to school.', 'Paragraph', { bangla: true })
  assert.equal(r.engine, 'ai'); assert.equal(r.overall, 64); assert.match(r.engineNote, /Google Gemini/)
  assert.equal(r.errors[0].tag, 'sva')
})
