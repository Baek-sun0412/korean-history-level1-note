import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'

export type ToastTone = 'success' | 'error' | 'info'

export interface ToastItem {
  id: string
  message: string
  tone: ToastTone
}

interface ToastProps {
  items: ToastItem[]
  onDismiss: (id: string) => void
}

export function ToastContainer({ items, onDismiss }: ToastProps) {
  if (items.length === 0) return null

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-[min(92vw,380px)]"
      aria-live="polite"
      aria-atomic="true"
    >
      {items.map((item) => {
        const icon =
          item.tone === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-celadon" />
          ) : item.tone === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-vermilion" />
          ) : (
            <Info className="h-4 w-4 shrink-0 text-indigo-brand" />
          )

        const borderClass =
          item.tone === 'success'
            ? 'border-[#bfe0d4]'
            : item.tone === 'error'
              ? 'border-[#edc8c4]'
              : 'border-[#c9daf0]'

        return (
          <div
            key={item.id}
            role="status"
            className={`animate-fade-up flex items-start gap-2.5 rounded-xl border bg-surface px-3.5 py-3 text-sm text-ink shadow-[var(--shadow-modal)] ${borderClass}`}
          >
            <span className="mt-0.5">{icon}</span>
            <p className="flex-1 leading-snug">{item.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(item.id)}
              className="rounded-md p-0.5 text-ink-subtle hover:bg-paper-deep hover:text-ink transition-colors"
              aria-label="알림 닫기"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
