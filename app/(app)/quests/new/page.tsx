import type { Metadata } from 'next'
import { QuestForm } from '@/components/quests/quest-form'

export const metadata: Metadata = { title: 'New quest · DayQuest' }

export default function NewQuestPage() {
  return <QuestForm />
}
