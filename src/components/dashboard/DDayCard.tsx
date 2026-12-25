import { useState } from 'react'
import { Calendar, Check, Pencil, RotateCcw, X } from 'lucide-react'
import {
  DEFAULT_EXAM_DATE,
  EXAM_INFO_URL,
  EXAM_REGISTRATION_WINDOW,
} from '../../constants/eras'
import { calculateDDay } from '../../utils/date'

interface DDayCardProps {
  targetExamDate: string
  totalCards: number
  completedCards: number
  reviewCards: number
  uploadedCards: number
  onChangeDate: (newDate: string) => void
  onOpenReview: () => void
}

export function DDayCard({
  targetExamDate,
  totalCards,
  completedCards,
  reviewCards,
  uploadedCards,
  onChangeDate,
  onOpenReview,
}: DDayCardProps) {
  const [editing, setEditing] = useState(false)
  const [draftDate, setDraftDate] = useState(targetExamDate)

  const dDay = calculateDDay(targetExamDate)
  const completionPct =
    totalCards === 0 ? 0 : Math.round((completedCards / totalCards) * 100)

  const handleSave = () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(draftDate)) return
    onChangeDate(draftDate)
    setEditing(false)
  }

  return (
    <section className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
      {/* Primary D-Day panel */}
      <div className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-brand">
              <Calendar className="h-3.5 w-3.5" />
              <span>한국사능력검정시험 심화 1급 (80점 이상)</span>
            </div>
            <div className="flex flex-wrap items-baseline gap-3">
              <p className="tabular-nums text-4xl font-bold tracking-tight text-ink sm:text-5xl">
                {dDay.label}
              </p>
              <span className="tabular-nums text-sm font-medium text-ink-muted">
                목표일 {dDay.formattedDate}
              </span>
            </div>
          </div>

          {!editing ? (
            <button
              id="btn-edit-exam-date"
              type="button"
              onClick={() => {
                setDraftDate(targetExamDate)
                setEditing(true)
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-paper px-3 py-1.5 text-xs font-medium text-ink hover:bg-paper-deep transition-colors"
            >
              <Pencil className="h-3.5 w-3.5" />
              시험일 수정
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-1.5">
              <input
                id="input-exam-date"
                type="date"
                value={draftDate}
                onChange={(e) => setDraftDate(e.target.value)}
                className="tabular-nums rounded-lg border border-line-strong bg-surface px-2.5 py-1.5 text-xs text-ink"
                aria-label="목표 시험일 선택"
              />
              <button
                id="btn-save-exam-date"
                type="button"
                onClick={handleSave}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-brand text-white hover:bg-indigo-dark transition-colors"
                aria-label="시험일 저장"
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted hover:bg-paper-deep transition-colors"
                aria-label="시험일 수정 취소"
              >
                <X className="h-4 w-4" />
              </button>
              {draftDate !== DEFAULT_EXAM_DATE && (
                <button
                  type="button"
                  onClick={() => setDraftDate(DEFAULT_EXAM_DATE)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-ink-muted hover:bg-paper-deep hover:text-ink"
                  title="제82회 기본값(2027-02-13) 복원"
                >
                  <RotateCcw className="h-3 w-3" />
                  기본값
                </button>
              )}
            </div>
          )}
        </div>

        {/* Registration reminder */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#ebd5ad] bg-ochre-soft px-3.5 py-2.5 text-xs text-[#7c4709]">
          <p className="study-prose leading-relaxed">
            <strong className="font-bold">제82회 원서접수 알림:</strong>{' '}
            <span className="tabular-nums font-semibold">{EXAM_REGISTRATION_WINDOW}</span>{' '}
            (시·도별 분산 접수 · 심화 80분 / 50문항 · 10:00 입실 마감)
          </p>
          <a
            href={EXAM_INFO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 font-semibold underline underline-offset-2 hover:text-[#573004]"
          >
            공식 공지 확인
          </a>
        </div>
      </div>

      {/* Concise metrics panel */}
      <div className="grid grid-cols-2 gap-3 rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
        <div className="flex flex-col justify-between rounded-xl bg-paper p-3.5">
          <span className="text-xs font-medium text-ink-muted">전체 학습자료</span>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="tabular-nums text-2xl font-bold text-ink">{totalCards}</span>
            <span className="text-xs text-ink-subtle">건</span>
          </div>
        </div>
        <div className="flex flex-col justify-between rounded-xl bg-paper p-3.5">
          <span className="text-xs font-medium text-ink-muted">전체 완료율</span>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="tabular-nums text-2xl font-bold text-celadon">{completionPct}%</span>
            <span className="tabular-nums text-xs text-ink-subtle">
              ({completedCards}/{totalCards})
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenReview}
          className="flex flex-col justify-between rounded-xl bg-vermilion-soft/75 p-3.5 text-left hover:bg-vermilion-soft transition-colors"
        >
          <span className="text-xs font-medium text-vermilion">집중 복습 대상</span>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="tabular-nums text-2xl font-bold text-vermilion">{reviewCards}</span>
            <span className="text-xs text-vermilion/80">기출오답·별표</span>
          </div>
        </button>
        <div className="flex flex-col justify-between rounded-xl bg-indigo-soft/75 p-3.5">
          <span className="text-xs font-medium text-indigo-brand">노트북LM 업로드</span>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="tabular-nums text-2xl font-bold text-indigo-brand">
              {uploadedCards}
            </span>
            <span className="tabular-nums text-xs text-indigo-brand/80">/ {totalCards}건</span>
          </div>
        </div>
      </div>
    </section>
  )
}
