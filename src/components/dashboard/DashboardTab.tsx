import type { CurriculumWeek, EraId, StudyCard } from '../../types/study'
import { CurriculumChecklist } from './CurriculumChecklist'
import { DDayCard } from './DDayCard'
import { EraProgressGrid } from './EraProgressGrid'

interface DashboardTabProps {
  targetExamDate: string
  cards: StudyCard[]
  curriculum: CurriculumWeek[]
  onChangeExamDate: (date: string) => void
  onSelectEra: (eraId: EraId) => void
  onOpenReview: () => void
  onToggleTask: (weekNum: number, taskId: string) => void
  onAddTask: (weekNum: number, text: string) => void
  onDeleteTask: (weekNum: number, taskId: string) => void
}

export function DashboardTab({
  targetExamDate,
  cards,
  curriculum,
  onChangeExamDate,
  onSelectEra,
  onOpenReview,
  onToggleTask,
  onAddTask,
  onDeleteTask,
}: DashboardTabProps) {
  const completedCards = cards.filter((c) => c.completed).length
  const reviewCards = cards.filter(
    (c) => c.type === '기출오답' || c.needsReview
  ).length
  const uploadedCards = cards.filter((c) => c.notebookLmUploaded).length

  return (
    <div className="space-y-6 animate-fade-up">
      <DDayCard
        targetExamDate={targetExamDate}
        totalCards={cards.length}
        completedCards={completedCards}
        reviewCards={reviewCards}
        uploadedCards={uploadedCards}
        onChangeDate={onChangeExamDate}
        onOpenReview={onOpenReview}
      />

      <EraProgressGrid cards={cards} onSelectEra={onSelectEra} />

      <CurriculumChecklist
        curriculum={curriculum}
        onToggleTask={onToggleTask}
        onAddTask={onAddTask}
        onDeleteTask={onDeleteTask}
      />
    </div>
  )
}
