import { useMemo, useState } from 'react'
import {
  Bookmark,
  BookOpen,
  Check,
  ExternalLink,
  FileDown,
  Plus,
  Search,
  Star,
  X,
} from 'lucide-react'
import {
  ERA_MAP,
  ERAS,
  getBriefingUrl,
  MATERIAL_TYPES,
  NOTEBOOK_LM_HOME_URL,
} from '../../constants/eras'
import type {
  EraId,
  MaterialType,
  NotebookLmLinks,
  StudyCard,
} from '../../types/study'
import { isValidOptionalUrl, sanitizeExternalUrl } from '../../utils/url'
import { StudyCardItem } from './StudyCardItem'

interface LibraryTabProps {
  cards: StudyCard[]
  selectedEra: EraId | 'all'
  notebookLmLinks: NotebookLmLinks
  onChangeEra: (era: EraId | 'all') => void
  onSaveEraNotebookLink: (eraId: EraId, url: string) => void
  onAddNew: () => void
  onOpenExport: () => void
  onOpenDetail: (card: StudyCard) => void
  onEdit: (card: StudyCard) => void
  onDelete: (card: StudyCard) => void
  onToggleCompleted: (id: string) => void
  onToggleReview: (id: string) => void
  onToggleUploaded: (id: string) => void
  onNotify: (message: string, tone: 'success' | 'error' | 'info') => void
}

type SortOption = 'era' | 'newest' | 'oldest'

export function LibraryTab({
  cards,
  selectedEra,
  notebookLmLinks,
  onChangeEra,
  onSaveEraNotebookLink,
  onAddNew,
  onOpenExport,
  onOpenDetail,
  onEdit,
  onDelete,
  onToggleCompleted,
  onToggleReview,
  onToggleUploaded,
  onNotify,
}: LibraryTabProps) {
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<MaterialType | 'all'>('all')
  const [onlyReview, setOnlyReview] = useState(false)
  const [onlyIncomplete, setOnlyIncomplete] = useState(false)
  const [sortBy, setSortBy] = useState<SortOption>('era')
  const [linkDraft, setLinkDraft] = useState('')
  const [editingLinkEra, setEditingLinkEra] = useState<EraId | null>(null)

  const eraCounts = useMemo(() => {
    const counts: Record<string, number> = { all: cards.length }
    for (const era of ERAS) counts[era.id] = 0
    for (const card of cards) counts[card.eraId] = (counts[card.eraId] ?? 0) + 1
    return counts
  }, [cards])

  const filteredCards = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = cards.filter((card) => {
      if (selectedEra !== 'all' && card.eraId !== selectedEra) return false
      if (typeFilter !== 'all' && card.type !== typeFilter) return false
      if (onlyReview && !card.needsReview && card.type !== '기출오답') return false
      if (onlyIncomplete && card.completed) return false
      if (q) {
        const haystack = [
          card.title,
          card.content,
          card.source,
          ERA_MAP[card.eraId].name,
          ...card.keywords,
        ]
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })

    return list.sort((a, b) => {
      if (sortBy === 'newest') return b.updatedAt.localeCompare(a.updatedAt)
      if (sortBy === 'oldest') return a.updatedAt.localeCompare(b.updatedAt)
      const orderDiff = ERA_MAP[a.eraId].order - ERA_MAP[b.eraId].order
      if (orderDiff !== 0) return orderDiff
      return b.updatedAt.localeCompare(a.updatedAt)
    })
  }, [cards, selectedEra, typeFilter, onlyReview, onlyIncomplete, query, sortBy])

  const currentEraMeta = selectedEra === 'all' ? null : ERA_MAP[selectedEra]
  const currentEraUrl = selectedEra === 'all' ? '' : notebookLmLinks.eras[selectedEra]
  const safeCurrentEraUrl = sanitizeExternalUrl(currentEraUrl)

  const handleSaveEraLink = () => {
    if (selectedEra === 'all') return
    if (!isValidOptionalUrl(linkDraft)) {
      onNotify('노트북LM 주소는 https:// 로 시작하는 올바른 URL이어야 합니다.', 'error')
      return
    }
    const clean = sanitizeExternalUrl(linkDraft) ?? ''
    onSaveEraNotebookLink(selectedEra, clean)
    setEditingLinkEra(null)
    onNotify(
      clean
        ? `${ERA_MAP[selectedEra].name} 노트북LM 즐겨찾기 주소를 저장했습니다.`
        : `${ERA_MAP[selectedEra].name} 노트북LM 주소를 삭제했습니다.`,
      'success'
    )
  }

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Filter toolbar */}
      <section className="rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-ink">시대별 자료실</h2>
            <p className="text-xs text-ink-muted">
              카드를 눌러 상세 내용과 이미지를 확대해 보고, 체크박스로 노트북LM 소스를 내보내세요.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              id="btn-library-notebooklm-export"
              type="button"
              onClick={onOpenExport}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#c9daf0] bg-indigo-soft px-3.5 py-2 text-xs font-semibold text-indigo-brand hover:bg-[#dfe9f7] transition-colors"
            >
              <FileDown className="h-4 w-4" />
              노트북LM 내보내기
            </button>
            <button
              id="btn-add-study-card"
              type="button"
              onClick={onAddNew}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-brand px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-dark transition-colors"
            >
              <Plus className="h-4 w-4" />
              자료 추가
            </button>
          </div>
        </div>

        {/* Era filter buttons */}
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="7대 시대 필터">
          <button
            id="filter-era-all"
            type="button"
            onClick={() => {
              onChangeEra('all')
              setEditingLinkEra(null)
            }}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
              selectedEra === 'all'
                ? 'border-indigo-brand bg-indigo-brand text-white'
                : 'border-line bg-paper text-ink-muted hover:border-line-strong hover:text-ink'
            }`}
          >
            전체
            <span className="tabular-nums opacity-80">{eraCounts.all}</span>
          </button>
          {ERAS.map((era) => {
            const active = selectedEra === era.id
            return (
              <button
                key={era.id}
                id={`filter-era-${era.id}`}
                type="button"
                onClick={() => {
                  onChangeEra(era.id)
                  setEditingLinkEra(null)
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-indigo-brand bg-indigo-brand text-white'
                    : 'border-line bg-paper text-ink-muted hover:border-line-strong hover:text-ink'
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-white' : era.dotClass}`} />
                {era.shortName}
                <span className="tabular-nums opacity-80">{eraCounts[era.id]}</span>
              </button>
            )
          })}
        </div>

        {/* Era-specific briefing site + NotebookLM bookmark bar */}
        {currentEraMeta && (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#c9daf0] bg-indigo-soft/70 px-3.5 py-2.5 text-xs">
              <div className="flex min-w-0 items-center gap-2">
                <BookOpen className="h-4 w-4 shrink-0 text-indigo-brand" />
                <div className="min-w-0">
                  <span className="font-bold text-ink">{currentEraMeta.briefingTitle}</span>
                  <span className="ml-2 hidden text-[11px] text-ink-muted sm:inline">
                    로그인 없이 바로 여는 시대별 인터랙티브 학습 사이트
                  </span>
                </div>
              </div>
              <a
                id={`library-briefing-${currentEraMeta.id}`}
                href={getBriefingUrl(currentEraMeta)}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-indigo-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-dark transition-colors"
              >
                브리핑 사이트 열기
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-paper px-3.5 py-2 text-xs">
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                <Bookmark className="h-3.5 w-3.5 shrink-0 text-indigo-brand" />
                <span className="font-semibold text-ink">
                  {currentEraMeta.name} 내 노트북LM 주소:
                </span>
                {editingLinkEra === currentEraMeta.id ? (
                  <div className="flex min-w-[220px] flex-1 flex-wrap items-center gap-1.5">
                    <input
                      id="input-era-notebook-url"
                      type="url"
                      value={linkDraft}
                      onChange={(e) => setLinkDraft(e.target.value)}
                      placeholder="https://notebooklm.google.com/notebook/..."
                      className="min-w-[180px] flex-1 rounded-md border border-line-strong bg-surface px-2.5 py-1 text-xs text-ink"
                    />
                    <button
                      type="button"
                      onClick={handleSaveEraLink}
                      className="inline-flex items-center gap-1 rounded-md bg-indigo-brand px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-dark"
                    >
                      <Check className="h-3 w-3" />
                      저장
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingLinkEra(null)}
                      className="rounded-md px-2 py-1 text-xs text-ink-muted hover:text-ink"
                    >
                      취소
                    </button>
                  </div>
                ) : safeCurrentEraUrl ? (
                  <a
                    href={safeCurrentEraUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex max-w-full items-center gap-1 truncate font-medium text-indigo-brand hover:underline"
                  >
                    연결된 노트북 열기
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                ) : (
                  <span className="text-ink-subtle">아직 연결된 주소가 없습니다.</span>
                )}
              </div>
              {editingLinkEra !== currentEraMeta.id && (
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setLinkDraft(currentEraUrl)
                      setEditingLinkEra(currentEraMeta.id)
                    }}
                    className="font-semibold text-ink-muted hover:text-ink hover:underline"
                  >
                    {safeCurrentEraUrl ? '주소 수정' : '주소 등록'}
                  </button>
                  <a
                    href={safeCurrentEraUrl || NOTEBOOK_LM_HOME_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-[#c9daf0] bg-indigo-soft px-2 py-1 font-semibold text-indigo-brand hover:bg-[#dfe9f7]"
                  >
                    열기
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Search + secondary filters */}
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <input
              id="input-library-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="제목, 핵심 키워드, 본문, 출처 실시간 검색..."
              className="w-full rounded-lg border border-line-strong bg-paper/60 py-2 pl-9 pr-8 text-sm text-ink placeholder:text-ink-subtle focus:bg-surface"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-ink-subtle hover:bg-paper-deep hover:text-ink"
                aria-label="검색어 지우기"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="자료 유형 필터"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as MaterialType | 'all')}
              className="rounded-lg border border-line-strong bg-surface px-2.5 py-2 text-xs font-medium text-ink"
            >
              <option value="all">모든 유형</option>
              {MATERIAL_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setOnlyReview((prev) => !prev)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                onlyReview
                  ? 'border-[#ebd5ad] bg-ochre-soft text-ochre'
                  : 'border-line-strong bg-surface text-ink-muted hover:bg-paper-deep'
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${onlyReview ? 'fill-current' : ''}`} />
              복습·오답만
            </button>

            <button
              type="button"
              onClick={() => setOnlyIncomplete((prev) => !prev)}
              className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                onlyIncomplete
                  ? 'border-indigo-brand bg-indigo-soft text-indigo-brand'
                  : 'border-line-strong bg-surface text-ink-muted hover:bg-paper-deep'
              }`}
            >
              미완료만
            </button>

            <select
              aria-label="정렬 순서"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-lg border border-line-strong bg-surface px-2.5 py-2 text-xs font-medium text-ink"
            >
              <option value="era">시대 순</option>
              <option value="newest">최근 수정순</option>
              <option value="oldest">오래된 순</option>
            </select>
          </div>
        </div>
      </section>

      {/* Results count */}
      <div className="flex items-center justify-between px-1 text-xs text-ink-muted">
        <span className="tabular-nums">
          표시 중인 자료 <strong className="font-bold text-ink">{filteredCards.length}</strong>건
          {selectedEra !== 'all' && ` · ${ERA_MAP[selectedEra].name}`}
        </span>
        {(query || typeFilter !== 'all' || onlyReview || onlyIncomplete || selectedEra !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setTypeFilter('all')
              setOnlyReview(false)
              setOnlyIncomplete(false)
              onChangeEra('all')
            }}
            className="font-semibold text-indigo-brand hover:underline"
          >
            필터 초기화
          </button>
        )}
      </div>

      {/* Card grid */}
      {filteredCards.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line-strong bg-surface/70 px-6 py-14 text-center">
          <p className="text-sm font-bold text-ink">조건에 맞는 학습자료가 없습니다.</p>
          <p className="mt-1 text-xs text-ink-muted">
            검색어나 필터를 완화하거나 새 학습자료를 추가해 보세요.
          </p>
          <button
            type="button"
            onClick={onAddNew}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-indigo-brand px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-dark transition-colors"
          >
            <Plus className="h-4 w-4" />
            새 학습자료 추가
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCards.map((card) => (
            <StudyCardItem
              key={card.id}
              card={card}
              onOpenDetail={onOpenDetail}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggleCompleted={onToggleCompleted}
              onToggleReview={onToggleReview}
              onToggleUploaded={onToggleUploaded}
            />
          ))}
        </div>
      )}
    </div>
  )
}
