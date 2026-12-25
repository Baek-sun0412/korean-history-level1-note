import { useState } from 'react'
import { CheckSquare, ChevronDown, ChevronUp, Plus, Square, Trash2 } from 'lucide-react'
import type { CurriculumWeek } from '../../types/study'

interface CurriculumChecklistProps {
  curriculum: CurriculumWeek[]
  onToggleTask: (weekNum: number, taskId: string) => void
  onAddTask: (weekNum: number, text: string) => void
  onDeleteTask: (weekNum: number, taskId: string) => void
}

export function CurriculumChecklist({
  curriculum,
  onToggleTask,
  onAddTask,
  onDeleteTask,
}: CurriculumChecklistProps) {
  const [expandedWeek, setExpandedWeek] = useState<number>(1)
  const [newTaskDrafts, setNewTaskDrafts] = useState<Record<number, string>>({})

  const allTasks = curriculum.flatMap((w) => w.tasks)
  const completedTasks = allTasks.filter((t) => t.done).length
  const totalPct =
    allTasks.length === 0 ? 0 : Math.round((completedTasks / allTasks.length) * 100)

  const handleAdd = (weekNum: number) => {
    const text = (newTaskDrafts[weekNum] ?? '').trim()
    if (!text) return
    onAddTask(weekNum, text)
    setNewTaskDrafts((prev) => ({ ...prev, [weekNum]: '' }))
  }

  return (
    <section className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-ink">7주차 커리큘럼 체크리스트</h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            제82회(2027-02-13) 기준 하루 1.5~2시간 · 개항기 보강 · 기출 분산 배치 반영안
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="h-2 w-28 overflow-hidden rounded-full bg-paper-deep sm:w-36">
            <div
              className="h-full rounded-full bg-indigo-brand transition-all duration-300"
              style={{ width: `${totalPct}%` }}
            />
          </div>
          <span className="tabular-nums text-xs font-bold text-indigo-brand">
            {completedTasks}/{allTasks.length} ({totalPct}%)
          </span>
        </div>
      </div>

      <div className="mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line">
        {curriculum.map((week) => {
          const weekDone = week.tasks.filter((t) => t.done).length
          const isOpen = expandedWeek === week.week
          const isWeekComplete = week.tasks.length > 0 && weekDone === week.tasks.length

          return (
            <div key={week.week} className="bg-surface">
              <button
                id={`curriculum-week-toggle-${week.week}`}
                type="button"
                onClick={() => setExpandedWeek(isOpen ? 0 : week.week)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-paper/80 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-ink">{week.title}</span>
                    {week.periodLabel && (
                      <span className="tabular-nums rounded-md bg-paper-deep px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                        {week.periodLabel}
                      </span>
                    )}
                    {isWeekComplete && (
                      <span className="rounded-md bg-celadon-soft px-2 py-0.5 text-[11px] font-semibold text-celadon">
                        완료
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-ink-muted">{week.goal}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <span className="tabular-nums text-xs font-semibold text-ink-muted">
                    {weekDone}/{week.tasks.length}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-ink-subtle" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-ink-subtle" />
                  )}
                </div>
              </button>

              {isOpen && (
                <div className="border-t border-line bg-paper/55 px-4 py-3.5 space-y-2.5">
                  {week.tasks.length === 0 ? (
                    <p className="text-xs text-ink-subtle">등록된 할 일이 없습니다.</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {week.tasks.map((task) => (
                        <li
                          key={task.id}
                          className="group flex items-start justify-between gap-2 rounded-lg px-2 py-1.5 hover:bg-surface transition-colors"
                        >
                          <button
                            type="button"
                            onClick={() => onToggleTask(week.week, task.id)}
                            className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
                          >
                            {task.done ? (
                              <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-celadon" />
                            ) : (
                              <Square className="mt-0.5 h-4 w-4 shrink-0 text-ink-subtle" />
                            )}
                            <span
                              className={`text-sm leading-snug study-prose ${
                                task.done ? 'text-ink-subtle line-through' : 'text-ink'
                              }`}
                            >
                              {task.text}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteTask(week.week, task.id)}
                            className="rounded-md p-1 text-ink-subtle opacity-60 hover:bg-vermilion-soft hover:text-vermilion hover:opacity-100 transition-colors"
                            aria-label={`${task.text} 삭제`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      handleAdd(week.week)
                    }}
                    className="flex gap-2 pt-1"
                  >
                    <input
                      type="text"
                      value={newTaskDrafts[week.week] ?? ''}
                      onChange={(e) =>
                        setNewTaskDrafts((prev) => ({
                          ...prev,
                          [week.week]: e.target.value,
                        }))
                      }
                      placeholder="이 주차에 학습 할 일 추가..."
                      className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs text-ink placeholder:text-ink-subtle"
                    />
                    <button
                      type="submit"
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-paper-deep transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      추가
                    </button>
                  </form>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
