import { ERA_MAP, ERAS } from '../constants/eras'
import type {
  EraId,
  ExportFileExtension,
  ExportTypeFilter,
  StudyCard,
} from '../types/study'
import { getCompactDateKst } from './date'

export function filterCardsForExport(
  cards: StudyCard[],
  typeFilter: ExportTypeFilter
): StudyCard[] {
  if (typeFilter === '핵심요약만') {
    return cards.filter((card) => card.type === '핵심요약')
  }
  if (typeFilter === '기출오답만') {
    return cards.filter((card) => card.type === '기출오답')
  }
  return cards
}

function sanitizeFileSegment(segment: string): string {
  return segment.replace(/[\\/:*?"<>|\s]+/g, '')
}

export function buildExportFileName(
  selectedCards: StudyCard[],
  typeFilter: ExportTypeFilter,
  extension: ExportFileExtension
): string {
  const dateStamp = getCompactDateKst()
  const typeLabel =
    typeFilter === '핵심요약만'
      ? '핵심요약'
      : typeFilter === '기출오답만'
        ? '기출오답'
        : '전체자료'

  const eraIds = Array.from(new Set(selectedCards.map((card) => card.eraId))).sort(
    (a, b) => ERA_MAP[a].order - ERA_MAP[b].order
  )

  let eraPart = '00_선택없음'
  if (eraIds.length === 1) {
    const era = ERA_MAP[eraIds[0]]
    eraPart = `${era.code}_${sanitizeFileSegment(era.name)}`
  } else if (eraIds.length === ERAS.length) {
    eraPart = '00_전체시대'
  } else if (eraIds.length > 1) {
    const first = ERA_MAP[eraIds[0]]
    eraPart = `${first.code}_${sanitizeFileSegment(first.shortName)}외${eraIds.length - 1}`
  }

  return `${eraPart}_${typeLabel}_${dateStamp}.${extension}`
}

export function buildNotebookLmMarkdown(selectedCards: StudyCard[]): string {
  if (selectedCards.length === 0) return ''

  const grouped = new Map<EraId, StudyCard[]>()
  for (const card of selectedCards) {
    const list = grouped.get(card.eraId) ?? []
    list.push(card)
    grouped.set(card.eraId, list)
  }

  const orderedEraIds = Array.from(grouped.keys()).sort(
    (a, b) => ERA_MAP[a].order - ERA_MAP[b].order
  )

  const sections: string[] = []

  for (const eraId of orderedEraIds) {
    const era = ERA_MAP[eraId]
    const cardsInEra = (grouped.get(eraId) ?? []).slice().sort((a, b) => {
      if (a.type !== b.type) return a.type.localeCompare(b.type, 'ko')
      return a.title.localeCompare(b.title, 'ko')
    })

    const lines: string[] = [`# ${era.name} 한국사 1급 학습 소스`, '']

    for (const card of cardsInEra) {
      const normalizedType =
        card.type === '기출오답' ? '기출오답' : card.type === '핵심요약' ? '핵심요약' : card.type
      lines.push(`## ${card.title} (유형: ${normalizedType})`)
      if (card.keywords.length > 0) {
        lines.push(`- 핵심 키워드: ${card.keywords.join(', ')}`)
      }
      const cleanBody = card.content.trim().replace(/\n{3,}/g, '\n\n')
      lines.push(`- 핵심 정리: ${cleanBody.replace(/\n/g, '\n  ')}`)
      if (card.source.trim()) {
        lines.push(`- 자료 출처: ${card.source.trim()}`)
      }
      if (card.externalUrl.trim()) {
        lines.push(`- 참고 링크: ${card.externalUrl.trim()}`)
      }
      lines.push('')
    }

    sections.push(lines.join('\n').trimEnd())
  }

  return sections.join('\n\n---\n\n') + '\n'
}

export function downloadTextFile(
  content: string,
  filename: string,
  extension: ExportFileExtension
): void {
  const mime =
    extension === 'md'
      ? 'text/markdown;charset=utf-8'
      : 'text/plain;charset=utf-8'
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Fall through to textarea fallback
  }

  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.left = '-9999px'
    textarea.style.top = '0'
    document.body.appendChild(textarea)
    textarea.focus()
    textarea.select()
    const ok = document.execCommand('copy')
    textarea.remove()
    return ok
  } catch {
    return false
  }
}
