import { useEffect, useState } from 'react'
import { Check, Copy, Download, Share, Smartphone, X } from 'lucide-react'
import { copyTextToClipboard } from '../../utils/notebooklm'

const LIVE_APP_URL = 'https://baek-sun0412.github.io/korean-history-level1-note/'

interface InstallAppModalProps {
  open: boolean
  canPromptInstall: boolean
  onTriggerInstall: () => void
  onClose: () => void
  onNotify: (message: string, tone: 'success' | 'error' | 'info') => void
}

export function InstallAppModal({
  open,
  canPromptInstall,
  onTriggerInstall,
  onClose,
  onNotify,
}: InstallAppModalProps) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null

  const handleCopyUrl = async () => {
    const ok = await copyTextToClipboard(LIVE_APP_URL)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
      onNotify('한능검 1급 학습 노트 전용 주소를 복사했습니다.', 'success')
    } else {
      onNotify('주소 복사에 실패했습니다. 아래 주소를 길게 눌러 복사해 주세요.', 'error')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c222b]/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-app-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-pop flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-modal)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Smartphone className="h-5 w-5 text-indigo-brand" />
            <div>
              <h2 id="install-app-modal-title" className="text-base font-bold text-ink">
                휴대폰 바탕화면 바로가기 앱 추가
              </h2>
              <p className="text-xs text-ink-muted">
                한 번 추가해 두면 앱 아이콘으로 전체 화면에서 바로 열 수 있습니다.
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

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 text-xs leading-relaxed text-ink">
          {canPromptInstall && (
            <div className="rounded-xl border border-[#c9daf0] bg-indigo-soft p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-bold text-indigo-brand">지금 기기에서 바로 설치 가능</p>
                <p className="mt-0.5 text-[11px] text-ink-muted">
                  아래 버튼을 누르면 바탕화면에 &lsquo;한능검1급&rsquo; 아이콘이 바로 생깁니다.
                </p>
              </div>
              <button
                id="btn-trigger-pwa-install"
                type="button"
                onClick={onTriggerInstall}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-brand px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-dark transition-colors"
              >
                <Download className="h-4 w-4" />
                앱 설치
              </button>
            </div>
          )}

          {/* KakaoTalk warning */}
          <div className="rounded-xl border border-[#ebd5ad] bg-ochre-soft p-3.5 text-[#7c4709]">
            <p className="font-bold">카카오톡에서 링크를 여셨다면 먼저 외부 브라우저로 열어 주세요</p>
            <p className="mt-1">
              카톡 안에서는 &lsquo;홈 화면에 추가&rsquo;가 안 보일 수 있습니다. 우측 하단 <strong>⋮</strong> (또는 <strong>⋯</strong>) →{' '}
              <strong>다른 브라우저로 열기</strong>(Chrome / Safari)를 먼저 눌러 주세요.
            </p>
          </div>

          <section className="rounded-xl border border-line bg-paper p-3.5 space-y-1.5">
            <h3 className="text-sm font-bold text-ink">갤럭시 / 안드로이드</h3>
            <ol className="list-decimal space-y-1 pl-4 text-ink-muted">
              <li><strong>Chrome</strong> 또는 <strong>삼성 인터넷</strong>에서 이 주소를 엽니다.</li>
              <li>Chrome: 우측 상단 <strong>⋮ → 홈 화면에 추가(또는 앱 설치)</strong></li>
              <li>삼성 인터넷: 하단 <strong>≡ → 현재 페이지 추가 → 홈 화면</strong></li>
            </ol>
          </section>

          <section className="rounded-xl border border-line bg-paper p-3.5 space-y-1.5">
            <h3 className="text-sm font-bold text-ink">아이폰 / 아이패드</h3>
            <ol className="list-decimal space-y-1 pl-4 text-ink-muted">
              <li><strong>Safari</strong> 브라우저에서 이 주소를 엽니다.</li>
              <li className="flex flex-wrap items-center gap-1">
                하단 <Share className="inline h-3.5 w-3.5 text-indigo-brand" /> <strong>공유 버튼 → 홈 화면에 추가</strong>를 누릅니다.
              </li>
              <li>우측 상단 <strong>추가</strong>를 누르면 <strong>&lsquo;한능검1급&rsquo;</strong> 아이콘이 생깁니다.</li>
            </ol>
          </section>

          <section className="border-t border-line pt-4 space-y-2">
            <p className="font-bold text-ink">카톡으로 보낼 순수 앱 주소</p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={LIVE_APP_URL}
                aria-label="한능검 1급 학습 노트 전용 주소"
                className="min-w-0 flex-1 rounded-lg border border-line-strong bg-paper px-3 py-2 font-mono text-[11px] text-ink"
              />
              <button
                id="btn-copy-app-url"
                type="button"
                onClick={handleCopyUrl}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-line-strong bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-paper-deep transition-colors"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-celadon" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? '복사됨' : '복사'}
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
