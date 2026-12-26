import { useCallback, useEffect, useState } from 'react'
import { BackupModal } from './components/common/BackupModal'
import { ConfirmDialog } from './components/common/ConfirmDialog'
import { InstallAppModal } from './components/common/InstallAppModal'
import { ToastContainer, type ToastItem, type ToastTone } from './components/common/Toast'
import { DashboardTab } from './components/dashboard/DashboardTab'
import { AppHeader } from './components/layout/AppHeader'
import { TabNav } from './components/layout/TabNav'
import { LibraryTab } from './components/library/LibraryTab'
import { NotebookLmExportModal } from './components/library/NotebookLmExportModal'
import { StudyCardModal } from './components/library/StudyCardModal'
import { StudyDetailModal } from './components/library/StudyDetailModal'
import { ExamTab } from './components/exam/ExamTab'
import { ReviewTab } from './components/review/ReviewTab'
import { useStudyStore, type CardDraft } from './hooks/useStudyStore'
import type { EraId, StudyCard, TabId } from './types/study'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function App() {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [activeTab, setActiveTab] = useState<TabId>('dashboard')
  const [libraryEra, setLibraryEra] = useState<EraId | 'all'>('all')

  const [backupModalOpen, setBackupModalOpen] = useState(false)
  const [exportModalOpen, setExportModalOpen] = useState(false)
  const [installModalOpen, setInstallModalOpen] = useState(false)
  const [deferredInstallPrompt, setDeferredInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null)
  const [isStandalone, setIsStandalone] = useState(false)
  const [cardModalOpen, setCardModalOpen] = useState(false)
  const [editingCard, setEditingCard] = useState<StudyCard | null>(null)
  const [detailCardId, setDetailCardId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<StudyCard | null>(null)
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false)

  useEffect(() => {
    const checkStandalone = () => {
      const standaloneMedia = window.matchMedia?.('(display-mode: standalone)').matches
      const iosStandalone = (window.navigator as Navigator & { standalone?: boolean }).standalone === true
      setIsStandalone(Boolean(standaloneMedia || iosStandalone))
    }
    checkStandalone()

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault()
      setDeferredInstallPrompt(e as BeforeInstallPromptEvent)
    }
    const handleInstalled = () => {
      setDeferredInstallPrompt(null)
      setIsStandalone(true)
      setInstallModalOpen(false)
    }
    window.addEventListener('beforeinstallprompt', handleBeforeInstall)
    window.addEventListener('appinstalled', handleInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
      window.removeEventListener('appinstalled', handleInstalled)
    }
  }, [])

  const notify = useCallback((message: string, tone: ToastTone = 'info') => {
    const id = crypto.randomUUID()
    setToasts((prev) => [...prev, { id, message, tone }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id))
    }, 3600)
  }, [])

  const handleTriggerInstall = async () => {
    if (!deferredInstallPrompt) return
    await deferredInstallPrompt.prompt()
    const choice = await deferredInstallPrompt.userChoice
    if (choice.outcome === 'accepted') {
      notify('바탕화면에 바로가기 앱을 추가하고 있습니다.', 'success')
      setInstallModalOpen(false)
    }
    setDeferredInstallPrompt(null)
  }

  const handleStorageError = useCallback(
    (msg: string) => {
      notify(msg, 'error')
    },
    [notify]
  )

  const store = useStudyStore(handleStorageError)

  const detailCard = detailCardId
    ? store.data.cards.find((c) => c.id === detailCardId) ?? null
    : null

  const reviewCount = store.data.cards.filter(
    (c) => c.type === '기출오답' || c.needsReview
  ).length

  const handleSelectEraFromDashboard = (eraId: EraId) => {
    setLibraryEra(eraId)
    setActiveTab('library')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleOpenAddCard = () => {
    setEditingCard(null)
    setCardModalOpen(true)
  }

  const handleOpenEditCard = (card: StudyCard) => {
    setDetailCardId(null)
    setEditingCard(card)
    setCardModalOpen(true)
  }

  const handleSaveCard = (draft: CardDraft, editingId: string | null) => {
    if (editingId) {
      store.updateCard(editingId, draft)
      notify('학습자료를 수정했습니다.', 'success')
    } else {
      store.addCard(draft)
      notify('새 학습자료를 추가했습니다.', 'success')
    }
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) return
    store.deleteCard(deleteTarget.id)
    if (detailCardId === deleteTarget.id) setDetailCardId(null)
    notify(`'${deleteTarget.title}' 자료를 삭제했습니다.`, 'info')
    setDeleteTarget(null)
  }

  const handleConfirmReset = () => {
    store.resetToSampleData()
    setLibraryEra('all')
    setDetailCardId(null)
    setResetConfirmOpen(false)
    notify('7대 시대 기본 학습자료 70건과 기본 7주차 커리큘럼으로 초기화했습니다.', 'info')
  }

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader
        targetExamDate={store.data.targetExamDate}
        totalCards={store.data.cards.length}
        showInstallButton={!isStandalone}
        onOpenInstall={() => setInstallModalOpen(true)}
        onOpenBackup={() => setBackupModalOpen(true)}
        onOpenExport={() => setExportModalOpen(true)}
      />

      <TabNav
        activeTab={activeTab}
        reviewCount={reviewCount}
        onChange={setActiveTab}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'dashboard' && (
          <DashboardTab
            targetExamDate={store.data.targetExamDate}
            cards={store.data.cards}
            curriculum={store.data.curriculum}
            onChangeExamDate={(date) => {
              store.setTargetExamDate(date)
              notify(`목표 시험일을 ${date}로 변경했습니다.`, 'success')
            }}
            onSelectEra={handleSelectEraFromDashboard}
            onOpenReview={() => {
              setActiveTab('review')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            onToggleTask={store.toggleCurriculumTask}
            onAddTask={store.addCurriculumTask}
            onDeleteTask={store.deleteCurriculumTask}
          />
        )}

        {activeTab === 'library' && (
          <LibraryTab
            cards={store.data.cards}
            selectedEra={libraryEra}
            notebookLmLinks={store.data.notebookLmLinks}
            onChangeEra={setLibraryEra}
            onSaveEraNotebookLink={store.setEraNotebookLink}
            onAddNew={handleOpenAddCard}
            onOpenExport={() => setExportModalOpen(true)}
            onOpenDetail={(card) => setDetailCardId(card.id)}
            onEdit={handleOpenEditCard}
            onDelete={(card) => setDeleteTarget(card)}
            onToggleCompleted={store.toggleCardCompleted}
            onToggleReview={store.toggleCardReview}
            onToggleUploaded={store.toggleCardUploaded}
            onNotify={notify}
          />
        )}

        {activeTab === 'review' && (
          <ReviewTab
            cards={store.data.cards}
            onToggleCompleted={store.toggleCardCompleted}
            onToggleReview={store.toggleCardReview}
          />
        )}

        {activeTab === 'exam' && (
          <ExamTab
            cards={store.data.cards}
            examHistory={store.data.examHistory ?? []}
            onSaveAttempt={store.addExamAttempt}
            onDeleteAttempt={store.deleteExamAttempt}
            onAddWrongCard={store.addCard}
            onNotify={notify}
          />
        )}
      </main>

      <footer className="border-t border-line bg-paper/70 px-4 py-4 text-center text-[11px] text-ink-subtle sm:px-6">
        데이터는 현재 브라우저 localStorage에만 저장됩니다 · 주기적으로 상단 &lsquo;백업 · 복원&rsquo;에서 JSON 백업을 권장합니다 · 기본 자료 70건은 공적 한국사 사실 기반 자체 요약입니다.
      </footer>

      {/* Modals */}
      <StudyCardModal
        open={cardModalOpen}
        editingCard={editingCard}
        defaultEraId={libraryEra === 'all' ? 'prehistoric' : libraryEra}
        onClose={() => {
          setCardModalOpen(false)
          setEditingCard(null)
        }}
        onSave={handleSaveCard}
      />

      <StudyDetailModal
        card={detailCard}
        onClose={() => setDetailCardId(null)}
        onEdit={handleOpenEditCard}
        onDelete={(card) => setDeleteTarget(card)}
        onToggleCompleted={store.toggleCardCompleted}
        onToggleReview={store.toggleCardReview}
        onToggleUploaded={store.toggleCardUploaded}
      />

      <NotebookLmExportModal
        open={exportModalOpen}
        cards={store.data.cards}
        notebookLmLinks={store.data.notebookLmLinks}
        onClose={() => setExportModalOpen(false)}
        onMarkUploaded={store.markCardsUploaded}
        onSaveGroupLink={store.setGroupNotebookLink}
        onSaveEraLink={store.setEraNotebookLink}
        onNotify={notify}
      />

      <BackupModal
        open={backupModalOpen}
        data={store.data}
        bytesUsed={store.bytesUsed}
        onClose={() => setBackupModalOpen(false)}
        onRestore={store.restoreData}
        onRequestResetSamples={() => setResetConfirmOpen(true)}
        onNotify={notify}
      />

      <InstallAppModal
        open={installModalOpen}
        canPromptInstall={Boolean(deferredInstallPrompt)}
        onTriggerInstall={handleTriggerInstall}
        onClose={() => setInstallModalOpen(false)}
        onNotify={notify}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="학습자료 삭제"
        description={
          deleteTarget
            ? `'${deleteTarget.title}' 카드를 삭제할까요? 삭제 후에는 되돌릴 수 없습니다.`
            : ''
        }
        confirmLabel="삭제"
        tone="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={resetConfirmOpen}
        title="초기 기본 자료로 복원"
        description="현재 저장된 모든 학습자료와 체크리스트를 지우고 7대 시대 기본 학습자료 70건과 기본 7주차 커리큘럼으로 되돌립니다. 계속하기 전에 JSON 백업을 권장합니다."
        confirmLabel="초기화"
        tone="danger"
        onConfirm={handleConfirmReset}
        onCancel={() => setResetConfirmOpen(false)}
      />

      <ToastContainer
        items={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  )
}

export default App
