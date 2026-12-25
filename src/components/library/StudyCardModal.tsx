import { useEffect, useRef, useState } from 'react'
import { ImagePlus, Plus, Star, Trash2, X } from 'lucide-react'
import { ERAS, MATERIAL_TYPES } from '../../constants/eras'
import type { CardDraft } from '../../hooks/useStudyStore'
import type { EraId, MaterialType, StudyCard } from '../../types/study'
import { compressImageFile, formatBytes } from '../../utils/image'
import { isValidOptionalUrl, sanitizeExternalUrl } from '../../utils/url'

interface StudyCardModalProps {
  open: boolean
  editingCard: StudyCard | null
  defaultEraId?: EraId
  onClose: () => void
  onSave: (draft: CardDraft, editingId: string | null) => void
}

export function StudyCardModal({
  open,
  editingCard,
  defaultEraId = 'prehistoric',
  onClose,
  onSave,
}: StudyCardModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [title, setTitle] = useState('')
  const [eraId, setEraId] = useState<EraId>(defaultEraId)
  const [type, setType] = useState<MaterialType>('핵심요약')
  const [externalUrl, setExternalUrl] = useState('')
  const [source, setSource] = useState('')
  const [keywordInput, setKeywordInput] = useState('')
  const [keywords, setKeywords] = useState<string[]>([])
  const [content, setContent] = useState('')
  const [completed, setCompleted] = useState(false)
  const [needsReview, setNeedsReview] = useState(false)
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null)
  const [imageName, setImageName] = useState<string | null>(null)
  const [imageInfo, setImageInfo] = useState<string>('')
  const [compressing, setCompressing] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    if (editingCard) {
      setTitle(editingCard.title)
      setEraId(editingCard.eraId)
      setType(editingCard.type)
      setExternalUrl(editingCard.externalUrl)
      setSource(editingCard.source)
      setKeywords(editingCard.keywords)
      setContent(editingCard.content)
      setCompleted(editingCard.completed)
      setNeedsReview(editingCard.needsReview)
      setImageDataUrl(editingCard.imageDataUrl)
      setImageName(editingCard.imageName)
      setImageInfo('')
    } else {
      setTitle('')
      setEraId(defaultEraId)
      setType('핵심요약')
      setExternalUrl('')
      setSource('')
      setKeywords([])
      setContent('')
      setCompleted(false)
      setNeedsReview(false)
      setImageDataUrl(null)
      setImageName(null)
      setImageInfo('')
    }
    setKeywordInput('')
    setError('')
  }, [open, editingCard, defaultEraId])

  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null

  const commitKeywordInput = (raw: string) => {
    const parts = raw
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
    if (parts.length === 0) return
    setKeywords((prev) => Array.from(new Set([...prev, ...parts])))
    setKeywordInput('')
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError('')
    setCompressing(true)
    try {
      const result = await compressImageFile(file)
      setImageDataUrl(result.dataUrl)
      setImageName(result.originalName)
      setImageInfo(
        `${result.width}×${result.height} · 압축 후 약 ${formatBytes(result.approxBytes)}`
      )
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '이미지 처리 중 오류가 발생했습니다.'
      )
    } finally {
      setCompressing(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const cleanTitle = title.trim()
    if (!cleanTitle) {
      setError('학습자료 제목을 입력해 주세요.')
      return
    }
    if (!isValidOptionalUrl(externalUrl)) {
      setError('외부 링크 URL은 http:// 또는 https:// 로 시작하는 올바른 주소여야 합니다.')
      return
    }
    if (!content.trim()) {
      setError('본문 메모 내용을 입력해 주세요.')
      return
    }

    const pendingKws = keywordInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
    const finalKeywords = Array.from(new Set([...keywords, ...pendingKws]))

    onSave(
      {
        title: cleanTitle,
        eraId,
        type,
        externalUrl: sanitizeExternalUrl(externalUrl) ?? '',
        source: source.trim(),
        imageDataUrl,
        imageName,
        keywords: finalKeywords,
        content: content.trim(),
        completed,
        needsReview,
      },
      editingCard?.id ?? null
    )
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c222b]/45 p-3 backdrop-blur-[2px] sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="card-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-pop flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-modal)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
          <h2 id="card-modal-title" className="text-base font-bold text-ink">
            {editingCard ? '학습자료 수정' : '새 학습자료 추가'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-paper-deep hover:text-ink transition-colors"
            aria-label="창 닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
            {error && (
              <p className="rounded-lg border border-[#edc8c4] bg-vermilion-soft px-3.5 py-2.5 text-xs font-medium text-vermilion">
                {error}
              </p>
            )}

            <div>
              <label htmlFor="card-title-input" className="block text-xs font-bold text-ink">
                제목 <span className="text-vermilion">*</span>
              </label>
              <input
                id="card-title-input"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="예: 고려 광종 vs 성종 제도 비교"
                className="mt-1.5 w-full rounded-lg border border-line-strong bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-subtle"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="card-era-select" className="block text-xs font-bold text-ink">
                  시대 <span className="text-vermilion">*</span>
                </label>
                <select
                  id="card-era-select"
                  value={eraId}
                  onChange={(e) => setEraId(e.target.value as EraId)}
                  className="mt-1.5 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink"
                >
                  {ERAS.map((era) => (
                    <option key={era.id} value={era.id}>
                      {era.code}. {era.name} ({era.period})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="card-type-select" className="block text-xs font-bold text-ink">
                  자료 유형 <span className="text-vermilion">*</span>
                </label>
                <select
                  id="card-type-select"
                  value={type}
                  onChange={(e) => setType(e.target.value as MaterialType)}
                  className="mt-1.5 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink"
                >
                  {MATERIAL_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="card-source-input" className="block text-xs font-bold text-ink">
                  출처 메모 (권장)
                </label>
                <input
                  id="card-source-input"
                  type="text"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  placeholder="예: 제80회 기출 14번, 교재 p.42"
                  className="mt-1.5 w-full rounded-lg border border-line-strong bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-subtle"
                />
              </div>
              <div>
                <label htmlFor="card-url-input" className="block text-xs font-bold text-ink">
                  외부 링크 URL (선택)
                </label>
                <input
                  id="card-url-input"
                  type="url"
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  placeholder="https://notebooklm.google.com/..."
                  className="mt-1.5 w-full rounded-lg border border-line-strong bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-subtle"
                />
              </div>
            </div>

            {/* Keywords */}
            <div>
              <label htmlFor="card-keyword-input" className="block text-xs font-bold text-ink">
                핵심 키워드 태그
              </label>
              <p className="mt-0.5 text-[11px] text-ink-subtle">
                본문에 포함된 단어와 정확히 일치시키면 &lsquo;키워드 가리기&rsquo; 복습에서 자동으로 빈칸 처리됩니다.
              </p>
              <div className="mt-1.5 flex gap-2">
                <input
                  id="card-keyword-input"
                  type="text"
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ',') {
                      e.preventDefault()
                      commitKeywordInput(keywordInput)
                    }
                  }}
                  placeholder="키워드 입력 후 Enter 또는 쉼표 (예: 노비안검법, 과거제)"
                  className="min-w-0 flex-1 rounded-lg border border-line-strong bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-subtle"
                />
                <button
                  type="button"
                  onClick={() => commitKeywordInput(keywordInput)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-line-strong bg-paper px-3 py-2 text-xs font-semibold text-ink hover:bg-paper-deep transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  추가
                </button>
              </div>
              {keywords.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {keywords.map((kw) => (
                    <span
                      key={kw}
                      className="inline-flex items-center gap-1 rounded-md border border-[#c9daf0] bg-indigo-soft px-2 py-0.5 text-xs font-medium text-indigo-brand"
                    >
                      #{kw}
                      <button
                        type="button"
                        onClick={() => setKeywords((prev) => prev.filter((item) => item !== kw))}
                        className="rounded-full p-0.5 hover:bg-white/60"
                        aria-label={`${kw} 태그 삭제`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Content */}
            <div>
              <label htmlFor="card-content-input" className="block text-xs font-bold text-ink">
                본문 메모 <span className="text-vermilion">*</span>
              </label>
              <textarea
                id="card-content-input"
                rows={5}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="핵심 사건의 인과관계, 비교 포인트, 기출 사료 단서 등을 정리해 주세요."
                className="mt-1.5 w-full rounded-lg border border-line-strong bg-surface px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-ink-subtle"
              />
            </div>

            {/* Image upload */}
            <div>
              <span className="block text-xs font-bold text-ink">
                이미지 첨부 (마인드맵 PNG · 문화재 사진 · 슬라이드 캡처)
              </span>
              <input
                ref={fileInputRef}
                id="card-image-input"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleImageUpload}
                className="hidden"
              />

              {imageDataUrl ? (
                <div className="mt-2 overflow-hidden rounded-xl border border-line bg-paper">
                  <img
                    src={imageDataUrl}
                    alt="업로드 미리보기"
                    className="max-h-56 w-full object-contain bg-white"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3 py-2 text-xs text-ink-muted">
                    <span className="truncate">
                      {imageName ?? '첨부 이미지'} {imageInfo && `(${imageInfo})`}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="font-medium text-indigo-brand hover:underline"
                      >
                        변경
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setImageDataUrl(null)
                          setImageName(null)
                          setImageInfo('')
                        }}
                        className="inline-flex items-center gap-1 font-medium text-vermilion hover:underline"
                      >
                        <Trash2 className="h-3 w-3" />
                        제거
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={compressing}
                  className="mt-1.5 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line-strong bg-paper/70 px-4 py-5 text-xs font-medium text-ink-muted hover:border-indigo-brand hover:bg-indigo-soft/40 hover:text-indigo-brand transition-colors disabled:opacity-60"
                >
                  <ImagePlus className="h-4.5 w-4.5" />
                  {compressing
                    ? '이미지 자동 압축 처리 중...'
                    : 'PNG / JPG / WebP / GIF 파일 선택 (최대 1280px 자동 압축)'}
                </button>
              )}
            </div>

            {/* Status toggles */}
            <div className="flex flex-wrap gap-3 pt-1">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-paper px-3 py-2 text-xs font-semibold text-ink">
                <input
                  type="checkbox"
                  checked={completed}
                  onChange={(e) => setCompleted(e.target.checked)}
                  className="h-4 w-4 accent-[#1f6a52]"
                />
                학습 완료 표시
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-paper px-3 py-2 text-xs font-semibold text-ink">
                <input
                  type="checkbox"
                  checked={needsReview}
                  onChange={(e) => setNeedsReview(e.target.checked)}
                  className="h-4 w-4 accent-[#a86411]"
                />
                <Star className={`h-3.5 w-3.5 ${needsReview ? 'fill-ochre text-ochre' : 'text-ink-subtle'}`} />
                복습 필요 별표 (집중 복습 탭 노출)
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-line bg-paper/60 px-5 py-3.5 sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-paper-deep transition-colors"
            >
              취소
            </button>
            <button
              id="btn-save-study-card"
              type="submit"
              disabled={compressing}
              className="rounded-lg bg-indigo-brand px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-dark transition-colors disabled:opacity-60"
            >
              {editingCard ? '수정 저장' : '자료 추가'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
