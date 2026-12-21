/** Score sur 100 en anneau (SVG). Le nombre est toujours écrit en clair. */
export function ScoreRing({ score, size = 132, label = "Score" }: { score: number; size?: number; label?: string }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, score));
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={`${label} : ${clamped} sur 100`}>
        <circle cx="60" cy="60" r={r} fill="none" stroke="#E9E9E7" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="#2383E2"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${(clamped / 100) * c} ${c}`}
          transform="rotate(-90 60 60)"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
        <span className="text-4xl font-bold tracking-tight tabular-nums">{clamped}</span>
        <span className="text-xs text-muted">/ 100</span>
      </div>
    </div>
  );
}

export function SubScores({ items }: { items: { label: string; value: number }[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-5 gap-y-3" aria-label="Sous-notes sur 100">
      {items.map((s) => (
        <li key={s.label}>
          <div className="flex items-baseline justify-between text-sm">
            <span className="text-muted">{s.label}</span>
            <span className="font-semibold tabular-nums">{s.value}</span>
          </div>
          <div className="mt-1 h-1.5 rounded-[4px] bg-block" aria-hidden="true">
            <div className="h-full rounded-[4px] bg-accent" style={{ width: `${Math.max(0, Math.min(100, s.value))}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
