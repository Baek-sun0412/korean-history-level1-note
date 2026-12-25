import {
  CheckCircle2,
  Circle,
  CloudCheck,
  ExternalLink,
  Image as ImageIcon,
  Pencil,
  Star,
  Trash2,
} from 'lucide-react'
import { ERA_MAP, MATERIAL_TYPE_STYLES } from '../../constants/eras'
import type { StudyCard } from '../../types/study'
import { sanitizeExternalUrl } from '../../utils/url'

interface StudyCardItemProps {
  card: StudyCard
  onOpenDetail: (card: StudyCard) => void
  onEdit: (card: StudyCard) => void
  onDelete: (card: StudyCard) => void
  onToggleCompleted: (id: string) => void
  onToggleReview: (id: string) => void
  onToggleUploaded: (id: string) => void
}

export function StudyCardItem({
  card,
  onOpenDetail,
  onEdit,
  onDelete,
  onToggleCompleted,
  onToggleReview,
  onToggleUploaded,
}: StudyCardItemProps) {
  const era = ERA_MAP[card.eraId]
  const safeUrl = sanitizeExternalUrl(card.externalUrl)

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)] hover:border-line-strong hover:shadow-[var(--shadow-card-hover)] transition-all">
      {/* Clickable card body */}
      <button
        type="button"
        onClick={() => onOpenDetail(card)}
        className="flex flex-1 flex-col text-left focus-visible:outline-offset-[-2px]"
      >
        {card.imageDataUrl && (
          <div className="relative h-36 w-full overflow-hidden border-b border-line bg-paper-deep">
            <img
              src={card.imageDataUrl}
              alt={`${card.title} 첨부 이미지`}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
            <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md bg-[#1c222b]/70 px-2 py-0.5 text-[11px] font-medium text-white">
              <ImageIcon className="h-3 w-3" />
              확대 보기
            </span>
          </div>
        )}

        <div className="flex flex-1 flex-col p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${era.badgeClass}`}
            >
              {era.code} {era.shortName}
            </span>
            <span
              className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${MATERIAL_TYPE_STYLES[card.type]}`}
            >
              {card.type}
            </span>
          </div>

          <h3 className="mt-2.5 text-[15px] font-bold leading-snug text-ink group-hover:text-indigo-brand transition-colors study-prose">
            {card.title}
          </h3>

          <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-ink-muted study-prose">
            {card.content}
          </p>

          {card.keywords.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {card.keywords.slice(0, 5).map((kw) => (
                <span
                  key={kw}
                  className="rounded-md bg-paper-deep px-2 py-0.5 text-[11px] font-medium text-ink-muted"
                >
                  #{kw}
                </span>
              ))}
              {card.keywords.length > 5 && (
                <span className="tabular-nums rounded-md bg-paper px-1.5 py-0.5 text-[11px] text-ink-subtle">
                  +{card.keywords.length - 5}
                </span>
              )}
            </div>
          )}

          {card.source && (
            <p className="mt-auto pt-3 text-[11px] text-ink-subtle truncate">
              출처: {card.source}
            </p>
          )}
        </div>
      </button>

      {/* Card footer actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-paper/55 px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleCompleted(card.id)}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
              card.completed
                ? 'bg-celadon-soft text-celadon'
                : 'text-ink-muted hover:bg-paper-deep hover:text-ink'
            }`}
            title={card.completed ? '학습 완료 취소' : '학습 완료 표시'}
          >
            {card.completed ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <Circle className="h-3.5 w-3.5" />
            )}
            {card.completed ? '완료' : '미완료'}
          </button>

          <button
            type="button"
            onClick={() => onToggleReview(card.id)}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
              card.needsReview
                ? 'bg-ochre-soft text-ochre'
                : 'text-ink-muted hover:bg-paper-deep hover:text-ink'
            }`}
            title={card.needsReview ? '복습 필요 해제' : '복습 필요 별표 표시'}
          >
            <Star className={`h-3.5 w-3.5 ${card.needsReview ? 'fill-current' : ''}`} />
            {card.needsReview ? '복습' : '별표'}
          </button>

          <button
            type="button"
            onClick={() => onToggleUploaded(card.id)}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
              card.notebookLmUploaded
                ? 'bg-indigo-soft text-indigo-brand'
                : 'text-ink-subtle hover:bg-paper-deep hover:text-ink-muted'
            }`}
            title={
              card.notebookLmUploaded
                ? '노트북LM 업로드됨 (클릭 시 해제)'
                : '노트북LM 업로드 완료로 수동 표시'
            }
          >
            <CloudCheck className="h-3.5 w-3.5" />
            {card.notebookLmUploaded ? '업로드됨' : 'LM'}
          </button>
        </div>

        <div className="flex items-center gap-0.5">
          {safeUrl && (
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md p-1.5 text-ink-subtle hover:bg-paper-deep hover:text-indigo-brand transition-colors"
              aria-label="외부 링크 열기"
              title="외부 참고 링크 새 탭 열기"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          <button
            type="button"
            onClick={() => onEdit(card)}
            className="rounded-md p-1.5 text-ink-subtle hover:bg-paper-deep hover:text-ink transition-colors"
            aria-label={`${card.title} 수정`}
            title="수정"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(card)}
            className="rounded-md p-1.5 text-ink-subtle hover:bg-vermilion-soft hover:text-vermilion transition-colors"
            aria-label={`${card.title} 삭제`}
            title="삭제"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  )
}
