import type { EraId, EraMeta, MaterialType, NotebookGroupId } from '../types/study'

export const MATERIAL_TYPES: MaterialType[] = [
  '노트북LM 슬라이드',
  '마인드맵',
  '핵심요약',
  '기출오답',
]

export const MATERIAL_TYPE_STYLES: Record<MaterialType, string> = {
  '노트북LM 슬라이드': 'bg-indigo-soft text-indigo-brand border-[#c9daf0]',
  마인드맵: 'bg-celadon-soft text-celadon border-[#bfe0d4]',
  핵심요약: 'bg-[#f4f1ea] text-[#454d58] border-[#ddd5c7]',
  기출오답: 'bg-vermilion-soft text-vermilion border-[#edc8c4]',
}

export const NOTEBOOK_GROUPS: {
  id: NotebookGroupId
  label: string
  subtitle: string
}[] = [
  {
    id: 'premodern',
    label: '전근대사 노트북',
    subtitle: '선사·초기국가 ~ 조선 후기',
  },
  {
    id: 'modern',
    label: '근현대사 노트북',
    subtitle: '개항기·일제강점기 ~ 현대사',
  },
  {
    id: 'wrong',
    label: '기출 오답 전용 노트북',
    subtitle: '반복 오답·사료·선지 분석',
  },
]

export const ERAS: EraMeta[] = [
  {
    id: 'prehistoric',
    code: '01',
    order: 1,
    name: '선사·초기국가',
    shortName: '선사·초기',
    period: '구석기 ~ 초기국가',
    weightNote: '약 8~10%',
    notebookGroup: 'premodern',
    badgeClass: 'bg-[#f3eee5] text-[#6a4f30] border-[#dfd4c1]',
    barClass: 'bg-[#8d6b43]',
    dotClass: 'bg-[#8d6b43]',
    description: '구석기~철기 유물, 고조선 8조법, 부여·고구려·옥저·동예·삼한',
    briefingPath: 'sites/01-prehistoric.html',
    briefingTitle: '선사·초기국가 실전 브리핑',
  },
  {
    id: 'three-kingdoms',
    code: '02',
    order: 2,
    name: '삼국·남북국',
    shortName: '삼국·남북국',
    period: '삼국 ~ 발해',
    weightNote: '약 9~11%',
    notebookGroup: 'premodern',
    badgeClass: 'bg-[#edf3f7] text-[#285371] border-[#c8dbe8]',
    barClass: 'bg-[#2c6288]',
    dotClass: 'bg-[#2c6288]',
    description: '삼국 전성기 왕 업적, 삼국 통일, 통일신라·발해 제도 및 문화',
    briefingPath: 'sites/02-three-kingdoms.html',
    briefingTitle: '삼국·남북국 마스터 브리핑',
  },
  {
    id: 'goryeo',
    code: '03',
    order: 3,
    name: '고려',
    shortName: '고려',
    period: '918 ~ 1392',
    weightNote: '약 16%',
    notebookGroup: 'premodern',
    badgeClass: 'bg-[#eaf4f0] text-[#1f6a52] border-[#bfe0d4]',
    barClass: 'bg-[#1f6a52]',
    dotClass: 'bg-[#1f6a52]',
    description: '태조~공민왕 개혁, 거란·여진·몽골 항쟁, 무신정권, 불교·인쇄문화',
    briefingPath: 'sites/03-goryeo.html',
    briefingTitle: '고려 474년 실전 연대기',
  },
  {
    id: 'joseon-early',
    code: '04',
    order: 4,
    name: '조선 전기',
    shortName: '조선 전기',
    period: '1392 ~ 1598',
    weightNote: '약 13%',
    notebookGroup: 'premodern',
    badgeClass: 'bg-[#edf3fa] text-[#1d4e89] border-[#c9daf0]',
    barClass: 'bg-[#1d4e89]',
    dotClass: 'bg-[#1d4e89]',
    description: '통치 체제·경국대전, 세종 문화, 사화·붕당, 임진왜란 전개',
    briefingPath: 'sites/04-joseon-early.html',
    briefingTitle: '조선 전기 학습 편람',
  },
  {
    id: 'joseon-late',
    code: '05',
    order: 5,
    name: '조선 후기',
    shortName: '조선 후기',
    period: '1599 ~ 1862',
    weightNote: '약 14%',
    notebookGroup: 'premodern',
    badgeClass: 'bg-[#fcf3e3] text-[#94560d] border-[#ebd5ad]',
    barClass: 'bg-[#b36c15]',
    dotClass: 'bg-[#b36c15]',
    description: '호란, 수취제도 개편(대동·균역법), 영·정조 탕평, 실학·서민문화',
    briefingPath: 'sites/05-joseon-late.html',
    briefingTitle: '조선 후기 정복 연대기',
  },
  {
    id: 'modern-transition',
    code: '06',
    order: 6,
    name: '개항기·일제강점기',
    shortName: '개항·일제',
    period: '1863 ~ 1945',
    weightNote: '약 30%',
    notebookGroup: 'modern',
    badgeClass: 'bg-[#fbedeb] text-[#9c362e] border-[#edc8c4]',
    barClass: 'bg-[#a63a32]',
    dotClass: 'bg-[#a63a32]',
    description: '개항~대한제국 연표(약 16%), 일제 통치 방식·독립운동(약 14%)',
    briefingPath: 'sites/06-modern-transition.html',
    briefingTitle: '개항기·일제강점기 브리핑',
  },
  {
    id: 'contemporary',
    code: '07',
    order: 7,
    name: '현대사',
    shortName: '현대사',
    period: '1945 ~ 현재',
    weightNote: '약 8%',
    notebookGroup: 'modern',
    badgeClass: 'bg-[#f0f2f5] text-[#3a4554] border-[#d3dae3]',
    barClass: 'bg-[#46556b]',
    dotClass: 'bg-[#46556b]',
    description: '정부 수립, 6·25 전쟁, 민주화 운동·개헌사, 남북 통일 노력',
    briefingPath: 'sites/07-contemporary.html',
    briefingTitle: '대한민국 현대사 실전 브리핑',
  },
]

export function getBriefingUrl(era: EraMeta): string {
  return `${import.meta.env.BASE_URL}${era.briefingPath}`
}

export const ERA_MAP: Record<EraId, EraMeta> = ERAS.reduce(
  (acc, era) => {
    acc[era.id] = era
    return acc
  },
  {} as Record<EraId, EraMeta>
)

export const DEFAULT_EXAM_DATE = '2027-02-13'
export const EXAM_REGISTRATION_WINDOW = '2027-01-12 ~ 2027-01-19'
export const EXAM_INFO_URL = 'https://www.historyexam.go.kr/pageLink.do?link=examSchedule'
export const EXAM_PAST_ARCHIVE_URL = 'https://www.historyexam.go.kr/pst/list.do?bbs=dat'
export const ERA_WEIGHT_SOURCE_URL = 'https://finov.co.kr/hanneunggeom-era-weight/'
export const NOTEBOOK_LM_HOME_URL = 'https://notebooklm.google.com'

export const SLIDE_PROMPT_TEMPLATE = `한국사능력검정시험 심화 1급 수험생을 위한 [시대명] 핵심 복습 슬라이드를 한국어로 제작해줘.
반드시 업로드한 소스 내용만 근거로 작성하고, 소스에 없는 연도·왕명·단체명·업적은 임의로 추가하지 마세요.
슬라이드 1장당 핵심 주제(왕, 사건, 제도 중 하나)를 1개씩만 다루되, 슬라이드 수 제한이 있으면 중요도가 높은 12~15개 주제만 선별하거나 유사 왕·제도는 비교 표 1장으로 묶어줘.
긴 문장 설명 대신 실제 기출 사료에 자주 인용되는 핵심 구절·고유명사 1~2개와 키워드 3~5개, 인과관계(배경 → 전개 → 결과) 중심으로 구성해줘.
헷갈리기 쉬운 개념(예: 실학자 비교, 제도 변화, 사건 순서)은 반드시 비교 표나 시간순 연표 레이아웃으로 시각화해줘.
마지막 슬라이드에는 1급 단골 함정 선지를 피하기 위한 최종 암기 체크포인트 5가지를 요약해줘.
전체적으로 깔끔하고 가독성 높은 교육용 인포그래픽 스타일을 유지해줘.`

export const COMIC_PROMPT_TEMPLATE = `한국사능력검정시험 심화 1급 수험생을 위한 [시대명] 핵심 흐름 학습 만화를 한국어로 제작해줘.
반드시 업로드한 소스 내용만 근거로 작성하고, 소스에 없는 연도·왕명·단체명·업적은 임의로 추가하지 마세요.
말풍선은 짧고 명확하게 쓰고, 왕·인물·단체 이름과 연도 표기가 정확하게 보이도록 구성해줘.
배경 → 핵심 사건 → 결과의 인과관계가 이야기로 이어지게 하고, 마지막 컷에는 기출 단골 오답 함정 포인트를 정리해줘.`

export const VIDEO_PROMPT_TEMPLATE = `한국사능력검정시험 심화 1급 수험생이 [시대명] 핵심 개념을 빠르게 복습할 수 있는 설명 영상을 한국어로 제작해줘.
반드시 업로드한 소스 내용만 근거로 설명하고, 소스에 없는 연도·인물·제도는 임의로 추가하지 마세요.
사건의 시간 순서와 원인·결과를 또렷하게 짚어 주고, 시험에서 자주 섞어 내는 왕·단체·제도 비교 포인트를 강조해줘.
영상 마지막에는 꼭 외워야 할 핵심 키워드 5가지와 오답 함정을 짧게 정리해줘.`
