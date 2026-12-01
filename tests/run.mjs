// Test runner: bundles each *.test.ts with esbuild (TypeScript + path resolution) and runs it
// with Node's built-in test runner. Usage: npm test   (or: node tests/run.mjs content)
import { build } from 'esbuild'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const only = process.argv[2]
const files = readdirSync(here).filter(f => f.endsWith('.test.ts') && (!only || f.startsWith(only)))
const out = mkdtempSync(join(tmpdir(), 'writepro-tests-'))
const bundles = []
for (const f of files) {
  const outfile = join(out, f.replace(/\.ts$/, '.mjs'))
  await build({ entryPoints: [join(here, f)], bundle: true, platform: 'node', format: 'esm', outfile, logLevel: 'error' })
  bundles.push(outfile)
}
const r = spawnSync(process.execPath, ['--test', '--test-reporter=spec', ...bundles], { stdio: 'inherit' })
process.exit(r.status ?? 1)
