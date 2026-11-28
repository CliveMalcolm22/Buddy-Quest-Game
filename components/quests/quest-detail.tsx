'use client'

import { useState } from 'react'
import { Spark } from '@/components/spark'
import Link from 'next/link'
import { notFound, useRouter } from 'next/navigation'
import { ArrowLeft, Check } from 'lucide-react'
import { useQuests } from '@/components/quest-provider'
import { CountdownText } from '@/components/countdown'
import { LATE_POINTS, ON_TIME_POINTS, dayLabel, parseServerDate, formatClock } from '@/lib/data'
import { useTaskHistory } from '@/lib/queries'

export function QuestDetail({ id }: { id: string }) {
  const router = useRouter()
  const { quests, now, isLoading, completeQuest, deleteQuest } = useQuests()
  const [deleteError, setDeleteError] = useState('')
  const quest = quests.find((item) => item.id === id)

  if (!quest) {
    if (isLoading || quests.length === 0) {
      return (
        <p role="status" className="mx-auto w-full max-w-xl px-6 pt-12 text-muted-foreground">
          Loading quest…
        </p>
      )
    }
    notFound()
  }

  const isDone = quest.status === 'done'
  const isMissed = quest.status === 'missed'
  const isNextUp = quests.find((item) => item.status === 'todo')?.id === quest.id
  const label = dayLabel(quest.startAt, new Date(now))

  async function handleDelete() {
    setDeleteError('')
    try {
      await deleteQuest(id)
      router.push('/')
    } catch (caught) {
      setDeleteError(caught instanceof Error ? caught.message : 'Could not delete this quest.')
    }
  }

  return (
    <div className="mx-auto w-full max-w-xl px-6 pt-6 lg:pt-12">
      <BackLink href="/">Today’s quests</BackLink>

      <span className="mt-6 inline-block rounded-2xl bg-tint px-4 py-3 text-sm font-extrabold tracking-wide text-tint-foreground uppercase">
        {label}
      </span>
      <h1 className="mt-6 text-4xl lg:text-5xl">{quest.title}</h1>
      <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
        {quest.description || 'No notes added for this quest.'}
      </p>

      <section className="mt-8 rounded-3xl bg-tint p-6 text-tint-foreground">
        {isDone ? (
          <>
            <p className="text-xs font-extrabold tracking-wide uppercase">Nicely done</p>
            <p className="mt-4 font-display text-3xl font-extrabold">
              {quest.completedAt ? `Completed at ${quest.completedAt}` : 'Completed'}
            </p>
            <p className="mt-4 text-muted-foreground">+{quest.xp} XP added to your total.</p>
          </>
        ) : isMissed ? (
          <>
            <p className="text-xs font-extrabold tracking-wide uppercase">A fresh start is always an option</p>
            <p className="mt-4 font-display text-3xl font-extrabold">Missed at {quest.deadline}</p>
            <p className="mt-4 text-muted-foreground">Complete it late for {LATE_POINTS} XP.</p>
          </>
        ) : (
          <>
            <p className="text-xs font-extrabold tracking-wide uppercase">Time to make it happen</p>
            <p className="mt-4 font-display text-5xl font-extrabold tracking-tight">
              {isNextUp ? <CountdownText to={quest.deadlineAt} /> : `${quest.start} – ${quest.deadline}`}
            </p>
            <p className="mt-5 text-muted-foreground">
              Deadline {label.toLowerCase()} at {quest.deadline}
            </p>
          </>
        )}
      </section>

      <div className="mt-5 grid grid-cols-2 gap-4">
        <TimeTile label="Start" value={quest.start} />
        <TimeTile label="Deadline" value={quest.deadline} />
      </div>

      <section className="mt-5 rounded-3xl bg-card p-6 shadow-card">
        <h2 className="flex items-center gap-3 text-xl">
          <Spark className="size-5" /> Worth showing up for
        </h2>
        <p className="mt-4 text-muted-foreground">
          On time: +{ON_TIME_POINTS} XP · Late: +{LATE_POINTS} XP
        </p>
      </section>

      <button
        type="button"
        onClick={() => completeQuest(quest.id)}
        disabled={isDone}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-5 text-lg font-extrabold text-primary-foreground transition-opacity hover:opacity-90 disabled:bg-mint disabled:text-mint-foreground"
      >
        <Check className="size-5" aria-hidden />
        {isDone ? (
          'Completed'
        ) : (
          <>
            Mark complete <span className="ml-1">+{isMissed ? LATE_POINTS : quest.xp} XP</span>
          </>
        )}
      </button>

      {quest.canEdit && (
        <>
          <Link
            href={`/quests/${quest.id}/edit`}
            className="mt-4 block rounded-2xl bg-card py-5 text-center text-lg font-extrabold text-primary shadow-card"
          >
            Edit quest
          </Link>
          <button
            type="button"
            onClick={handleDelete}
            className="mt-4 w-full rounded-2xl bg-rose py-5 text-lg font-extrabold text-rose-foreground transition-opacity hover:opacity-90"
          >
            Delete quest
          </button>
          {deleteError && (
            <p role="alert" className="mt-3 font-bold text-rose-foreground">
              {deleteError}
            </p>
          )}
        </>
      )}

      <History id={id} />
    </div>
  )
}

function History({ id }: { id: string }) {
  const { history, error, isLoading } = useTaskHistory(id)

  return (
    <section className="mt-5 rounded-3xl bg-card p-6 shadow-card" aria-labelledby="history-heading">
      <p id="history-heading" className="eyebrow">
        Quest history
      </p>
      {error ? (
        <p className="mt-5 text-muted-foreground">Couldn’t load history.</p>
      ) : isLoading ? (
        <p className="mt-5 text-muted-foreground">Loading…</p>
      ) : history.length === 0 ? (
        <p className="mt-5 text-muted-foreground">No changes recorded yet.</p>
      ) : (
        <ol className="mt-5 flex flex-col gap-3">
          {[...history].reverse().map((entry) => {
            const recorded = parseServerDate(entry.recorded_at)
            return (
              <li key={entry.id} className="rounded-xl bg-tint px-3.5 py-3 text-tint-foreground">
                <p className="font-bold capitalize">{entry.action}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {recorded.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {formatClock(recorded)} ·{' '}
                  {entry.title}
                </p>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

function TimeTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl bg-card p-6 shadow-card">
      <p className="eyebrow">{label}</p>
      <p className="mt-4 font-display text-3xl font-extrabold tabular-nums">{value}</p>
    </div>
  )
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2 font-bold text-primary hover:underline">
      <ArrowLeft className="size-5" aria-hidden />
      {children}
    </Link>
  )
}
