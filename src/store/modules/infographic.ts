import { defineStore } from 'pinia'
import { computed, reactive, ref } from 'vue'
import {
  DEFAULT_SETTINGS,
  INITIAL_PILLARS,
  PAN_DEFAULT,
  PAN_LIMITS
} from '@/constants/infographic'
import { MOCK_WORKBENCH_SCENE } from '@/constants/workbenchSceneData'
import type {
  BoardCellSchema,
  BoardNodeSchema,
  InfographicSettings,
  PanelInteractionState,
  PanState,
  PillarItem,
  WorkbenchSceneSchema
} from '@/types/infographic'

export function scoreToPillarHeight(score: number): number {
  const clamped = Math.min(100, Math.max(10, Number(score) || 10))
  return Math.round(18 + clamped * 1.14)
}

export const useInfographicStore = defineStore('infographic', () => {
  const settings = reactive<InfographicSettings>({ ...DEFAULT_SETTINGS })
  const pan = reactive<PanState>({ ...PAN_DEFAULT })

  // 工作台场景驱动数据（后续可直接替换为后端返回 JSON）
  const sceneData = ref<WorkbenchSceneSchema>(MOCK_WORKBENCH_SCENE)

  const pillars = ref<PillarItem[]>(INITIAL_PILLARS.map((item) => ({ ...item })))

  // 状态机：'idle' | 'stood' | '2d'
  const activeCellId = ref<string | null>(null)
  const panelState = ref<PanelInteractionState>('idle')
  const isTransitioning = ref(false)
  const settingsOpen = ref(false)

  const isFlat = computed(() => settings.tiltX === 0)

  const standAngleCss = computed(() => `-${settings.tiltX}deg`)
  const hoverAngleCss = computed(() =>
    settings.tiltX > 0 ? `-${(settings.tiltX / 6).toFixed(3)}deg` : '-4.667deg'
  )
  const hoverLiftCss = computed(() =>
    settings.tiltX > 0 ? `${(6 + Math.min(10, settings.tiltX * 0.32)).toFixed(2)}px` : '18px'
  )

  function collectWebCells(board: BoardNodeSchema | undefined, target: BoardCellSchema[]) {
    if (!board) return
    for (const row of board.rows) {
      for (const cell of row.cells) {
        if (cell.kind === 'web') target.push(cell)
      }
    }
  }

  /** 从所有时间轴节点的上下盒子中自动收集全部网页卡（用于 2D 全屏展开层） */
  const webCells = computed<BoardCellSchema[]>(() => {
    const result: BoardCellSchema[] = []
    for (const node of sceneData.value.timelineNodes) {
      collectWebCells(node.topBoard, result)
      collectWebCells(node.bottomBoard, result)
    }
    return result
  })

  function setSceneData(next: WorkbenchSceneSchema) {
    sceneData.value = next
    activeCellId.value = null
    panelState.value = 'idle'
  }

  function clampPan(x: number, y: number): PanState {
    return {
      x: Math.min(PAN_LIMITS.maxX, Math.max(PAN_LIMITS.minX, x)),
      y: Math.min(PAN_LIMITS.maxY, Math.max(PAN_LIMITS.minY, y))
    }
  }

  function setPan(x: number, y: number) {
    const next = clampPan(x, y)
    pan.x = next.x
    pan.y = next.y
  }

  function resetPan() {
    pan.x = PAN_DEFAULT.x
    pan.y = PAN_DEFAULT.y
  }

  function setTiltX(value: number) {
    settings.tiltX = Math.min(50, Math.max(0, Math.round(value)))
    if (settings.tiltX === 0 && panelState.value === 'stood') {
      activeCellId.value = null
      panelState.value = 'idle'
    }
  }

  function setUserScale(value: number) {
    settings.userScale = Math.min(3.0, Math.max(0.1, value))
  }

  function setBaseScale(value: number) {
    settings.baseScale = Math.min(1.22, Math.max(0.35, value))
  }

  function updatePillarScore(id: string, score: number) {
    const target = pillars.value.find((p) => p.id === id)
    if (!target) return
    const clamped = Math.min(100, Math.max(10, Math.round(Number(score) || 10)))
    target.score = clamped
  }

  function resetAllSettings() {
    Object.assign(settings, {
      ...DEFAULT_SETTINGS,
      baseScale: settings.baseScale
    })
    resetPan()
    pillars.value = INITIAL_PILLARS.map((item) => ({ ...item }))
  }

  function getPillarById(id: string): PillarItem | undefined {
    return pillars.value.find((p) => p.id === id)
  }

  return {
    settings,
    pan,
    sceneData,
    pillars,
    webCells,
    activeCellId,
    panelState,
    isTransitioning,
    settingsOpen,
    isFlat,
    standAngleCss,
    hoverAngleCss,
    hoverLiftCss,
    setSceneData,
    clampPan,
    setPan,
    resetPan,
    setTiltX,
    setUserScale,
    setBaseScale,
    updatePillarScore,
    resetAllSettings,
    getPillarById
  }
})
