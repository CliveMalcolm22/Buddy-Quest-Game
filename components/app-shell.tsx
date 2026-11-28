'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Bell, ClipboardList, Home, BarChart3, Users, User, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Logo } from '@/components/logo'
import { ThemeSelect } from '@/components/theme-select'
import { useAuth } from '@/components/auth/auth-provider'
import { useQuests } from '@/components/quest-provider'
import { levelLabel } from '@/lib/data'

const mobileTabs = [
  { href: '/', label: 'Today', icon: Home },
  { href: '/progress', label: 'Progress', icon: BarChart3 },
  { href: '/club', label: 'Club', icon: Users },
  { href: '/profile', label: 'Profile', icon: User },
]

const sidebarLinks = [
  { href: '/', label: 'Today', icon: Home },
  { href: '/quests/new', label: 'My quests', icon: ClipboardList },
  { href: '/progress', label: 'Progress', icon: BarChart3 },
  { href: '/club', label: 'The club', icon: Users },
  { href: '/reminders', label: 'Reminders', icon: Bell },
]

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/' || (pathname.startsWith('/quests') && !pathname.startsWith('/quests/new'))
  return pathname.startsWith(href)
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { user } = useAuth()
  const { streak, level } = useQuests()

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-8 overflow-y-auto border-r border-border/60 bg-card/40 px-5 py-8 lg:flex">
        <div className="flex flex-col gap-2">
          <Logo size="lg" />
          <p className="eyebrow mt-4">Your daily adventure</p>
        </div>

        <nav aria-label="Primary" className="flex flex-col gap-1">
          {sidebarLinks.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href)
            return (
              <Link
                key={label}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-2xl px-4 py-3.5 text-base font-semibold transition-colors',
                  active
                    ? 'bg-tint text-tint-foreground'
                    : 'text-muted-foreground hover:bg-tint/60 hover:text-foreground',
                )}
              >
                <Icon className="size-5" aria-hidden />
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="rounded-3xl bg-amber p-5 text-amber-foreground">
          <p className="font-display text-2xl leading-tight font-extrabold text-balance">
            {streak === 0 ? 'Start your streak.' : `${streak} ${streak === 1 ? 'day' : 'days'} strong.`}
          </p>
          <p className="mt-2 text-sm leading-relaxed">Keep the little promises you make to yourself.</p>
          <Link
            href="/progress"
            className="mt-4 inline-flex rounded-xl bg-card px-3 py-2 text-sm font-bold text-amber-foreground"
          >
            Keep it going
          </Link>
        </div>

        <div className="mt-auto flex flex-col gap-3">
          <ThemeSelect compact />
          <div>
            <p className="font-display text-lg font-extrabold">{user?.display_name || user?.username}</p>
            <p className="text-sm text-muted-foreground">
              {levelLabel(level.level)} · {level.name}
            </p>
          </div>
          <Link
            href="/profile"
            className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline"
          >
            Profile &amp; settings <ChevronRight className="size-4" aria-hidden />
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="mx-auto flex w-full max-w-xl items-center justify-between px-6 pt-6 lg:hidden">
          <Link href="/" aria-label="DayQuest home">
            <Logo />
          </Link>
          <Link
            href="/reminders"
            aria-label="Notifications"
            className="rounded-full p-2 text-muted-foreground hover:bg-tint hover:text-foreground"
          >
            <Bell className="size-6" aria-hidden />
          </Link>
        </header>

        <main className="w-full flex-1 pb-32 lg:pb-16">{children}</main>

        <nav
          aria-label="Primary"
          className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
        >
          <ul className="mx-auto grid max-w-xl grid-cols-4">
            {mobileTabs.map(({ href, label, icon: Icon }) => {
              const active = isActive(pathname, href) || (href === '/' && pathname.startsWith('/quests'))
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex flex-col items-center gap-1.5 py-3.5 text-xs font-bold transition-colors',
                      active ? 'text-primary' : 'text-muted-foreground',
                    )}
                  >
                    <Icon className="size-6" aria-hidden />
                    {label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </div>
  )
}
