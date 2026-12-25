import { ArrowUpRight, ExternalLink } from 'lucide-react'
import { ERA_WEIGHT_SOURCE_URL, ERAS } from '../../constants/eras'
import type { EraId, StudyCard } from '../../types/study'

interface EraProgressGridProps {
  cards: StudyCard[]
  onSelectEra: (eraId: EraId) => void
}

export function EraProgressGrid({ cards, onSelectEra }: EraProgressGridProps) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-ink">7대 시대별 학습 현황</h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            각 시대를 클릭하면 자료실이 해당 시대로 자동 필터링됩니다.
          </p>
        </div>
        <a
          href={ERA_WEIGHT_SOURCE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-subtle hover:text-indigo-brand hover:underline"
        >
          참고 비중 출처: 최근 10회 분석(비공식)
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {ERAS.map((era) => {
          const eraCards = cards.filter((c) => c.eraId === era.id)
          const doneCount = eraCards.filter((c) => c.completed).length
          const reviewCount = eraCards.filter(
            (c) => c.type === '기출오답' || c.needsReview
          ).length
          const pct =
            eraCards.length === 0 ? 0 : Math.round((doneCount / eraCards.length) * 100)

          return (
            <button
              key={era.id}
              id={`era-progress-${era.id}`}
              type="button"
              onClick={() => onSelectEra(era.id)}
              className="group flex flex-col justify-between rounded-xl border border-line bg-paper/70 p-4 text-left hover:border-line-strong hover:bg-surface hover:shadow-[var(--shadow-card-hover)] transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="tabular-nums text-[11px] font-bold text-ink-subtle">
                    {era.code} · {era.weightNote}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-ink-subtle opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-brand group-hover:opacity-100" />
                </div>
                <h3 className="mt-1 text-sm font-bold text-ink">{era.name}</h3>
                <p className="mt-0.5 text-[11px] text-ink-subtle">{era.period}</p>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="tabular-nums font-medium text-ink-muted">
                    자료 {eraCards.length}건 · 완료 {doneCount}건
                  </span>
                  <span className="tabular-nums font-bold text-ink">{pct}%</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper-deep">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${era.barClass}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                {reviewCount > 0 && (
                  <p className="mt-2 tabular-nums text-[11px] font-medium text-vermilion">
                    복습 필요·오답 {reviewCount}건
                  </p>
                )}
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
