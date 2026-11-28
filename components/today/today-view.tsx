'use client'

import { Spark } from '@/components/spark'
import { useState } from 'react'
import Link from 'next/link'
import { Check, Circle, Clock } from 'lucide-react'
import { useQuests } from '@/components/quest-provider'
import { CountdownText } from '@/components/countdown'
import { ProgressRing } from '@/components/progress-ring'
import { WeekChart } from '@/components/week-chart'
import { BuddyCard } from '@/components/club/buddy-card'
import { ErrorNotice } from '@/components/error-notice'
import { LATE_POINTS, formatLongDate, levelLabel, startsInLabel, type Quest } from '@/lib/data'
import { useLeaderboard } from '@/lib/queries'
import { cn } from '@/lib/utils'

type Filter = 'all' | 'todo' | 'done'

export function TodayView() {
  const { today, now, totalXp, level, streak, completeQuest, error, isLoading } = useQuests()
  const { entries } = useLeaderboard()
  const [filter, setFilter] = useState<Filter>('all')

  const open = today.filter((quest) => quest.status !== 'done')
  const done = today.filter((quest) => quest.status === 'done')
  const missed = today.filter((quest) => quest.status === 'missed')
  const total = today.length
  const percent = total ? Math.round((done.length / total) * 100) : 0
  const xpToday = done.reduce((sum, quest) => sum + quest.xp, 0)
  const xpToNext = level.ceiling - totalXp

  const visible = filter === 'all' ? today : filter === 'todo' ? open : done
  const mobileOpen = visible.filter((quest) => quest.status !== 'done')
  const showMobileDone = filter !== 'todo' && done.length > 0
  const nextUpId = today.find((quest) => quest.status === 'todo')?.id

  const message =
    total === 0
      ? 'Nothing planned yet. Add your first quest.'
      : open.length === 0
        ? 'Every quest done. Take a breath, you earned it.'
        : `${open.length === 1 ? 'One more win' : `${numberWord(open.length)} more wins`}. You’ve got this.`

  return (
    <div className="mx-auto w-full max-w-xl px-6 pt-6 lg:max-w-[88rem] lg:px-12 lg:pt-12">
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0">
          <p className="eyebrow">{formatLongDate(new Date(now))}</p>

          <div className="mt-4 flex items-start justify-between gap-4">
            <h1 className="text-[2rem] leading-[1.15] lg:text-5xl lg:leading-tight">
              Small wins.
              <br className="lg:hidden" /> Big momentum.
            </h1>
            <span className="shrink-0 rounded-2xl bg-amber px-3.5 py-2.5 text-sm leading-snug font-bold text-amber-foreground lg:hidden">
              {streak}-day
              <br />
              streak
            </span>
          </div>
          <p className="mt-3 hidden text-lg text-muted-foreground lg:block">
            You’re doing the work. Let’s make today count.
          </p>

          {error && <ErrorNotice error={error} />}

          <section aria-label="Daily progress" className="mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-6">
            <div className="rounded-3xl bg-primary p-6 text-primary-foreground lg:p-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold tracking-wide uppercase opacity-80">Your daily quest</p>
                  <p className="mt-6 font-display text-6xl font-extrabold tracking-tight">
                    {done.length} of {total}
                  </p>
                </div>
                <div className="lg:hidden">
                  <ProgressRing value={done.length} total={total} />
                </div>
                <span className="hidden self-start rounded-xl bg-lime px-3 py-2 text-sm font-extrabold text-lime-foreground uppercase lg:inline">
                  {percent}% complete
                </span>
              </div>
              <p className="mt-6 text-base opacity-80">
                quests complete · {xpToday} XP earned <span className="hidden lg:inline">today</span>
              </p>
              <div
                className="mt-4 hidden h-3 overflow-hidden rounded-full bg-white/25 lg:block"
                role="progressbar"
                aria-valuenow={done.length}
                aria-valuemin={0}
                aria-valuemax={total}
                aria-label="Daily quests complete"
              >
                <div className="h-full rounded-full bg-lime transition-[width] duration-700" style={{ width: `${percent}%` }} />
              </div>
              <p className="mt-4 text-lg">{message}</p>
            </div>

            <div className="hidden rounded-3xl bg-lime p-8 text-lime-foreground lg:block">
              <p className="flex items-center gap-2 text-sm font-extrabold tracking-wide uppercase">
                <Spark className="size-4" /> {levelLabel(level.level)}
              </p>
              <p className="mt-4 font-display text-4xl font-extrabold tracking-tight tabular-nums">
                {totalXp.toLocaleString()} XP
              </p>
              <p className="mt-2 text-base">{level.name}</p>
              <p className="mt-6 font-display text-2xl font-extrabold">{streak}-day streak</p>
              <p className="mt-2 text-sm">{xpToNext} XP to the next level</p>
            </div>

            <div className="mt-4 flex flex-wrap gap-3 lg:hidden">
              <span className="inline-flex items-center gap-2 rounded-2xl bg-lime px-4 py-3 text-sm font-extrabold text-lime-foreground">
                <Spark className="size-4" /> {totalXp.toLocaleString()} total XP
              </span>
              <span className="rounded-2xl bg-tint px-4 py-3 text-sm font-extrabold tracking-wide text-tint-foreground uppercase">
                {levelLabel(level.level)} · {level.name}
              </span>
            </div>
          </section>

          <section aria-labelledby="quests-heading" className="mt-10">
            <div className="flex items-center justify-between gap-4">
              <h2 id="quests-heading" className="text-3xl">
                Today’s quests
              </h2>
              <Link
                href="/quests/new"
                className="rounded-2xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
              >
                + New quest
              </Link>
            </div>

            <div role="tablist" aria-label="Filter quests" className="mt-5 flex flex-wrap gap-2">
              {(
                [
                  { value: 'all', label: 'All', long: 'All quests', count: total },
                  { value: 'todo', label: 'To do', long: 'To do', count: open.length },
                  { value: 'done', label: 'Done', long: 'Completed', count: done.length },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab.value}
                  onClick={() => setFilter(tab.value)}
                  className={cn(
                    'rounded-2xl px-4 py-3 text-sm font-bold transition-colors',
                    filter === tab.value
                      ? 'bg-ink text-background'
                      : 'bg-card text-muted-foreground hover:text-foreground',
                  )}
                >
                  <span className="lg:hidden">{tab.label}</span>
                  <span className="hidden lg:inline">{tab.long}</span> {tab.count}
                </button>
              ))}
            </div>

            <div className="mt-5 flex flex-col gap-4 lg:hidden">
              {mobileOpen.map((quest) =>
                quest.id === nextUpId ? (
                  <NextUpCard key={quest.id} quest={quest} onComplete={() => completeQuest(quest.id)} />
                ) : (
                  <UpcomingCard key={quest.id} quest={quest} now={now} />
                ),
              )}
              {showMobileDone && (
                <div className="rounded-3xl bg-mint p-6 text-mint-foreground">
                  <p className="font-display text-xl font-extrabold">
                    ✓ {numberWord(done.length)} {done.length === 1 ? 'win' : 'wins'} already in the bag
                  </p>
                  <p className="mt-3 text-base">{done.map((quest) => quest.title).join(' · ')}</p>
                </div>
              )}
              {visible.length === 0 && <EmptyState loading={isLoading} />}
            </div>

            <div className="mt-6 hidden rounded-3xl bg-card p-6 shadow-card lg:block">
              <div className="grid grid-cols-[1fr_auto_auto] gap-x-6 px-3 pb-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <span>Quest</span>
                <span>Schedule</span>
                <span className="w-[4.5rem] text-right">Reward</span>
              </div>
              <ul className="flex flex-col gap-3">
                {visible.map((quest) => (
                  <QuestRow
                    key={quest.id}
                    quest={quest}
                    now={now}
                    highlighted={quest.id === nextUpId}
                    onComplete={() => completeQuest(quest.id)}
                  />
                ))}
              </ul>
              {visible.length === 0 && <EmptyState loading={isLoading} />}
            </div>
          </section>

          {missed.length > 0 && (
            <section className="mt-8 rounded-3xl bg-amber p-6 text-amber-foreground lg:p-8" aria-label="Missed quest">
              <h2 className="text-xl">A fresh start, not a setback.</h2>
              <p className="mt-4 text-base">
                {missed[0].title} was missed. Complete it late for {LATE_POINTS} XP, or reschedule.
              </p>
              <Link
                href={`/quests/${missed[0].id}`}
                className="mt-5 inline-flex rounded-xl bg-card px-4 py-2.5 text-sm font-bold"
              >
                Review quest
              </Link>
            </section>
          )}
        </div>

        <aside className="mt-8 flex flex-col gap-6 lg:mt-0" aria-label="Friends and club">
          <BuddyCard compact />
          <WeekChart compact />
          <div className="rounded-3xl bg-card p-6 shadow-card">
            <h2 className="text-xl">This week in the club</h2>
            <ol className="mt-5 flex flex-col gap-4">
              {entries.slice(0, 3).map((person) => (
                <li key={person.rank} className="flex items-center justify-between text-base">
                  <span className="font-bold">
                    <span className="mr-3 text-muted-foreground tabular-nums">0{person.rank}</span>
                    {person.is_you ? 'You' : person.username}
                  </span>
                  <span className="font-bold text-primary tabular-nums">{person.points.toLocaleString()} XP</span>
                </li>
              ))}
            </ol>
            <Link
              href="/club"
              className="mt-5 inline-flex rounded-xl bg-tint px-4 py-2.5 text-sm font-bold text-tint-foreground"
            >
              View leaderboard
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}

function NextUpCard({ quest, onComplete }: { quest: Quest; onComplete: () => void }) {
  return (
    <article className="rounded-3xl bg-card p-6 shadow-card">
      <Link href={`/quests/${quest.id}`} className="block">
        <h3 className="flex items-center gap-3 text-2xl">
          <Clock className="size-7 shrink-0 text-primary" aria-hidden />
          {quest.title}
        </h3>
      </Link>
      <p className="mt-4 inline-block rounded-xl bg-tint px-3.5 py-2.5 text-sm font-extrabold tracking-wide text-tint-foreground uppercase">
        Up next · <CountdownText to={quest.deadlineAt} /> left
      </p>
      <p className="mt-4 text-muted-foreground">
        {quest.start}–{quest.deadline}
      </p>
      <button
        type="button"
        onClick={onComplete}
        className="mt-5 w-full rounded-2xl bg-primary py-5 text-lg font-extrabold text-primary-foreground transition-opacity hover:opacity-90 active:opacity-80"
      >
        Complete quest <span className="ml-2">+{quest.xp} XP</span>
      </button>
    </article>
  )
}

function UpcomingCard({ quest, now }: { quest: Quest; now: number }) {
  const isMissed = quest.status === 'missed'
  return (
    <Link href={`/quests/${quest.id}`} className="block rounded-3xl bg-card p-6 shadow-card">
      <h3 className="flex items-center gap-3 text-2xl">
        <Clock className={cn('size-7 shrink-0', isMissed ? 'text-rose-foreground' : 'text-muted-foreground')} aria-hidden />
        {quest.title}
      </h3>
      <p className="mt-3 text-muted-foreground">
        {quest.start}–{quest.deadline} · {isMissed ? `Missed · complete late for ${LATE_POINTS} XP` : startsInLabel(quest, now)}
      </p>
    </Link>
  )
}

function QuestRow({
  quest,
  now,
  highlighted,
  onComplete,
}: {
  quest: Quest
  now: number
  highlighted: boolean
  onComplete: () => void
}) {
  const isDone = quest.status === 'done'
  const isMissed = quest.status === 'missed'
  return (
    <li
      className={cn(
        'grid grid-cols-[auto_1fr_auto_auto] items-center gap-x-4 rounded-2xl p-4',
        highlighted ? 'bg-tint' : 'bg-background',
      )}
    >
      <button
        type="button"
        onClick={onComplete}
        disabled={isDone}
        aria-label={isDone ? `${quest.title} completed` : `Complete ${quest.title}`}
        className={cn(
          'flex size-10 items-center justify-center rounded-xl',
          isDone ? 'bg-mint text-mint-foreground' : 'bg-card text-primary hover:bg-primary hover:text-primary-foreground',
        )}
      >
        {isDone ? <Check className="size-5" aria-hidden /> : <Circle className="size-4" aria-hidden />}
      </button>
      <Link href={`/quests/${quest.id}`} className="min-w-0">
        <p className="truncate text-lg font-bold">{quest.title}</p>
        <p className={cn('mt-1 text-sm', isDone ? 'text-mint-foreground' : 'text-muted-foreground')}>
          {isDone ? (
            `Completed at ${quest.completedAt ?? quest.deadline}`
          ) : isMissed ? (
            'Missed · complete late'
          ) : highlighted ? (
            <>
              <CountdownText to={quest.deadlineAt} /> left
            </>
          ) : (
            startsInLabel(quest, now)
          )}
        </p>
      </Link>
      <span className="self-start text-sm text-muted-foreground tabular-nums">
        {quest.start}–{quest.deadline}
      </span>
      <span
        className={cn(
          'rounded-xl px-3 py-2 text-center text-sm font-extrabold whitespace-nowrap',
          isDone ? 'bg-mint text-mint-foreground' : 'bg-card text-primary',
        )}
      >
        +{isMissed ? LATE_POINTS : quest.xp} XP
      </span>
    </li>
  )
}

function EmptyState({ loading }: { loading: boolean }) {
  return (
    <p className="rounded-3xl bg-card p-6 text-center text-muted-foreground">
      {loading ? 'Loading your quests…' : 'Nothing here yet.'}
    </p>
  )
}

function numberWord(count: number) {
  return ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][count] ?? String(count)
}
