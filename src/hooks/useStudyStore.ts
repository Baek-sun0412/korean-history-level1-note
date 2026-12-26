import { useCallback, useEffect, useState } from 'react'
import { createInitialAppData } from '../constants/sampleData'
import { estimateStorageBytes, loadAppData, saveAppData } from '../services/storage'
import type {
  AppData,
  EraId,
  ExamAttemptRecord,
  NotebookGroupId,
  StudyCard,
} from '../types/study'
import { mergeAppData } from '../utils/backup'

export type CardDraft = Omit<
  StudyCard,
  'id' | 'createdAt' | 'updatedAt' | 'notebookLmUploaded' | 'notebookLmUploadedAt'
> & {
  notebookLmUploaded?: boolean
  notebookLmUploadedAt?: string | null
}

export function useStudyStore(onError?: (message: string) => void) {
  const [data, setData] = useState<AppData>(() => loadAppData())
  const [bytesUsed, setBytesUsed] = useState<number>(() => estimateStorageBytes())

  useEffect(() => {
    const result = saveAppData(data)
    setBytesUsed(result.bytesUsed)
    if (!result.ok && result.error) {
      onError?.(result.error)
    }
  }, [data, onError])

  const setTargetExamDate = useCallback((dateStr: string) => {
    setData((prev) => ({
      ...prev,
      targetExamDate: dateStr,
      updatedAt: new Date().toISOString(),
    }))
  }, [])

  const addCard = useCallback((draft: CardDraft): StudyCard => {
    const now = new Date().toISOString()
    const newCard: StudyCard = {
      ...draft,
      id: crypto.randomUUID(),
      notebookLmUploaded: draft.notebookLmUploaded ?? false,
      notebookLmUploadedAt: draft.notebookLmUploadedAt ?? null,
      createdAt: now,
      updatedAt: now,
    }
    setData((prev) => ({
      ...prev,
      cards: [newCard, ...prev.cards],
      updatedAt: now,
    }))
    return newCard
  }, [])

  const updateCard = useCallback((id: string, patch: Partial<StudyCard>) => {
    const now = new Date().toISOString()
    setData((prev) => ({
      ...prev,
      cards: prev.cards.map((card) =>
        card.id === id ? { ...card, ...patch, updatedAt: now } : card
      ),
      updatedAt: now,
    }))
  }, [])

  const deleteCard = useCallback((id: string) => {
    const now = new Date().toISOString()
    setData((prev) => ({
      ...prev,
      cards: prev.cards.filter((card) => card.id !== id),
      updatedAt: now,
    }))
  }, [])

  const toggleCardCompleted = useCallback((id: string) => {
    const now = new Date().toISOString()
    setData((prev) => ({
      ...prev,
      cards: prev.cards.map((card) =>
        card.id === id ? { ...card, completed: !card.completed, updatedAt: now } : card
      ),
      updatedAt: now,
    }))
  }, [])

  const toggleCardReview = useCallback((id: string) => {
    const now = new Date().toISOString()
    setData((prev) => ({
      ...prev,
      cards: prev.cards.map((card) =>
        card.id === id ? { ...card, needsReview: !card.needsReview, updatedAt: now } : card
      ),
      updatedAt: now,
    }))
  }, [])

  const toggleCardUploaded = useCallback((id: string) => {
    const now = new Date().toISOString()
    setData((prev) => ({
      ...prev,
      cards: prev.cards.map((card) => {
        if (card.id !== id) return card
        const next = !card.notebookLmUploaded
        return {
          ...card,
          notebookLmUploaded: next,
          notebookLmUploadedAt: next ? now : null,
          updatedAt: now,
        }
      }),
      updatedAt: now,
    }))
  }, [])

  const markCardsUploaded = useCallback((ids: string[]) => {
    if (ids.length === 0) return
    const idSet = new Set(ids)
    const now = new Date().toISOString()
    setData((prev) => ({
      ...prev,
      cards: prev.cards.map((card) =>
        idSet.has(card.id)
          ? {
              ...card,
              notebookLmUploaded: true,
              notebookLmUploadedAt: now,
              updatedAt: now,
            }
          : card
      ),
      updatedAt: now,
    }))
  }, [])

  const toggleCurriculumTask = useCallback((weekNum: number, taskId: string) => {
    const now = new Date().toISOString()
    setData((prev) => ({
      ...prev,
      curriculum: prev.curriculum.map((week) =>
        week.week === weekNum
          ? {
              ...week,
              tasks: week.tasks.map((task) =>
                task.id === taskId ? { ...task, done: !task.done } : task
              ),
            }
          : week
      ),
      updatedAt: now,
    }))
  }, [])

  const addCurriculumTask = useCallback((weekNum: number, text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    const now = new Date().toISOString()
    setData((prev) => ({
      ...prev,
      curriculum: prev.curriculum.map((week) =>
        week.week === weekNum
          ? {
              ...week,
              tasks: [...week.tasks, { id: crypto.randomUUID(), text: trimmed, done: false }],
            }
          : week
      ),
      updatedAt: now,
    }))
  }, [])

  const deleteCurriculumTask = useCallback((weekNum: number, taskId: string) => {
    const now = new Date().toISOString()
    setData((prev) => ({
      ...prev,
      curriculum: prev.curriculum.map((week) =>
        week.week === weekNum
          ? {
              ...week,
              tasks: week.tasks.filter((task) => task.id !== taskId),
            }
          : week
      ),
      updatedAt: now,
    }))
  }, [])

  const setGroupNotebookLink = useCallback((groupId: NotebookGroupId, url: string) => {
    const now = new Date().toISOString()
    setData((prev) => ({
      ...prev,
      notebookLmLinks: {
        ...prev.notebookLmLinks,
        groups: {
          ...prev.notebookLmLinks.groups,
          [groupId]: url,
        },
      },
      updatedAt: now,
    }))
  }, [])

  const setEraNotebookLink = useCallback((eraId: EraId, url: string) => {
    const now = new Date().toISOString()
    setData((prev) => ({
      ...prev,
      notebookLmLinks: {
        ...prev.notebookLmLinks,
        eras: {
          ...prev.notebookLmLinks.eras,
          [eraId]: url,
        },
      },
      updatedAt: now,
    }))
  }, [])

  const addExamAttempt = useCallback((record: Omit<ExamAttemptRecord, 'id' | 'createdAt'>) => {
    const now = new Date().toISOString()
    const created: ExamAttemptRecord = {
      ...record,
      id: crypto.randomUUID(),
      createdAt: now,
    }
    setData((prev) => ({
      ...prev,
      examHistory: [created, ...(prev.examHistory ?? [])].slice(0, 50),
      updatedAt: now,
    }))
    return created
  }, [])

  const deleteExamAttempt = useCallback((id: string) => {
    const now = new Date().toISOString()
    setData((prev) => ({
      ...prev,
      examHistory: (prev.examHistory ?? []).filter((item) => item.id !== id),
      updatedAt: now,
    }))
  }, [])

  const restoreData = useCallback((incoming: AppData, mode: 'replace' | 'merge') => {
    setData((prev) =>
      mode === 'replace'
        ? { ...incoming, updatedAt: new Date().toISOString() }
        : mergeAppData(prev, incoming)
    )
  }, [])

  const resetToSampleData = useCallback(() => {
    setData({
      ...createInitialAppData(),
      updatedAt: new Date().toISOString(),
    })
  }, [])

  return {
    data,
    bytesUsed,
    setTargetExamDate,
    addCard,
    updateCard,
    deleteCard,
    toggleCardCompleted,
    toggleCardReview,
    toggleCardUploaded,
    markCardsUploaded,
    toggleCurriculumTask,
    addCurriculumTask,
    deleteCurriculumTask,
    setGroupNotebookLink,
    setEraNotebookLink,
    addExamAttempt,
    deleteExamAttempt,
    restoreData,
    resetToSampleData,
  }
}
