import { useMemo, useState } from 'react'
import { CheckCircle2, Eye, EyeOff, Star } from 'lucide-react'
import { ERA_MAP, ERAS, MATERIAL_TYPE_STYLES } from '../../constants/eras'
import type { EraId, StudyCard } from '../../types/study'
import { buildClozeSegments } from '../../utils/cloze'

interface ClozeReviewModeProps {
  cards: StudyCard[]
  onToggleCompleted: (id: string) => void
  onToggleReview: (id: string) => void
}

export function ClozeReviewMode({
  cards,
  onToggleCompleted,
  onToggleReview,
}: ClozeReviewModeProps) {
  const [eraFilter, setEraFilter] = useState<EraId | 'all'>('all')
  const [revealedMap, setRevealedMap] = useState<Record<string, boolean>>({})

  const filteredCards = useMemo(
    () =>
      cards
        .filter((card) => (eraFilter === 'all' ? true : card.eraId === eraFilter))
        .sort((a, b) => ERA_MAP[a.eraId].order - ERA_MAP[b.eraId].order),
    [cards, eraFilter]
  )

  const toggleBlank = (key: string) => {
    setRevealedMap((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const revealAll = () => {
    const next: Record<string, boolean> = {}
    for (const card of filteredCards) {
      const { segments, unmatchedKeywords } = buildClozeSegments(card.content, card.keywords)
      for (const seg of segments) {
        if (seg.type === 'blank') next[`${card.id}-b-${seg.index}`] = true
      }
      unmatchedKeywords.forEach((_, idx) => {
        next[`${card.id}-u-${idx}`] = true
      })
    }
    setRevealedMap(next)
  }

  const hideAll = () => {
    setRevealedMap({})
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="복습 시대 필터"
            value={eraFilter}
            onChange={(e) => setEraFilter(e.target.value as EraId | 'all')}
            className="rounded-lg border border-line-strong bg-paper px-3 py-2 text-xs font-semibold text-ink"
          >
            <option value="all">전체 시대 ({cards.length}건)</option>
            {ERAS.map((era) => {
              const count = cards.filter((c) => c.eraId === era.id).length
              return (
                <option key={era.id} value={era.id}>
                  {era.code} {era.name} ({count}건)
                </option>
              )
            })}
          </select>
          <span className="text-xs text-ink-muted">
            가려진 빈칸을 클릭하면 정답 키워드가 열립니다.
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="btn-cloze-reveal-all"
            type="button"
            onClick={revealAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-paper-deep transition-colors"
          >
            <Eye className="h-3.5 w-3.5" />
            모두 보기
          </button>
          <button
            id="btn-cloze-hide-all"
            type="button"
            onClick={hideAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-brand bg-indigo-soft px-3 py-1.5 text-xs font-semibold text-indigo-brand hover:bg-[#dfe9f7] transition-colors"
          >
            <EyeOff className="h-3.5 w-3.5" />
            모두 가리기
          </button>
        </div>
      </div>

      {/* Cloze cards */}
      {filteredCards.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line-strong bg-surface/70 px-6 py-12 text-center text-sm text-ink-muted">
          선택한 시대에 등록된 학습자료가 없습니다.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredCards.map((card) => {
            const era = ERA_MAP[card.eraId]
            const { segments, matchedKeywords, unmatchedKeywords } = buildClozeSegments(
              card.content,
              card.keywords
            )
            const totalBlanks =
              segments.filter((s) => s.type === 'blank').length + unmatchedKeywords.length
            const revealedCount =
              segments.filter(
                (s) => s.type === 'blank' && revealedMap[`${card.id}-b-${s.index}`]
              ).length +
              unmatchedKeywords.filter((_, idx) => revealedMap[`${card.id}-u-${idx}`]).length

            return (
              <article
                key={card.id}
                className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${era.badgeClass}`}
                      >
                        {era.code} {era.name}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${MATERIAL_TYPE_STYLES[card.type]}`}
                      >
                        {card.type}
                      </span>
                      {totalBlanks > 0 && (
                        <span className="tabular-nums rounded-md bg-paper-deep px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                          확인 {revealedCount}/{totalBlanks}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 text-base font-bold text-ink">{card.title}</h3>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleReview(card.id)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        card.needsReview
                          ? 'border-[#ebd5ad] bg-ochre-soft text-ochre'
                          : 'border-line bg-paper text-ink-muted hover:text-ink'
                      }`}
                    >
                      <Star className={`h-3.5 w-3.5 ${card.needsReview ? 'fill-current' : ''}`} />
                      별표
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleCompleted(card.id)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        card.completed
                          ? 'border-[#bfe0d4] bg-celadon-soft text-celadon'
                          : 'border-line bg-paper text-ink-muted hover:text-ink'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {card.completed ? '외움' : '완료'}
                    </button>
                  </div>
                </div>

                {/* Masked text body */}
                <div className="mt-4 whitespace-pre-wrap rounded-xl border border-line bg-paper/75 p-4 text-sm leading-[1.9] text-ink study-prose">
                  {segments.map((seg, idx) => {
                    if (seg.type === 'text') {
                      return <span key={idx}>{seg.value}</span>
                    }
                    const key = `${card.id}-b-${seg.index}`
                    const isOpen = Boolean(revealedMap[key])
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => toggleBlank(key)}
                        aria-expanded={isOpen}
                        title={isOpen ? '클릭하여 다시 가리기' : '클릭하여 정답 보기'}
                        className={`mx-0.5 inline-flex items-center rounded-md border px-2 py-0.5 align-baseline text-[13px] font-bold transition-all ${
                          isOpen
                            ? 'border-[#bfe0d4] bg-celadon-soft text-celadon'
                            : 'border-[#c9daf0] bg-indigo-soft text-indigo-brand hover:bg-[#dce8f8]'
                        }`}
                      >
                        {isOpen ? seg.value : `빈칸 ${seg.index + 1}`}
                      </button>
                    )
                  })}
                </div>

                {unmatchedKeywords.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-ink-subtle">
                      추가 키워드 확인:
                    </span>
                    {unmatchedKeywords.map((kw, idx) => {
                      const key = `${card.id}-u-${idx}`
                      const isOpen = Boolean(revealedMap[key])
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => toggleBlank(key)}
                          className={`rounded-md border px-2 py-0.5 text-xs font-semibold transition-colors ${
                            isOpen
                              ? 'border-[#bfe0d4] bg-celadon-soft text-celadon'
                              : 'border-[#c9daf0] bg-indigo-soft text-indigo-brand'
                          }`}
                        >
                          {isOpen ? kw : '키워드 보기'}
                        </button>
                      )
                    })}
                  </div>
                )}

                {matchedKeywords.length === 0 && unmatchedKeywords.length === 0 && (
                  <p className="mt-3 text-xs text-ink-subtle">
                    이 카드에 등록된 핵심 키워드 태그가 없습니다. 자료실에서 키워드를 추가하면 자동 빈칸 처리됩니다.
                  </p>
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
