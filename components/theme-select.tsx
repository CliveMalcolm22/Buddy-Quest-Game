'use client'

import { useEffect, useState } from 'react'
import { useTheme } from 'next-themes'
import { Moon, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'

const options = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: null },
] as const

export function ThemeSelect({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  const active = mounted ? theme : undefined

  if (compact) {
    return (
      <div role="radiogroup" aria-label="Theme" className="flex gap-1 rounded-2xl bg-background p-1">
        {options.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active === value}
            onClick={() => setTheme(value)}
            className={cn(
              'flex-1 rounded-xl px-2 py-2 text-xs font-bold transition-colors',
              active === value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {label}
          </button>
        ))}
      </div>
    )
  }

  return (
    <div role="radiogroup" aria-label="Theme" className="flex flex-wrap gap-2">
      {options.map(({ value, label, icon: Icon }) => {
        const selected = active === value
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => setTheme(value)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-2xl px-4 py-3 text-sm font-bold transition-colors',
              selected
                ? 'bg-primary text-primary-foreground'
                : 'bg-background text-foreground hover:bg-tint',
            )}
          >
            {Icon && <Icon className="size-4" aria-hidden />}
            {label}
            {selected && <span aria-hidden>✓</span>}
          </button>
        )
      })}
    </div>
  )
}
