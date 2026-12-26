import { useEffect, useMemo, useState } from 'react'
import {
  BookmarkPlus,
  CheckCircle2,
  Clock,
  ExternalLink,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react'
import { ERAS, EXAM_PAST_ARCHIVE_URL } from '../../constants/eras'
import type { CardDraft } from '../../hooks/useStudyStore'
import type { EraId, ExamAttemptRecord, ExamGrade } from '../../types/study'

const EXAM_DURATION_SECONDS = 80 * 60 // 80 minutes
const TOTAL_QUESTIONS = 50
const NUMBERS = Array.from({ length: TOTAL_QUESTIONS }, (_, i) => i + 1)
const CHOICES = [1, 2, 3, 4, 5] as const

interface OfficialOmrPanelProps {
  onSaveAttempt: (record: Omit<ExamAttemptRecord, 'id' | 'createdAt'>) => void
  onAddWrongCard: (draft: CardDraft) => void
  onNotify: (message: string, tone: 'success' | 'error' | 'info') => void
}

function getGrade(score: number): ExamGrade {
  if (score >= 80) return '1급'
  if (score >= 70) return '2급'
  if (score >= 60) return '3급'
  return '불합격'
}

function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds)
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export function OfficialOmrPanel({
  onSaveAttempt,
  onAddWrongCard,
  onNotify,
}: OfficialOmrPanelProps) {
  const [roundLabel, setRoundLabel] = useState('제81회 심화')
  const [remainingSec, setRemainingSec] = useState(EXAM_DURATION_SECONDS)
  const [running, setRunning] = useState(false)

  const [marks, setMarks] = useState<Record<number, number>>({})
  const [answerKeys, setAnswerKeys] = useState<Record<number, number>>({})
  const [pointsMap, setPointsMap] = useState<Record<number, 1 | 2 | 3>>(() => {
    const initial: Record<number, 1 | 2 | 3> = {}
    for (const n of NUMBERS) initial[n] = 2
    return initial
  })
  const [bulkAnswerText, setBulkAnswerText] = useState('')
  const [showKeyInput, setShowKeyInput] = useState(false)
  const [graded, setGraded] = useState(false)

  // Quick wrong-card inline editor
  const [activeWrongNum, setActiveWrongNum] = useState<number | null>(null)
  const [wrongEra, setWrongEra] = useState<EraId>('goryeo')
  const [wrongMemo, setWrongMemo] = useState('')
  const [savedWrongNums, setSavedWrongNums] = useState<Set<number>>(new Set())

  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setRunning(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [running])

  const markedCount = Object.keys(marks).length
  const keyCount = Object.keys(answerKeys).length
  const totalPoints = useMemo(
    () => NUMBERS.reduce((sum, n) => sum + (pointsMap[n] ?? 2), 0),
    [pointsMap]
  )

  const gradingResult = useMemo(() => {
    if (!graded) return null
    let score = 0
    let maxScore = 0
    let correctCount = 0
    const wrongNumbers: number[] = []

    for (const n of NUMBERS) {
      const key = answerKeys[n]
      if (!key) continue
      const pt = pointsMap[n] ?? 2
      maxScore += pt
      if (marks[n] === key) {
        score += pt
        correctCount += 1
      } else {
        wrongNumbers.push(n)
      }
    }
    const normalizedScore = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0
    return {
      score,
      maxScore,
      normalizedScore,
      correctCount,
      gradedCount: correctCount + wrongNumbers.length,
      wrongNumbers,
      grade: getGrade(maxScore === 100 ? score : normalizedScore),
    }
  }, [graded, marks, answerKeys, pointsMap])

  const handleApplyBulkKeys = () => {
    const digits = bulkAnswerText.replace(/[^1-5]/g, '')
    if (digits.length === 0) {
      onNotify('1~5 숫자로 된 정답을 입력해 주세요. (예: 1 3 2 5 4 ...)', 'error')
      return
    }
    const next: Record<number, number> = { ...answerKeys }
    const limit = Math.min(TOTAL_QUESTIONS, digits.length)
    for (let i = 0; i < limit; i++) {
      next[i + 1] = Number(digits[i])
    }
    setAnswerKeys(next)
    onNotify(`정답 ${limit}문항을 OMR 정답표에 입력했습니다.`, 'success')
  }

  const handleGrade = () => {
    if (keyCount === 0) {
      setShowKeyInput(true)
      onNotify('먼저 공식 정답표에서 1~5 정답을 입력해 주세요.', 'info')
      return
    }
    setRunning(false)
    setGraded(true)

    let score = 0
    let maxScore = 0
    let correctCount = 0
    const wrongNumbers: number[] = []
    for (const n of NUMBERS) {
      const key = answerKeys[n]
      if (!key) continue
      const pt = pointsMap[n] ?? 2
      maxScore += pt
      if (marks[n] === key) {
        score += pt
        correctCount += 1
      } else {
        wrongNumbers.push(n)
      }
    }
    const displayScore = maxScore === 100 ? score : Math.round((score / maxScore) * 100)
    const grade = getGrade(displayScore)
    onSaveAttempt({
      mode: 'omr',
      title: `${roundLabel.trim() || '공식 기출'} OMR`,
      score,
      maxScore,
      correctCount,
      totalQuestions: correctCount + wrongNumbers.length,
      grade,
      elapsedSeconds: EXAM_DURATION_SECONDS - remainingSec,
      wrongNumbers,
    })
    onNotify(`채점 완료! ${score}/${maxScore}점 (${grade}) · 응시 기록에 저장했습니다.`, 'success')
  }

  const handleResetOmr = () => {
    setRunning(false)
    setRemainingSec(EXAM_DURATION_SECONDS)
    setMarks({})
    setGraded(false)
    setActiveWrongNum(null)
    setSavedWrongNums(new Set())
    onNotify('OMR 마킹과 80분 타이머를 초기화했습니다.', 'info')
  }

  const handleSaveWrongNote = (num: number) => {
    const cleanRound = roundLabel.trim() || '공식 기출'
    const myMark = marks[num] ? `${marks[num]}번` : '미마킹'
    const correct = answerKeys[num] ? `${answerKeys[num]}번` : '확인 필요'
    const memoBody = wrongMemo.trim()
      ? `${wrongMemo.trim()}\n\n[OMR 기록] 내 답: ${myMark} / 정답: ${correct}`
      : `[OMR 기록] ${cleanRound} ${num}번 문항 오답 (내 답: ${myMark} / 정답: ${correct})\n사료 단서와 오답 선지 4개를 정리해 두세요.`

    onAddWrongCard({
      title: `[기출오답] ${cleanRound} ${num}번`,
      eraId: wrongEra,
      type: '기출오답',
      externalUrl: EXAM_PAST_ARCHIVE_URL,
      source: `${cleanRound} ${num}번 (국사편찬위원회 공식 기출)`,
      imageDataUrl: null,
      imageName: null,
      keywords: [cleanRound, `${num}번 오답`],
      content: memoBody,
      completed: false,
      needsReview: true,
    })
    setSavedWrongNums((prev) => new Set(prev).add(num))
    setActiveWrongNum(null)
    setWrongMemo('')
    onNotify(`${cleanRound} ${num}번을 자료실 '기출오답' 카드로 저장했습니다.`, 'success')
  }

  return (
    <div className="space-y-4">
      {/* Official Archive & Timer Bar */}
      <section className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-ink">
                국사편찬위원회 공식 무료 기출문제 연동
              </h3>
              <p className="mt-0.5 text-xs text-ink-muted leading-relaxed">
                공식 시험 자료실에서 최근 회차 문제지·정답표 PDF를 무료로 내려받아 보면서, 아래 80분 타이머와 OMR에 마킹·채점하세요.
              </p>
            </div>
            <a
              id="link-official-past-exams"
              href={EXAM_PAST_ARCHIVE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-dark transition-colors"
            >
              공식 기출 자료실 열기
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <label htmlFor="input-omr-round" className="text-xs font-semibold text-ink-muted">
              응시 회차:
            </label>
            <input
              id="input-omr-round"
              type="text"
              value={roundLabel}
              onChange={(e) => setRoundLabel(e.target.value)}
              placeholder="예: 제81회 심화"
              className="w-40 rounded-lg border border-line-strong bg-paper px-3 py-1.5 text-xs font-semibold text-ink"
            />
            <span className="tabular-nums text-xs text-ink-subtle">
              마킹 <strong className="text-ink">{markedCount}</strong>/50 · 정답입력{' '}
              <strong className="text-ink">{keyCount}</strong>/50 · 총점{' '}
              <strong className="text-ink">{totalPoints}</strong>점
            </span>
          </div>
        </div>

        {/* 80-minute real exam timer */}
        <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-muted">
              <Clock className="h-4 w-4 text-indigo-brand" />
              실전 80분 타이머
            </span>
            <span
              className={`tabular-nums rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                remainingSec <= 600
                  ? 'bg-vermilion-soft text-vermilion'
                  : running
                    ? 'bg-celadon-soft text-celadon'
                    : 'bg-paper-deep text-ink-muted'
              }`}
            >
              {remainingSec === 0 ? '시간 종료' : running ? '진행 중' : '대기'}
            </span>
          </div>

          <div className="my-2 flex items-baseline justify-between gap-3">
            <p
              id="omr-timer-display"
              className={`tabular-nums text-3xl font-bold tracking-tight ${
                remainingSec <= 600 ? 'text-vermilion' : 'text-ink'
              }`}
            >
              {formatTimer(remainingSec)}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                id="btn-omr-timer-toggle"
                type="button"
                onClick={() => setRunning((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-dark transition-colors"
              >
                {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {running ? '일시정지' : '시작'}
              </button>
              <button
                type="button"
                onClick={handleResetOmr}
                className="inline-flex items-center gap-1 rounded-lg border border-line-strong bg-paper px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-paper-deep transition-colors"
                title="OMR 마킹 및 타이머 초기화"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                초기화
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Answer key bulk input & grading controls */}
      <section className="rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              id="btn-toggle-omr-keys"
              type="button"
              onClick={() => setShowKeyInput((prev) => !prev)}
              className="rounded-lg border border-line-strong bg-paper px-3 py-2 text-xs font-semibold text-ink hover:bg-paper-deep transition-colors"
            >
              {showKeyInput ? '정답표 입력창 닫기' : `정답표 일괄 입력 (${keyCount}/50)`}
            </button>
            <button
              type="button"
              onClick={() => {
                const resetPts: Record<number, 1 | 2 | 3> = {}
                for (const n of NUMBERS) resetPts[n] = 2
                setPointsMap(resetPts)
                onNotify('전체 50문항 배점을 균등 2점(총 100점)으로 맞췄습니다.', 'info')
              }}
              className="rounded-lg border border-line bg-surface px-2.5 py-2 text-xs font-medium text-ink-muted hover:text-ink"
            >
              배점 2점 균등
            </button>
          </div>

          <button
            id="btn-omr-grade"
            type="button"
            onClick={handleGrade}
            className="inline-flex items-center gap-1.5 rounded-lg bg-celadon px-4 py-2 text-xs font-semibold text-white hover:bg-[#175540] transition-colors"
          >
            <Trophy className="h-4 w-4" />
            자동 채점하기
          </button>
        </div>

        {showKeyInput && (
          <div className="rounded-xl border border-line bg-paper p-3.5 space-y-2.5">
            <label htmlFor="textarea-omr-bulk-keys" className="block text-xs font-bold text-ink">
              공식 정답표 1~50번 붙여넣기 (숫자 1~5만 자동 인식)
            </label>
            <textarea
              id="textarea-omr-bulk-keys"
              rows={2}
              value={bulkAnswerText}
              onChange={(e) => setBulkAnswerText(e.target.value)}
              placeholder="예: 1 3 2 5 4 2 1 ... 또는 1325421... (공백·줄바꿈·쉼표 상관없이 1~5 숫자만 순서대로 인식합니다)"
              className="w-full rounded-lg border border-line-strong bg-surface p-2.5 font-mono text-xs text-ink"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="tabular-nums text-[11px] text-ink-subtle">
                인식된 정답 숫자: {bulkAnswerText.replace(/[^1-5]/g, '').length}개
              </span>
              <button
                id="btn-apply-omr-keys"
                type="button"
                onClick={handleApplyBulkKeys}
                className="rounded-lg bg-indigo-brand px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-dark transition-colors"
              >
                정답표 반영
              </button>
            </div>
          </div>
        )}

        {/* Grading Result Banner */}
        {gradingResult && (
          <div className="rounded-xl border border-[#c9daf0] bg-indigo-soft p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-indigo-brand">{roundLabel} 채점 결과</p>
                <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
                  <span className="tabular-nums text-2xl font-bold text-ink">
                    {gradingResult.score} / {gradingResult.maxScore}점
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      gradingResult.grade === '1급'
                        ? 'bg-celadon text-white'
                        : gradingResult.grade === '불합격'
                          ? 'bg-vermilion text-white'
                          : 'bg-indigo-brand text-white'
                    }`}
                  >
                    {gradingResult.grade}
                  </span>
                  <span className="tabular-nums text-xs text-ink-muted">
                    정답 {gradingResult.correctCount} / {gradingResult.gradedCount}문항
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGraded(false)}
                className="rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-paper-deep"
              >
                계속 수정
              </button>
            </div>

            {gradingResult.wrongNumbers.length > 0 && (
              <div className="border-t border-[#c9daf0] pt-3 space-y-2">
                <p className="text-xs font-bold text-vermilion">
                  틀린 문항 ({gradingResult.wrongNumbers.length}개) — 번호를 눌러 바로 오답 카드로 등록하세요:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {gradingResult.wrongNumbers.map((num) => {
                    const saved = savedWrongNums.has(num)
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => {
                          setActiveWrongNum(activeWrongNum === num ? null : num)
                          setWrongMemo('')
                        }}
                        className={`tabular-nums rounded-md border px-2.5 py-1 text-xs font-bold transition-colors ${
                          saved
                            ? 'border-[#bfe0d4] bg-celadon-soft text-celadon'
                            : activeWrongNum === num
                              ? 'border-vermilion bg-vermilion text-white'
                              : 'border-[#edc8c4] bg-surface text-vermilion hover:bg-vermilion-soft'
                        }`}
                      >
                        {num}번 {saved && '✓'}
                      </button>
                    )
                  })}
                </div>

                {activeWrongNum !== null && (
                  <div className="mt-2 rounded-xl border border-line bg-surface p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-ink">
                        {roundLabel} {activeWrongNum}번 오답 카드 등록 (내 답:{' '}
                        {marks[activeWrongNum] ?? '미마킹'} / 정답: {answerKeys[activeWrongNum]})
                      </span>
                      <select
                        aria-label="오답 시대 선택"
                        value={wrongEra}
                        onChange={(e) => setWrongEra(e.target.value as EraId)}
                        className="rounded-md border border-line-strong bg-paper px-2 py-1 text-xs font-medium text-ink"
                      >
                        {ERAS.map((era) => (
                          <option key={era.id} value={era.id}>
                            {era.code} {era.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <textarea
                      rows={2}
                      value={wrongMemo}
                      onChange={(e) => setWrongMemo(e.target.value)}
                      placeholder="왜 틀렸는지 사료 단서·헷갈린 선지를 짧게 적어 두세요 (비워 둬도 기본 기록으로 저장됩니다)"
                      className="w-full rounded-lg border border-line-strong bg-paper/60 p-2 text-xs text-ink"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveWrongNum(null)}
                        className="rounded-lg px-3 py-1.5 text-xs text-ink-muted hover:text-ink"
                      >
                        취소
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveWrongNote(activeWrongNum)}
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-brand px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-dark"
                      >
                        <BookmarkPlus className="h-3.5 w-3.5" />
                        자료실 기출오답에 저장
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 50-Question OMR Bubble Grid */}
      <section className="rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-ink">50문항 OMR 답안지</h3>
          <span className="text-[11px] text-ink-subtle">
            번호 옆 배점(1/2/3점)을 눌러 실제 시험지 배점에 맞출 수 있습니다.
          </span>
        </div>

        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
          {NUMBERS.map((num) => {
            const selected = marks[num]
            const key = answerKeys[num]
            const pt = pointsMap[num] ?? 2
            const isCorrect = graded && key && selected === key
            const isWrong = graded && key && selected !== key

            return (
              <div
                key={num}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
                  isCorrect
                    ? 'border-[#bfe0d4] bg-celadon-soft/50'
                    : isWrong
                      ? 'border-[#edc8c4] bg-vermilion-soft/50'
                      : 'border-line bg-paper/50'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="tabular-nums w-6 text-xs font-bold text-ink">{num}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const nextPt: 1 | 2 | 3 = pt === 2 ? 3 : pt === 3 ? 1 : 2
                      setPointsMap((prev) => ({ ...prev, [num]: nextPt }))
                    }}
                    className="tabular-nums rounded border border-line bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-ink-muted hover:border-line-strong"
                    title="클릭하여 배점 변경 (1점/2점/3점)"
                  >
                    {pt}점
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  {CHOICES.map((choice) => {
                    const active = selected === choice
                    const isRightKey = graded && key === choice
                    return (
                      <button
                        key={choice}
                        type="button"
                        onClick={() => {
                          setMarks((prev) => {
                            const next = { ...prev }
                            if (next[num] === choice) delete next[num]
                            else next[num] = choice
                            return next
                          })
                        }}
                        aria-label={`${num}번 ${choice}번 선택`}
                        aria-pressed={active}
                        className={`tabular-nums flex h-7 w-7 items-center justify-center rounded-full border text-xs font-bold transition-colors ${
                          active && isWrong
                            ? 'border-vermilion bg-vermilion text-white'
                            : isRightKey
                              ? 'border-celadon bg-celadon text-white'
                              : active
                                ? 'border-indigo-brand bg-indigo-brand text-white'
                                : 'border-line-strong bg-surface text-ink-muted hover:border-indigo-brand hover:text-indigo-brand'
                        }`}
                      >
                        {choice}
                      </button>
                    )
                  })}
                </div>

                <div className="w-4 shrink-0 text-right">
                  {isCorrect && <CheckCircle2 className="h-4 w-4 text-celadon" />}
                  {isWrong && <XCircle className="h-4 w-4 text-vermilion" />}
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
