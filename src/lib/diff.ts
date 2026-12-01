// Word-level diff (LCS). Fine for essays up to a few thousand words.
export type DiffPart = { type: 'same' | 'add' | 'del'; text: string }

export function diffWords(a: string, b: string): DiffPart[] {
  const A = a.split(/(\s+)/), B = b.split(/(\s+)/)
  const n = A.length, m = B.length
  if (n * m > 4_000_000) return [{ type: 'del', text: a }, { type: 'add', text: b }]
  const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1))
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
  const out: DiffPart[] = []
  const push = (type: DiffPart['type'], text: string) => { const last = out[out.length - 1]; if (last && last.type === type) last.text += text; else out.push({ type, text }) }
  let i = 0, j = 0
  while (i < n && j < m) {
    if (A[i] === B[j]) { push('same', A[i]); i++; j++ }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { push('del', A[i]); i++ }
    else { push('add', B[j]); j++ }
  }
  while (i < n) push('del', A[i++])
  while (j < m) push('add', B[j++])
  return out
}
