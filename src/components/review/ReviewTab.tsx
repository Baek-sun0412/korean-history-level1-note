import { useState } from 'react'
import { EyeOff, Layers } from 'lucide-react'
import type { StudyCard } from '../../types/study'
import { ClozeReviewMode } from './ClozeReviewMode'
import { FlashcardReviewMode } from './FlashcardReviewMode'

type ReviewMode = 'cloze' | 'flashcard'

interface ReviewTabProps {
  cards: StudyCard[]
  onToggleCompleted: (id: string) => void
  onToggleReview: (id: string) => void
}

export function ReviewTab({
  cards,
  onToggleCompleted,
  onToggleReview,
}: ReviewTabProps) {
  const [mode, setMode] = useState<ReviewMode>('cloze')

  const focusCount = cards.filter(
    (c) => c.type === '기출오답' || c.needsReview
  ).length

  return (
    <div className="space-y-5 animate-fade-up">
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5">
        <div>
          <h2 className="text-base font-bold text-ink">암기 및 오답 복습</h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            단순 눈독 대신 빈칸 인출과 플래시카드로 1급 빈출 개념을 직접 떠올려 보세요.
          </p>
        </div>

        <div className="flex rounded-xl border border-line bg-paper p-1" role="tablist" aria-label="복습 모드 선택">
          <button
            id="review-mode-cloze"
            type="button"
            role="tab"
            aria-selected={mode === 'cloze'}
            onClick={() => setMode('cloze')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              mode === 'cloze'
                ? 'bg-surface text-indigo-brand shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <EyeOff className="h-3.5 w-3.5" />
            키워드 가리기
          </button>
          <button
            id="review-mode-flashcard"
            type="button"
            role="tab"
            aria-selected={mode === 'flashcard'}
            onClick={() => setMode('flashcard')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              mode === 'flashcard'
                ? 'bg-surface text-vermilion shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            집중 플래시카드
            <span className="tabular-nums rounded-full bg-vermilion-soft px-1.5 py-0.5 text-[10px] font-bold text-vermilion">
              {focusCount}
            </span>
          </button>
        </div>
      </section>

      {mode === 'cloze' ? (
        <ClozeReviewMode
          cards={cards}
          onToggleCompleted={onToggleCompleted}
          onToggleReview={onToggleReview}
        />
      ) : (
        <FlashcardReviewMode
          cards={cards}
          onToggleReview={onToggleReview}
          onToggleCompleted={onToggleCompleted}
        />
      )}
    </div>
  )
}
