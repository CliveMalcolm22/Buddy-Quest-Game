'use client'

import Link from 'next/link'
import { useAuth } from '@/components/auth/auth-provider'
import { useFriends } from '@/lib/queries'

export function BuddyCard({ compact = false }: { compact?: boolean }) {
  const { user } = useAuth()
  const { friends, isLoading } = useFriends()
  const buddy = friends.find((friend) => friend.status === 'accepted')
  const buddyId = buddy ? (buddy.user_id === user?.id ? buddy.friend_id : buddy.user_id) : null

  return (
    <section aria-label="Accountability buddy" className="rounded-3xl bg-mint p-6 text-mint-foreground lg:p-7">
      <p className="text-xs font-extrabold tracking-wide uppercase">Your accountability buddy</p>
      {buddyId ? (
        <>
          <h2 className="mt-5 font-display text-3xl font-extrabold">Friend #{buddyId}</h2>
          <p className="mt-4 text-base">Connected. You are keeping each other on track.</p>
        </>
      ) : (
        <>
          <h2 className="mt-5 font-display text-3xl font-extrabold">{isLoading ? 'Looking…' : 'No buddy yet'}</h2>
          <p className="mt-4 text-base">Add a friend to share the journey.</p>
          <Link
            href="/club"
            className={
              compact
                ? 'mt-5 inline-flex rounded-2xl bg-card px-4 py-3 text-base font-extrabold text-mint-foreground'
                : 'mt-5 inline-flex w-full items-center justify-center rounded-2xl bg-primary py-5 text-lg font-extrabold text-primary-foreground hover:opacity-90'
            }
          >
            Find a buddy
          </Link>
        </>
      )}
    </section>
  )
}
