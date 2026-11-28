import type { BackendTask } from '@/lib/api'

/** Point values mirror backend app/services/scoring.py. */
export const ON_TIME_POINTS = 10
export const LATE_POINTS = 3
export const DAILY_BONUS_POINTS = 20

export const XP_PER_LEVEL = 500
const LEVEL_NAMES = ['Newcomer', 'Explorer', 'Trailblazer', 'Pathfinder', 'Champion', 'Legend']

export type QuestStatus = 'todo' | 'done' | 'missed'

export type Completion = { at: string; points: number; onTime: boolean }

export type Quest = {
  id: string
  title: string
  description: string
  startAt: Date
  deadlineAt: Date
  start: string
  deadline: string
  xp: number
  status: QuestStatus
  completedAt?: string
  canEdit: boolean
}

const DONE_STATUSES = ['completed', 'done', 'on_time', 'late']

/** The backend stores naive UTC datetimes, so treat a missing offset as UTC. */
export function parseServerDate(value: string) {
  return new Date(/[zZ]|[+-]\d{2}:?\d{2}$/.test(value) ? value : `${value}Z`)
}

export function formatClock(date: Date) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

export function toDateInput(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function isSameDay(a: Date, b: Date) {
  return toDateInput(a) === toDateInput(b)
}

export function formatLongDate(date: Date) {
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
}

export function dayLabel(date: Date, now: Date) {
  if (isSameDay(date, now)) return 'Today'
  const tomorrow = new Date(now)
  tomorrow.setDate(now.getDate() + 1)
  if (isSameDay(date, tomorrow)) return 'Tomorrow'
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

export function mapTask(task: BackendTask, completion: Completion | undefined, now: number): Quest {
  const startAt = parseServerDate(task.start_time)
  const deadlineAt = parseServerDate(task.deadline)
  const done = Boolean(completion) || DONE_STATUSES.includes(task.status)
  const status: QuestStatus = done ? 'done' : deadlineAt.getTime() < now ? 'missed' : 'todo'

  return {
    id: String(task.id),
    title: task.title,
    description: task.notes,
    startAt,
    deadlineAt,
    start: formatClock(startAt),
    deadline: formatClock(deadlineAt),
    xp: done ? (completion?.points ?? task.completion_points) : ON_TIME_POINTS,
    status,
    completedAt: completion ? formatClock(new Date(completion.at)) : undefined,
    canEdit: !done && startAt.getTime() > now,
  }
}

export function levelFor(totalXp: number) {
  const level = Math.floor(totalXp / XP_PER_LEVEL) + 1
  return {
    level,
    name: LEVEL_NAMES[Math.min(level - 1, LEVEL_NAMES.length - 1)],
    floor: (level - 1) * XP_PER_LEVEL,
    ceiling: level * XP_PER_LEVEL,
  }
}

export function levelLabel(level: number) {
  return `Level ${String(level).padStart(2, '0')}`
}

export function startsInLabel(quest: Quest, now: number) {
  const minutes = Math.round((quest.startAt.getTime() - now) / 60000)
  if (minutes <= 0) return 'In progress'
  const hours = Math.floor(minutes / 60)
  return `Starts in ${hours > 0 ? `${hours}h ` : ''}${minutes % 60}m`
}
