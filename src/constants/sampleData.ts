import { DEFAULT_EXAM_DATE } from './eras'
import { CONTEMPORARY_CARDS } from './cards/contemporary'
import { GORYEO_CARDS } from './cards/goryeo'
import { JOSEON_EARLY_CARDS } from './cards/joseonEarly'
import { JOSEON_LATE_CARDS } from './cards/joseonLate'
import { MODERN_TRANSITION_CARDS } from './cards/modernTransition'
import { PREHISTORIC_CARDS, SEED_TIMESTAMP } from './cards/prehistoric'
import { THREE_KINGDOMS_CARDS } from './cards/threeKingdoms'
import type { AppData, CurriculumWeek, StudyCard } from '../types/study'

export const CURRENT_SEED_VERSION = 2

export function createSampleCards(): StudyCard[] {
  return [
    ...PREHISTORIC_CARDS,
    ...THREE_KINGDOMS_CARDS,
    ...GORYEO_CARDS,
    ...JOSEON_EARLY_CARDS,
    ...JOSEON_LATE_CARDS,
    ...MODERN_TRANSITION_CARDS,
    ...CONTEMPORARY_CARDS,
  ]
}

export function createSampleCurriculum(): CurriculumWeek[] {
  return [
    {
      week: 1,
      title: '1주차 · 선사 ~ 삼국·남북국',
      periodLabel: '12/25 ~ 12/31',
      eraIds: ['prehistoric', 'three-kingdoms'],
      goal: '초기 국가 풍습, 삼국 전성기 왕 업적, 신문왕·발해 정리 + 단원 기출 15~20문항',
      tasks: [
        { id: 'w1-t1', text: '전근대사 노트북 생성 및 선사~남북국 요약 소스 업로드', done: false },
        { id: 'w1-t2', text: '고조선 8조법·초기 국가 제천 행사·삼국 왕 업적 마인드맵 점검', done: false },
        { id: 'w1-t3', text: '선사·고대 단원 기출 15~20문항 풀이 및 오답 카드 등록', done: false },
      ],
    },
    {
      week: 2,
      title: '2주차 · 고려 시대',
      periodLabel: '1/1 ~ 1/7',
      eraIds: ['goryeo'],
      goal: '태조~공민왕 개혁, 거란·여진·몽골 항쟁, 무신정권·불교 문화 + 단원 기출',
      tasks: [
        { id: 'w2-t1', text: '광종·성종·공민왕 개혁 비교 슬라이드 및 키워드 정리', done: false },
        { id: 'w2-t2', text: '거란·여진·몽골 대외 항쟁 및 원 간섭기 사건 순서 암기', done: false },
        { id: 'w2-t3', text: '고려 단원 기출 풀이 및 헷갈리는 선지 오답 등록', done: false },
      ],
    },
    {
      week: 3,
      title: '3주차 · 조선 전기·후기 + 원서접수',
      periodLabel: '1/8 ~ 1/14',
      eraIds: ['joseon-early', 'joseon-late'],
      goal: '통치·수취 제도(과전법·대동법·균역법), 영·정조, 실학 + 제82회 원서접수',
      tasks: [
        { id: 'w3-t1', text: '제82회 한능검 정기 원서접수 완료 (2027-01-12 ~ 01-19)', done: false },
        { id: 'w3-t2', text: '조선 전기·후기 정치사(사화·붕당·탕평) 및 제도 변화 비교표 정리', done: false },
        { id: 'w3-t3', text: '임진왜란·호란 순서 및 실학자(중농·중상) 기출 문제 풀이', done: false },
      ],
    },
    {
      week: 4,
      title: '4주차 · 개항기 (1863~1910) 집중',
      periodLabel: '1/15 ~ 1/21',
      eraIds: ['modern-transition'],
      goal: '출제 비중 약 16% 구간 — 사건 인과관계·연표 순서 배열 완벽 고정',
      tasks: [
        { id: 'w4-t1', text: '근현대사 노트북 생성 및 개항~대한제국 연표 소스 업로드', done: false },
        { id: 'w4-t2', text: '강화도 조약→임오→갑신→동학→갑오→독립협회→대한제국 순서 복습', done: false },
        { id: 'w4-t3', text: '개항기 순서 배열·국권 피탈 과정 기출 집중 풀이', done: false },
      ],
    },
    {
      week: 5,
      title: '5주차 · 일제강점기·현대사 + 기출 시작',
      periodLabel: '1/22 ~ 1/28',
      eraIds: ['modern-transition', 'contemporary'],
      goal: '10·20·30년대 통치·독립단체, 민주화·통일 정책 + 최신 기출 2회분 실전',
      tasks: [
        { id: 'w5-t1', text: '일제 시기별 통치 방식 및 독립운동 단체·선언문 비교 정리', done: false },
        { id: 'w5-t2', text: '정부 수립·개헌사·남북 통일 합의 연표 카드 작성', done: false },
        { id: 'w5-t3', text: '최신 기출 2회분(80분 시간 측정) 풀이 및 오답 분석', done: false },
      ],
    },
    {
      week: 6,
      title: '6주차 · 실전 기출 4~5회분 + 오답 노트화',
      periodLabel: '1/29 ~ 2/4',
      eraIds: [],
      goal: '하루 1.5~2시간 기준 격일 풀이 → 다음 날 5개 선지 모두 시대·사건 판별',
      tasks: [
        { id: 'w6-t1', text: '기출 오답 전용 노트북에 틀린 사료·선지 소스 내보내기', done: false },
        { id: 'w6-t2', text: '최신 기출 4~5회분 풀이 및 회당 선지 5개 판별 복습', done: false },
        { id: 'w6-t3', text: '반복 오답 카드에 복습 필요(별표) 표시 및 플래시카드 1회독', done: false },
      ],
    },
    {
      week: 7,
      title: '7주차 · 파이널 압축 회독 (D-8 ~ D-Day)',
      periodLabel: '2/5 ~ 2/13',
      eraIds: [],
      goal: '실제 기출 사진(석탑·불상·궁궐·지역사), 근현대 연표, 능동 인출 3회독',
      tasks: [
        { id: 'w7-t1', text: '기출 문화유산 사진(탑·불상·무덤·유네스코)·지역사 비교 점검', done: false },
        { id: 'w7-t2', text: '앱 내 키워드 가리기 & 오답 플래시카드 모드 3회독', done: false },
        { id: 'w7-t3', text: '수험표·규정 신분증 챙기기 (입실 마감 10:00, 시험 10:30~11:50)', done: false },
      ],
    },
  ]
}

export function createInitialAppData(): AppData {
  return {
    schemaVersion: 1,
    seedVersion: CURRENT_SEED_VERSION,
    targetExamDate: DEFAULT_EXAM_DATE,
    cards: createSampleCards(),
    curriculum: createSampleCurriculum(),
    notebookLmLinks: {
      groups: {
        premodern: '',
        modern: '',
        wrong: '',
      },
      eras: {
        prehistoric: '',
        'three-kingdoms': '',
        goryeo: '',
        'joseon-early': '',
        'joseon-late': '',
        'modern-transition': '',
        contemporary: '',
      },
    },
    examHistory: [],
    updatedAt: SEED_TIMESTAMP,
  }
}

/**
 * Safely merges newly added built-in seed cards into existing localStorage data
 * without overwriting user-created cards or user study progress.
 */
export function migrateSeedCards(data: AppData): { data: AppData; changed: boolean } {
  if ((data.seedVersion ?? 1) >= CURRENT_SEED_VERSION) {
    return { data, changed: false }
  }

  const seedCards = createSampleCards()
  const seedMap = new Map(seedCards.map((c) => [c.id, c]))
  const existingIds = new Set(data.cards.map((c) => c.id))

  const updatedExisting = data.cards.map((existing) => {
    const seed = seedMap.get(existing.id)
    if (!seed) return existing
    // Only upgrade untouched v1 default sample cards; keep user progress/attachments
    if (existing.updatedAt === SEED_TIMESTAMP) {
      return {
        ...seed,
        completed: existing.completed,
        needsReview: existing.needsReview,
        notebookLmUploaded: existing.notebookLmUploaded,
        notebookLmUploadedAt: existing.notebookLmUploadedAt,
        externalUrl: existing.externalUrl || seed.externalUrl,
        imageDataUrl: existing.imageDataUrl,
        imageName: existing.imageName,
      }
    }
    return existing
  })

  const missingSeeds = seedCards.filter((seed) => !existingIds.has(seed.id))

  return {
    data: {
      ...data,
      seedVersion: CURRENT_SEED_VERSION,
      cards: [...updatedExisting, ...missingSeeds],
      updatedAt: new Date().toISOString(),
    },
    changed: true,
  }
}
