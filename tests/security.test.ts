// M10 security tests: imported progress files cannot inject an API key, prototype keys or
// wrongly typed fields; exported files never contain the API key; no unsafe HTML or code
// evaluation exists in the app's source.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { buildExport, parseImport } from '../src/lib/exportData'
import { defaultState } from '../src/store/store'

const file = (state: Record<string, unknown>) => JSON.stringify({ app: 'writepro-bd', format: 1, exportedAt: '2026-01-01', state: { ...defaultState(), ...state } })

test('export never contains the API key', () => {
  const s = defaultState(); s.apiKey = 'sk-test-secret'
  assert.ok(!buildExport(s).includes('sk-test-secret'))
})

test('import keeps this device\'s key and ignores any key in the file', () => {
  const r = parseImport(file({ apiKey: 'sk-from-file' }), 'sk-mine')
  assert.ok(r.ok); if (r.ok) assert.equal(r.state.apiKey, 'sk-mine')
  const r2 = parseImport(file({ apiKey: 'sk-from-file' }))
  assert.ok(r2.ok); if (r2.ok) assert.equal(r2.state.apiKey, undefined)
})

test('import resets wrongly typed fields instead of crashing, and ignores prototype keys', () => {
  const r = parseImport(file({ docs: 'not a list', vocab: [1, 2], name: 42, mocks: null }))
  assert.ok(r.ok)
  if (r.ok) {
    assert.ok(Array.isArray(r.state.docs)); assert.equal(typeof r.state.vocab, 'object'); assert.ok(!Array.isArray(r.state.vocab))
    assert.equal(typeof r.state.name, 'string'); assert.ok(Array.isArray(r.state.mocks))
  }
  const evil = '{"app":"writepro-bd","format":1,"state":{"version":1,"__proto__":{"polluted":true}}}'
  parseImport(evil)
  assert.equal(({} as Record<string, unknown>).polluted, undefined, 'Object.prototype must not be polluted')
})

test('import rejects files from other apps and newer formats', () => {
  assert.equal(parseImport('{"app":"other","state":{}}').ok, false)
  assert.equal(parseImport('not json').ok, false)
  assert.equal(parseImport(JSON.stringify({ app: 'writepro-bd', format: 99, state: { version: 1 } })).ok, false)
})

test('no unsafe HTML injection or code evaluation in the app source', () => {
  const walk = (d: string): string[] => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : /\.(ts|tsx)$/.test(p) ? [p] : [] })
  const bad = walk('src').filter(p => /dangerouslySetInnerHTML|\.innerHTML\s*=|\beval\(|new Function\(/.test(readFileSync(p, 'utf8')))
  assert.deepEqual(bad, [])
})

test('no API key or secret is built into the frontend source', () => {
  const walk = (d: string): string[] => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p] })
  const leaks = walk('src').filter(p => /sk-ant-[A-Za-z0-9_-]{10,}/.test(readFileSync(p, 'utf8')))
  assert.deepEqual(leaks, [])
})
