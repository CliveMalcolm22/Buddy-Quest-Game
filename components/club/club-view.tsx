'use client'

import { useId, useState } from 'react'
import { BuddyCard } from '@/components/club/buddy-card'
import { useAuth } from '@/components/auth/auth-provider'
import { api } from '@/lib/api'
import { useFriends, useLeaderboard } from '@/lib/queries'
import { cn } from '@/lib/utils'

export function ClubView() {
  const { user } = useAuth()
  const { entries, error: leaderboardError, isLoading } = useLeaderboard()
  const { friends, mutate } = useFriends()
  const [friendId, setFriendId] = useState('')
  const [message, setMessage] = useState('')
  const [failed, setFailed] = useState(false)
  const inputId = useId()

  async function handleInvite(event: React.FormEvent) {
    event.preventDefault()
    const id = Number(friendId)
    if (!Number.isInteger(id) || id <= 0) {
      setFailed(true)
      return setMessage('Enter a valid user number.')
    }
    try {
      await api.requestFriend(id)
      await mutate()
      setFailed(false)
      setMessage('Friend request sent.')
      setFriendId('')
    } catch (caught) {
      setFailed(true)
      setMessage(caught instanceof Error ? caught.message : 'Could not send the request.')
    }
  }

  async function handleAccept(otherId: number) {
    try {
      await api.acceptFriend(otherId)
      await mutate()
    } catch (caught) {
      setFailed(true)
      setMessage(caught instanceof Error ? caught.message : 'Could not accept the request.')
    }
  }

  return (
    <div className="mx-auto w-full max-w-xl px-6 pt-6 lg:max-w-3xl lg:pt-12">
      <p className="eyebrow">Better, together</p>
      <h1 className="mt-4 text-4xl leading-[1.15] lg:text-5xl">
        Your people.
        <br /> Your little push.
      </h1>

      <div className="mt-8">
        <BuddyCard />
      </div>

      <section className="mt-6 rounded-3xl bg-card p-6 shadow-card" aria-labelledby="leaderboard-heading">
        <h2 id="leaderboard-heading" className="text-2xl">
          This week’s good company
        </h2>
        {leaderboardError ? (
          <p role="alert" className="mt-5 text-rose-foreground">
            {leaderboardError.message}
          </p>
        ) : isLoading ? (
          <p className="mt-5 text-muted-foreground">Loading leaderboard…</p>
        ) : entries.length === 0 ? (
          <p className="mt-5 text-muted-foreground">No one is on the board yet.</p>
        ) : (
          <ol className="mt-5 flex flex-col gap-3">
            {entries.map((person) => (
              <li
                key={`${person.rank}-${person.username}`}
                className={cn(
                  'flex items-center justify-between gap-3 rounded-2xl px-5 py-4 text-lg font-bold',
                  person.is_you ? 'bg-tint text-tint-foreground' : 'bg-background',
                )}
              >
                <span className="min-w-0 truncate">
                  <span className="mr-4 text-muted-foreground tabular-nums">0{person.rank}</span>
                  {person.username}
                  {person.is_you && ' · You'}
                </span>
                <span className="shrink-0 text-base font-extrabold text-primary tabular-nums">
                  {person.points.toLocaleString()} XP
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="mt-6 rounded-3xl bg-card p-6 shadow-card" aria-labelledby="friends-heading">
        <h2 id="friends-heading" className="text-2xl">
          Friends · {friends.filter((friend) => friend.status === 'accepted').length}
        </h2>

        {friends.length > 0 && (
          <ul className="mt-5 flex flex-col gap-3">
            {friends.map((friendship) => {
              const otherId = friendship.user_id === user?.id ? friendship.friend_id : friendship.user_id
              const incoming = friendship.status === 'pending' && friendship.friend_id === user?.id
              return (
                <li
                  key={friendship.id}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-background px-5 py-4 font-bold"
                >
                  <span>
                    Friend #{otherId}
                    <span className="ml-2 text-sm font-semibold text-muted-foreground capitalize">
                      {friendship.status}
                    </span>
                  </span>
                  {incoming && (
                    <button
                      type="button"
                      onClick={() => handleAccept(friendship.user_id)}
                      className="rounded-xl bg-primary px-4 py-2 text-sm font-extrabold text-primary-foreground"
                    >
                      Accept
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        )}

        <form onSubmit={handleInvite} className="mt-5 flex flex-col gap-3">
          <label htmlFor={inputId} className="font-bold">
            Add a friend by user number
          </label>
          <div className="flex gap-3">
            <input
              id={inputId}
              inputMode="numeric"
              value={friendId}
              onChange={(event) => setFriendId(event.target.value)}
              placeholder="e.g. 2"
              className="min-w-0 flex-1 rounded-2xl border border-border bg-background px-5 py-4 text-lg outline-none focus-visible:ring-3 focus-visible:ring-primary/30"
            />
            <button
              type="submit"
              className="rounded-2xl bg-tint px-5 py-4 text-sm font-bold text-tint-foreground"
            >
              Send
            </button>
          </div>
          {message && (
            <p role="status" className={cn('font-bold', failed ? 'text-rose-foreground' : 'text-primary')}>
              {message}
            </p>
          )}
        </form>
      </section>

      <p className="mt-6 text-muted-foreground">Only friends can see your shared quests.</p>
    </div>
  )
}
