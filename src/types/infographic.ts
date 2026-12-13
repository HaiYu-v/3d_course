export type PanelInteractionState = 'idle' | 'stood' | '2d'

/** 卡片类型：网页卡（16:9 可立起与全屏展开） / 3D卡（静态 3D 立体展示） */
export type CardKind = 'web' | '3d'

export type CanvasAnimationType =
  | 'foom'
  | 'wave'
  | 'jvmHeap'
  | 'chmBuckets'
  | 'lruCache'
  | 'threadPool'
  | 'virtualThread'
  | 'perfWave'

export type Card3DThemeBrand =
  | 'jit'
  | 'gc'
  | 'hash'
  | 'list'
  | 'lock'
  | 'queue'
  | 'loom'
  | 'spring'
  | 'openai'
  | 'claude'

export type PillarTheme = 'dark' | 'emerald'

export interface RowDividerArrow {
  id: string
  column: 'left' | 'right'
  direction: 'up' | 'down'
  accent: 'dark' | 'emerald'
}

/** 卡片上/下区域配置：支持指定组件引入，或直接写 HTML */
export interface CellSlotConfig {
  mode: 'component' | 'html'
  /** mode === 'component' 时对应注册表中的组件名 */
  componentName?: string
  /** 透传给槽位组件的 props */
  componentProps?: Record<string, unknown>
  /** mode === 'html' 时直接渲染的 HTML 片段 */
  html?: string
}

/** 卡片主体配置：通过组件名动态渲染网页卡或 3D卡 */
export interface CardBodyConfig {
  componentName: string
  componentProps?: Record<string, unknown>
  /** 仅网页卡生效：是否使用深色外框 */
  darkFrame?: boolean
}

/** 盒子内单个 4:3 格子数据模型 */
export interface BoardCellSchema {
  /** 后端 long 类型 ID，前端统一使用 string */
  id: string
  code: string
  kind: CardKind
  topSlot?: CellSlotConfig
  card: CardBodyConfig
  bottomSlot?: CellSlotConfig
}

/** 行间水平分割虚线与覆盖箭头配置 */
export interface BoardRowDividerSchema {
  id: string
  showLine: boolean
  arrows?: RowDividerArrow[]
}

/** 盒子内单行配置 */
export interface BoardRowSchema {
  id: string
  code: string
  columns: number
  /** 每行中间是否显示垂直分割虚线 */
  showMiddleDivider?: boolean
  cells: BoardCellSchema[]
  /** 当前行下方的水平虚线及箭头配置 */
  afterDivider?: BoardRowDividerSchema
}

/** 盒子数据模型 */
export interface BoardNodeSchema {
  id: string
  code: string
  ariaLabel: string
  rows: BoardRowSchema[]
}

/**
 * 水平时间轴节点：
 * 每个时间轴节点横向排布在主轴上，并在轴的上方（topBoard）与下方（bottomBoard）各挂载一个盒子
 */
export interface TimelineGroupNode {
  id: string
  code: string
  time: string
  title: string
  /** 顶部快捷跳转栏短标题 */
  shortLabel?: string
  active?: boolean
  /** 距离上一个时间轴节点的网格数（每格 = 46px，首节点忽略） */
  gapGrids?: number
  /** 时间轴节点自定义展示：支持组件或直接写 HTML（不传则使用默认胶囊） */
  axisSlot?: CellSlotConfig
  /** 轴上方盒子 */
  topBoard?: BoardNodeSchema
  /** 轴下方盒子 */
  bottomBoard?: BoardNodeSchema
}

/** 工作台完整场景驱动数据 */
export interface WorkbenchSceneSchema {
  id: string
  code: string
  name: string
  /** 沿水平时间轴横向分布的节点列表，每个节点上下分布对应盒子 */
  timelineNodes: TimelineGroupNode[]
}

export type StageAspectRatio = '16:9' | '4:3' | '3:4' | '9:16'

export interface InfographicSettings {
  aspectRatio: StageAspectRatio
  tiltX: number
  tiltY: number
  baseScale: number
  userScale: number
  breathing: boolean
  parallax: boolean
  grid: boolean
  foomAnim: boolean
  showAxes: boolean
}

export interface PanState {
  x: number
  y: number
}

export interface PillarItem {
  /** 后端 long 类型 ID，前端统一使用 string 防止精度截断 */
  id: string
  code: string
  label: string
  score: number
  defaultScore: number
  defaultHeight: number
  theme: PillarTheme
}

export interface GitCommitItem {
  id: string
  code: string
  meta: string
  message: string
  sub: string
  highlight?: boolean
  passed?: boolean
}
