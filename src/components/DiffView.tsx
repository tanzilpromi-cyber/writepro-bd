import { diffWords } from '../lib/diff'

export function DiffView({ from, to }: { from: string; to: string }) {
  const parts = diffWords(from, to)
  return (
    <p className="whitespace-pre-wrap font-display text-[1.03rem] leading-relaxed">
      {parts.map((p, i) => p.type === 'same' ? <span key={i}>{p.text}</span>
        : p.type === 'del' ? <del key={i} className="rounded bg-bad/10 text-bad decoration-bad/50">{p.text}</del>
        : <ins key={i} className="rounded bg-good/15 text-good no-underline">{p.text}</ins>)}
    </p>
  )
}
