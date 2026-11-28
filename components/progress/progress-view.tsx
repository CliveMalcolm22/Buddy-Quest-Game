'use client'

import { Spark } from '@/components/spark'
import { Check, Diamond } from 'lucide-react'
import { useQuests } from '@/components/quest-provider'
import { WeekChart } from '@/components/week-chart'
import { levelLabel } from '@/lib/data'
import { cn } from '@/lib/utils'

export function ProgressView() {
  const { totalXp, level, streak, longestStreak, completedCount, weekDone, weekScheduled } = useQuests()
  const span = level.ceiling - level.floor
  const percent = Math.min(100, ((totalXp - level.floor) / span) * 100)

  const badges = [
    { id: 'first', title: 'First quest', detail: 'Complete your first quest.', unlocked: completedCount >= 1 },
    { id: 'streak3', title: 'Three-day streak', detail: 'Stay active three days in a row.', unlocked: longestStreak >= 3 },
    { id: 'ten', title: 'Ten quests', detail: 'Complete ten quests.', unlocked: completedCount >= 10 },
    { id: 'week', title: 'Week warrior', detail: 'Hold a seven-day streak.', unlocked: longestStreak >= 7 },
  ]

  return (
    <div className="mx-auto w-full max-w-xl px-6 pt-6 lg:max-w-3xl lg:pt-12">
      <p className="eyebrow">Look how far you’ve come</p>
      <h1 className="mt-4 text-4xl leading-[1.15] lg:text-5xl">
        Consistency looks
        <br /> good on you.
      </h1>

      <section className="mt-8 rounded-3xl bg-primary p-6 text-primary-foreground lg:p-8">
        <p className="text-xs font-semibold tracking-wide uppercase opacity-80">
          {levelLabel(level.level)} · {level.name}
        </p>
        <p className="mt-5 font-display text-6xl font-extrabold tracking-tight tabular-nums">
          {totalXp.toLocaleString()} XP
        </p>
        <div
          className="mt-5 h-3 overflow-hidden rounded-full bg-white/25"
          role="progressbar"
          aria-valuenow={totalXp}
          aria-valuemin={level.floor}
          aria-valuemax={level.ceiling}
          aria-label={`XP towards ${levelLabel(level.level + 1)}`}
        >
          <div className="h-full rounded-full bg-lime transition-[width] duration-700" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-4 text-lg opacity-85">
          {level.ceiling - totalXp} XP until {levelLabel(level.level + 1)}
        </p>
      </section>

      <div className="mt-5 grid grid-cols-2 gap-4">
        <div className="rounded-3xl bg-amber p-6 text-amber-foreground">
          <p className="font-display text-5xl font-extrabold">{streak}</p>
          <p className="mt-6 text-lg text-muted-foreground">day streak</p>
        </div>
        <div className="rounded-3xl bg-mint p-6 text-mint-foreground">
          <p className="font-display text-4xl font-extrabold tabular-nums">
            {weekDone} / {weekScheduled}
          </p>
          <p className="mt-6 text-lg text-muted-foreground">this week</p>
        </div>
      </div>

      <div className="mt-5">
        <WeekChart />
      </div>

      <h2 className="mt-10 text-3xl">Little badges. Big energy.</h2>
      <ul className="mt-6 flex flex-col gap-6 rounded-3xl bg-card p-6 shadow-card">
        {badges.map((badge) => (
          <li key={badge.id}>
            <p
              className={cn(
                'flex items-center gap-3 font-display text-2xl font-extrabold',
                badge.unlocked ? 'text-mint-foreground' : 'text-muted-foreground',
              )}
            >
              {badge.unlocked ? <Check className="size-6" aria-hidden /> : <Diamond className="size-6" aria-hidden />}
              {badge.title}
            </p>
            <p className="mt-2 text-muted-foreground">{badge.detail}</p>
          </li>
        ))}
      </ul>
      <p className="mt-6 flex items-center gap-2 text-muted-foreground">
        <Spark className="size-4" /> {completedCount} quests completed all time.
      </p>
    </div>
  )
}
