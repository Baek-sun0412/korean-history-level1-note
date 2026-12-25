import { useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  RotateCw,
  Shuffle,
  Star,
} from 'lucide-react'
import { ERA_MAP, MATERIAL_TYPE_STYLES } from '../../constants/eras'
import type { StudyCard } from '../../types/study'
import { sanitizeExternalUrl } from '../../utils/url'

type FocusFilter = 'all' | 'wrong' | 'starred'

interface FlashcardReviewModeProps {
  cards: StudyCard[]
  onToggleReview: (id: string) => void
  onToggleCompleted: (id: string) => void
}

function shuffleIds(list: string[]): string[] {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function FlashcardReviewMode({
  cards,
  onToggleReview,
  onToggleCompleted,
}: FlashcardReviewModeProps) {
  const [focusFilter, setFocusFilter] = useState<FocusFilter>('all')
  const [orderedIds, setOrderedIds] = useState<string[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)

  const eligibleCards = useMemo(() => {
    return cards.filter((card) => {
      if (focusFilter === 'wrong') return card.type === '기출오답'
      if (focusFilter === 'starred') return card.needsReview
      return card.type === '기출오답' || card.needsReview
    })
  }, [cards, focusFilter])

  // Sync deck ordering when eligible set changes
  useEffect(() => {
    const validIdSet = new Set(eligibleCards.map((c) => c.id))
    setOrderedIds((prev) => {
      const kept = prev.filter((id) => validIdSet.has(id))
      const keptSet = new Set(kept)
      const added = eligibleCards.map((c) => c.id).filter((id) => !keptSet.has(id))
      return [...kept, ...added]
    })
  }, [eligibleCards])

  const deck = useMemo(() => {
    const map = new Map(eligibleCards.map((c) => [c.id, c]))
    return orderedIds.map((id) => map.get(id)).filter((c): c is StudyCard => Boolean(c))
  }, [eligibleCards, orderedIds])

  const safeIndex = deck.length === 0 ? 0 : Math.min(currentIndex, deck.length - 1)
  const activeCard = deck[safeIndex] ?? null

  const goPrev = () => {
    if (deck.length <= 1) return
    setIsFlipped(false)
    setCurrentIndex((prev) => (prev - 1 + deck.length) % deck.length)
  }

  const goNext = () => {
    if (deck.length <= 1) return
    setIsFlipped(false)
    setCurrentIndex((prev) => (prev + 1) % deck.length)
  }

  const handleShuffle = () => {
    setOrderedIds(shuffleIds(eligibleCards.map((c) => c.id)))
    setCurrentIndex(0)
    setIsFlipped(false)
  }

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (!activeCard) return
      if (e.code === 'Space') {
        e.preventDefault()
        setIsFlipped((prev) => !prev)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        goNext()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        goPrev()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  })

  return (
    <div className="space-y-4">
      {/* Filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="집중 복습 필터">
          {[
            { id: 'all' as const, label: '전체 집중 (오답+별표)' },
            { id: 'wrong' as const, label: '기출오답만' },
            { id: 'starred' as const, label: '별표만' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setFocusFilter(opt.id)
                setCurrentIndex(0)
                setIsFlipped(false)
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                focusFilter === opt.id
                  ? 'border-indigo-brand bg-indigo-brand text-white'
                  : 'border-line bg-paper text-ink-muted hover:text-ink'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {deck.length > 0 && (
            <span className="tabular-nums text-xs font-bold text-ink">
              {safeIndex + 1} / {deck.length}
            </span>
          )}
          <button
            type="button"
            onClick={handleShuffle}
            disabled={deck.length <= 1}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-paper-deep transition-colors disabled:opacity-45"
          >
            <Shuffle className="h-3.5 w-3.5" />
            순서 섞기
          </button>
        </div>
      </div>

      {!activeCard ? (
        <div className="rounded-2xl border border-dashed border-line-strong bg-surface/70 px-6 py-14 text-center">
          <p className="text-sm font-bold text-ink">집중 복습 대상 카드가 없습니다.</p>
          <p className="mt-1 text-xs text-ink-muted">
            시대별 자료실에서 &lsquo;기출오답&rsquo; 유형으로 등록하거나 카드에 별표(복습 필요)를 표시해 보세요.
          </p>
        </div>
      ) : (
        <div className="mx-auto max-w-3xl space-y-4">
          {/* Progress track */}
          <div className="h-1.5 overflow-hidden rounded-full bg-paper-deep">
            <div
              className="h-full rounded-full bg-vermilion transition-all duration-300"
              style={{ width: `${((safeIndex + 1) / deck.length) * 100}%` }}
            />
          </div>

          {/* Interactive Flashcard */}
          <div className="flashcard-perspective">
            <div
              className={`flashcard-inner relative min-h-[340px] w-full ${
                isFlipped ? 'flashcard-flipped' : ''
              }`}
            >
              {/* Front Face */}
              <button
                id="flashcard-flip-surface"
                type="button"
                onClick={() => setIsFlipped(true)}
                className={`flashcard-face flex min-h-[340px] w-full flex-col justify-between rounded-3xl border border-line bg-surface p-6 text-left shadow-[var(--shadow-card-hover)] sm:p-8 ${
                  isFlipped ? 'pointer-events-none' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${ERA_MAP[activeCard.eraId].badgeClass}`}
                    >
                      {ERA_MAP[activeCard.eraId].code} {ERA_MAP[activeCard.eraId].name}
                    </span>
                    <span
                      className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${MATERIAL_TYPE_STYLES[activeCard.type]}`}
                    >
                      {activeCard.type}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-ink-subtle">앞면 · 질문</span>
                </div>

                <div className="my-8 text-center">
                  <h3 className="text-xl font-bold leading-snug text-ink sm:text-2xl study-prose">
                    {activeCard.title}
                  </h3>
                  <p className="mt-4 text-sm text-ink-muted">
                    이 주제의 핵심 키워드 {activeCard.keywords.length}개와 인과관계·함정 포인트를
                    먼저 떠올려 보세요.
                  </p>
                </div>

                <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-indigo-brand">
                  <RotateCw className="h-3.5 w-3.5" />
                  클릭 또는 Space 키로 정답 확인
                </div>
              </button>

              {/* Back Face */}
              <div
                onClick={() => setIsFlipped(false)}
                className={`flashcard-face flashcard-back absolute inset-0 flex min-h-[340px] w-full cursor-pointer flex-col justify-between overflow-y-auto rounded-3xl border border-[#c9daf0] bg-surface p-6 text-left shadow-[var(--shadow-card-hover)] sm:p-8 ${
                  !isFlipped ? 'pointer-events-none' : ''
                }`}
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md bg-indigo-soft px-2.5 py-0.5 text-xs font-semibold text-indigo-brand">
                      뒷면 · 핵심 정리
                    </span>
                    <span className="text-xs text-ink-subtle">
                      클릭하여 앞면으로
                    </span>
                  </div>

                  {activeCard.keywords.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {activeCard.keywords.map((kw) => (
                        <span
                          key={kw}
                          className="rounded-md border border-[#bfe0d4] bg-celadon-soft px-2.5 py-1 text-xs font-bold text-celadon"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}

                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink study-prose">
                    {activeCard.content}
                  </p>

                  {activeCard.imageDataUrl && (
                    <img
                      src={activeCard.imageDataUrl}
                      alt={`${activeCard.title} 참고 이미지`}
                      className="max-h-40 rounded-xl border border-line bg-paper object-contain"
                    />
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-ink-subtle">
                  <span>{activeCard.source ? `출처: ${activeCard.source}` : ''}</span>
                  {sanitizeExternalUrl(activeCard.externalUrl) && (
                    <a
                      href={sanitizeExternalUrl(activeCard.externalUrl) ?? '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 font-semibold text-indigo-brand hover:underline"
                    >
                      참고 링크 <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Deck navigation & quick actions */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              id="btn-flashcard-prev"
              type="button"
              onClick={goPrev}
              disabled={deck.length <= 1}
              className="inline-flex items-center gap-1 rounded-xl border border-line-strong bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:bg-paper-deep transition-colors disabled:opacity-45"
            >
              <ChevronLeft className="h-4 w-4" />
              이전
            </button>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => onToggleReview(activeCard.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  activeCard.needsReview
                    ? 'border-[#ebd5ad] bg-ochre-soft text-ochre'
                    : 'border-line-strong bg-surface text-ink-muted hover:text-ink'
                }`}
              >
                <Star className={`h-3.5 w-3.5 ${activeCard.needsReview ? 'fill-current' : ''}`} />
                {activeCard.needsReview ? '복습 완료(별표 해제)' : '별표 다시 표시'}
              </button>
              <button
                type="button"
                onClick={() => onToggleCompleted(activeCard.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  activeCard.completed
                    ? 'border-[#bfe0d4] bg-celadon-soft text-celadon'
                    : 'border-line-strong bg-surface text-ink-muted hover:text-ink'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {activeCard.completed ? '완료됨' : '학습 완료'}
              </button>
            </div>

            <button
              id="btn-flashcard-next"
              type="button"
              onClick={goNext}
              disabled={deck.length <= 1}
              className="inline-flex items-center gap-1 rounded-xl bg-indigo-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-dark transition-colors disabled:opacity-45"
            >
              다음
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <p className="text-center text-[11px] text-ink-subtle">
            키보드 단축키: ← 이전 · Space 뒤집기 · → 다음
          </p>
        </div>
      )}
    </div>
  )
}
