import { createInitialAppData, migrateSeedCards } from '../constants/sampleData'
import type { AppData } from '../types/study'
import { validateBackupJson } from '../utils/backup'

const STORAGE_KEY = 'korean-history-level1-study-app-v1'
export const ESTIMATED_LOCAL_STORAGE_LIMIT = 5 * 1024 * 1024 // ~5MB typical browser quota

export function loadAppData(): AppData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const initial = createInitialAppData()
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial))
      return initial
    }
    const parsed = validateBackupJson(raw)
    const { data: migrated, changed } = migrateSeedCards(parsed)
    if (changed) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated))
    }
    return migrated
  } catch {
    return createInitialAppData()
  }
}

export interface SaveResult {
  ok: boolean
  error?: string
  bytesUsed: number
}

export function saveAppData(data: AppData): SaveResult {
  const serialized = JSON.stringify(data)
  const bytesUsed = new Blob([serialized]).size
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized)
    return { ok: true, bytesUsed }
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.code === 22)
    return {
      ok: false,
      bytesUsed,
      error: isQuota
        ? '브라우저 저장 용량(약 5MB)이 가득 찼습니다. 큰 이미지를 줄이거나 오래된 자료를 삭제한 뒤 다시 시도해 주세요. (JSON 백업 권장)'
        : '데이터 자동 저장에 실패했습니다. JSON 백업을 내려받아 안전하게 보관해 주세요.',
    }
  }
}

export function estimateStorageBytes(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) ?? ''
    return new Blob([raw]).size
  } catch {
    return 0
  }
}
