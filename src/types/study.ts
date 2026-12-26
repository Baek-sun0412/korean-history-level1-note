export type EraId =
  | 'prehistoric'
  | 'three-kingdoms'
  | 'goryeo'
  | 'joseon-early'
  | 'joseon-late'
  | 'modern-transition'
  | 'contemporary'

export type MaterialType = '노트북LM 슬라이드' | '마인드맵' | '핵심요약' | '기출오답'

export type TabId = 'dashboard' | 'library' | 'review' | 'exam'

export type NotebookGroupId = 'premodern' | 'modern' | 'wrong'

export type ExamGrade = '1급' | '2급' | '3급' | '불합격'

export interface ExamAttemptRecord {
  id: string
  mode: 'omr' | 'mock'
  title: string
  score: number
  maxScore: number
  correctCount: number
  totalQuestions: number
  grade: ExamGrade
  elapsedSeconds: number
  wrongNumbers: number[]
  createdAt: string
}

export interface MockQuestion {
  number: number
  eraId: EraId
  points: 1 | 2 | 3
  stem: string
  sourceBox: string
  choices: [string, string, string, string, string]
  answer: 1 | 2 | 3 | 4 | 5
  explanation: string
  keywords: string[]
}

export interface EraMeta {
  id: EraId
  code: string
  order: number
  name: string
  shortName: string
  period: string
  weightNote: string
  notebookGroup: NotebookGroupId
  badgeClass: string
  barClass: string
  dotClass: string
  description: string
  briefingPath: string
  briefingTitle: string
}

export interface StudyCard {
  id: string
  title: string
  eraId: EraId
  type: MaterialType
  externalUrl: string
  source: string
  imageDataUrl: string | null
  imageName: string | null
  keywords: string[]
  content: string
  completed: boolean
  needsReview: boolean
  notebookLmUploaded: boolean
  notebookLmUploadedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface ChecklistTask {
  id: string
  text: string
  done: boolean
}

export interface CurriculumWeek {
  week: number
  title: string
  periodLabel: string
  eraIds: EraId[]
  goal: string
  tasks: ChecklistTask[]
}

export interface NotebookLmLinks {
  groups: Record<NotebookGroupId, string>
  eras: Record<EraId, string>
}

export interface AppData {
  schemaVersion: 1
  seedVersion?: number
  targetExamDate: string
  cards: StudyCard[]
  curriculum: CurriculumWeek[]
  notebookLmLinks: NotebookLmLinks
  examHistory?: ExamAttemptRecord[]
  updatedAt: string
}

export type ExportTypeFilter = '전체' | '핵심요약만' | '기출오답만'
export type ExportFileExtension = 'md' | 'txt'
