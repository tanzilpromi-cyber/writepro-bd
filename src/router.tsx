import { useEffect, useState } from 'react'

// Plain `#name` routes only (the artifact host passes nothing else through the URL).
// `#lesson-m1-l03` → { page: 'lesson', param: 'm1-l03' }
const PAGES = ['dashboard', 'assessment', 'path', 'lesson', 'grammar', 'vocab', 'lab', 'reading', 'compose', 'essay', 'translate', 'practice', 'coach', 'mock', 'progress', 'preferences', 'daily', 'today', 'program', 'exam', 'report', 'learnerreport', 'calibrate', 'levels'] as const
export type Page = typeof PAGES[number]

function parse(hash: string): { page: Page; param?: string } {
  const h = hash.replace(/^#/, '')
  if (!h) return { page: 'dashboard' }
  for (const p of PAGES) {
    if (h === p) return { page: p }
    if (h.startsWith(p + '-')) return { page: p, param: h.slice(p.length + 1) }
  }
  return { page: 'dashboard' }
}

export function useRoute() {
  const [r, setR] = useState(() => parse(location.hash))
  useEffect(() => {
    const on = () => { setR(parse(location.hash)); window.scrollTo({ top: 0 }) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return r
}

export const go = (page: Page, param?: string) => { location.hash = param ? `${page}-${param}` : page }
export const href = (page: Page, param?: string) => `#${param ? `${page}-${param}` : page}`
