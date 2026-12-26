import { useEffect, useRef, useState } from 'react'
import {
  Database,
  Download,
  ExternalLink,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react'
import {
  ERA_WEIGHT_SOURCE_URL,
  EXAM_INFO_URL,
} from '../../constants/eras'
import { ESTIMATED_LOCAL_STORAGE_LIMIT } from '../../services/storage'
import type { AppData } from '../../types/study'
import { downloadBackupJson, validateBackupJson } from '../../utils/backup'
import { formatBytes } from '../../utils/image'

interface BackupModalProps {
  open: boolean
  data: AppData
  bytesUsed: number
  onClose: () => void
  onRestore: (incoming: AppData, mode: 'replace' | 'merge') => void
  onRequestResetSamples: () => void
  onNotify: (message: string, tone: 'success' | 'error' | 'info') => void
}

export function BackupModal({
  open,
  data,
  bytesUsed,
  onClose,
  onRestore,
  onRequestResetSamples,
  onNotify,
}: BackupModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [pendingBackup, setPendingBackup] = useState<AppData | null>(null)
  const [pendingFileName, setPendingFileName] = useState<string>('')
  const [restoreError, setRestoreError] = useState<string>('')

  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null

  const usagePct = Math.min(
    100,
    Math.round((bytesUsed / ESTIMATED_LOCAL_STORAGE_LIMIT) * 1000) / 10
  )

  const handleDownloadBackup = () => {
    const filename = downloadBackupJson(data)
    onNotify(`전체 백업 파일(${filename})을 내려받았습니다.`, 'success')
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setRestoreError('')
    setPendingBackup(null)
    try {
      const text = await file.text()
      const validated = validateBackupJson(text)
      setPendingBackup(validated)
      setPendingFileName(file.name)
    } catch (err) {
      setRestoreError(
        err instanceof Error ? err.message : '백업 파일을 읽지 못했습니다.'
      )
    }
  }

  const handleConfirmRestore = (mode: 'replace' | 'merge') => {
    if (!pendingBackup) return
    onRestore(pendingBackup, mode)
    onNotify(
      mode === 'replace'
        ? `백업 데이터를 덮어써서 복원했습니다. (자료 ${pendingBackup.cards.length}건)`
        : `기존 자료와 병합 복원했습니다. (파일 내 자료 ${pendingBackup.cards.length}건)`,
      'success'
    )
    setPendingBackup(null)
    setPendingFileName('')
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c222b]/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-pop flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-modal)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Database className="h-5 w-5 text-indigo-brand" />
            <div>
              <h2 id="backup-modal-title" className="text-base font-bold text-ink">
                백업 · 복원 및 자료 출처
              </h2>
              <p className="text-xs text-ink-muted">
                모든 데이터는 현재 브라우저 localStorage에 자동 저장됩니다.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-paper-deep hover:text-ink transition-colors"
            aria-label="창 닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Storage meter */}
          <section className="rounded-xl border border-line bg-paper p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-ink">브라우저 저장 공간 사용량</span>
              <span className="tabular-nums font-medium text-ink-muted">
                {formatBytes(bytesUsed)} / 약 5.0MB ({usagePct}%)
              </span>
            </div>
            <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-paper-deep">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  usagePct >= 80
                    ? 'bg-vermilion'
                    : usagePct >= 55
                      ? 'bg-ochre'
                      : 'bg-celadon'
                }`}
                style={{ width: `${Math.max(usagePct, 1)}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-ink-subtle">
              현재 학습자료 {data.cards.length}건 · 커리큘럼 {data.curriculum.length}주차.
              업로드 이미지는 용량 절약을 위해 최대 1280px로 자동 압축됩니다.
            </p>
          </section>

          {/* Backup export */}
          <section className="space-y-2.5">
            <h3 className="text-sm font-bold text-ink">JSON 전체 백업</h3>
            <p className="text-xs leading-relaxed text-ink-muted">
              목표 시험일, 학습자료(이미지·출처 포함), 7주차 체크리스트, 노트북LM 즐겨찾기 주소를
              하나의 JSON 파일로 내려받습니다. 기기 변경이나 브라우저 캐시 삭제 전 주기적으로 보관해 두세요.
            </p>
            <button
              id="btn-download-backup-json"
              type="button"
              onClick={handleDownloadBackup}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-dark transition-colors"
            >
              <Download className="h-4 w-4" />
              JSON 백업 파일 다운로드
            </button>
          </section>

          {/* Restore import */}
          <section className="space-y-2.5 border-t border-line pt-4">
            <h3 className="text-sm font-bold text-ink">JSON 파일에서 복원</h3>
            <input
              ref={fileInputRef}
              id="input-restore-backup-json"
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              id="btn-choose-backup-json"
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg border border-line-strong bg-surface px-4 py-2.5 text-sm font-medium text-ink hover:bg-paper-deep transition-colors"
            >
              <Upload className="h-4 w-4" />
              백업 JSON 파일 선택
            </button>

            {restoreError && (
              <p className="rounded-lg border border-[#edc8c4] bg-vermilion-soft px-3 py-2 text-xs text-vermilion">
                {restoreError}
              </p>
            )}

            {pendingBackup && (
              <div className="rounded-xl border border-[#c9daf0] bg-indigo-soft p-4 space-y-3">
                <div className="text-xs leading-relaxed text-ink">
                  <p className="font-semibold text-indigo-brand">복원 파일 검증 완료: {pendingFileName}</p>
                  <p className="mt-1 tabular-nums text-ink-muted">
                    학습자료 {pendingBackup.cards.length}건 · 목표 시험일 {pendingBackup.targetExamDate} ·
                    체크리스트 {pendingBackup.curriculum.length}주차
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleConfirmRestore('merge')}
                    className="rounded-lg bg-indigo-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-dark transition-colors"
                  >
                    기존 자료와 병합 (안전)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleConfirmRestore('replace')}
                    className="rounded-lg border border-[#edc8c4] bg-surface px-3.5 py-2 text-xs font-semibold text-vermilion hover:bg-vermilion-soft transition-colors"
                  >
                    전체 덮어쓰기
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPendingBackup(null)
                      setPendingFileName('')
                    }}
                    className="rounded-lg px-3 py-2 text-xs font-medium text-ink-muted hover:text-ink"
                  >
                    취소
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Reset samples */}
          <section className="border-t border-line pt-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-ink">초기 기본 자료 복원</h3>
                <p className="text-xs text-ink-muted">
                  7대 시대 실전형 기본 학습자료 70건과 기본 7주차 커리큘럼으로 되돌립니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onRequestResetSamples()
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#edc8c4] bg-surface px-3 py-2 text-xs font-semibold text-vermilion hover:bg-vermilion-soft transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                초기화
              </button>
            </div>
          </section>

          {/* Source transparency */}
          <section className="rounded-xl border border-line bg-paper p-4 space-y-2">
            <h3 className="text-xs font-bold text-ink">초기 탑재 자료 출처 안내</h3>
            <ul className="space-y-1.5 text-xs leading-relaxed text-ink-muted">
              <li className="flex flex-wrap items-center gap-1">
                <span>• 제82회 시험일(2027-02-13)·접수일(01-12~01-19): 국사편찬위원회 한능검 누리집</span>
                <a
                  href={EXAM_INFO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 font-medium text-indigo-brand hover:underline"
                >
                  확인 <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li className="flex flex-wrap items-center gap-1">
                <span>• 시대별 출제 비중(공식 발표치 아닌 참고치): 피노브 최근 10회 기출 분석</span>
                <a
                  href={ERA_WEIGHT_SOURCE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 font-medium text-indigo-brand hover:underline"
                >
                  출처 <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>• 기본 학습자료 70건: 상업 교재 복제 없는 공적 한국사 사실 기반 자체 실전 요약·오답 노트</li>
              <li>• 7대 시대 브리핑 사이트: 자체 요약 70건 → Gemini Notebook 사이트 도구 제작 (로그인 불필요)</li>
              <li>• 자체 모의 퀴즈 50문항: 기출 원문·사진 복제 없는 공적 한국사 사실 기반 자체 출제 문항</li>
              <li>• 저작권 보호를 위해 외부 문화유산 사진은 포함하지 않았습니다(필요 시 직접 업로드).</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}
