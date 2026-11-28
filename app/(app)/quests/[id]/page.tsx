import { QuestDetail } from '@/components/quests/quest-detail'

export default async function QuestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <QuestDetail id={id} />
}
