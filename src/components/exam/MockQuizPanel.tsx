import { useEffect, useMemo, useState } from 'react'
import {
  BookmarkPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react'
import { ERA_MAP, ERAS } from '../../constants/eras'
import {
  MOCK_EXAM_QUESTIONS,
  MOCK_EXAM_SOURCE,
  MOCK_EXAM_TITLE,
} from '../../constants/mockExam'
import type { CardDraft } from '../../hooks/useStudyStore'
import type {
  EraId,
  ExamAttemptRecord,
  ExamGrade,
  MockQuestion,
  StudyCard,
} from '../../types/study'

const EXAM_DURATION_SECONDS = 80 * 60
const CIRCLED = ['①', '②', '③', '④', '⑤'] as const

type QuizStyle = 'practice' | 'real'

interface MockQuizPanelProps {
  existingCards: StudyCard[]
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

export function MockQuizPanel({
  existingCards,
  onSaveAttempt,
  onAddWrongCard,
  onNotify,
}: MockQuizPanelProps) {
  const [quizStyle, setQuizStyle] = useState<QuizStyle>('practice')
  const [eraFilter, setEraFilter] = useState<EraId | 'all'>('all')
  const [currentIdx, setCurrentIdx] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [remainingSec, setRemainingSec] = useState(EXAM_DURATION_SECONDS)
  const [timerRunning, setTimerRunning] = useState(false)

  useEffect(() => {
    if (!timerRunning || quizStyle !== 'real' || submitted) return
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setTimerRunning(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [timerRunning, quizStyle, submitted])

  const activeQuestions = useMemo(() => {
    if (quizStyle === 'real' || eraFilter === 'all') return MOCK_EXAM_QUESTIONS
    return MOCK_EXAM_QUESTIONS.filter((q) => q.eraId === eraFilter)
  }, [quizStyle, eraFilter])

  const safeIdx = Math.min(currentIdx, Math.max(0, activeQuestions.length - 1))
  const question: MockQuestion | undefined = activeQuestions[safeIdx]

  const existingTitleSet = useMemo(
    () => new Set(existingCards.map((c) => c.title)),
    [existingCards]
  )

  const answeredInActive = useMemo(
    () => activeQuestions.filter((q) => answers[q.number] !== undefined).length,
    [activeQuestions, answers]
  )

  const resultSummary = useMemo(() => {
    if (!submitted) return null
    let score = 0
    let maxScore = 0
    let correctCount = 0
    const wrongQuestions: MockQuestion[] = []
    const eraStats = new Map<EraId, { total: number; correct: number }>()

    for (const q of activeQuestions) {
      maxScore += q.points
      const stat = eraStats.get(q.eraId) ?? { total: 0, correct: 0 }
      stat.total += 1
      if (answers[q.number] === q.answer) {
        score += q.points
        correctCount += 1
        stat.correct += 1
      } else {
        wrongQuestions.push(q)
      }
      eraStats.set(q.eraId, stat)
    }

    const normalized = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0
    return {
      score,
      maxScore,
      normalized,
      correctCount,
      wrongQuestions,
      eraStats,
      grade: getGrade(maxScore === 100 ? score : normalized),
    }
  }, [submitted, activeQuestions, answers])

  const handleSelectChoice = (qNum: number, choice: number) => {
    if (submitted) return
    if (quizStyle === 'real' && !timerRunning) {
      setTimerRunning(true)
    }
    setAnswers((prev) => ({ ...prev, [qNum]: choice }))
  }

  const handleSubmitExam = () => {
    setTimerRunning(false)
    setSubmitted(true)

    let score = 0
    let maxScore = 0
    let correctCount = 0
    const wrongNumbers: number[] = []
    for (const q of activeQuestions) {
      maxScore += q.points
      if (answers[q.number] === q.answer) {
        score += q.points
        correctCount += 1
      } else {
        wrongNumbers.push(q.number)
      }
    }
    const normalized = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0
    const grade = getGrade(maxScore === 100 ? score : normalized)
    const scopeLabel =
      quizStyle === 'real'
        ? MOCK_EXAM_TITLE
        : eraFilter === 'all'
          ? '자체 모의 퀴즈 (전 범위 연습)'
          : `자체 모의 퀴즈 (${ERA_MAP[eraFilter].name})`

    onSaveAttempt({
      mode: 'mock',
      title: scopeLabel,
      score,
      maxScore,
      correctCount,
      totalQuestions: activeQuestions.length,
      grade,
      elapsedSeconds: quizStyle === 'real' ? EXAM_DURATION_SECONDS - remainingSec : 0,
      wrongNumbers,
    })
    onNotify(`채점 완료! ${score}/${maxScore}점 (${grade})`, 'success')
  }

  const handleReset = () => {
    setAnswers({})
    setSubmitted(false)
    setCurrentIdx(0)
    setRemainingSec(EXAM_DURATION_SECONDS)
    setTimerRunning(false)
    onNotify('모의 퀴즈 풀이 상태를 초기화했습니다.', 'info')
  }

  const buildCardDraftFromQuestion = (q: MockQuestion): CardDraft => {
    const title = `[모의오답] ${q.number}번 · ${ERA_MAP[q.eraId].shortName} (${q.keywords[0] ?? '핵심'})`
    const correctText = `${CIRCLED[q.answer - 1]} ${q.choices[q.answer - 1]}`
    const myPick = answers[q.number]
    const myPickText = myPick ? `${CIRCLED[myPick - 1]} ${q.choices[myPick - 1]}` : '미선택'

    return {
      title,
      eraId: q.eraId,
      type: '기출오답',
      externalUrl: '',
      source: `${MOCK_EXAM_SOURCE} · ${q.number}번 (${q.points}점)`,
      imageDataUrl: null,
      imageName: null,
      keywords: q.keywords,
      content: `① 제시문·질문: ${q.sourceBox}\n→ ${q.stem}\n② 정답: ${correctText} (내 선택: ${myPickText})\n③ 핵심 해설: ${q.explanation}`,
      completed: false,
      needsReview: true,
    }
  }

  const handleSaveSingleWrongCard = (q: MockQuestion) => {
    const draft = buildCardDraftFromQuestion(q)
    if (existingTitleSet.has(draft.title)) {
      onNotify(`${q.number}번 오답 카드가 이미 자료실에 저장되어 있습니다.`, 'info')
      return
    }
    onAddWrongCard(draft)
    onNotify(`${q.number}번 문제를 자료실 '기출오답' 카드에 저장했습니다.`, 'success')
  }

  const handleSaveAllWrongCards = () => {
    if (!resultSummary || resultSummary.wrongQuestions.length === 0) return
    let added = 0
    for (const q of resultSummary.wrongQuestions) {
      const draft = buildCardDraftFromQuestion(q)
      if (!existingTitleSet.has(draft.title)) {
        onAddWrongCard(draft)
        added += 1
      }
    }
    if (added > 0) {
      onNotify(`틀린 문제 ${added}건을 자료실 '기출오답' 카드로 일괄 저장했습니다.`, 'success')
    } else {
      onNotify('틀린 문제가 이미 모두 자료실에 저장되어 있습니다.', 'info')
    }
  }

  const showImmediateFeedback =
    question &&
    (submitted || (quizStyle === 'practice' && answers[question.number] !== undefined))

  return (
    <div className="space-y-4">
      {/* Mode & Filter Header */}
      <section className="rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl border border-line bg-paper p-1" role="group" aria-label="모의 퀴즈 진행 방식">
              <button
                id="mock-style-practice"
                type="button"
                onClick={() => {
                  setQuizStyle('practice')
                  setTimerRunning(false)
                  setSubmitted(false)
                  setCurrentIdx(0)
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  quizStyle === 'practice'
                    ? 'bg-surface text-indigo-brand shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                연습 모드 (즉시 해설)
              </button>
              <button
                id="mock-style-real"
                type="button"
                onClick={() => {
                  setQuizStyle('real')
                  setEraFilter('all')
                  setSubmitted(false)
                  setCurrentIdx(0)
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  quizStyle === 'real'
                    ? 'bg-surface text-vermilion shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                실전 50문항 (80분)
              </button>
            </div>

            {quizStyle === 'practice' && (
              <select
                id="select-mock-era-filter"
                aria-label="모의 퀴즈 시대 필터"
                value={eraFilter}
                onChange={(e) => {
                  setEraFilter(e.target.value as EraId | 'all')
                  setCurrentIdx(0)
                  setSubmitted(false)
                }}
                className="rounded-lg border border-line-strong bg-paper px-3 py-2 text-xs font-semibold text-ink"
              >
                <option value="all">전 범위 (50문항 · 100점)</option>
                {ERAS.map((era) => {
                  const cnt = MOCK_EXAM_QUESTIONS.filter((q) => q.eraId === era.id).length
                  return (
                    <option key={era.id} value={era.id}>
                      {era.code} {era.name} ({cnt}문항)
                    </option>
                  )
                })}
              </select>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {quizStyle === 'real' && (
              <div className="inline-flex items-center gap-2 rounded-lg border border-line bg-paper px-3 py-1.5">
                <Clock className="h-3.5 w-3.5 text-indigo-brand" />
                <span
                  className={`tabular-nums text-xs font-bold ${
                    remainingSec <= 600 ? 'text-vermilion' : 'text-ink'
                  }`}
                >
                  {formatTimer(remainingSec)}
                </span>
                {!submitted && (
                  <button
                    type="button"
                    onClick={() => setTimerRunning((prev) => !prev)}
                    className="rounded bg-surface px-1.5 py-0.5 text-[11px] font-semibold text-indigo-brand border border-line"
                    aria-label={timerRunning ? '타이머 일시정지' : '타이머 시작'}
                  >
                    {timerRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-paper-deep transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              다시 풀기
            </button>

            {!submitted && (
              <button
                id="btn-mock-submit"
                type="button"
                onClick={handleSubmitExam}
                className="inline-flex items-center gap-1.5 rounded-lg bg-celadon px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#175540] transition-colors"
              >
                <Trophy className="h-3.5 w-3.5" />
                채점 ({answeredInActive}/{activeQuestions.length})
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Graded Result Summary */}
      {resultSummary && (
        <section className="rounded-2xl border border-[#c9daf0] bg-indigo-soft p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-indigo-brand">모의고사 채점 결과</p>
              <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
                <span className="tabular-nums text-3xl font-bold text-ink">
                  {resultSummary.score} / {resultSummary.maxScore}점
                </span>
                <span
                  className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                    resultSummary.grade === '1급'
                      ? 'bg-celadon text-white'
                      : resultSummary.grade === '불합격'
                        ? 'bg-vermilion text-white'
                        : 'bg-indigo-brand text-white'
                  }`}
                >
                  {resultSummary.grade}
                </span>
                <span className="tabular-nums text-xs text-ink-muted">
                  정답 {resultSummary.correctCount} / {activeQuestions.length}문항
                </span>
              </div>
            </div>

            {resultSummary.wrongQuestions.length > 0 && (
              <button
                id="btn-save-all-mock-wrong"
                type="button"
                onClick={handleSaveAllWrongCards}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-brand px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-dark transition-colors"
              >
                <BookmarkPlus className="h-4 w-4" />
                틀린 문제 {resultSummary.wrongQuestions.length}건 오답 노트 일괄 저장
              </button>
            )}
          </div>

          {/* Per-era breakdown */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {ERAS.filter((era) => resultSummary.eraStats.has(era.id)).map((era) => {
              const st = resultSummary.eraStats.get(era.id)!
              const pct = Math.round((st.correct / st.total) * 100)
              return (
                <div key={era.id} className="rounded-xl border border-[#c9daf0] bg-surface p-2.5">
                  <p className="truncate text-[11px] font-bold text-ink">{era.shortName}</p>
                  <p className="mt-1 tabular-nums text-xs font-bold text-indigo-brand">
                    {st.correct}/{st.total}{' '}
                    <span className="font-medium text-ink-subtle">({pct}%)</span>
                  </p>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* Main Question + Number Grid */}
      {question && (
        <div className="grid gap-4 lg:grid-cols-[1.55fr_0.85fr]">
          {/* Active Question Card */}
          <article className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="tabular-nums rounded-lg bg-ink px-2.5 py-1 text-xs font-bold text-white">
                  {question.number}번
                </span>
                <span
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${ERA_MAP[question.eraId].badgeClass}`}
                >
                  {ERA_MAP[question.eraId].code} {ERA_MAP[question.eraId].name}
                </span>
                <span className="tabular-nums rounded-md bg-paper-deep px-2 py-0.5 text-[11px] font-bold text-ink-muted">
                  배점 {question.points}점
                </span>
              </div>
              <span className="tabular-nums text-xs font-medium text-ink-subtle">
                {safeIdx + 1} / {activeQuestions.length}
              </span>
            </div>

            {/* Source box */}
            <div className="rounded-xl border border-line bg-paper p-4 text-sm leading-relaxed text-ink study-prose whitespace-pre-wrap">
              {question.sourceBox}
            </div>

            {/* Stem */}
            <h3 className="whitespace-pre-wrap text-[15px] font-bold leading-snug text-ink study-prose">
              {question.stem}
            </h3>

            {/* 5 Choices */}
            <div className="space-y-2">
              {question.choices.map((text, idx) => {
                const choiceNum = idx + 1
                const picked = answers[question.number] === choiceNum
                const isAnswer = question.answer === choiceNum
                let btnStyle =
                  'border-line bg-surface text-ink hover:border-indigo-brand hover:bg-indigo-soft/40'

                if (showImmediateFeedback) {
                  if (isAnswer) {
                    btnStyle = 'border-celadon bg-celadon-soft text-celadon font-semibold'
                  } else if (picked && !isAnswer) {
                    btnStyle = 'border-vermilion bg-vermilion-soft text-vermilion'
                  } else {
                    btnStyle = 'border-line bg-paper/40 text-ink-muted'
                  }
                } else if (picked) {
                  btnStyle = 'border-indigo-brand bg-indigo-soft text-indigo-brand font-semibold'
                }

                return (
                  <button
                    key={choiceNum}
                    id={`mock-choice-${choiceNum}`}
                    type="button"
                    onClick={() => handleSelectChoice(question.number, choiceNum)}
                    className={`flex w-full items-start gap-2.5 rounded-xl border px-3.5 py-3 text-left text-sm leading-snug transition-colors study-prose ${btnStyle}`}
                  >
                    <span className="shrink-0 font-bold">{CIRCLED[idx]}</span>
                    <span className="flex-1">{text}</span>
                    {showImmediateFeedback && isAnswer && (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-celadon" />
                    )}
                    {showImmediateFeedback && picked && !isAnswer && (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-vermilion" />
                    )}
                  </button>
                )
              })}
            </div>

            {/* Explanation box */}
            {showImmediateFeedback && (
              <div className="rounded-xl border border-[#bfe0d4] bg-celadon-soft/60 p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-celadon">
                    정답: {CIRCLED[question.answer - 1]} ({question.answer}번){' '}
                    {answers[question.number] === question.answer ? '· 정답입니다!' : '· 오답입니다'}
                  </span>
                  <button
                    id="btn-save-single-mock-wrong"
                    type="button"
                    onClick={() => handleSaveSingleWrongCard(question)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#c9daf0] bg-surface px-2.5 py-1 text-xs font-semibold text-indigo-brand hover:bg-indigo-soft transition-colors"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" />
                    오답 카드 저장
                  </button>
                </div>
                <p className="text-xs leading-relaxed text-ink study-prose">
                  {question.explanation}
                </p>
              </div>
            )}

            {/* Prev / Next Navigation */}
            <div className="flex items-center justify-between border-t border-line pt-4">
              <button
                id="btn-mock-prev"
                type="button"
                disabled={safeIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-paper-deep disabled:opacity-45"
              >
                <ChevronLeft className="h-4 w-4" />
                이전 문항
              </button>
              <button
                id="btn-mock-next"
                type="button"
                disabled={safeIdx >= activeQuestions.length - 1}
                onClick={() =>
                  setCurrentIdx((i) => Math.min(activeQuestions.length - 1, i + 1))
                }
                className="inline-flex items-center gap-1 rounded-xl bg-indigo-brand px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-dark disabled:opacity-45"
              >
                다음 문항
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </article>

          {/* Question Navigator Grid */}
          <aside className="rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h4 className="text-xs font-bold text-ink">문항 번호판</h4>
                <span className="tabular-nums text-[11px] text-ink-muted">
                  풀이 {answeredInActive}/{activeQuestions.length}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10 lg:grid-cols-5">
                {activeQuestions.map((q, idx) => {
                  const picked = answers[q.number]
                  const isCurrent = idx === safeIdx
                  const showResult =
                    submitted || (quizStyle === 'practice' && picked !== undefined)
                  let cellClass = 'border-line bg-paper text-ink-muted hover:border-line-strong'
                  if (showResult && picked !== undefined) {
                    cellClass =
                      picked === q.answer
                        ? 'border-[#bfe0d4] bg-celadon-soft text-celadon font-bold'
                        : 'border-[#edc8c4] bg-vermilion-soft text-vermilion font-bold'
                  } else if (submitted && picked === undefined) {
                    cellClass = 'border-[#edc8c4] bg-vermilion-soft/50 text-vermilion'
                  } else if (picked !== undefined) {
                    cellClass = 'border-[#c9daf0] bg-indigo-soft text-indigo-brand font-bold'
                  }
                  return (
                    <button
                      key={q.number}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`tabular-nums rounded-lg border py-1.5 text-xs transition-colors ${cellClass} ${
                        isCurrent ? 'ring-2 ring-indigo-brand ring-offset-1' : ''
                      }`}
                    >
                      {q.number}
                    </button>
                  )
                })}
              </div>
            </div>

            <p className="rounded-xl bg-paper p-3 text-[11px] leading-relaxed text-ink-subtle">
              출처: {MOCK_EXAM_SOURCE}. 실제 기출 원문·사진 복제 없이 1급 빈출 사료·순서·비교 유형으로 구성한 자체 모의 문항입니다.
            </p>
          </aside>
        </div>
      )}
    </div>
  )
}
