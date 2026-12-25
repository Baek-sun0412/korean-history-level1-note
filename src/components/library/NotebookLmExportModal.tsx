import { useEffect, useMemo, useState } from 'react'
import {
  Bookmark,
  Check,
  CloudCheck,
  Copy,
  Download,
  ExternalLink,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react'
import {
  COMIC_PROMPT_TEMPLATE,
  ERA_MAP,
  ERAS,
  NOTEBOOK_GROUPS,
  NOTEBOOK_LM_HOME_URL,
  SLIDE_PROMPT_TEMPLATE,
  VIDEO_PROMPT_TEMPLATE,
} from '../../constants/eras'
import type {
  EraId,
  ExportFileExtension,
  ExportTypeFilter,
  NotebookGroupId,
  NotebookLmLinks,
  StudyCard,
} from '../../types/study'
import {
  buildExportFileName,
  buildNotebookLmMarkdown,
  copyTextToClipboard,
  downloadTextFile,
  filterCardsForExport,
} from '../../utils/notebooklm'
import { isValidOptionalUrl, sanitizeExternalUrl } from '../../utils/url'

interface NotebookLmExportModalProps {
  open: boolean
  cards: StudyCard[]
  notebookLmLinks: NotebookLmLinks
  onClose: () => void
  onMarkUploaded: (ids: string[]) => void
  onSaveGroupLink: (groupId: NotebookGroupId, url: string) => void
  onSaveEraLink: (eraId: EraId, url: string) => void
  onNotify: (message: string, tone: 'success' | 'error' | 'info') => void
}

const TYPE_FILTERS: ExportTypeFilter[] = ['전체', '핵심요약만', '기출오답만']

export function NotebookLmExportModal({
  open,
  cards,
  notebookLmLinks,
  onClose,
  onMarkUploaded,
  onSaveGroupLink,
  onSaveEraLink,
  onNotify,
}: NotebookLmExportModalProps) {
  const [typeFilter, setTypeFilter] = useState<ExportTypeFilter>('전체')
  const [extension, setExtension] = useState<ExportFileExtension>('md')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [previewText, setPreviewText] = useState('')
  const [isManuallyEdited, setIsManuallyEdited] = useState(false)
  const [showBookmarks, setShowBookmarks] = useState(false)
  const [copiedPromptKind, setCopiedPromptKind] = useState<'slide' | 'comic' | 'video' | null>(null)
  const [groupDrafts, setGroupDrafts] = useState<Record<NotebookGroupId, string>>(
    notebookLmLinks.groups
  )
  const [eraDrafts, setEraDrafts] = useState<Record<EraId, string>>(
    notebookLmLinks.eras
  )

  const visibleCards = useMemo(
    () => filterCardsForExport(cards, typeFilter),
    [cards, typeFilter]
  )

  const selectedVisibleCards = useMemo(
    () => visibleCards.filter((card) => selectedIds.has(card.id)),
    [visibleCards, selectedIds]
  )

  const generatedFileName = useMemo(
    () => buildExportFileName(selectedVisibleCards, typeFilter, extension),
    [selectedVisibleCards, typeFilter, extension]
  )

  const autoMarkdown = useMemo(
    () => buildNotebookLmMarkdown(selectedVisibleCards),
    [selectedVisibleCards]
  )

  // Initialize selection when modal opens
  useEffect(() => {
    if (!open) return
    setTypeFilter('전체')
    setExtension('md')
    setSelectedIds(new Set(cards.map((c) => c.id)))
    setIsManuallyEdited(false)
    setGroupDrafts(notebookLmLinks.groups)
    setEraDrafts(notebookLmLinks.eras)
    setCopiedPromptKind(null)
  }, [open])

  // Keep preview synced unless user manually edited it
  useEffect(() => {
    if (!open || isManuallyEdited) return
    setPreviewText(autoMarkdown)
  }, [open, autoMarkdown, isManuallyEdited])

  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null

  const cardsByEra = ERAS.map((era) => ({
    era,
    cards: visibleCards.filter((c) => c.eraId === era.id),
  })).filter((group) => group.cards.length > 0)

  const toggleCard = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleEraGroup = (eraCards: StudyCard[]) => {
    const allSelected = eraCards.every((c) => selectedIds.has(c.id))
    setSelectedIds((prev) => {
      const next = new Set(prev)
      for (const card of eraCards) {
        if (allSelected) next.delete(card.id)
        else next.add(card.id)
      }
      return next
    })
  }

  const selectAllVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      for (const card of visibleCards) next.add(card.id)
      return next
    })
  }

  const deselectAllVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      for (const card of visibleCards) next.delete(card.id)
      return next
    })
  }

  const selectedEraIds = Array.from(
    new Set(selectedVisibleCards.map((c) => c.eraId))
  )
  const targetNotebookUrl = (() => {
    if (typeFilter === '기출오답만' && sanitizeExternalUrl(notebookLmLinks.groups.wrong)) {
      return sanitizeExternalUrl(notebookLmLinks.groups.wrong) || NOTEBOOK_LM_HOME_URL
    }
    if (selectedEraIds.length === 1) {
      const eraUrl = sanitizeExternalUrl(notebookLmLinks.eras[selectedEraIds[0]])
      if (eraUrl) return eraUrl
      const groupId = ERA_MAP[selectedEraIds[0]].notebookGroup
      const groupUrl = sanitizeExternalUrl(notebookLmLinks.groups[groupId])
      if (groupUrl) return groupUrl
    }
    return NOTEBOOK_LM_HOME_URL
  })()

  const handleDownload = () => {
    if (selectedVisibleCards.length === 0 || !previewText.trim()) {
      onNotify('내보낼 학습 카드를 1개 이상 선택해 주세요.', 'error')
      return
    }
    downloadTextFile(previewText, generatedFileName, extension)
    onMarkUploaded(selectedVisibleCards.map((c) => c.id))
    onNotify(
      `${generatedFileName} 파일을 저장하고 선택 카드 ${selectedVisibleCards.length}건에 '업로드됨' 배지를 표시했습니다.`,
      'success'
    )
  }

  const handleCopyText = async () => {
    if (selectedVisibleCards.length === 0 || !previewText.trim()) {
      onNotify('복사할 학습 카드를 1개 이상 선택해 주세요.', 'error')
      return
    }
    const ok = await copyTextToClipboard(previewText)
    if (ok) {
      onMarkUploaded(selectedVisibleCards.map((c) => c.id))
      onNotify(
        `클립보드에 복사했습니다! 노트북LM '복사한 텍스트'에 붙여넣으세요. (${selectedVisibleCards.length}건 업로드됨 표시)`,
        'success'
      )
    } else {
      onNotify('클립보드 복사에 실패했습니다. 미리보기 창에서 직접 복사해 주세요.', 'error')
    }
  }

  const handleCopyPrompt = async (kind: 'slide' | 'comic' | 'video') => {
    const eraLabel =
      selectedEraIds.length === 1
        ? ERA_MAP[selectedEraIds[0]].name
        : '조선 후기'
    const template =
      kind === 'slide'
        ? SLIDE_PROMPT_TEMPLATE
        : kind === 'comic'
          ? COMIC_PROMPT_TEMPLATE
          : VIDEO_PROMPT_TEMPLATE
    const label =
      kind === 'slide' ? '슬라이드 덱' : kind === 'comic' ? '만화(코믹)' : '동영상 개요'
    const prompt = template.replace('[시대명]', eraLabel)
    const ok = await copyTextToClipboard(prompt)
    if (ok) {
      setCopiedPromptKind(kind)
      setTimeout(() => setCopiedPromptKind((prev) => (prev === kind ? null : prev)), 2000)
      onNotify(`'${eraLabel}' 기준 ${label} 제작 프롬프트를 복사했습니다.`, 'info')
    } else {
      onNotify('프롬프트 복사에 실패했습니다.', 'error')
    }
  }

  const handleSaveGroupDraft = (groupId: NotebookGroupId) => {
    const raw = groupDrafts[groupId] ?? ''
    if (!isValidOptionalUrl(raw)) {
      onNotify('올바른 https:// 또는 http:// 주소를 입력해 주세요.', 'error')
      return
    }
    onSaveGroupLink(groupId, sanitizeExternalUrl(raw) ?? '')
    onNotify('권장 노트북 주소를 저장했습니다.', 'success')
  }

  const handleSaveEraDraft = (eraId: EraId) => {
    const raw = eraDrafts[eraId] ?? ''
    if (!isValidOptionalUrl(raw)) {
      onNotify('올바른 https:// 또는 http:// 주소를 입력해 주세요.', 'error')
      return
    }
    onSaveEraLink(eraId, sanitizeExternalUrl(raw) ?? '')
    onNotify(`${ERA_MAP[eraId].name} 노트북 주소를 저장했습니다.`, 'success')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c222b]/45 p-2.5 backdrop-blur-[2px] sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notebooklm-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-pop flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-modal)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="notebooklm-modal-title" className="text-base font-bold text-ink">
                노트북LM(Gemini Notebook) 소스 내보내기
              </h2>
              <span className="rounded-md bg-indigo-soft px-2 py-0.5 text-[11px] font-semibold text-indigo-brand">
                마인드맵 · 슬라이드 최적화
              </span>
            </div>
            <p className="mt-0.5 text-xs text-ink-muted">
              선택한 학습 카드를 계층형 Markdown으로 병합해 바로 업로드하고 상태를 기록합니다.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowBookmarks((prev) => !prev)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                showBookmarks
                  ? 'border-indigo-brand bg-indigo-soft text-indigo-brand'
                  : 'border-line-strong bg-paper text-ink-muted hover:text-ink'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              노트북 연결
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-ink-muted hover:bg-paper-deep hover:text-ink transition-colors"
              aria-label="창 닫기"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Optional Notebook URL Bookmarks Drawer */}
        {showBookmarks && (
          <div className="border-b border-line bg-paper px-5 py-4 sm:px-6 max-h-60 overflow-y-auto space-y-4">
            <div>
              <h3 className="text-xs font-bold text-ink">
                권장 3-노트북 즐겨찾기 (시대 혼동 최소화)
              </h3>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {NOTEBOOK_GROUPS.map((group) => {
                  const savedUrl = sanitizeExternalUrl(notebookLmLinks.groups[group.id])
                  return (
                    <div
                      key={group.id}
                      className="rounded-xl border border-line bg-surface p-2.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-ink">{group.label}</span>
                        {savedUrl && (
                          <a
                            href={savedUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-indigo-brand hover:underline"
                          >
                            이동 <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                      <p className="text-[11px] text-ink-subtle">{group.subtitle}</p>
                      <div className="flex gap-1">
                        <input
                          type="url"
                          value={groupDrafts[group.id]}
                          onChange={(e) =>
                            setGroupDrafts((prev) => ({
                              ...prev,
                              [group.id]: e.target.value,
                            }))
                          }
                          placeholder="https://notebooklm.google.com/..."
                          className="min-w-0 flex-1 rounded-md border border-line px-2 py-1 text-[11px] text-ink"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveGroupDraft(group.id)}
                          className="rounded-md bg-paper-deep px-2 py-1 text-[11px] font-semibold text-ink hover:bg-line"
                        >
                          저장
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold text-ink">시대별 개별 노트북LM 주소 (선택)</h3>
              <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {ERAS.map((era) => {
                  const saved = sanitizeExternalUrl(notebookLmLinks.eras[era.id])
                  return (
                    <div key={era.id} className="flex items-center gap-1.5">
                      <span className="w-20 shrink-0 truncate text-[11px] font-semibold text-ink-muted">
                        {era.code} {era.shortName}
                      </span>
                      <input
                        type="url"
                        value={eraDrafts[era.id]}
                        onChange={(e) =>
                          setEraDrafts((prev) => ({
                            ...prev,
                            [era.id]: e.target.value,
                          }))
                        }
                        placeholder="URL 입력"
                        className="min-w-0 flex-1 rounded-md border border-line bg-surface px-2 py-1 text-[11px] text-ink"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveEraDraft(era.id)}
                        className="shrink-0 rounded-md border border-line bg-surface px-2 py-1 text-[11px] font-semibold text-ink hover:bg-paper-deep"
                      >
                        저장
                      </button>
                      {saved && (
                        <a
                          href={saved}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 text-indigo-brand hover:opacity-80"
                          aria-label={`${era.name} 노트북 열기`}
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* Main 2-column content */}
        <div className="grid min-h-0 flex-1 gap-0 overflow-hidden lg:grid-cols-[0.95fr_1.25fr]">
          {/* Left: Era & card selector */}
          <div className="flex min-h-0 flex-col border-b border-line lg:border-b-0 lg:border-r">
            <div className="border-b border-line bg-paper/70 px-4 py-3 space-y-2.5 sm:px-5">
              {/* Type filter */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-1" role="group" aria-label="자료 유형 필터">
                  {TYPE_FILTERS.map((tf) => (
                    <button
                      key={tf}
                      id={`export-type-${tf}`}
                      type="button"
                      onClick={() => setTypeFilter(tf)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        typeFilter === tf
                          ? 'bg-indigo-brand text-white'
                          : 'bg-surface text-ink-muted border border-line hover:text-ink'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={selectAllVisible}
                    className="font-semibold text-indigo-brand hover:underline"
                  >
                    전체 선택
                  </button>
                  <span className="text-line-strong">|</span>
                  <button
                    type="button"
                    onClick={deselectAllVisible}
                    className="font-medium text-ink-muted hover:text-ink"
                  >
                    해제
                  </button>
                </div>
              </div>
              <p className="tabular-nums text-[11px] text-ink-muted">
                선택됨 <strong className="font-bold text-ink">{selectedVisibleCards.length}</strong> /
                표시 {visibleCards.length}건
              </p>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3 sm:px-5">
              {cardsByEra.length === 0 ? (
                <p className="py-10 text-center text-xs text-ink-subtle">
                  해당 유형 필터에 맞는 학습자료가 없습니다.
                </p>
              ) : (
                cardsByEra.map(({ era, cards: eraCards }) => {
                  const selectedInEra = eraCards.filter((c) => selectedIds.has(c.id)).length
                  const allInEra = selectedInEra === eraCards.length
                  const partialInEra = selectedInEra > 0 && !allInEra

                  return (
                    <div
                      key={era.id}
                      className="overflow-hidden rounded-xl border border-line bg-surface"
                    >
                      <label className="flex cursor-pointer items-center justify-between gap-2 bg-paper/75 px-3 py-2 text-xs font-bold text-ink hover:bg-paper-deep/60">
                        <span className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={allInEra}
                            ref={(el) => {
                              if (el) el.indeterminate = partialInEra
                            }}
                            onChange={() => toggleEraGroup(eraCards)}
                            className="h-4 w-4 accent-[#1d4e89]"
                          />
                          <span>
                            {era.code} {era.name}
                          </span>
                        </span>
                        <span className="tabular-nums text-[11px] font-medium text-ink-subtle">
                          {selectedInEra}/{eraCards.length}
                        </span>
                      </label>
                      <ul className="divide-y divide-line">
                        {eraCards.map((card) => (
                          <li key={card.id}>
                            <label className="flex cursor-pointer items-start gap-2.5 px-3 py-2.5 hover:bg-paper/40">
                              <input
                                type="checkbox"
                                checked={selectedIds.has(card.id)}
                                onChange={() => toggleCard(card.id)}
                                className="mt-0.5 h-4 w-4 shrink-0 accent-[#1d4e89]"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold leading-snug text-ink study-prose">
                                  {card.title}
                                </p>
                                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-ink-subtle">
                                  <span>{card.type}</span>
                                  {card.notebookLmUploaded && (
                                    <span className="inline-flex items-center gap-0.5 rounded bg-indigo-soft px-1.5 py-0.5 text-[10px] font-semibold text-indigo-brand">
                                      <CloudCheck className="h-3 w-3" />
                                      업로드됨
                                    </span>
                                  )}
                                </div>
                              </div>
                            </label>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )
                })
              )}
            </div>
          </div>

          {/* Right: Preview editor */}
          <div className="flex min-h-0 flex-col bg-paper/40">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-ink-subtle">자동 생성 파일명</p>
                <p
                  id="export-generated-filename"
                  className="truncate font-mono text-xs font-bold text-ink"
                >
                  {generatedFileName}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  aria-label="파일 확장자"
                  value={extension}
                  onChange={(e) => setExtension(e.target.value as ExportFileExtension)}
                  className="rounded-lg border border-line-strong bg-surface px-2 py-1.5 text-xs font-semibold text-ink"
                >
                  <option value="md">.md (권장)</option>
                  <option value="txt">.txt</option>
                </select>
                {isManuallyEdited && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsManuallyEdited(false)
                      setPreviewText(autoMarkdown)
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-line-strong bg-surface px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-paper-deep"
                    title="선택한 카드 기준으로 다시 자동 생성"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    재생성
                  </button>
                )}
              </div>
            </div>

            <div className="flex min-h-0 flex-1 flex-col p-4 sm:p-5">
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="export-markdown-preview"
                  className="text-xs font-bold text-ink-muted"
                >
                  미리보기 및 직접 편집
                  {isManuallyEdited && (
                    <span className="ml-2 rounded bg-ochre-soft px-1.5 py-0.5 text-[10px] font-semibold text-ochre">
                      직접 수정 중
                    </span>
                  )}
                </label>
                <div className="flex flex-wrap items-center gap-1">
                  {(
                    [
                      { kind: 'slide' as const, label: '슬라이드 프롬프트' },
                      { kind: 'comic' as const, label: '만화(코믹)' },
                      { kind: 'video' as const, label: '동영상 개요' },
                    ] as const
                  ).map((btn) => (
                    <button
                      key={btn.kind}
                      id={`btn-copy-prompt-${btn.kind}`}
                      type="button"
                      onClick={() => handleCopyPrompt(btn.kind)}
                      className="inline-flex items-center gap-1 rounded-md border border-[#c9daf0] bg-indigo-soft/70 px-2 py-1 text-[11px] font-semibold text-indigo-brand hover:bg-indigo-soft transition-colors"
                    >
                      {copiedPromptKind === btn.kind ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Sparkles className="h-3 w-3" />
                      )}
                      {copiedPromptKind === btn.kind ? '복사됨' : btn.label}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                id="export-markdown-preview"
                value={previewText}
                onChange={(e) => {
                  setIsManuallyEdited(true)
                  setPreviewText(e.target.value)
                }}
                placeholder="왼쪽에서 내보낼 학습 카드를 선택하면 노트북LM 최적화 Markdown이 여기에 생성됩니다."
                className="min-h-[240px] flex-1 resize-none rounded-xl border border-line-strong bg-surface p-3.5 font-mono text-xs leading-relaxed text-ink"
              />
              <p className="mt-2 text-[11px] leading-relaxed text-ink-subtle">
                팁: 만화(코믹)·동영상 화풍·일부 슬라이드 옵션은 계정(만 18세 이상)·요금제별 제한이 있을 수 있습니다.
                AI 생성 결과의 연도·왕명·한글 표기는 기출 해설과 1회 대조하세요.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom 3 helper buttons */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-line bg-surface px-5 py-3.5 sm:px-6">
          <span className="text-[11px] text-ink-muted">
            다운로드 또는 복사 완료 시 선택한 카드에 &lsquo;노트북LM 업로드됨&rsquo; 배지가 자동 표시됩니다.
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              id="btn-export-download-md"
              type="button"
              onClick={handleDownload}
              disabled={selectedVisibleCards.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-brand px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-dark transition-colors disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              .{extension} 파일 다운로드
            </button>
            <button
              id="btn-export-copy-text"
              type="button"
              onClick={handleCopyText}
              disabled={selectedVisibleCards.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#c9daf0] bg-indigo-soft px-4 py-2 text-xs font-semibold text-indigo-brand hover:bg-[#dfe9f7] transition-colors disabled:opacity-50"
            >
              <Copy className="h-4 w-4" />
              원클릭 텍스트 복사
            </button>
            <a
              id="btn-export-open-notebooklm"
              href={targetNotebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-paper-deep transition-colors"
            >
              <ExternalLink className="h-4 w-4" />
              노트북LM 바로 열기
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
