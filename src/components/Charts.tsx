// Small hand-drawn SVG charts. Every mark uses one linear scale, and colours come from theme tokens.
export function BarChart({ data, height = 140, unit = '', max }: { data: { label: string; value: number; highlight?: boolean }[]; height?: number; unit?: string; max?: number }) {
  const W = 100 * data.length, padB = 22, padT = 18
  const top = Math.max(max ?? 0, ...data.map(d => d.value), 1)
  const bw = 46
  return (
    <svg viewBox={`0 0 ${W} ${height}`} className="h-auto w-full" role="img" aria-label="Bar chart">
      <line x1="0" x2={W} y1={height - padB} y2={height - padB} stroke="rgb(var(--line))" />
      {data.map((d, i) => {
        const h = ((height - padB - padT) * d.value) / top
        const x = i * 100 + (100 - bw) / 2, y = height - padB - h
        return (
          <g key={i}>
            <rect x={x} y={y} width={bw} height={Math.max(h, d.value ? 2 : 0)} rx="4" fill={d.highlight ? 'rgb(var(--navy))' : 'rgb(var(--navy) / 0.35)'} />
            {d.value > 0 && <text x={x + bw / 2} y={y - 5} textAnchor="middle" fontSize="12" fill="rgb(var(--muted))" className="tnum">{d.value}{unit}</text>}
            <text x={x + bw / 2} y={height - 6} textAnchor="middle" fontSize="12" fill="rgb(var(--muted))">{d.label}</text>
          </g>
        )
      })}
    </svg>
  )
}

export function LineChart({ points, height = 160, min = 0, max = 100, unit = '' }: { points: { label: string; value: number | null }[]; height?: number; min?: number; max?: number; unit?: string }) {
  const W = 600, padL = 34, padR = 12, padT = 14, padB = 24
  const n = points.length
  const x = (i: number) => padL + (n <= 1 ? (W - padL - padR) / 2 : (i * (W - padL - padR)) / (n - 1))
  const y = (v: number) => padT + (1 - (v - min) / (max - min)) * (height - padT - padB)
  const valid = points.map((p, i) => ({ ...p, i })).filter(p => p.value !== null) as { label: string; value: number; i: number }[]
  const path = valid.map((p, k) => `${k ? 'L' : 'M'}${x(p.i)},${y(p.value)}`).join(' ')
  const area = valid.length > 1 ? `${path} L${x(valid[valid.length - 1].i)},${y(min)} L${x(valid[0].i)},${y(min)} Z` : ''
  const ticks = [min, (min + max) / 2, max]
  return (
    <svg viewBox={`0 0 ${W} ${height}`} className="h-auto w-full" role="img" aria-label="Line chart">
      {ticks.map(t => <g key={t}><line x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} stroke="rgb(var(--line))" strokeDasharray="3 4" /><text x={padL - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill="rgb(var(--faint))" className="tnum">{t}{unit}</text></g>)}
      {area && <path d={area} fill="rgb(var(--navy) / 0.08)" />}
      {path && <path d={path} fill="none" stroke="rgb(var(--navy))" strokeWidth="2.25" strokeLinejoin="round" />}
      {valid.map((p, k) => <circle key={p.i} cx={x(p.i)} cy={y(p.value)} r={k === valid.length - 1 ? 4.5 : 3} fill={k === valid.length - 1 ? 'rgb(var(--navy))' : 'rgb(var(--surface))'} stroke="rgb(var(--navy))" strokeWidth="2" />)}
      {points.map((p, i) => (n <= 8 || i % Math.ceil(n / 8) === 0 || i === n - 1) && <text key={i} x={x(i)} y={height - 6} textAnchor="middle" fontSize="11" fill="rgb(var(--muted))">{p.label}</text>)}
      {!valid.length && <text x={W / 2} y={height / 2} textAnchor="middle" fontSize="13" fill="rgb(var(--faint))">No data yet</text>}
    </svg>
  )
}

export function Radar({ values, labels, size = 240 }: { values: number[]; labels: string[]; size?: number }) {
  const c = size / 2, r = size / 2 - 38, n = values.length
  const pt = (i: number, v: number) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; return [c + Math.cos(a) * r * (v / 100), c + Math.sin(a) * r * (v / 100)] }
  const poly = values.map((v, i) => pt(i, v).join(',')).join(' ')
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto h-auto w-full max-w-[300px]" role="img" aria-label="Skill profile">
      {[25, 50, 75, 100].map(g => <polygon key={g} points={values.map((_, i) => pt(i, g).join(',')).join(' ')} fill="none" stroke="rgb(var(--line))" />)}
      {values.map((_, i) => { const [x2, y2] = pt(i, 100); return <line key={i} x1={c} y1={c} x2={x2} y2={y2} stroke="rgb(var(--line))" /> })}
      <polygon points={poly} fill="rgb(var(--navy) / 0.18)" stroke="rgb(var(--navy))" strokeWidth="2" />
      {labels.map((l, i) => { const [lx, ly] = pt(i, 122); return <text key={l} x={lx} y={ly + 4} textAnchor="middle" fontSize="11" fill="rgb(var(--muted))">{l}</text> })}
    </svg>
  )
}
