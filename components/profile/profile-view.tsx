'use client'

import { useAuth } from '@/components/auth/auth-provider'
import { useQuests } from '@/components/quest-provider'
import { ThemeSelect } from '@/components/theme-select'
import { levelLabel, parseServerDate } from '@/lib/data'

export function ProfileView() {
  const { user, logout } = useAuth()
  const { level, totalXp } = useQuests()
  if (!user) return null

  const name = user.display_name || user.username
  const joined = parseServerDate(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  return (
    <div className="mx-auto w-full max-w-xl px-6 pt-6 lg:max-w-3xl lg:pt-12">
      <p className="eyebrow">Your corner of the club</p>
      <h1 className="mt-4 text-4xl lg:text-5xl">Hey, {name}.</h1>

      <section className="mt-8 rounded-3xl bg-tint p-6 text-tint-foreground" aria-label="Your profile">
        <h2 className="text-3xl text-foreground">{name}</h2>
        <p className="mt-4 text-lg break-words text-muted-foreground">
          @{user.username} · {user.email}
        </p>
        <p className="mt-2 text-muted-foreground">Joined {joined} · User #{user.id}</p>
        <p className="mt-5 text-sm font-extrabold tracking-wide uppercase">
          {levelLabel(level.level)} · {level.name} · {totalXp.toLocaleString()} XP
        </p>
      </section>

      <section className="mt-6 rounded-3xl bg-card p-6 shadow-card">
        <h2 className="text-2xl">Appearance</h2>
        <p className="mt-3 mb-5 text-muted-foreground">A mood for every kind of day.</p>
        <ThemeSelect />
      </section>

      <button
        type="button"
        onClick={() => logout()}
        className="mt-5 w-full rounded-3xl bg-card py-6 text-lg font-extrabold text-primary shadow-card"
      >
        Log out
      </button>
      <p className="mt-6 text-muted-foreground">DayQuest · A little better, every day.</p>
    </div>
  )
}
