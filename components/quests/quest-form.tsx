'use client'

import { Spark } from '@/components/spark'
import { useId, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuests } from '@/components/quest-provider'
import { BackLink } from '@/components/quests/quest-detail'
import { ON_TIME_POINTS, formatClock, toDateInput } from '@/lib/data'
import { cn } from '@/lib/utils'

const inputClass =
  'w-full rounded-2xl border border-border bg-card px-5 py-4 text-lg text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-primary/30'

function defaultTimes() {
  const start = new Date(Date.now() + 30 * 60_000)
  start.setMinutes(Math.ceil(start.getMinutes() / 5) * 5, 0, 0)
  const end = new Date(start.getTime() + 60 * 60_000)
  return { date: toDateInput(start), start: formatClock(start), deadline: formatClock(end) }
}

export function QuestForm({ questId }: { questId?: string }) {
  const { quests, isLoading } = useQuests()
  const existing = questId ? quests.find((quest) => quest.id === questId) : undefined

  if (questId && !existing) {
    return (
      <div className="mx-auto w-full max-w-xl px-6 pt-6 lg:pt-12">
        <BackLink href="/">Back to today</BackLink>
        <p role="status" className="mt-8 text-lg text-muted-foreground">
          {isLoading || quests.length === 0 ? 'Loading quest…' : 'We couldn’t find that quest.'}
        </p>
      </div>
    )
  }

  if (existing && !existing.canEdit) {
    return (
      <div className="mx-auto w-full max-w-xl px-6 pt-6 lg:pt-12">
        <BackLink href={`/quests/${existing.id}`}>Back to quest</BackLink>
        <h1 className="mt-6 text-4xl">This quest is locked.</h1>
        <p className="mt-5 text-lg text-muted-foreground">
          Quests can only be edited before they start, and not once they are complete.
        </p>
      </div>
    )
  }

  return <QuestFormFields key={questId ?? 'new'} existingId={existing?.id} initial={existing} />
}

type Initial = ReturnType<typeof useQuests>['quests'][number] | undefined

function QuestFormFields({ existingId, initial }: { existingId?: string; initial: Initial }) {
  const router = useRouter()
  const { addQuest, updateQuest } = useQuests()
  const defaults = initial ? null : defaultTimes()

  const [title, setTitle] = useState(initial?.title ?? '')
  const [notes, setNotes] = useState(initial?.description ?? '')
  const [date, setDate] = useState(initial ? toDateInput(initial.startAt) : defaults!.date)
  const [start, setStart] = useState(initial?.start ?? defaults!.start)
  const [deadline, setDeadline] = useState(initial?.deadline ?? defaults!.deadline)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const ids = { title: useId(), notes: useId(), date: useId(), start: useId(), deadline: useId() }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const startAt = new Date(`${date}T${start}`)
    const deadlineAt = new Date(`${date}T${deadline}`)

    if (!title.trim()) return setError('Give your quest a title.')
    if (deadlineAt <= startAt) return setError('The deadline needs to be after the start time.')
    if (startAt.getTime() <= Date.now()) return setError('Start time must be in the future.')
    setError('')
    setBusy(true)

    const input = {
      title: title.trim(),
      notes: notes.trim(),
      start_time: startAt.toISOString(),
      deadline: deadlineAt.toISOString(),
    }

    try {
      if (existingId) {
        await updateQuest(existingId, input)
        router.push(`/quests/${existingId}`)
      } else {
        await addQuest(input)
        router.push('/')
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong. Try again.')
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto w-full max-w-xl px-6 pt-6 lg:pt-12">
      <BackLink href={existingId ? `/quests/${existingId}` : '/'}>{existingId ? 'Back to quest' : 'Back to today'}</BackLink>

      <h1 className="mt-6 text-4xl leading-[1.2] lg:text-5xl">
        {existingId ? 'Tune your' : 'Make your'}
        <br /> {existingId ? 'quest.' : 'next move.'}
      </h1>
      <p className="mt-5 text-lg text-muted-foreground">A small commitment is a great start.</p>

      <div className="mt-8 flex flex-col gap-3">
        <label htmlFor={ids.title} className="font-bold">
          Quest title
        </label>
        <input
          id={ids.title}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={200}
          placeholder="Read 20 pages"
          className={inputClass}
          required
        />
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <label htmlFor={ids.notes} className="font-bold">
          Notes
        </label>
        <textarea
          id={ids.notes}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={3}
          maxLength={1000}
          placeholder="Read one chapter and save a favourite idea."
          className={cn(inputClass, 'resize-none')}
        />
      </div>

      <h2 className="mt-10 text-2xl">Schedule</h2>
      <div className="mt-5 rounded-3xl bg-card p-6 shadow-card">
        <label htmlFor={ids.date} className="eyebrow">
          Day
        </label>
        <input
          id={ids.date}
          type="date"
          value={date}
          min={toDateInput(new Date())}
          onChange={(event) => setDate(event.target.value)}
          className="mt-4 w-full bg-transparent font-display text-2xl font-extrabold outline-none focus-visible:text-primary"
          required
        />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4">
        <TimeField id={ids.start} label="Start time" value={start} onChange={setStart} />
        <TimeField id={ids.deadline} label="Deadline" value={deadline} onChange={setDeadline} />
      </div>

      <p className="mt-6 flex items-center gap-2 font-bold text-primary">
        <Spark className="size-4" /> Complete on time to earn {ON_TIME_POINTS} XP.
      </p>
      {error && (
        <p role="alert" className="mt-3 font-bold text-rose-foreground">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="mt-5 w-full rounded-2xl bg-primary py-5 text-lg font-extrabold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {busy ? 'Saving…' : existingId ? 'Save changes' : 'Create quest'}
      </button>
      <p className="mt-5 text-muted-foreground">You can edit or delete a quest until it starts.</p>
    </form>
  )
}

function TimeField({
  id,
  label,
  value,
  onChange,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className="rounded-3xl bg-card p-6 shadow-card">
      <label htmlFor={id} className="eyebrow">
        {label}
      </label>
      <input
        id={id}
        type="time"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-4 w-full bg-transparent font-display text-3xl font-extrabold tabular-nums outline-none focus-visible:text-primary"
        required
      />
    </div>
  )
}
