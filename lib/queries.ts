'use client'

import useSWR from 'swr'
import { useAuth } from '@/components/auth/auth-provider'
import { api } from '@/lib/api'

export function useLeaderboard() {
  const { user } = useAuth()
  const { data, error, isLoading } = useSWR(user ? ['leaderboard', user.id] : null, () => api.leaderboard())
  return { entries: data?.leaderboard ?? [], error, isLoading }
}

export function useFriends() {
  const { user } = useAuth()
  const { data, error, isLoading, mutate } = useSWR(user ? ['friends', user.id] : null, () => api.listFriends())
  return { friends: data ?? [], error, isLoading, mutate }
}

export function useTaskHistory(id: string) {
  const { user } = useAuth()
  const { data, error, isLoading } = useSWR(user ? ['task-history', user.id, id] : null, () => api.taskHistory(id))
  return { history: data ?? [], error, isLoading }
}
