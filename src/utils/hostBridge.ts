import type { WorkbenchSceneSchema } from '@/types/infographic'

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
export function setupHostBridge(onInit: (payload: HostInitPayload) => void): () => void {
  const onMessage = (event: MessageEvent) => {
    const data = event.data as Record<string, unknown> | null
    if (!data || typeof data !== 'object' || data.type !== 'cf:init') return
    const outputs = (data.outputs ?? {}) as Record<string, unknown>
    const inputs = (data.inputs ?? {}) as Record<string, unknown>
    // 上游连线输入优先于节点旧缓存，确保上游「卡片列表」更新时工作台实时同步
    const schema =
      tryParseSceneSchema(inputs.schema) ??
      tryParseSceneSchema(inputs.TEXT) ??
      tryParseSceneSchema(outputs.schema)
    onInit({
      schema: schema ?? undefined,
      nodeId: typeof data.nodeId === 'string' ? data.nodeId : undefined,
      nodeKey: typeof data.nodeKey === 'string' ? data.nodeKey : undefined,
    })
  }

  window.addEventListener('message', onMessage)
  if (isEmbeddedInHost()) {
    window.parent.postMessage({ type: 'cf:ready' }, '*')
  }
  return () => {
    window.removeEventListener('message', onMessage)
  }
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
