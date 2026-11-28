import { Spark } from '@/components/spark'
import { cn } from '@/lib/utils'

export function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 font-display font-extrabold tracking-tight text-foreground',
        size === 'md' ? 'text-2xl' : 'text-3xl',
      )}
    >
      <Spark className="size-[0.85em]" />
      DayQuest
    </span>
  )
}
