import type { GitCommitItem, PillarItem, StageAspectRatio } from '@/types/infographic'

export const WORKBENCH_ROUTE_PREFIX = '/workbench'

/** 背景网格单格尺寸（px），用于节点按格数计算间距 */
export const GRID_CELL_PX = 46
export const DEFAULT_NODE_GAP_GRIDS = 4
export const BOARD_CELL_WIDTH_PX = 522
export const BOARD_COL_GAP_PX = 44
export const BOARD_PADDING_X_PX = 72
export const BOARD_WIDTH_PX = 1160

/** 计算单行实际列数（支持 1 / 2 / 3 / 4 ... 任意正整数列，不再强行限制为 2 列） */
export function getRowColumns(row: { columns?: number; cells?: unknown[] }): number {
  const explicit =
    typeof row.columns === 'number' && Number.isFinite(row.columns) ? Math.floor(row.columns) : 0
  if (explicit >= 1) return explicit
  return Math.max(1, row.cells?.length || 1)
}

/** 按盒子内最大列数计算盒子宽度，保持单张 4:3 卡片统一尺寸 */
export function getBoardWidthPx(board?: { rows?: Array<{ columns?: number; cells?: unknown[] }> }): number {
  if (!board?.rows?.length) return 0
  const maxCols = Math.max(1, ...board.rows.map((r) => getRowColumns(r)))
  return maxCols * BOARD_CELL_WIDTH_PX + Math.max(0, maxCols - 1) * BOARD_COL_GAP_PX + BOARD_PADDING_X_PX
}

/** 计算时间轴章节槽位宽度（取上下盒子较宽者，保证轴点与上下盒子中心严格对齐） */
export function getTimelineNodeWidthPx(node: {
  topBoard?: { rows?: Array<{ columns?: number; cells?: unknown[] }> }
  bottomBoard?: { rows?: Array<{ columns?: number; cells?: unknown[] }> }
}): number {
  const topW = getBoardWidthPx(node.topBoard)
  const bottomW = getBoardWidthPx(node.bottomBoard)
  return Math.max(topW, bottomW, BOARD_CELL_WIDTH_PX + BOARD_PADDING_X_PX)
}

export const PAN_DEFAULT = {
  x: 0,
  y: 120
} as const

export const PAN_LIMITS = {
  minX: -7200,
  maxX: 7200,
  minY: -2800,
  maxY: 2800
} as const

export const DEFAULT_SETTINGS = {
  aspectRatio: '16:9' as StageAspectRatio,
  tiltX: 28,
  tiltY: 0,
  baseScale: 1,
  userScale: 1,
  breathing: true,
  parallax: true,
  grid: true,
  foomAnim: true,
  showAxes: typeof window !== 'undefined' && window.location.search.includes('showAxes=1')
} as const

/** 4 个章节 × 2 张 3D 卡片 × 2 根立体柱体 = 16 根 Java 性能对比柱 */
export const INITIAL_PILLARS: PillarItem[] = [
  // 第 1 章：JVM 执行引擎与 GC
  {
    id: '1000010000000001',
    code: 'JIT_INTERP',
    label: '解释执行',
    score: 28,
    defaultScore: 28,
    defaultHeight: 50,
    theme: 'dark'
  },
  {
    id: '1000010000000002',
    code: 'JIT_C2',
    label: 'C2优化',
    score: 96,
    defaultScore: 96,
    defaultHeight: 128,
    theme: 'emerald'
  },
  {
    id: '1000010000000003',
    code: 'GC_G1',
    label: 'G1吞吐',
    score: 91,
    defaultScore: 91,
    defaultHeight: 118,
    theme: 'dark'
  },
  {
    id: '1000010000000004',
    code: 'GC_ZGC',
    label: 'ZGC延迟',
    score: 95,
    defaultScore: 95,
    defaultHeight: 130,
    theme: 'emerald'
  },

  // 第 2 章：集合框架与并发容器
  {
    id: '1000010000000005',
    code: 'LIST_LINKED',
    label: 'Linked',
    score: 32,
    defaultScore: 32,
    defaultHeight: 54,
    theme: 'dark'
  },
  {
    id: '1000010000000006',
    code: 'LIST_ARRAY',
    label: 'ArrayList',
    score: 98,
    defaultScore: 98,
    defaultHeight: 134,
    theme: 'emerald'
  },
  {
    id: '1000010000000007',
    code: 'MAP_HASHTABLE',
    label: 'Hashtable',
    score: 36,
    defaultScore: 36,
    defaultHeight: 58,
    theme: 'dark'
  },
  {
    id: '1000010000000008',
    code: 'MAP_CHM',
    label: 'CHM 1.8',
    score: 96,
    defaultScore: 96,
    defaultHeight: 130,
    theme: 'emerald'
  },

  // 第 3 章：JMM 内存模型与并发锁
  {
    id: '1000010000000009',
    code: 'LOCK_MUTEX',
    label: '重量锁',
    score: 54,
    defaultScore: 54,
    defaultHeight: 74,
    theme: 'dark'
  },
  {
    id: '1000010000000010',
    code: 'LOCK_CAS',
    label: '无锁CAS',
    score: 94,
    defaultScore: 94,
    defaultHeight: 126,
    theme: 'emerald'
  },
  {
    id: '1000010000000011',
    code: 'QUEUE_BQ',
    label: '阻塞队列',
    score: 82,
    defaultScore: 82,
    defaultHeight: 108,
    theme: 'dark'
  },
  {
    id: '1000010000000012',
    code: 'QUEUE_DISRUPTOR',
    label: 'Disruptor',
    score: 97,
    defaultScore: 97,
    defaultHeight: 134,
    theme: 'emerald'
  },

  // 第 4 章：JDK 21 虚拟线程与 Spring 架构
  {
    id: '1000010000000013',
    code: 'THREAD_OS',
    label: '平台线程',
    score: 38,
    defaultScore: 38,
    defaultHeight: 62,
    theme: 'dark'
  },
  {
    id: '1000010000000014',
    code: 'THREAD_VIRTUAL',
    label: '虚拟线程',
    score: 98,
    defaultScore: 98,
    defaultHeight: 136,
    theme: 'emerald'
  },
  {
    id: '1000010000000015',
    code: 'IO_BIO',
    label: '阻塞IO',
    score: 48,
    defaultScore: 48,
    defaultHeight: 68,
    theme: 'dark'
  },
  {
    id: '1000010000000016',
    code: 'IO_LOOM_ZGC',
    label: 'Loom+ZGC',
    score: 97,
    defaultScore: 97,
    defaultHeight: 134,
    theme: 'emerald'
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
