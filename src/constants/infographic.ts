import type {
  ExpandablePanelItem,
  GitCommitItem,
  ModelBoxConfig,
  PillarItem
} from '@/types/infographic'

export const WORKBENCH_ROUTE_PREFIX = '/workbench'

export const PAN_DEFAULT = {
  x: 0,
  y: 120
} as const

export const PAN_LIMITS = {
  minX: -2200,
  maxX: 2200,
  minY: -1800,
  maxY: 1600
} as const

export const DEFAULT_SETTINGS = {
  tiltX: 28,
  tiltY: 0,
  baseScale: 1,
  userScale: 1,
  breathing: true,
  parallax: true,
  grid: true,
  foomAnim: true
} as const

export const INITIAL_PILLARS: PillarItem[] = [
  {
    id: '1000010000000001',
    code: 'OPENAI_CODE',
    label: '代码',
    score: 96,
    defaultScore: 96,
    defaultHeight: 128,
    theme: 'dark'
  },
  {
    id: '1000010000000002',
    code: 'OPENAI_AESTHETIC',
    label: '审美',
    score: 62,
    defaultScore: 62,
    defaultHeight: 76,
    theme: 'emerald'
  },
  {
    id: '1000010000000003',
    code: 'CLAUDE_CODE',
    label: '代码',
    score: 84,
    defaultScore: 84,
    defaultHeight: 108,
    theme: 'dark'
  },
  {
    id: '1000010000000004',
    code: 'CLAUDE_AESTHETIC',
    label: '审美',
    score: 95,
    defaultScore: 95,
    defaultHeight: 132,
    theme: 'emerald'
  }
]

export const MODEL_BOXES: ModelBoxConfig[] = [
  {
    id: '2000010000000001',
    code: 'MODEL_OPENAI',
    panelKey: 'm0',
    name: 'OpenAI 能力对比',
    brand: 'openai',
    pillarIds: ['1000010000000001', '1000010000000002']
  },
  {
    id: '2000010000000002',
    code: 'MODEL_CLAUDE',
    panelKey: 'm1',
    name: 'Claude 能力对比',
    brand: 'claude',
    pillarIds: ['1000010000000003', '1000010000000004']
  }
]

export const EXPANDABLE_PANELS: ExpandablePanelItem[] = [
  {
    id: '3000010000000001',
    code: '0',
    title: '01 · 能不能「实现」',
    conclusion: '代码能力 = 实现能力',
    accent: 'dark',
    darkFrame: false,
    boardCode: 'BOX_01'
  },
  {
    id: '3000010000000002',
    code: '1',
    title: '02 · 能不能主动「理解」',
    conclusion: '审美能力 = 理解能力',
    accent: 'emerald',
    darkFrame: true,
    boardCode: 'BOX_01'
  },
  {
    id: '3000010000000003',
    code: '2',
    title: '03 · 像素级复刻对照',
    conclusion: '精确约束 → 确定性交付',
    accent: 'dark',
    darkFrame: false,
    boardCode: 'BOX_02'
  },
  {
    id: '3000010000000004',
    code: '3',
    title: '04 · Opus 审美动效实录',
    conclusion: '意图理解 → 自发视觉表达',
    accent: 'emerald',
    darkFrame: true,
    boardCode: 'BOX_02'
  }
]

export const GIT_COMMITS: GitCommitItem[] = [
  {
    id: '4000010000000001',
    code: 'a3f98c',
    meta: 'a3f98c · main',
    message: 'set x = 110, y = 260',
    sub: '+14 -0 · exact coords'
  },
  {
    id: '4000010000000002',
    code: '7b1c04',
    meta: '7b1c04 · feat/pos',
    message: 'add keyframe dur:0.4s',
    sub: '+36 -4 · strict spec'
  },
  {
    id: '4000010000000003',
    code: 'e91d4a',
    meta: 'e91d4a · merge',
    message: 'fix border: 2px solid',
    sub: '+12 -2 · 0 errors'
  },
  {
    id: '4000010000000004',
    code: 'f8ca12',
    meta: 'f8ca12 · release',
    message: 'Build passed (1:1)',
    sub: 'deterministic code',
    highlight: true,
    passed: true
  }
]

export const PILLAR_SLICE_COUNT = 64
