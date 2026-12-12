export type PanelInteractionState = 'idle' | 'stood' | '2d'

export type PanelCardType = 'expandable' | 'stand'

export type SceneTemplateCode = '0' | '1' | '2' | '3'

export type CanvasAnimationType = 'foom' | 'wave'

export type PillarTheme = 'dark' | 'emerald'

export interface InfographicSettings {
  tiltX: number
  tiltY: number
  baseScale: number
  userScale: number
  breathing: boolean
  parallax: boolean
  grid: boolean
  foomAnim: boolean
}

export interface PanState {
  x: number
  y: number
}

export interface PillarItem {
  /** 后端 long 类型 ID，前端统一使用 string 防止精度截断 */
  id: string
  /** 业务编码（string 对应 long） */
  code: string
  label: string
  score: number
  defaultScore: number
  defaultHeight: number
  theme: PillarTheme
}

export interface ModelBoxConfig {
  id: string
  code: string
  panelKey: string
  name: string
  brand: 'openai' | 'claude'
  pillarIds: [string, string]
}

export interface ExpandablePanelItem {
  id: string
  code: SceneTemplateCode
  title: string
  conclusion: string
  accent: 'dark' | 'emerald'
  darkFrame: boolean
  boardCode: 'BOX_01' | 'BOX_02'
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
