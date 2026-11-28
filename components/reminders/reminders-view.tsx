'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useQuests } from '@/components/quest-provider'
import { LATE_POINTS, dayLabel } from '@/lib/data'
import { cn } from '@/lib/utils'

type Filter = 'all' | 'upcoming' | 'missed'

const toneClass = {
  tint: 'bg-tint text-tint-foreground',
  amber: 'bg-amber text-amber-foreground',
} as const

export function RemindersView() {
  const { quests, now } = useQuests()
  const [filter, setFilter] = useState<Filter>('all')

  const upcoming = quests
    .filter((quest) => quest.status === 'todo')
    .sort((a, b) => a.deadlineAt.getTime() - b.deadlineAt.getTime())
  const missed = quests.filter((quest) => quest.status === 'missed')

  const items = [
    ...(filter !== 'upcoming' ? missed.map((quest) => ({ quest, kind: 'missed' as const })) : []),
    ...(filter !== 'missed' ? upcoming.map((quest) => ({ quest, kind: 'upcoming' as const })) : []),
  ]

  return (
    <div className="mx-auto w-full max-w-xl px-6 pt-6 lg:max-w-3xl lg:pt-12">
      <p className="eyebrow">A little heads-up</p>
      <h1 className="mt-4 text-4xl leading-[1.15] lg:text-5xl">Stay in the loop.</h1>

      <div role="tablist" aria-label="Filter reminders" className="mt-6 flex gap-2">
        {(
          [
            ['all', 'All'],
            ['upcoming', 'Upcoming'],
            ['missed', 'Missed'],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={filter === value}
            onClick={() => setFilter(value)}
            className={cn(
              'rounded-2xl px-4 py-3 text-sm font-bold transition-colors',
              filter === value ? 'bg-ink text-background' : 'bg-card text-muted-foreground hover:text-foreground',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <ul className="mt-8 flex flex-col gap-4">
        {items.map(({ quest, kind }) => (
          <li
            key={`${kind}-${quest.id}`}
            className={cn('rounded-3xl p-6', kind === 'missed' ? toneClass.amber : toneClass.tint)}
          >
            <h2 className="text-xl">{quest.title}</h2>
            <p className="mt-3 text-lg leading-relaxed text-foreground">
              {kind === 'missed'
                ? `Missed at ${quest.deadline}. Complete it late for ${LATE_POINTS} XP.`
                : `${dayLabel(quest.startAt, new Date(now))} · due at ${quest.deadline}.`}
            </p>
            <Link
              href={`/quests/${quest.id}`}
              className="mt-4 inline-block rounded-xl bg-card px-4 py-3 text-sm font-extrabold text-primary"
            >
              {kind === 'missed' ? 'Review quest' : 'Open quest'}
            </Link>
          </li>
        ))}
      </ul>

      {items.length === 0 && <p className="mt-8 text-muted-foreground">You’re all caught up.</p>}

      <p className="mt-8 text-muted-foreground">
        Deadline reminders are scheduled by the Buddy Quest backend. This list reflects your upcoming and missed quests.
      </p>
    </div>
  )
}
