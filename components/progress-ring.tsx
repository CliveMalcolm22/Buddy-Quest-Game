export function ProgressRing({ value, total }: { value: number; total: number }) {
  const radius = 44
  const circumference = 2 * Math.PI * radius
  const fraction = total > 0 ? Math.min(value / total, 1) : 0
  const offset = circumference * (1 - fraction)

  return (
    <svg
      viewBox="0 0 100 100"
      className="size-28 shrink-0 -rotate-90"
      role="img"
      aria-label={`${value} of ${total} quests complete`}
    >
      <circle cx="50" cy="50" r={radius} fill="none" stroke="currentColor" strokeWidth="9" className="opacity-20" />
      <circle
        cx="50"
        cy="50"
        r={radius}
        fill="none"
        stroke="var(--lime)"
        strokeWidth="9"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        className="transition-[stroke-dashoffset] duration-700"
      />
    </svg>
  )
}
