import { useEffect, useState } from 'react'
import {
  CheckCircle2,
  Circle,
  CloudCheck,
  ExternalLink,
  Pencil,
  Star,
  Trash2,
  X,
  ZoomIn,
} from 'lucide-react'
import { ERA_MAP, MATERIAL_TYPE_STYLES } from '../../constants/eras'
import type { StudyCard } from '../../types/study'
import { formatShortDateTime } from '../../utils/date'
import { getDisplayHost, sanitizeExternalUrl } from '../../utils/url'

interface StudyDetailModalProps {
  card: StudyCard | null
  onClose: () => void
  onEdit: (card: StudyCard) => void
  onDelete: (card: StudyCard) => void
  onToggleCompleted: (id: string) => void
  onToggleReview: (id: string) => void
  onToggleUploaded: (id: string) => void
}

export function StudyDetailModal({
  card,
  onClose,
  onEdit,
  onDelete,
  onToggleCompleted,
  onToggleReview,
  onToggleUploaded,
}: StudyDetailModalProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false)

  useEffect(() => {
    setLightboxOpen(false)
  }, [card?.id])

  useEffect(() => {
    if (!card) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxOpen) setLightboxOpen(false)
        else onClose()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [card, lightboxOpen, onClose])

  if (!card) return null

  const era = ERA_MAP[card.eraId]
  const safeUrl = sanitizeExternalUrl(card.externalUrl)

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c222b]/45 p-3 backdrop-blur-[2px] sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-modal-title"
        onClick={onClose}
      >
        <div
          className="animate-modal-pop flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-modal)]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
            <div className="min-w-0 flex-1">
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
              </div>
              <h2
                id="detail-modal-title"
                className="mt-2 text-lg font-bold leading-snug text-ink study-prose"
              >
                {card.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-ink-muted hover:bg-paper-deep hover:text-ink transition-colors"
              aria-label="상세 보기 닫기"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
            {/* Attached image with zoom trigger */}
            {card.imageDataUrl && (
              <div className="overflow-hidden rounded-xl border border-line bg-paper">
                <button
                  id="btn-open-image-lightbox"
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="group relative block w-full bg-white text-left"
                >
                  <img
                    src={card.imageDataUrl}
                    alt={`${card.title} 첨부 이미지`}
                    className="max-h-72 w-full object-contain"
                  />
                  <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#1c222b]/75 px-3 py-1.5 text-xs font-medium text-white group-hover:bg-[#1c222b] transition-colors">
                    <ZoomIn className="h-3.5 w-3.5" />
                    이미지 크게 보기
                  </span>
                </button>
                {card.imageName && (
                  <p className="border-t border-line px-3 py-1.5 text-[11px] text-ink-subtle">
                    첨부 파일: {card.imageName}
                  </p>
                )}
              </div>
            )}

            {/* Quick status controls */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onToggleCompleted(card.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  card.completed
                    ? 'border-[#bfe0d4] bg-celadon-soft text-celadon'
                    : 'border-line-strong bg-surface text-ink-muted hover:bg-paper-deep'
                }`}
              >
                {card.completed ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <Circle className="h-3.5 w-3.5" />
                )}
                {card.completed ? '학습 완료됨' : '학습 완료로 표시'}
              </button>
              <button
                type="button"
                onClick={() => onToggleReview(card.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  card.needsReview
                    ? 'border-[#ebd5ad] bg-ochre-soft text-ochre'
                    : 'border-line-strong bg-surface text-ink-muted hover:bg-paper-deep'
                }`}
              >
                <Star className={`h-3.5 w-3.5 ${card.needsReview ? 'fill-current' : ''}`} />
                {card.needsReview ? '복습 필요 표시됨' : '복습 필요 별표'}
              </button>
              <button
                type="button"
                onClick={() => onToggleUploaded(card.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  card.notebookLmUploaded
                    ? 'border-[#c9daf0] bg-indigo-soft text-indigo-brand'
                    : 'border-line-strong bg-surface text-ink-muted hover:bg-paper-deep'
                }`}
              >
                <CloudCheck className="h-3.5 w-3.5" />
                {card.notebookLmUploaded ? '노트북LM 업로드됨' : 'LM 업로드 표시'}
              </button>
            </div>

            {/* Body note */}
            <div className="rounded-xl border border-line bg-paper/75 p-4">
              <h3 className="text-xs font-bold text-ink-muted">본문 메모</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink study-prose">
                {card.content}
              </p>
            </div>

            {/* Keywords */}
            {card.keywords.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-ink-muted">핵심 키워드</h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {card.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-md border border-line bg-paper px-2.5 py-1 text-xs font-medium text-ink"
                    >
                      #{kw}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Metadata */}
            <div className="space-y-1.5 border-t border-line pt-4 text-xs text-ink-muted">
              {card.source && (
                <p>
                  <strong className="font-semibold text-ink">출처:</strong> {card.source}
                </p>
              )}
              {safeUrl && (
                <p className="flex flex-wrap items-center gap-1.5">
                  <strong className="font-semibold text-ink">참고 링크:</strong>
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-indigo-brand hover:underline"
                  >
                    {getDisplayHost(safeUrl)}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </p>
              )}
              {card.notebookLmUploaded && card.notebookLmUploadedAt && (
                <p className="tabular-nums">
                  <strong className="font-semibold text-ink">노트북LM 내보내기 일시:</strong>{' '}
                  {formatShortDateTime(card.notebookLmUploadedAt)}
                </p>
              )}
              <p className="tabular-nums text-ink-subtle">
                최종 수정: {formatShortDateTime(card.updatedAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-line bg-paper/60 px-5 py-3.5 sm:px-6">
            <button
              type="button"
              onClick={() => onDelete(card)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#edc8c4] bg-surface px-3.5 py-2 text-xs font-semibold text-vermilion hover:bg-vermilion-soft transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              삭제
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-line-strong bg-surface px-4 py-2 text-xs font-medium text-ink hover:bg-paper-deep transition-colors"
              >
                닫기
              </button>
              <button
                type="button"
                onClick={() => onEdit(card)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-brand px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-dark transition-colors"
              >
                <Pencil className="h-3.5 w-3.5" />
                수정
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Image Lightbox */}
      {lightboxOpen && card.imageDataUrl && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#12161c]/90 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="이미지 확대 보기"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/25 transition-colors"
            aria-label="확대 보기 닫기"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={card.imageDataUrl}
            alt={`${card.title} 확대 이미지`}
            className="max-h-[90vh] max-w-[94vw] rounded-lg object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  )
}
