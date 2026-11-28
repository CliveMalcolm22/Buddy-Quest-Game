'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import useSWR from 'swr'
import { useAuth } from '@/components/auth/auth-provider'
import { api, type ProgressSummary, type TaskInput } from '@/lib/api'
import {
  LATE_POINTS,
  ON_TIME_POINTS,
  isSameDay,
  levelFor,
  mapTask,
  type Completion,
  type Quest,
} from '@/lib/data'

type WeekDay = { day: string; count: number; highlight: boolean }

type QuestContextValue = {
  quests: Quest[]
  today: Quest[]
  now: number
  isLoading: boolean
  error: Error | null
  totalXp: number
  level: ReturnType<typeof levelFor>
  streak: number
  longestStreak: number
  completedCount: number
  week: WeekDay[]
  weekDone: number
  weekScheduled: number
  weekOnTimePercent: number
  completeQuest: (id: string) => void
  addQuest: (input: TaskInput) => Promise<void>
  updateQuest: (id: string, input: TaskInput) => Promise<void>
  deleteQuest: (id: string) => Promise<void>
}

const QuestContext = createContext<QuestContextValue | null>(null)

const emptySummary: ProgressSummary = {
  total_points: 0,
  tasks_completed: 0,
  tasks_pending: 0,
  streak: { current_streak: 0, longest_streak: 0, last_active_date: null },
}

export function QuestProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const userId = user?.id
  const storageKey = `dayquest.completions.${userId}`

  const [now, setNow] = useState(() => Date.now())
  const [completions, setCompletions] = useState<Record<string, Completion>>({})

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000)
    return () => clearInterval(id)
  }, [])

  // The backend's REST API has no "complete task" route, so completions are recorded
  // in the browser until one exists (see README, "Known backend gaps").
  useEffect(() => {
    if (!userId) {
      setCompletions({})
      return
    }
    try {
      setCompletions(JSON.parse(window.localStorage.getItem(storageKey) ?? '{}'))
    } catch {
      setCompletions({})
    }
  }, [userId, storageKey])

  const {
    data: tasks,
    error,
    isLoading,
    mutate: mutateTasks,
  } = useSWR(userId ? ['tasks', userId] : null, () => api.listTasks())
  const { data: summary, mutate: mutateSummary } = useSWR(userId ? ['progress', userId] : null, () => api.progressSummary())

  const quests = useMemo(
    () => (tasks ?? []).map((task) => mapTask(task, completions[String(task.id)], now)),
    [tasks, completions, now],
  )
  const today = useMemo(() => quests.filter((quest) => isSameDay(quest.startAt, new Date(now))), [quests, now])

  const stats = useMemo(() => {
    const base = summary ?? emptySummary
    const local = Object.values(completions)
    const totalXp = base.total_points + local.reduce((sum, item) => sum + item.points, 0)

    const todayDate = new Date(now)
    const week: WeekDay[] = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(todayDate)
      date.setDate(todayDate.getDate() - (6 - index))
      return {
        day: date.toLocaleDateString('en-US', { weekday: 'narrow' }),
        count: local.filter((item) => isSameDay(new Date(item.at), date)).length,
        highlight: index === 6,
      }
    })
    const weekStart = new Date(todayDate)
    weekStart.setDate(todayDate.getDate() - 6)
    weekStart.setHours(0, 0, 0, 0)
    const weekCompletions = local.filter((item) => new Date(item.at) >= weekStart)
    const weekQuests = quests.filter((quest) => quest.startAt >= weekStart)

    return {
      totalXp,
      completedCount: base.tasks_completed + local.length,
      streak: base.streak.current_streak,
      longestStreak: base.streak.longest_streak,
      week,
      weekDone: weekQuests.filter((quest) => quest.status === 'done').length,
      weekScheduled: weekQuests.length,
      weekOnTimePercent: weekCompletions.length
        ? Math.round((weekCompletions.filter((item) => item.onTime).length / weekCompletions.length) * 100)
        : 0,
    }
  }, [summary, completions, quests, now])

  const completeQuest = useCallback(
    (id: string) => {
      const quest = quests.find((item) => item.id === id)
      if (!quest || quest.status === 'done') return
      const at = new Date()
      const onTime = at <= quest.deadlineAt
      const next = {
        ...completions,
        [id]: { at: at.toISOString(), points: onTime ? ON_TIME_POINTS : LATE_POINTS, onTime },
      }
      setCompletions(next)
      window.localStorage.setItem(storageKey, JSON.stringify(next))
    },
    [quests, completions, storageKey],
  )

  const addQuest = useCallback<QuestContextValue['addQuest']>(
    async (input) => {
      await api.createTask(input)
      await Promise.all([mutateTasks(), mutateSummary()])
    },
    [mutateTasks, mutateSummary],
  )

  const updateQuest = useCallback<QuestContextValue['updateQuest']>(
    async (id, input) => {
      await api.updateTask(id, input)
      await mutateTasks()
    },
    [mutateTasks],
  )

  const deleteQuest = useCallback<QuestContextValue['deleteQuest']>(
    async (id) => {
      await api.deleteTask(id)
      await Promise.all([mutateTasks(), mutateSummary()])
    },
    [mutateTasks, mutateSummary],
  )

  const value = useMemo<QuestContextValue>(
    () => ({
      quests,
      today,
      now,
      isLoading,
      error: error ?? null,
      level: levelFor(stats.totalXp),
      ...stats,
      completeQuest,
      addQuest,
      updateQuest,
      deleteQuest,
    }),
    [quests, today, now, isLoading, error, stats, completeQuest, addQuest, updateQuest, deleteQuest],
  )

  return <QuestContext.Provider value={value}>{children}</QuestContext.Provider>
}

export function useQuests() {
  const context = useContext(QuestContext)
  if (!context) throw new Error('useQuests must be used within QuestProvider')
  return context
}
