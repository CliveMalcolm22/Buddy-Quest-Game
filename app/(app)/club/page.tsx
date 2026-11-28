import type { Metadata } from 'next'
import { ClubView } from '@/components/club/club-view'

export const metadata: Metadata = { title: 'The club · DayQuest' }

export default function ClubPage() {
  return <ClubView />
}
