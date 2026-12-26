import { ERA_MAP, MATERIAL_TYPES, DEFAULT_EXAM_DATE } from '../constants/eras'
import { createInitialAppData } from '../constants/sampleData'
import type {
  AppData,
  ChecklistTask,
  CurriculumWeek,
  EraId,
  ExamAttemptRecord,
  ExamGrade,
  MaterialType,
  NotebookLmLinks,
  StudyCard,
} from '../types/study'
import { getCompactDateKst } from './date'
import { sanitizeExternalUrl } from './url'

function isValidEraId(value: unknown): value is EraId {
  return typeof value === 'string' && value in ERA_MAP
}

function isValidMaterialType(value: unknown): value is MaterialType {
  return typeof value === 'string' && MATERIAL_TYPES.includes(value as MaterialType)
}

function isValidDateString(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

function normalizeImageDataUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null
  if (value.startsWith('data:image/png;base64,') ||
      value.startsWith('data:image/jpeg;base64,') ||
      value.startsWith('data:image/webp;base64,') ||
      value.startsWith('data:image/gif;base64,')) {
    return value
  }
  return null
}

function normalizeCard(raw: unknown): StudyCard | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  if (typeof r.title !== 'string' || !r.title.trim()) return null
  if (!isValidEraId(r.eraId)) return null
  if (!isValidMaterialType(r.type)) return null

  const now = new Date().toISOString()
  const safeUrl =
    typeof r.externalUrl === 'string' ? (sanitizeExternalUrl(r.externalUrl) ?? '') : ''

  const keywords = Array.isArray(r.keywords)
    ? r.keywords.filter((k): k is string => typeof k === 'string' && k.trim().length > 0).map((k) => k.trim())
    : []

  return {
    id: typeof r.id === 'string' && r.id.trim() ? r.id : crypto.randomUUID(),
    title: r.title.trim(),
    eraId: r.eraId,
    type: r.type,
    externalUrl: safeUrl,
    source: typeof r.source === 'string' ? r.source.trim() : '',
    imageDataUrl: normalizeImageDataUrl(r.imageDataUrl),
    imageName: typeof r.imageName === 'string' ? r.imageName : null,
    keywords,
    content: typeof r.content === 'string' ? r.content : '',
    completed: Boolean(r.completed),
    needsReview: Boolean(r.needsReview),
    notebookLmUploaded: Boolean(r.notebookLmUploaded),
    notebookLmUploadedAt:
      typeof r.notebookLmUploadedAt === 'string' ? r.notebookLmUploadedAt : null,
    createdAt: typeof r.createdAt === 'string' ? r.createdAt : now,
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : now,
  }
}

function normalizeCurriculum(raw: unknown): CurriculumWeek[] {
  const fallback = createInitialAppData().curriculum
  if (!Array.isArray(raw) || raw.length === 0) return fallback
  const weeks: CurriculumWeek[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const w = item as Record<string, unknown>
    if (typeof w.week !== 'number' || typeof w.title !== 'string') continue
    const tasks: ChecklistTask[] = Array.isArray(w.tasks)
      ? w.tasks
          .filter(
            (t): t is Record<string, unknown> =>
              Boolean(t) && typeof t === 'object' && typeof (t as Record<string, unknown>).text === 'string'
          )
          .map((t) => ({
            id: typeof t.id === 'string' && t.id ? t.id : crypto.randomUUID(),
            text: String(t.text).trim(),
            done: Boolean(t.done),
          }))
          .filter((t) => t.text.length > 0)
      : []

    weeks.push({
      week: w.week,
      title: w.title,
      periodLabel: typeof w.periodLabel === 'string' ? w.periodLabel : '',
      eraIds: Array.isArray(w.eraIds) ? w.eraIds.filter(isValidEraId) : [],
      goal: typeof w.goal === 'string' ? w.goal : '',
      tasks,
    })
  }
  return weeks.length > 0 ? weeks : fallback
}

function normalizeLinks(raw: unknown): NotebookLmLinks {
  const empty = createInitialAppData().notebookLmLinks
  if (!raw || typeof raw !== 'object') return empty
  const r = raw as Record<string, unknown>
  const groupsRaw = (r.groups && typeof r.groups === 'object' ? r.groups : {}) as Record<string, unknown>
  const erasRaw = (r.eras && typeof r.eras === 'object' ? r.eras : {}) as Record<string, unknown>

  const groups = {
    premodern: typeof groupsRaw.premodern === 'string' ? (sanitizeExternalUrl(groupsRaw.premodern) ?? '') : '',
    modern: typeof groupsRaw.modern === 'string' ? (sanitizeExternalUrl(groupsRaw.modern) ?? '') : '',
    wrong: typeof groupsRaw.wrong === 'string' ? (sanitizeExternalUrl(groupsRaw.wrong) ?? '') : '',
  }

  const eras = { ...empty.eras }
  for (const key of Object.keys(eras) as EraId[]) {
    const val = erasRaw[key]
    if (typeof val === 'string') {
      eras[key] = sanitizeExternalUrl(val) ?? ''
    }
  }
  return { groups, eras }
}

function normalizeExamHistory(raw: unknown): ExamAttemptRecord[] {
  if (!Array.isArray(raw)) return []
  const validGrades: ExamGrade[] = ['1급', '2급', '3급', '불합격']
  const list: ExamAttemptRecord[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const r = item as Record<string, unknown>
    if (r.mode !== 'omr' && r.mode !== 'mock') continue
    if (typeof r.title !== 'string' || !r.title.trim()) continue
    if (typeof r.score !== 'number' || typeof r.maxScore !== 'number') continue
    const grade = validGrades.includes(r.grade as ExamGrade)
      ? (r.grade as ExamGrade)
      : r.score >= 80
        ? '1급'
        : r.score >= 70
          ? '2급'
          : r.score >= 60
            ? '3급'
            : '불합격'
    list.push({
      id: typeof r.id === 'string' && r.id ? r.id : crypto.randomUUID(),
      mode: r.mode,
      title: r.title.trim(),
      score: Math.max(0, Math.round(r.score)),
      maxScore: Math.max(1, Math.round(r.maxScore)),
      correctCount: typeof r.correctCount === 'number' ? Math.max(0, Math.round(r.correctCount)) : 0,
      totalQuestions: typeof r.totalQuestions === 'number' ? Math.max(1, Math.round(r.totalQuestions)) : 50,
      grade,
      elapsedSeconds: typeof r.elapsedSeconds === 'number' ? Math.max(0, Math.round(r.elapsedSeconds)) : 0,
      wrongNumbers: Array.isArray(r.wrongNumbers)
        ? r.wrongNumbers.filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 50)
        : [],
      createdAt: typeof r.createdAt === 'string' ? r.createdAt : new Date().toISOString(),
    })
  }
  return list.slice(0, 50)
}

export function validateBackupJson(jsonText: string): AppData {
  let parsed: unknown
  try {
    parsed = JSON.parse(jsonText)
  } catch {
    throw new Error('올바른 JSON 파일 형식이 아닙니다.')
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('백업 데이터 구조가 올바르지 않습니다.')
  }

  const obj = parsed as Record<string, unknown>
  if (obj.schemaVersion !== undefined && obj.schemaVersion !== 1) {
    throw new Error(`지원하지 않는 백업 버전입니다. (버전: ${String(obj.schemaVersion)})`)
  }
  if (!Array.isArray(obj.cards)) {
    throw new Error('백업 파일에 학습자료 목록(cards)이 없습니다.')
  }

  const cards = obj.cards.map(normalizeCard).filter((c): c is StudyCard => c !== null)

  return {
    schemaVersion: 1,
    seedVersion: typeof obj.seedVersion === 'number' ? obj.seedVersion : undefined,
    targetExamDate: isValidDateString(obj.targetExamDate)
      ? obj.targetExamDate
      : DEFAULT_EXAM_DATE,
    cards,
    curriculum: normalizeCurriculum(obj.curriculum),
    notebookLmLinks: normalizeLinks(obj.notebookLmLinks),
    examHistory: normalizeExamHistory(obj.examHistory),
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
  }
}

export function mergeAppData(current: AppData, incoming: AppData): AppData {
  const cardMap = new Map<string, StudyCard>()
  for (const card of current.cards) {
    cardMap.set(card.id, card)
  }
  for (const card of incoming.cards) {
    const existing = cardMap.get(card.id)
    if (!existing || card.updatedAt >= existing.updatedAt) {
      cardMap.set(card.id, card)
    }
  }

  const historyMap = new Map<string, ExamAttemptRecord>()
  for (const rec of current.examHistory ?? []) historyMap.set(rec.id, rec)
  for (const rec of incoming.examHistory ?? []) historyMap.set(rec.id, rec)
  const mergedHistory = Array.from(historyMap.values())
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 50)

  return {
    schemaVersion: 1,
    seedVersion: Math.max(current.seedVersion ?? 1, incoming.seedVersion ?? 1),
    targetExamDate: incoming.targetExamDate || current.targetExamDate,
    cards: Array.from(cardMap.values()),
    curriculum: incoming.curriculum.length > 0 ? incoming.curriculum : current.curriculum,
    notebookLmLinks: {
      groups: {
        premodern: incoming.notebookLmLinks.groups.premodern || current.notebookLmLinks.groups.premodern,
        modern: incoming.notebookLmLinks.groups.modern || current.notebookLmLinks.groups.modern,
        wrong: incoming.notebookLmLinks.groups.wrong || current.notebookLmLinks.groups.wrong,
      },
      eras: {
        prehistoric: incoming.notebookLmLinks.eras.prehistoric || current.notebookLmLinks.eras.prehistoric,
        'three-kingdoms': incoming.notebookLmLinks.eras['three-kingdoms'] || current.notebookLmLinks.eras['three-kingdoms'],
        goryeo: incoming.notebookLmLinks.eras.goryeo || current.notebookLmLinks.eras.goryeo,
        'joseon-early': incoming.notebookLmLinks.eras['joseon-early'] || current.notebookLmLinks.eras['joseon-early'],
        'joseon-late': incoming.notebookLmLinks.eras['joseon-late'] || current.notebookLmLinks.eras['joseon-late'],
        'modern-transition': incoming.notebookLmLinks.eras['modern-transition'] || current.notebookLmLinks.eras['modern-transition'],
        contemporary: incoming.notebookLmLinks.eras.contemporary || current.notebookLmLinks.eras.contemporary,
      },
    },
    examHistory: mergedHistory,
    updatedAt: new Date().toISOString(),
  }
}

export function downloadBackupJson(data: AppData): string {
  const filename = `한능검1급_백업_${getCompactDateKst()}.json`
  const json = JSON.stringify(data, null, 2)
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return filename
}
