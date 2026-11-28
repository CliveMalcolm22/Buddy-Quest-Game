'use client'

import { useEffect, useState } from 'react'

function remaining(target: number) {
  return Math.max(0, Math.floor((target - Date.now()) / 1000))
}

export function useCountdown(target: number) {
  const [seconds, setSeconds] = useState(() => remaining(target))

  useEffect(() => {
    setSeconds(remaining(target))
    const id = setInterval(() => setSeconds(remaining(target)), 1000)
    return () => clearInterval(id)
  }, [target])

  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  const pad = (value: number) => String(value).padStart(2, '0')

  return { seconds, hours: pad(hours), minutes: pad(minutes), secs: pad(secs) }
}

export function CountdownText({ to }: { to: Date }) {
  const { hours, minutes, secs } = useCountdown(to.getTime())
  return (
    <span className="tabular-nums">
      {hours}:{minutes}:{secs}
    </span>
  )
}
