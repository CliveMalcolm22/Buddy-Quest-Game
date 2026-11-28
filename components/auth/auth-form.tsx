'use client'

import { useEffect, useId, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Logo } from '@/components/logo'
import { useAuth } from '@/components/auth/auth-provider'
import { cn } from '@/lib/utils'

const inputClass =
  'w-full rounded-2xl border border-border bg-card px-5 py-4 text-lg text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-primary/30'

type Mode = 'login' | 'register'

export function AuthForm() {
  const router = useRouter()
  const { status, login, register } = useAuth()
  const [mode, setMode] = useState<Mode>('login')
  const [displayName, setDisplayName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const ids = { name: useId(), username: useId(), email: useId(), password: useId() }

  useEffect(() => {
    if (status === 'authed') router.replace('/')
  }, [status, router])

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (mode === 'login') await login(email, password)
      else await register({ username, email, password, display_name: displayName.trim() || undefined })
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong. Try again.')
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-6 py-8">
      <Logo />
      <p className="eyebrow mt-10">{mode === 'login' ? 'Welcome back' : 'Join the club'}</p>
      <h1 className="mt-4 text-4xl leading-[1.15] lg:text-5xl">
        {mode === 'login' ? 'Pick up where' : 'Small wins'}
        <br /> {mode === 'login' ? 'you left off.' : 'start here.'}
      </h1>

      <div role="tablist" aria-label="Sign in or create an account" className="mt-8 flex gap-2">
        {(
          [
            ['login', 'Sign in'],
            ['register', 'Create account'],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={mode === value}
            onClick={() => {
              setMode(value)
              setError('')
            }}
            className={cn(
              'rounded-2xl px-4 py-3 text-sm font-bold transition-colors',
              mode === value ? 'bg-ink text-background' : 'bg-card text-muted-foreground hover:text-foreground',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
        {mode === 'register' && (
          <>
            <Field id={ids.name} label="Display name">
              <input
                id={ids.name}
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                maxLength={100}
                autoComplete="name"
                className={inputClass}
              />
            </Field>
            <Field id={ids.username} label="Username">
              <input
                id={ids.username}
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                minLength={3}
                maxLength={50}
                autoComplete="username"
                className={inputClass}
                required
              />
            </Field>
          </>
        )}
        <Field id={ids.email} label="Email">
          <input
            id={ids.email}
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            className={inputClass}
            required
          />
        </Field>
        <Field id={ids.password} label="Password">
          <input
            id={ids.password}
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={mode === 'register' ? 8 : 1}
            maxLength={128}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            className={inputClass}
            required
          />
          {mode === 'register' && (
            <span className="text-sm text-muted-foreground">At least 8 characters, with a letter and a number.</span>
          )}
        </Field>

        {error && (
          <p role="alert" className="font-bold text-rose-foreground">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-2xl bg-primary py-5 text-lg font-extrabold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {busy ? 'One moment…' : mode === 'login' ? 'Sign in' : 'Create account'}
        </button>
      </form>
    </main>
  )
}

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <label htmlFor={id} className="font-bold">
        {label}
      </label>
      {children}
    </div>
  )
}
