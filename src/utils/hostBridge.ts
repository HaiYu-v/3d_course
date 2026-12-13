import type { StageAspectRatio, WorkbenchSceneSchema } from '@/types/infographic'

export function isEmbeddedInHost(): boolean {
  try {
    return window.self !== window.top
  } catch {
    return true
  }
}

export interface HostInitPayload {
  schema?: WorkbenchSceneSchema
  nodeId?: string
  nodeKey?: string
}

export interface DirectorSubtitleStyle {
  posX: number
  posY: number
  fontSizePct: number
  color: string
  outlineColor: string
  outlineWidth: number
  bold: boolean
}

export interface DirectorCameraAnchor {
  cellId: string | null
  panX: number
  panY: number
  userScale: number
  tiltX: number
  tiltY: number
}

export interface DirectorCameraTransition {
  from: DirectorCameraAnchor
  to: DirectorCameraAnchor
  progress: number
}

export interface DirectorFrameState {
  frame?: number
  timeMs: number
  panX: number
  panY: number
  userScale: number
  tiltX: number
  tiltY: number
  standCellId?: string | null
  view2D?: { cellId: string | null; progress: number }
  cardTimes?: Record<string, number>
  cardAnimTimes?: Record<string, Record<string, number>>
  aspectRatio?: StageAspectRatio
  subtitle?: string
  subtitleStyle?: DirectorSubtitleStyle
  showGrid?: boolean
  /** 聚焦到指定卡片时由工作台直接按真实 DOM 位置居中（可选，优先于 panX/panY） */
  focusCellId?: string | null
  /** 过渡期间的两端锚点（供工作台按当前视口尺寸实时反解并插值，避免不同分辨率/缩放下偏移） */
  cameraTransition?: DirectorCameraTransition | null
  deterministic?: boolean
}

export interface DirectorCameraSnapshot {
  panX: number
  panY: number
  userScale: number
  tiltX: number
  tiltY: number
  standCellId: string | null
  requestId?: string
}

export interface HostBridgeHandlers {
  onInit: (payload: HostInitPayload) => void
  onDirectorApply?: (state: DirectorFrameState) => void
  onDirectorGetCamera?: (
    requestId?: string,
    focusCellId?: string | null,
    targetScale?: number,
    targetTiltX?: number,
    targetTiltY?: number,
  ) => void
  onDirectorPanMode?: (enabled: boolean) => void
}

function tryParseSceneSchema(raw: unknown): WorkbenchSceneSchema | null {
  if (!raw) return null
  let obj: unknown = raw
  if (typeof raw === 'string') {
    const trimmed = raw.trim()
    if (!trimmed) return null
    try {
      obj = JSON.parse(trimmed)
    } catch {
      return null
    }
  }
  if (
    obj &&
    typeof obj === 'object' &&
    Array.isArray((obj as WorkbenchSceneSchema).timelineNodes)
  ) {
    return obj as WorkbenchSceneSchema
  }
  return null
}

/** 挂载与 CreateFlow 宿主的 postMessage 通信桥 */
export function setupHostBridge(
  handlersOrInit: HostBridgeHandlers | ((payload: HostInitPayload) => void),
): () => void {
  const handlers: HostBridgeHandlers =
    typeof handlersOrInit === 'function' ? { onInit: handlersOrInit } : handlersOrInit

  const onMessage = (event: MessageEvent) => {
    const data = event.data as Record<string, unknown> | null
    if (!data || typeof data !== 'object') return

    if (data.type === 'cf:init') {
      const outputs = (data.outputs ?? {}) as Record<string, unknown>
      const inputs = (data.inputs ?? {}) as Record<string, unknown>
      // 上游连线输入优先于节点旧缓存，确保上游「卡片列表」更新时工作台实时同步
      const schema =
        tryParseSceneSchema(inputs.schema) ??
        tryParseSceneSchema(inputs.TEXT) ??
        tryParseSceneSchema(outputs.schema)
      handlers.onInit({
        schema: schema ?? undefined,
        nodeId: typeof data.nodeId === 'string' ? data.nodeId : undefined,
        nodeKey: typeof data.nodeKey === 'string' ? data.nodeKey : undefined,
      })
      return
    }

    if (data.type === 'cf:director-apply' && data.state && typeof data.state === 'object') {
      handlers.onDirectorApply?.(data.state as DirectorFrameState)
      return
    }

    if (data.type === 'cf:director-get-camera') {
      handlers.onDirectorGetCamera?.(
        typeof data.requestId === 'string' ? data.requestId : undefined,
        typeof data.focusCellId === 'string' ? data.focusCellId : null,
        typeof data.userScale === 'number' ? data.userScale : undefined,
        typeof data.tiltX === 'number' ? data.tiltX : undefined,
        typeof data.tiltY === 'number' ? data.tiltY : undefined,
      )
      return
    }

    if (data.type === 'cf:director-pan-mode') {
      handlers.onDirectorPanMode?.(Boolean(data.enabled))
    }
  }

  window.addEventListener('message', onMessage)
  if (isEmbeddedInHost()) {
    window.parent.postMessage({ type: 'cf:ready' }, '*')
  }
  return () => {
    window.removeEventListener('message', onMessage)
  }
}

/** 将当前视角快照回传给宿主编排节点 */
export function postDirectorCameraToHost(snapshot: DirectorCameraSnapshot): void {
  if (!isEmbeddedInHost()) return
  window.parent.postMessage(
    {
      type: 'cf:director-camera-state',
      ...snapshot,
    },
    '*',
  )
}

/** 拖拽定位模式下实时回传平移坐标给宿主编排节点 */
export function postDirectorPanLiveToHost(panX: number, panY: number): void {
  if (!isEmbeddedInHost()) return
  window.parent.postMessage(
    {
      type: 'cf:director-pan-live',
      panX: Math.round(panX * 10) / 10,
      panY: Math.round(panY * 10) / 10,
    },
    '*',
  )
}

/** 将当前 3D 场景 Schema 自动回写到 CreateFlow 画布节点 */
export function saveSchemaToHost(schema: WorkbenchSceneSchema, silent = true): void {
  if (!isEmbeddedInHost()) return
  window.parent.postMessage(
    {
      type: 'cf:save',
      silent,
      schema,
      outputs: {
        schema: JSON.stringify(schema, null, 2),
      },
    },
    '*',
  )
}
