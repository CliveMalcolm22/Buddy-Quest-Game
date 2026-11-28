'use client'

import { useQuests } from '@/components/quest-provider'
import { cn } from '@/lib/utils'

export function WeekChart({ compact = false }: { compact?: boolean }) {
  const { week, weekDone, weekOnTimePercent } = useQuests()
  const max = Math.max(1, ...week.map((entry) => entry.count))
  const trackHeight = compact ? 120 : 190

  return (
    <div className="rounded-3xl bg-card p-6 shadow-card">
      <h2 className="text-xl">Your week in wins</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {weekDone} {weekDone === 1 ? 'quest' : 'quests'} complete · {weekOnTimePercent}% on time
      </p>

      <ul className="mt-6 grid grid-cols-7 items-end gap-2" aria-label="Completed quests per day, last 7 days">
        {week.map((entry, index) => (
          <li key={index} className="flex flex-col items-center gap-2">
            <span className="text-xs text-muted-foreground tabular-nums">{entry.count}</span>
            <div className="flex w-full items-end justify-center" style={{ height: trackHeight }}>
              <div
                className={cn('w-full max-w-[26px] rounded-xl', entry.highlight ? 'bg-primary' : 'bg-tint')}
                style={{ height: `${Math.max(4, (entry.count / max) * 100)}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-muted-foreground">{entry.day}</span>
          </li>
        ))}
      </ul>

      <p className="mt-5 text-sm text-muted-foreground">Last 7 days · Completed quests</p>
    </div>
  )
}
