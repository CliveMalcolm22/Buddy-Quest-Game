/**
 * Thin client for the Buddy Quest FastAPI backend.
 *
 * Every function below maps 1:1 to a route in the backend's routers:
 *   app/routers/auth.py        -> /auth/register, /auth/login, /auth/me, /auth/logout
 *   app/routers/tasks.py       -> /tasks/, /tasks/{id}, /tasks/{id}/history
 *   app/routers/progress.py    -> /progress/summary
 *   app/routers/leaderboard.py -> /leaderboard/
 *   app/routers/friends.py     -> /friends/, /friends/request, /friends/{id}/accept
 *
 * Requests go to `/api/backend/*`, which app/api/backend/[...path]/route.ts forwards to
 * BACKEND_URL (the backend does not enable CORS, so the browser never calls it directly).
 * Paths keep the trailing slashes FastAPI declares: `/tasks/` is the JSON API while
 * `/tasks` is the backend's HTML form route.
 */

export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? '/api/backend'

const TOKEN_KEY = 'dayquest.token'

export function getToken() {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string) {
  window.localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  window.localStorage.removeItem(TOKEN_KEY)
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function describeError(body: unknown, fallback: string) {
  if (body && typeof body === 'object' && 'detail' in body) {
    const { detail } = body as { detail: unknown }
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail)) {
      return detail
        .map((item) => (item && typeof item === 'object' && 'msg' in item ? String((item as { msg: unknown }).msg) : ''))
        .filter(Boolean)
        .map((message) => message.replace(/^Value error, /, ''))
        .join(' ')
    }
  }
  return fallback
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  const token = getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (init.body) headers.set('Content-Type', 'application/json')

  let response: Response
  try {
    response = await fetch(`${API_BASE}${path}`, { ...init, headers })
  } catch {
    throw new ApiError('Could not reach the Buddy Quest API. Is the backend running?', 0)
  }

  if (response.status === 204) return undefined as T

  const text = await response.text()
  let body: unknown = null
  try {
    body = text ? JSON.parse(text) : null
  } catch {
    body = null
  }

  if (!response.ok) {
    const message =
      response.status >= 502 && !body
        ? 'Could not reach the Buddy Quest API. Is the backend running?'
        : describeError(body, `Request failed (${response.status}).`)
    throw new ApiError(message, response.status)
  }
  return body as T
}

export type Account = {
  id: number
  username: string
  email: string
  display_name: string | null
  created_at: string
}

export type TokenResponse = { access_token: string; token_type: string }

export type BackendTask = {
  id: number
  user_id: number
  title: string
  notes: string
  start_time: string
  deadline: string
  status: string
  completion_points: number
  deleted_at: string | null
}

export type TaskInput = {
  title: string
  notes: string
  start_time: string
  deadline: string
}

export type TaskHistoryEntry = {
  id: number
  task_id: number
  action: string
  title: string
  notes: string
  status: string
  start_time: string
  deadline: string
  recorded_at: string
}

export type ProgressSummary = {
  total_points: number
  tasks_completed: number
  tasks_pending: number
  streak: { current_streak: number; longest_streak: number; last_active_date: string | null }
}

export type LeaderboardEntry = { rank: number; username: string; points: number; is_you: boolean }

export type Friendship = { id: number; user_id: number; friend_id: number; status: string }

export const api = {
  register: (body: { username: string; email: string; password: string; display_name?: string }) =>
    request<TokenResponse>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    request<TokenResponse>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request<Account>('/auth/me'),
  logout: () => request<void>('/auth/logout', { method: 'POST' }),

  listTasks: () => request<BackendTask[]>('/tasks/'),
  getTask: (id: number | string) => request<BackendTask>(`/tasks/${id}`),
  createTask: (body: TaskInput) => request<BackendTask>('/tasks/', { method: 'POST', body: JSON.stringify(body) }),
  updateTask: (id: number | string, body: TaskInput) =>
    request<BackendTask>(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteTask: (id: number | string) => request<void>(`/tasks/${id}`, { method: 'DELETE' }),
  taskHistory: (id: number | string) => request<TaskHistoryEntry[]>(`/tasks/${id}/history`),

  progressSummary: () => request<ProgressSummary>('/progress/summary'),
  leaderboard: () => request<{ leaderboard: LeaderboardEntry[] }>('/leaderboard/'),

  listFriends: () => request<Friendship[]>('/friends/'),
  requestFriend: (friendId: number) =>
    request<Friendship>('/friends/request', { method: 'POST', body: JSON.stringify({ friend_id: friendId }) }),
  acceptFriend: (friendId: number) => request<Friendship>(`/friends/${friendId}/accept`, { method: 'POST' }),
}
