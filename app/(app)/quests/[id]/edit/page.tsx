import { QuestForm } from '@/components/quests/quest-form'

export default async function EditQuestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <QuestForm key={id} questId={id} />
}
