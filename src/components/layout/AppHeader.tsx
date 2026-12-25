import { BookOpenCheck, Database, FileDown, Smartphone } from 'lucide-react'
import { calculateDDay } from '../../utils/date'

interface AppHeaderProps {
  targetExamDate: string
  totalCards: number
  showInstallButton: boolean
  onOpenInstall: () => void
  onOpenBackup: () => void
  onOpenExport: () => void
}

export function AppHeader({
  targetExamDate,
  totalCards,
  showInstallButton,
  onOpenInstall,
  onOpenBackup,
  onOpenExport,
}: AppHeaderProps) {
  const dDay = calculateDDay(targetExamDate)

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-brand text-white shadow-sm">
            <BookOpenCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-base font-bold tracking-tight text-ink sm:text-lg">
                한능검 1급 학습 노트
              </h1>
              <span
                className={`tabular-nums rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  dDay.status === 'passed'
                    ? 'bg-paper-deep text-ink-muted'
                    : dDay.daysRemaining <= 14
                      ? 'bg-vermilion-soft text-vermilion'
                      : 'bg-indigo-soft text-indigo-brand'
                }`}
              >
                {dDay.label}
              </span>
            </div>
            <p className="hidden truncate text-xs text-ink-muted sm:block">
              심화 80점 목표 · 자동 저장(localStorage) · 자료 {totalCards}건
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {showInstallButton && (
            <button
              id="btn-header-install-app"
              type="button"
              onClick={onOpenInstall}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-2.5 py-2 text-xs font-medium text-ink hover:bg-paper-deep transition-colors sm:px-3 sm:text-sm"
              aria-label="바탕화면 바로가기 앱 추가"
              title="휴대폰 바탕화면에 바로가기 앱 추가"
            >
              <Smartphone className="h-4 w-4 text-celadon" />
              <span className="hidden md:inline">앱 추가</span>
            </button>
          )}
          <button
            id="btn-header-notebooklm-export"
            type="button"
            onClick={onOpenExport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#c9daf0] bg-indigo-soft px-2.5 py-2 text-xs font-semibold text-indigo-brand hover:bg-[#dfe9f7] transition-colors sm:px-3 sm:text-sm"
            aria-label="노트북LM 내보내기"
          >
            <FileDown className="h-4 w-4" />
            <span className="hidden sm:inline">노트북LM 내보내기</span>
          </button>
          <button
            id="btn-header-backup"
            type="button"
            onClick={onOpenBackup}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-2.5 py-2 text-xs font-medium text-ink hover:bg-paper-deep transition-colors sm:px-3 sm:text-sm"
            aria-label="백업 및 복원"
          >
            <Database className="h-4 w-4 text-ink-muted" />
            <span className="hidden sm:inline">백업 · 복원</span>
          </button>
        </div>
      </div>
    </header>
  )
}
