import { useState } from 'react'
import { ClipboardCheck, FileSpreadsheet, History, Trash2 } from 'lucide-react'
import type { CardDraft } from '../../hooks/useStudyStore'
import type { ExamAttemptRecord, StudyCard } from '../../types/study'
import { formatShortDateTime } from '../../utils/date'
import { MockQuizPanel } from './MockQuizPanel'
import { OfficialOmrPanel } from './OfficialOmrPanel'

type ExamSubMode = 'mock' | 'omr'

interface ExamTabProps {
  cards: StudyCard[]
  examHistory: ExamAttemptRecord[]
  onSaveAttempt: (record: Omit<ExamAttemptRecord, 'id' | 'createdAt'>) => void
  onDeleteAttempt: (id: string) => void
  onAddWrongCard: (draft: CardDraft) => void
  onNotify: (message: string, tone: 'success' | 'error' | 'info') => void
}

function formatDuration(sec: number): string {
  if (!sec || sec <= 0) return '-'
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}분 ${s}초`
}

export function ExamTab({
  cards,
  examHistory,
  onSaveAttempt,
  onDeleteAttempt,
  onAddWrongCard,
  onNotify,
}: ExamTabProps) {
  const [subMode, setSubMode] = useState<ExamSubMode>('mock')

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Mode switcher */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5">
        <div>
          <h2 className="text-base font-bold text-ink">기출 · 모의고사</h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            앱 내 자체 5지선다 50문항 모의 퀴즈를 풀거나, 공식 기출 PDF를 보며 80분 실전 OMR로 채점하세요.
          </p>
        </div>

        <div className="flex rounded-xl border border-line bg-paper p-1" role="tablist" aria-label="기출 모드 선택">
          <button
            id="exam-mode-mock"
            type="button"
            role="tab"
            aria-selected={subMode === 'mock'}
            onClick={() => setSubMode('mock')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              subMode === 'mock'
                ? 'bg-surface text-indigo-brand shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            자체 모의 퀴즈 (50문항)
          </button>
          <button
            id="exam-mode-omr"
            type="button"
            role="tab"
            aria-selected={subMode === 'omr'}
            onClick={() => setSubMode('omr')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              subMode === 'omr'
                ? 'bg-surface text-celadon shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            공식 기출 80분 OMR
          </button>
        </div>
      </section>

      {subMode === 'mock' ? (
        <MockQuizPanel
          existingCards={cards}
          onSaveAttempt={onSaveAttempt}
          onAddWrongCard={onAddWrongCard}
          onNotify={onNotify}
        />
      ) : (
        <OfficialOmrPanel
          onSaveAttempt={onSaveAttempt}
          onAddWrongCard={onAddWrongCard}
          onNotify={onNotify}
        />
      )}

      {/* Attempt History */}
      <section className="rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-indigo-brand" />
            <h3 className="text-sm font-bold text-ink">최근 응시 기록 ({examHistory.length}회)</h3>
          </div>
          <span className="text-[11px] text-ink-subtle">
            심화 등급 기준: 1급 80점↑ · 2급 70점↑ · 3급 60점↑
          </span>
        </div>

        {examHistory.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-line bg-paper/60 px-4 py-5 text-center text-xs text-ink-subtle">
            아직 채점 기록이 없습니다. 모의 퀴즈나 공식 기출 OMR을 채점하면 여기에 점수와 급수가 자동 기록됩니다.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-line overflow-hidden rounded-xl border border-line">
            {examHistory.map((rec) => (
              <li
                key={rec.id}
                className="flex flex-wrap items-center justify-between gap-2 bg-surface px-4 py-3 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        rec.mode === 'omr'
                          ? 'bg-celadon-soft text-celadon'
                          : 'bg-indigo-soft text-indigo-brand'
                      }`}
                    >
                      {rec.mode === 'omr' ? '공식 OMR' : '자체 모의'}
                    </span>
                    <span className="font-bold text-ink">{rec.title}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        rec.grade === '1급'
                          ? 'bg-celadon text-white'
                          : rec.grade === '불합격'
                            ? 'bg-vermilion-soft text-vermilion'
                            : 'bg-indigo-soft text-indigo-brand'
                      }`}
                    >
                      {rec.grade}
                    </span>
                  </div>
                  <p className="mt-1 tabular-nums text-[11px] text-ink-subtle">
                    {formatShortDateTime(rec.createdAt)} · 정답 {rec.correctCount}/{rec.totalQuestions}문항
                    {rec.elapsedSeconds > 0 && ` · 소요 ${formatDuration(rec.elapsedSeconds)}`}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="tabular-nums text-sm font-bold text-ink">
                    {rec.score}/{rec.maxScore}점
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteAttempt(rec.id)}
                    className="rounded-md p-1 text-ink-subtle hover:bg-vermilion-soft hover:text-vermilion transition-colors"
                    aria-label="응시 기록 삭제"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
