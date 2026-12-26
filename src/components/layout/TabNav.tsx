import { BrainCircuit, ClipboardCheck, FolderKanban, LayoutDashboard } from 'lucide-react'
import type { TabId } from '../../types/study'

interface TabNavProps {
  activeTab: TabId
  reviewCount: number
  onChange: (tab: TabId) => void
}

const TABS: {
  id: TabId
  label: string
  shortLabel: string
  icon: typeof LayoutDashboard
}[] = [
  { id: 'dashboard', label: '대시보드', shortLabel: '대시보드', icon: LayoutDashboard },
  { id: 'library', label: '시대별 자료실', shortLabel: '자료실', icon: FolderKanban },
  { id: 'review', label: '암기 및 오답 복습', shortLabel: '암기·복습', icon: BrainCircuit },
  { id: 'exam', label: '기출 · 모의고사', shortLabel: '기출·모의', icon: ClipboardCheck },
]

export function TabNav({ activeTab, reviewCount, onChange }: TabNavProps) {
  return (
    <nav
      aria-label="주요 메뉴"
      className="border-b border-line bg-surface/80 overflow-x-auto"
    >
      <div className="mx-auto flex max-w-6xl gap-1 px-4 sm:px-6 whitespace-nowrap">
        {TABS.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              id={`tab-btn-${tab.id}`}
              type="button"
              onClick={() => onChange(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex shrink-0 items-center gap-1.5 border-b-2 px-2.5 py-3 text-xs font-semibold transition-colors sm:gap-2 sm:px-4 sm:text-sm ${
                isActive
                  ? 'border-indigo-brand text-indigo-brand'
                  : 'border-transparent text-ink-muted hover:text-ink'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.shortLabel}</span>
              {tab.id === 'review' && reviewCount > 0 && (
                <span className="tabular-nums rounded-full bg-vermilion-soft px-2 py-0.5 text-[11px] font-bold text-vermilion">
                  {reviewCount}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
