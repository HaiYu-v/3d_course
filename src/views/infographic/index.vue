<template>
  <!-- 严格 16:9 主舞台壳层 -->
  <div
    ref="stageShellRef"
    class="stage-shell relative overflow-hidden bg-floor"
    :style="stageCssVars"
  >
    <!-- 顶部居中：4 章快捷镜头导航栏（导演/导出模式下隐藏） -->
    <nav
      v-if="!isDirectorMode"
      class="chapter-nav-bar pointer-events-none absolute inset-x-0 top-4 z-[42] flex justify-center transition-opacity duration-200"
      :class="store.panelState === '2d' ? 'opacity-0' : 'opacity-100'"
      aria-label="Java 章节快捷跳转"
      @click.stop
    >
      <div
        class="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-ink-dark/15 bg-white/90 px-2 py-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.08)] backdrop-blur-md"
      >
        <a-button
          v-for="(node, idx) in store.sceneData.timelineNodes"
          :key="`nav-${node.id}`"
          shape="round"
          size="small"
          class="h-7 border-0 px-3 text-[11.5px] font-bold transition-all"
          :class="
            activeChapterIndex === idx
              ? 'bg-ink-dark text-white shadow-sm hover:bg-ink-dark hover:text-white'
              : 'bg-transparent text-ink-muted hover:bg-black/[0.05] hover:text-ink-dark'
          "
          @click="panToNode(idx, true)"
        >
          {{ node.shortLabel || node.title }}
        </a-button>
      </div>
    </nav>

    <!-- 右上角：可折叠场景与数据设置面板（导演/导出模式下隐藏） -->
    <SettingsDrawer
      v-if="!isDirectorMode"
      :hidden="store.panelState === '2d'"
      @interaction="markInteraction"
      @parallax-toggle="handleParallaxToggle"
      @pillar-score-change="handlePillarScoreChange"
      @reset-all="handleResetAll"
    />

    <!-- 中央：3D 透视视口 -->
    <main
      ref="viewportRef"
      class="viewport-3d relative flex h-full w-full cursor-grab items-center justify-center overflow-hidden"
      :class="{ 'is-dragging': isDragging }"
      @pointerdown="handleViewportPointerDown"
      @wheel.prevent="handleViewportWheel"
      @click="handleViewportClick"
      @dragstart.prevent
    >
      <!-- 3D 世界平面：沿水平时间轴横向排布 4 章节点，每个节点上下各分布一个盒子 -->
      <div
        ref="worldPlaneRef"
        class="preserve-3d relative flex w-max flex-col items-center gap-0"
      >
        <!-- 无限浅色正方形网格地面（合理尺寸覆盖 4 章漫游，避免超大 3D 纹理吃满显存） -->
        <div
          class="grid-floor-bg pointer-events-none absolute -left-[2400px] -top-[1200px] h-[3600px] w-[9600px] transition-opacity duration-300"
          :class="store.settings.grid ? 'opacity-100' : 'opacity-0'"
          aria-hidden="true"
        ></div>

        <!-- 工作台世界中心 XYZ 参考坐标轴（受设置中「显示 XYZ 坐标轴」控制） -->
        <div
          v-if="store.settings.showAxes"
          class="preserve-3d pointer-events-none absolute left-1/2 top-1/2 z-[40]"
          style="transform: translateZ(4px)"
          aria-hidden="true"
        >
          <div class="absolute left-0 top-[-1.5px] h-[3px] w-[260px] bg-red-500">
            <span class="absolute -right-12 -top-3 font-mono text-[13px] font-black text-red-600">W+X</span>
          </div>
          <div class="absolute bottom-0 left-[-1.5px] h-[260px] w-[3px] bg-green-500">
            <span class="absolute -left-3 -top-5 font-mono text-[13px] font-black text-green-600">W+Y</span>
          </div>
          <div
            class="absolute left-0 top-[-1.5px] h-[3px] w-[260px] bg-blue-500"
            style="transform-origin: 0 50%; transform: rotateY(-90deg)"
          >
            <span class="absolute -right-12 -top-3 font-mono text-[13px] font-black text-blue-600">W+Z</span>
          </div>
        </div>

        <!-- 上半区：时间轴上方盒子列表（底边对齐时间轴，按节点 gapGrids 精确控距） -->
        <div class="preserve-3d flex items-end">
          <div
            v-for="(node, idx) in store.sceneData.timelineNodes"
            :key="`top-${node.id}`"
            class="preserve-3d flex shrink-0 justify-center"
            :style="{ width: `${getTimelineNodeWidthPx(node)}px`, ...getNodeOffsetStyle(idx, node.gapGrids) }"
          >
            <BoardSection
              v-if="node.topBoard"
              :board="node.topBoard"
              :panel-state="store.panelState"
              :active-cell-id="store.activeCellId"
              :hidden2-d-cell-id="hidden2DCellId"
              :is-flat="store.isFlat"
              :pillars="store.pillars"
              :animated-heights="animatedPillarHeights"
              :register-canvas="registerCanvas"
              :unregister-canvas="unregisterCanvas"
              :on-cell-ref="setCellRef"
              @card-click="handleCardClick"
            />
          </div>
        </div>

        <!-- 中央贯穿画布的水平时间轴（每个节点精准对齐上下盒子中心） -->
        <div
          class="pointer-events-none relative flex h-[96px] w-full items-center justify-center"
          style="transform: translateZ(1px)"
          aria-hidden="true"
        >
          <!-- 向左右无限延伸的水平时间轴虚线 -->
          <div
            class="pointer-events-none absolute left-[-2400px] right-[-2400px] top-1/2"
            style="border-top: var(--bw-board) dashed rgba(24, 24, 27, 0.2)"
          ></div>

          <!-- 与上下盒子严格对齐的水平时间节点（支持自定义 HTML/组件，按 gapGrids 控距） -->
          <div class="relative z-[2] flex items-center">
            <div
              v-for="(node, idx) in store.sceneData.timelineNodes"
              :key="`axis-${node.id}`"
              class="flex shrink-0 items-center justify-center"
              :style="{ width: `${getTimelineNodeWidthPx(node)}px`, ...getNodeOffsetStyle(idx, node.gapGrids) }"
            >
              <!-- 自定义时间轴节点槽位（HTML 或注册组件） -->
              <div v-if="node.axisSlot" class="inline-flex items-center justify-center">
                <CellSlotRenderer :slot-config="node.axisSlot" align-center />
              </div>
              <!-- 默认时间轴节点胶囊 -->
              <div
                v-else
                class="inline-flex items-center gap-2.5 rounded-full bg-white/95 px-5 py-2 font-mono text-[11.5px] font-extrabold tracking-[0.05em] text-ink-dark shadow-[0_6px_18px_rgba(0,0,0,0.06)]"
                style="border: var(--bw-card) solid rgba(24, 24, 27, 0.2)"
              >
                <span
                  class="h-2 w-2 rounded-full"
                  :class="node.active ? 'bg-emeraldBrand-bright' : 'bg-ink-dark/40'"
                ></span>
                <span class="rounded-full bg-ink-dark px-2 py-0.5 text-[10.5px] text-white">
                  {{ node.time }}
                </span>
                <span>{{ node.title }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 下半区：时间轴下方盒子列表（顶边对齐时间轴，按节点 gapGrids 精确控距） -->
        <div class="preserve-3d flex items-start">
          <div
            v-for="(node, idx) in store.sceneData.timelineNodes"
            :key="`bottom-${node.id}`"
            class="preserve-3d flex shrink-0 justify-center"
            :style="{ width: `${getTimelineNodeWidthPx(node)}px`, ...getNodeOffsetStyle(idx, node.gapGrids) }"
          >
            <BoardSection
              v-if="node.bottomBoard"
              :board="node.bottomBoard"
              :panel-state="store.panelState"
              :active-cell-id="store.activeCellId"
              :hidden2-d-cell-id="hidden2DCellId"
              :is-flat="store.isFlat"
              :pillars="store.pillars"
              :animated-heights="animatedPillarHeights"
              :register-canvas="registerCanvas"
              :unregister-canvas="unregisterCanvas"
              :on-cell-ref="setCellRef"
              @card-click="handleCardClick"
            />
          </div>
        </div>
      </div>
    </main>

    <!-- 导演拖拽定位中心十字准星（仅在点击「拖拽定位」时出现，不挡鼠标交互） -->
    <div
      v-if="directorPanMode"
      class="pointer-events-none absolute inset-0 z-[56] flex items-center justify-center"
    >
      <div class="relative flex h-12 w-12 items-center justify-center">
        <span class="absolute h-[1.5px] w-12 bg-rose-500/85 shadow-[0_0_6px_rgba(244,63,94,0.9)]" />
        <span class="absolute h-12 w-[1.5px] bg-rose-500/85 shadow-[0_0_6px_rgba(244,63,94,0.9)]" />
        <span class="h-3 w-3 rounded-full border-2 border-rose-500 bg-white/80 shadow-sm" />
      </div>
      <div class="absolute top-3 rounded-full bg-rose-500/90 px-3 py-1 text-[11px] font-bold text-white shadow">
        拖拽画面以记录镜头中心位置
      </div>
    </div>

    <!-- 导演字幕叠层（按 StoryboardSubtitleModal 同款样式配置渲染） -->
    <div
      v-if="directorSubtitle"
      class="pointer-events-none absolute inset-0 z-[55] overflow-hidden"
    >
      <div
        class="absolute max-w-[88%] whitespace-pre-line text-center leading-snug tracking-wide"
        :style="directorSubtitleCss"
      >
        {{ directorSubtitle }}
      </div>
    </div>

    <!-- 全屏 2D 展开层（按数据自动收集全部网页卡同源渲染） -->
    <Stage2DOverlay
      ref="stage2DRef"
      :open="stage2DOpen"
      :active-cell-id="store.activeCellId"
      :web-cells="store.webCells"
      :frame-transform="stage2DTransform"
      :register-canvas="registerCanvas"
      :unregister-canvas="unregisterCanvas"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import {
  BOARD_WIDTH_PX,
  DEFAULT_NODE_GAP_GRIDS,
  GRID_CELL_PX,
  PAN_DEFAULT,
  getTimelineNodeWidthPx
} from '@/constants/infographic'
import { scoreToPillarHeight, useInfographicStore } from '@/store/modules/infographic'
import { renderAllThreeCardsFrame, seekAllThreeCardsFrame } from '@/utils/sharedThreeRenderer'
import type { CanvasAnimationType } from '@/types/infographic'
import {
  createFoomParticles,
  drawFoomFrame,
  drawWaveFrame,
  stepFoomParticles
} from '@/utils/canvasRenderer'
import {
  createHeapObjects,
  drawChmBucketsFrame,
  drawJvmHeapFrame,
  drawLruCacheFrame,
  drawPerfTelemetryFrame,
  drawThreadPoolFrame,
  drawVirtualThreadFrame,
  stepHeapObjects
} from '@/utils/javaCanvasRenderer'
import BoardCell from './components/BoardCell.vue'
import BoardSection from './components/BoardSection.vue'
import CellSlotRenderer from './components/CellSlotRenderer.vue'
import SettingsDrawer from './components/SettingsDrawer.vue'
import Stage2DOverlay from './components/Stage2DOverlay.vue'

const store = useInfographicStore()

const activeChapterIndex = ref(0)

function getNodeOffsetStyle(index: number, gapGrids?: number) {
  if (index === 0) return { marginLeft: '0px' }
  const grids = Math.max(0, gapGrids ?? DEFAULT_NODE_GAP_GRIDS)
  return { marginLeft: `${grids * GRID_CELL_PX}px` }
}

/** 计算指定章节节点在当前缩放比例下居中显示的 pan.x 偏移量 */
function computeNodeCenterPanX(targetIndex: number): number {
  const nodes = store.sceneData.timelineNodes
  if (!nodes.length) return 0

  let totalWidth = 0
  const nodeCenters: number[] = []

  nodes.forEach((node, idx) => {
    if (idx > 0) {
      totalWidth += Math.max(0, node.gapGrids ?? DEFAULT_NODE_GAP_GRIDS) * GRID_CELL_PX
    }
    const nodeW = getTimelineNodeWidthPx(node)
    nodeCenters.push(totalWidth + nodeW / 2)
    totalWidth += nodeW
  })

  const clampedIdx = Math.max(0, Math.min(nodes.length - 1, targetIndex))
  const offsetFromWorldCenter = nodeCenters[clampedIdx] - totalWidth / 2
  const finalScale = store.settings.baseScale * store.settings.userScale
  return -offsetFromWorldCenter * finalScale
}

const stageShellRef = ref<HTMLElement | null>(null)
const viewportRef = ref<HTMLElement | null>(null)
const worldPlaneRef = ref<HTMLElement | null>(null)
const stage2DRef = ref<InstanceType<typeof Stage2DOverlay> | null>(null)

const cellRefs = new Map<string, InstanceType<typeof BoardCell>>()
function setCellRef(cellId: string, el: unknown) {
  if (el) {
    cellRefs.set(cellId, el as InstanceType<typeof BoardCell>)
  } else {
    cellRefs.delete(cellId)
  }
}

// 2D 展开层状态
const stage2DOpen = ref(false)
const stage2DTransform = ref('')
const hidden2DCellId = ref<string | null>(null)

// 3D 世界平面实时 transform
let lastWorldPlaneTransform = ''
const isDragging = ref(false)

// 柱状图实时动画高度映射（key 为 string 类型 pillar.id）
const animatedPillarHeights = reactive<Record<string, number>>({})
store.pillars.forEach((p) => {
  animatedPillarHeights[p.id] = 0
})

// 动态边框宽度补偿与立起角度 CSS 变量
const stageCssVars = computed(() => {
  const finalScale = store.settings.baseScale * store.settings.userScale
  const tiltRad = (store.settings.tiltX * Math.PI) / 180
  const effScale = Math.max(0.18, finalScale * Math.max(0.55, Math.cos(tiltRad)))

  const bwBoard = Math.max(2, 1.45 / effScale)
  const bwCard = Math.max(1.5, 1.3 / effScale)
  const bwThin = Math.max(1.5, 1.25 / effScale)

  const [arW, arH] = (store.settings.aspectRatio || '16:9').split(':').map(Number)

  return {
    '--stage-ar-w': String(arW || 16),
    '--stage-ar-h': String(arH || 9),
    '--stand-angle': store.standAngleCss,
    '--hover-angle': store.hoverAngleCss,
    '--hover-lift': store.hoverLiftCss,
    '--bw-board': `${bwBoard.toFixed(2)}px`,
    '--bw-card': `${bwCard.toFixed(2)}px`,
    '--bw-thin': `${bwThin.toFixed(2)}px`
  } as Record<string, string>
})

// 画布拖拽、视差、平滑镜头与待机呼吸状态
const dragState = {
  moved: false,
  startClientX: 0,
  startClientY: 0,
  startPanX: 0,
  startPanY: 0
}
const parallax = { targetX: 0, targetY: 0, curX: 0, curY: 0 }
const pressedKeys = new Set<string>()
let isLeftButtonDown = false
let suppressNextClick = false
let lastInteractionTime = performance.now()
let breathBlend = 0
let cameraRafId = 0
let canvasRafId = 0
let transitionRafId: number | null = null
let panAnimRafId: number | null = null
let pillarTimerId: number | null = null

// 实时 Canvas 动效注册表（按 canvasType 分组管理）
const canvasRegistry: Record<CanvasAnimationType, Set<HTMLCanvasElement>> = {
  foom: new Set(),
  wave: new Set(),
  jvmHeap: new Set(),
  chmBuckets: new Set(),
  lruCache: new Set(),
  threadPool: new Set(),
  virtualThread: new Set(),
  perfWave: new Set()
}
const foomParticles = createFoomParticles(34)
const heapObjects = createHeapObjects(42)
let lastAnimTime = 0
let animElapsed = 0

function registerCanvas(type: CanvasAnimationType, el: HTMLCanvasElement) {
  canvasRegistry[type]?.add(el)
}

function unregisterCanvas(type: CanvasAnimationType, el: HTMLCanvasElement) {
  canvasRegistry[type]?.delete(el)
}

function markInteraction() {
  lastInteractionTime = performance.now()
}

function cancelPanAnim() {
  if (panAnimRafId !== null) {
    cancelAnimationFrame(panAnimRafId)
    panAnimRafId = null
  }
}

/** 平滑飞行镜头至指定章节节点 */
function panToNode(index: number, smooth = true) {
  cancelPanAnim()
  activeChapterIndex.value = index
  const node = store.sceneData.timelineNodes[index]
  const targetX = computeNodeCenterPanX(index)
  const targetY = node?.topBoard && node?.bottomBoard ? 0 : PAN_DEFAULT.y

  if (!smooth) {
    store.setPan(targetX, targetY)
    markInteraction()
    return
  }

  const startX = store.pan.x
  const startY = store.pan.y
  const duration = 560
  const startTime = performance.now()

  function step(now: number) {
    const rawT = Math.min(1, (now - startTime) / duration)
    const p = easeInOutCubic(rawT)
    store.setPan(startX + (targetX - startX) * p, startY + (targetY - startY) * p)
    markInteraction()
    if (rawT < 1) {
      panAnimRafId = requestAnimationFrame(step)
    } else {
      panAnimRafId = null
    }
  }

  panAnimRafId = requestAnimationFrame(step)
}

let lastDirectorFrame: DirectorFrameState | null = null
const cellOffsetCache = new Map<string, { dx: number; dy: number }>()
let viewportPerspCache: { d: number; px: number; py: number } | null = null
const lastIframeSeekState = new WeakMap<HTMLIFrameElement, string>()

function invalidateLayoutCaches() {
  cellOffsetCache.clear()
  viewportPerspCache = null
}

function updateBaseScale(skipReapply = false) {
  invalidateLayoutCaches()
  const sw = stageShellRef.value?.clientWidth || window.innerWidth
  const sh = stageShellRef.value?.clientHeight || window.innerHeight
  const hasBothBoards = store.sceneData.timelineNodes.some((n) => n.topBoard && n.bottomBoard)
  const firstNodeW = store.sceneData.timelineNodes[0]
    ? getTimelineNodeWidthPx(store.sceneData.timelineNodes[0])
    : BOARD_WIDTH_PX
  const scaleW = (sw * 0.8) / Math.max(BOARD_WIDTH_PX, firstNodeW)
  const scaleH = (sh * 0.86) / (hasBothBoards ? 1320 : 980)
  store.setBaseScale(Math.min(scaleW, scaleH))
  cellRefs.forEach((c) => c.syncScale())
  stage2DRef.value?.syncScale()
  if (isDirectorMode && !skipReapply && lastDirectorFrame) {
    applyDirectorFrame(lastDirectorFrame)
  }
}

function handleWindowResize() {
  updateBaseScale(false)
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

function computeFrameTransformFromCard(cardEl: HTMLElement) {
  const shellRect = stageShellRef.value!.getBoundingClientRect()
  const cardRect = cardEl.getBoundingClientRect()
  const startCx = cardRect.left + cardRect.width / 2 - (shellRect.left + shellRect.width / 2)
  const startCy = cardRect.top + cardRect.height / 2 - (shellRect.top + shellRect.height / 2)
  const startScale = Math.max(0.06, cardRect.width / Math.max(1, shellRect.width))
  return { x: startCx, y: startCy, s: startScale }
}

function enterStood(cellId: string) {
  if (store.isTransitioning) return
  store.activeCellId = cellId
  store.panelState = 'stood'
}

function enter2D(cellId: string) {
  if (store.isTransitioning) return
  const cardEl = cellRefs.get(cellId)?.getCardElement()
  if (!cardEl || !stageShellRef.value) return

  store.isTransitioning = true
  store.activeCellId = cellId
  store.panelState = '2d'

  const startMetrics = computeFrameTransformFromCard(cardEl)
  stage2DTransform.value = `translate(${startMetrics.x.toFixed(2)}px, ${startMetrics.y.toFixed(2)}px) scale(${startMetrics.s.toFixed(4)})`
  stage2DOpen.value = true
  hidden2DCellId.value = cellId

  const duration = 480
  const startTime = performance.now()

  function step(now: number) {
    const rawT = Math.min(1, (now - startTime) / duration)
    const p = easeInOutCubic(rawT)
    const curX = startMetrics.x * (1 - p)
    const curY = startMetrics.y * (1 - p)
    const curS = startMetrics.s + (1 - startMetrics.s) * p

    stage2DTransform.value = `translate(${curX.toFixed(2)}px, ${curY.toFixed(2)}px) scale(${curS.toFixed(4)})`

    if (rawT < 1) {
      transitionRafId = requestAnimationFrame(step)
    } else {
      transitionRafId = null
      stage2DTransform.value = 'translate(0px, 0px) scale(1)'
      store.isTransitioning = false
    }
  }

  transitionRafId = requestAnimationFrame(step)
}

async function exit2DToIdle() {
  if (store.isTransitioning || store.panelState !== '2d' || !store.activeCellId) return
  const closingId = store.activeCellId
  const cardEl = cellRefs.get(closingId)?.getCardElement()
  if (!cardEl || !stageShellRef.value) return

  store.isTransitioning = true
  store.panelState = 'idle'
  await nextTick()

  const prevTransition = cardEl.style.transition
  cardEl.style.transition = 'none'
  void cardEl.offsetWidth
  const endMetrics = computeFrameTransformFromCard(cardEl)
  cardEl.style.transition = prevTransition

  const duration = 440
  const startTime = performance.now()

  function step(now: number) {
    const rawT = Math.min(1, (now - startTime) / duration)
    const p = easeInOutCubic(rawT)
    const curX = endMetrics.x * p
    const curY = endMetrics.y * p
    const curS = 1 + (endMetrics.s - 1) * p

    stage2DTransform.value = `translate(${curX.toFixed(2)}px, ${curY.toFixed(2)}px) scale(${curS.toFixed(4)})`

    if (rawT < 1) {
      transitionRafId = requestAnimationFrame(step)
    } else {
      transitionRafId = null
      hidden2DCellId.value = null
      stage2DOpen.value = false
      stage2DTransform.value = ''
      store.activeCellId = null
      store.isTransitioning = false
    }
  }

  transitionRafId = requestAnimationFrame(step)
}

function resetToIdle() {
  if (store.isTransitioning) return
  if (store.panelState === '2d') {
    exit2DToIdle()
    return
  }
  if (store.panelState === 'stood') {
    store.activeCellId = null
    store.panelState = 'idle'
  }
}

function handleCardClick(cellId: string) {
  if (suppressNextClick || store.isTransitioning) return
  markInteraction()

  if (store.isFlat || (store.panelState === 'stood' && store.activeCellId === cellId)) {
    enter2D(cellId)
  } else {
    enterStood(cellId)
  }
}

function handleViewportClick() {
  if (suppressNextClick || store.isTransitioning) return
  if (store.panelState === 'stood') {
    resetToIdle()
  }
}

function handleViewportPointerDown(e: PointerEvent) {
  if (e.button !== 0 || store.panelState === '2d' || store.isTransitioning) return
  const target = e.target as HTMLElement | null
  if (target?.closest('.board, .pop-stage, .model-box, .settings-wrapper, .pan-hud, .chapter-nav-bar')) {
    return
  }

  e.preventDefault()
  cancelPanAnim()
  markInteraction()
  isDragging.value = true
  dragState.moved = false
  dragState.startClientX = e.clientX
  dragState.startClientY = e.clientY
  dragState.startPanX = store.pan.x
  dragState.startPanY = store.pan.y
}

function endCanvasDrag() {
  if (!isDragging.value) return
  isDragging.value = false
  if (dragState.moved) {
    suppressNextClick = true
    setTimeout(() => {
      suppressNextClick = false
    }, 80)
  }
}

function handleWindowPointerDown(e: PointerEvent) {
  if (e.button === 0) isLeftButtonDown = true
  // 卡片起立后，点击卡片外的任意区域立即失焦取消起立
  if (store.panelState === 'stood' && !store.isTransitioning) {
    const target = e.target as HTMLElement | null
    if (!target?.closest('.pop-stage')) {
      resetToIdle()
    }
  }
}

function handleWindowPointerUp(e: PointerEvent) {
  if (e.button === 0) isLeftButtonDown = false
  endCanvasDrag()
}

function handleWindowPointerMove(e: PointerEvent) {
  if (
    store.settings.parallax &&
    store.panelState !== '2d' &&
    !store.isTransitioning &&
    !isDragging.value &&
    stageShellRef.value
  ) {
    const rect = stageShellRef.value.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2
    parallax.targetX = -ny * 2.0
    parallax.targetY = nx * 2.4
  }

  if (!isDragging.value) return
  if ((e.buttons & 1) === 0) {
    endCanvasDrag()
    return
  }

  const dx = e.clientX - dragState.startClientX
  const dy = e.clientY - dragState.startClientY
  if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
    dragState.moved = true
  }
  store.setPan(dragState.startPanX + dx, dragState.startPanY + dy)
  if (directorPanMode.value) {
    postDirectorPanLiveToHost(store.pan.x, store.pan.y)
  }
  markInteraction()
}

function handleWindowBlur() {
  isLeftButtonDown = false
  pressedKeys.clear()
  endCanvasDrag()
  if (store.panelState === 'stood') {
    resetToIdle()
  }
}

function handleViewportWheel(e: WheelEvent) {
  if (store.panelState === '2d' || store.isTransitioning) return
  const wantsZoom = e.ctrlKey || e.metaKey || isLeftButtonDown || (e.buttons & 1) === 1

  markInteraction()

  if (!wantsZoom) {
    // 普通滚轮上下调整画板倾角（0° ~ 50°）
    if (Math.abs(e.deltaY) < 1) return
    const step = Math.sign(e.deltaY) * Math.max(3, Math.min(12, Math.round(Math.abs(e.deltaY) / 14)))
    store.setTiltX(store.settings.tiltX + step)
    return
  }

  cancelPanAnim()
  const oldScale = store.settings.userScale
  const factor = Math.exp(-e.deltaY * 0.0018)
  store.setUserScale(oldScale * factor)
  const newScale = store.settings.userScale

  // 以鼠标当前位置为中心进行缩放（补偿 pan 偏移，确保鼠标指向的点保持不动）
  if (viewportRef.value && oldScale > 0 && newScale !== oldScale) {
    const rect = viewportRef.value.getBoundingClientRect()
    const mx = e.clientX - (rect.left + rect.width / 2)
    const my = e.clientY - (rect.top + rect.height / 2)
    const ratio = newScale / oldScale
    const nextPanX = mx - (mx - store.pan.x) * ratio
    const nextPanY = my - (my - store.pan.y) * ratio
    store.setPan(nextPanX, nextPanY)
    // 同步拖拽基准点，避免「左键+滚轮缩放」时手稍微晃动导致画面闪回缩放前位置
    if (isDragging.value) {
      dragState.startClientX = e.clientX
      dragState.startClientY = e.clientY
      dragState.startPanX = store.pan.x
      dragState.startPanY = store.pan.y
    }
  }

  if (isLeftButtonDown || (e.buttons & 1) === 1) {
    suppressNextClick = true
    setTimeout(() => {
      suppressNextClick = false
    }, 120)
  }
}

function handleKeyDown(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement | null)?.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA') return

  if (e.key === 'Escape') {
    resetToIdle()
    return
  }
  if (e.key === 'r' || e.key === 'R') {
    if (store.panelState !== '2d') handleResetPan()
    return
  }
  // 数字键 1~4 快捷切换章节
  if (['1', '2', '3', '4'].includes(e.key) && store.panelState !== '2d') {
    panToNode(Number(e.key) - 1, true)
    return
  }

  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(k)) {
    cancelPanAnim()
    pressedKeys.add(k)
  }
}

function handleKeyUp(e: KeyboardEvent) {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key
  pressedKeys.delete(k)
}

function handleResetPan() {
  panToNode(0, true)
}

function handleParallaxToggle() {
  if (!store.settings.parallax) {
    parallax.targetX = 0
    parallax.targetY = 0
  }
}

function handlePillarScoreChange(id: string, score: number) {
  store.updatePillarScore(id, score)
  const target = store.getPillarById(id)
  if (target) {
    animatedPillarHeights[id] = scoreToPillarHeight(target.score)
  }
}

function handleResetAll() {
  store.resetAllSettings()
  store.pillars.forEach((p) => {
    animatedPillarHeights[p.id] = p.defaultHeight
  })
  panToNode(0, true)
}

function animatePillarsEntrance() {
  const duration = 900
  const startTime = performance.now()

  function step(now: number) {
    const elapsed = now - startTime
    let allDone = true

    store.pillars.forEach((p, idx) => {
      const delay = idx * 45
      const target = p.defaultHeight
      const localT = Math.min(1, Math.max(0, (elapsed - delay) / duration))
      if (localT < 1) allDone = false
      animatedPillarHeights[p.id] = Number((target * easeOutCubic(localT)).toFixed(1))
    })

    if (!allDone) {
      requestAnimationFrame(step)
    }
  }

  requestAnimationFrame(step)
}

function updateAmbientCamera(now: number) {
  // 导演确定性播放/导出期间由 applyDirectorFrame 独占驱动，避免两套循环互相覆写 transform 引发重渲染卡顿
  if (directorDeterministic) {
    cameraRafId = requestAnimationFrame(updateAmbientCamera)
    return
  }

  if (store.panelState !== '2d' && !store.isTransitioning && pressedKeys.size > 0) {
    const speed = 16 / Math.max(0.45, store.settings.userScale)
    let dx = 0
    let dy = 0
    if (pressedKeys.has('ArrowLeft') || pressedKeys.has('a')) dx += speed
    if (pressedKeys.has('ArrowRight') || pressedKeys.has('d')) dx -= speed
    if (pressedKeys.has('ArrowUp') || pressedKeys.has('w')) dy += speed
    if (pressedKeys.has('ArrowDown') || pressedKeys.has('s')) dy -= speed
    if (dx !== 0 || dy !== 0) {
      store.setPan(store.pan.x + dx, store.pan.y + dy)
      markInteraction()
    }
  }

  const pTargetX = store.settings.parallax && store.panelState !== '2d' ? parallax.targetX : 0
  const pTargetY = store.settings.parallax && store.panelState !== '2d' ? parallax.targetY : 0
  const dPx = pTargetX - parallax.curX
  const dPy = pTargetY - parallax.curY
  parallax.curX = Math.abs(dPx) < 0.001 ? pTargetX : parallax.curX + dPx * 0.08
  parallax.curY = Math.abs(dPy) < 0.001 ? pTargetY : parallax.curY + dPy * 0.08

  const idleMs = now - lastInteractionTime
  const wantsBreath =
    !directorDeterministic &&
    store.settings.breathing &&
    store.panelState !== '2d' &&
    !store.isTransitioning &&
    !isDragging.value
  const targetBlend = wantsBreath ? (idleMs > 600 ? 1 : 0.25) : 0
  const dBlend = targetBlend - breathBlend
  breathBlend = Math.abs(dBlend) < 0.001 ? targetBlend : breathBlend + dBlend * 0.04

  const t = now * 0.001
  const bRotX = breathBlend > 0 ? (Math.sin(t * 0.46) * 0.56 + Math.sin(t * 1.03 + 1.1) * 0.2) * breathBlend : 0
  const bRotY = breathBlend > 0 ? (Math.cos(t * 0.37 + 0.5) * 0.68 + Math.sin(t * 0.84 + 2.3) * 0.24) * breathBlend : 0
  const bTx = breathBlend > 0 ? (Math.sin(t * 0.31 + 0.8) * 3.6 + Math.cos(t * 0.72) * 1.4) * breathBlend : 0
  const bTy = breathBlend > 0 ? (Math.cos(t * 0.41) * 3.0 + Math.sin(t * 0.89 + 1.7) * 1.3) * breathBlend : 0
  const bTz = breathBlend > 0 ? (Math.sin(t * 0.54 + 0.4) * 5.8 + Math.cos(t * 0.98) * 2.2) * breathBlend : 0

  const finalScale = store.settings.baseScale * store.settings.userScale
  const finalRx = store.settings.tiltX + parallax.curX + bRotX
  const finalRy = store.settings.tiltY + parallax.curY + bRotY

  const s = finalScale.toFixed(4)
  const nextTransform =
    `translate3d(${(store.pan.x + bTx).toFixed(2)}px, ${(store.pan.y + bTy).toFixed(2)}px, ${bTz.toFixed(2)}px) ` +
    `scale3d(${s}, ${s}, ${s}) ` +
    `rotateX(${finalRx.toFixed(3)}deg) ` +
    `rotateY(${finalRy.toFixed(3)}deg)`

  if (nextTransform !== lastWorldPlaneTransform) {
    lastWorldPlaneTransform = nextTransform
    if (stageShellRef.value) {
      stageShellRef.value.style.setProperty('--stand-angle', `-${finalRx.toFixed(3)}deg`)
    }
    if (worldPlaneRef.value) {
      worldPlaneRef.value.style.transform = nextTransform
    }
  }

  // 同帧同步驱动所有 Three.js 3D 卡（导出确定性模式下由 applyDirectorFrame 直接驱动）
  if (!directorDeterministic) {
    renderAllThreeCardsFrame(now, finalRx, finalRy, finalScale)
  }

  cameraRafId = requestAnimationFrame(updateAmbientCamera)
}

function isCanvasInViewport(canvas: HTMLCanvasElement): boolean {
  const rect = canvas.getBoundingClientRect()
  if (rect.width === 0 || rect.height === 0) return false
  const pad = 160
  return (
    rect.right >= -pad &&
    rect.left <= window.innerWidth + pad &&
    rect.bottom >= -pad &&
    rect.top <= window.innerHeight + pad
  )
}

let liveCanvasInitialized = false

function renderLiveCanvases(now: number) {
  if (!lastAnimTime) lastAnimTime = now
  const dt = now - lastAnimTime

  // 节流到 ~30fps；拖拽或镜头平滑过渡时暂停 Canvas 重绘，优先保障 3D 变换帧率
  if (dt >= 33) {
    lastAnimTime = now
    const shouldDraw =
      !isDragging.value &&
      !store.isTransitioning &&
      !(directorDeterministic && liveCanvasInitialized) &&
      (store.settings.foomAnim || !liveCanvasInitialized)

    if (shouldDraw) {
      if (store.settings.foomAnim) {
        animElapsed += dt
        stepFoomParticles(foomParticles)
        stepHeapObjects(heapObjects)
      }
      liveCanvasInitialized = true
      const t = animElapsed * 0.001
      canvasRegistry.foom.forEach((c) => { if (isCanvasInViewport(c)) drawFoomFrame(c, t, foomParticles) })
      canvasRegistry.wave.forEach((c) => { if (isCanvasInViewport(c)) drawWaveFrame(c, t) })
      canvasRegistry.jvmHeap.forEach((c) => { if (isCanvasInViewport(c)) drawJvmHeapFrame(c, t, heapObjects) })
      canvasRegistry.chmBuckets.forEach((c) => { if (isCanvasInViewport(c)) drawChmBucketsFrame(c, t) })
      canvasRegistry.lruCache.forEach((c) => { if (isCanvasInViewport(c)) drawLruCacheFrame(c, t) })
      canvasRegistry.threadPool.forEach((c) => { if (isCanvasInViewport(c)) drawThreadPoolFrame(c, t) })
      canvasRegistry.virtualThread.forEach((c) => { if (isCanvasInViewport(c)) drawVirtualThreadFrame(c, t) })
      canvasRegistry.perfWave.forEach((c) => { if (isCanvasInViewport(c)) drawPerfTelemetryFrame(c, t) })
    }
  }

  canvasRafId = requestAnimationFrame(renderLiveCanvases)
}

import {
  isEmbeddedInHost,
  postDirectorCameraToHost,
  postDirectorPanLiveToHost,
  saveSchemaToHost,
  setupHostBridge,
  type DirectorFrameState,
  type DirectorSubtitleStyle,
} from '@/utils/hostBridge'

const urlParams = new URLSearchParams(window.location.search)
const isExportMode = urlParams.get('export') === '1'
const isDirectorMode = isExportMode || urlParams.get('director') === '1'
const directorSubtitle = ref('')
const directorSubtitleStyle = ref<DirectorSubtitleStyle>({
  posX: 50,
  posY: 86,
  fontSizePct: 4.2,
  color: '#FFD83D',
  outlineColor: '#000000',
  outlineWidth: 3.2,
  bold: true,
})
const directorSubtitleCss = computed(() => {
  const st = directorSubtitleStyle.value
  const sh = stageShellRef.value?.clientHeight || window.innerHeight || 720
  const pxSize = Math.max(12, Math.round((sh * (st.fontSizePct || 4.2)) / 100))
  const ow = Math.max(0, st.outlineWidth ?? 3.2)
  const oc = st.outlineColor || '#000000'
  return {
    left: `${st.posX ?? 50}%`,
    top: `${st.posY ?? 86}%`,
    transform: 'translate(-50%, -50%)',
    fontSize: `${pxSize}px`,
    color: st.color || '#FFD83D',
    fontWeight: st.bold !== false ? '800' : '500',
    WebkitTextStroke: ow > 0 ? `${Math.max(1, ow * 0.45).toFixed(1)}px ${oc}` : undefined,
    paintOrder: 'stroke fill',
    textShadow: ow > 0 ? `0 2px ${Math.round(ow * 2)}px rgba(0,0,0,0.55)` : undefined,
  }
})
const directorPanMode = ref(false)
let directorDeterministic = isExportMode

/** 计算指定卡片在 worldPlane 局部坐标系下相对于世界中心的精确偏移量（不受当前 pan/tilt/scale 影响） */
function computeCellLocalOffset(cellId: string): { dx: number; dy: number } | null {
  const cached = cellOffsetCache.get(cellId)
  if (cached) return cached

  const worldEl = worldPlaneRef.value
  const cellComp = cellRefs.get(cellId)
  const targetEl = (cellComp?.getCardElement() || cellComp?.$el) as HTMLElement | undefined
  if (!worldEl || !targetEl) return null

  let x = 0
  let y = 0
  let cur: HTMLElement | null = targetEl
  while (cur && cur !== worldEl) {
    x += cur.offsetLeft
    y += cur.offsetTop
    const parent = cur.offsetParent as HTMLElement | null
    if (!parent) break
    x += parent.clientLeft
    y += parent.clientTop
    cur = parent
  }
  const cellCenterX = x + targetEl.offsetWidth / 2
  const cellCenterY = y + targetEl.offsetHeight / 2
  const worldCenterX = worldEl.offsetWidth / 2
  const worldCenterY = worldEl.offsetHeight / 2
  const res = {
    dx: cellCenterX - worldCenterX,
    dy: cellCenterY - worldCenterY,
  }
  if (worldEl.offsetWidth > 0 && targetEl.offsetWidth > 0) {
    cellOffsetCache.set(cellId, res)
  }
  return res
}

/** 读取 .viewport-3d 的真实 perspective 与 perspective-origin（相对视口正中心） */
function getViewportPerspective(): { d: number; px: number; py: number } {
  if (viewportPerspCache) return viewportPerspCache
  const vp = viewportRef.value
  const w = vp?.clientWidth || stageShellRef.value?.clientWidth || window.innerWidth || 1280
  const h = vp?.clientHeight || stageShellRef.value?.clientHeight || window.innerHeight || 720
  let d = 1450
  let ox = w / 2
  let oy = h * 0.42
  if (vp) {
    const cs = window.getComputedStyle(vp)
    const parsedD = parseFloat(cs.perspective)
    if (Number.isFinite(parsedD) && parsedD > 0) d = parsedD
    const parts = (cs.perspectiveOrigin || '').trim().split(/\s+/)
    if (parts.length >= 2) {
      const parsedX = parseFloat(parts[0])
      const parsedY = parseFloat(parts[1])
      if (Number.isFinite(parsedX)) ox = parsedX
      if (Number.isFinite(parsedY)) oy = parsedY
    }
  }
  const res = { d, px: ox - w / 2, py: oy - h / 2 }
  if (w > 0 && h > 0) {
    viewportPerspCache = res
  }
  return res
}

/**
 * 精确反解让指定卡片中心投影到视口正中心 (0, 0) 所需的 (panX, panY)：
 * 完整考虑 CSS transform 顺序 translate3d -> scale3d -> rotateX -> rotateY
 * 以及 .viewport-3d 的 perspective + perspective-origin (50% 42%) 透视偏移。
 */
function computeCellCenterPan(
  cellId: string,
  userScale: number,
  tiltXDeg: number,
  tiltYDeg: number,
): { panX: number; panY: number } | null {
  const off = computeCellLocalOffset(cellId)
  if (!off) return null
  const clampedTiltX = Math.min(50, Math.max(0, Number(tiltXDeg) || 0))
  const rx = (clampedTiltX * Math.PI) / 180
  const ry = ((Number(tiltYDeg) || 0) * Math.PI) / 180
  const s = store.settings.baseScale * userScale

  // 先 rotateY(ry) 再 rotateX(rx) 作用于平面点 (dx, dy, 0)
  const cosRy = Math.cos(ry)
  const sinRy = Math.sin(ry)
  const cosRx = Math.cos(rx)
  const sinRx = Math.sin(rx)

  const x2 = off.dx * cosRy
  const y2 = off.dy * cosRx + off.dx * sinRy * sinRx
  const z2 = off.dy * sinRx - off.dx * sinRy * cosRx

  const Z = s * z2
  const { d, px, py } = getViewportPerspective()
  return {
    panX: -s * x2 + px * (Z / d),
    panY: -s * y2 + py * (Z / d),
  }
}

/** 确定性应用一帧导演时间轴状态（供 iframe 实时预览与无头 Chrome 逐帧导出共用） */
function applyDirectorFrame(state: DirectorFrameState) {
  lastDirectorFrame = state
  cancelPanAnim()
  directorDeterministic = Boolean(state.deterministic || isExportMode)
  if (directorDeterministic) {
    store.settings.breathing = false
    store.settings.parallax = false
  }
  if (state.aspectRatio && store.settings.aspectRatio !== state.aspectRatio) {
    store.settings.aspectRatio = state.aspectRatio
    updateBaseScale(true)
  }
  if (typeof state.showGrid === 'boolean') {
    store.settings.grid = state.showGrid
  }

  const clampedTiltX = Math.min(50, Math.max(0, Number(state.tiltX) || 0))
  const tiltYVal = Number(state.tiltY) || 0
  store.settings.tiltX = clampedTiltX
  store.settings.tiltY = tiltYVal
  store.setUserScale(state.userScale)

  const finalScale = store.settings.baseScale * store.settings.userScale
  let panX = state.panX
  let panY = state.panY
  if (state.cameraTransition) {
    const { from, to, progress } = state.cameraTransition
    const fromPan = from.cellId
      ? computeCellCenterPan(from.cellId, from.userScale, from.tiltX, from.tiltY) ?? {
          panX: from.panX,
          panY: from.panY,
        }
      : { panX: from.panX, panY: from.panY }
    const toPan = to.cellId
      ? computeCellCenterPan(to.cellId, to.userScale, to.tiltX, to.tiltY) ?? {
          panX: to.panX,
          panY: to.panY,
        }
      : { panX: to.panX, panY: to.panY }
    panX = fromPan.panX + (toPan.panX - fromPan.panX) * progress
    panY = fromPan.panY + (toPan.panY - fromPan.panY) * progress
  } else if (state.focusCellId) {
    const centered = computeCellCenterPan(state.focusCellId, store.settings.userScale, clampedTiltX, tiltYVal)
    if (centered) {
      panX = centered.panX
      panY = centered.panY
    }
  }
  store.setPan(panX, panY)

  // 进入 2D / 回到 3D 确定性过渡与卡片起立状态同步
  const v2d = state.view2D
  if (v2d && v2d.cellId && v2d.progress > 0.001) {
    store.activeCellId = v2d.cellId
    store.panelState = '2d'
    stage2DOpen.value = true
    hidden2DCellId.value = v2d.cellId
    const p = Math.max(0, Math.min(1, v2d.progress))
    if (p >= 0.999) {
      stage2DTransform.value = 'translate(0px, 0px) scale(1)'
    } else {
      // 从目标卡片在舞台上的真实屏幕位置平滑展开到全屏
      let startX = 0
      let startY = 0
      let startScale = 0.35
      const shellRect = stageShellRef.value?.getBoundingClientRect()
      const cellEl = cellRefs.get(v2d.cellId)?.$el as HTMLElement | undefined
      if (shellRect && cellEl) {
        const cardRect = cellEl.getBoundingClientRect()
        if (cardRect.width > 0 && shellRect.width > 0) {
          startX = cardRect.left + cardRect.width / 2 - (shellRect.left + shellRect.width / 2)
          startY = cardRect.top + cardRect.height / 2 - (shellRect.top + shellRect.height / 2)
          startScale = Math.max(0.12, Math.min(0.95, cardRect.width / shellRect.width))
        }
      }
      const curX = startX * (1 - p)
      const curY = startY * (1 - p)
      const curS = startScale + (1 - startScale) * p
      stage2DTransform.value = `translate(${curX.toFixed(2)}px, ${curY.toFixed(2)}px) scale(${curS.toFixed(4)})`
    }
  } else {
    if (stage2DOpen.value) {
      stage2DOpen.value = false
      hidden2DCellId.value = null
      stage2DTransform.value = 'translate(0px, 0px) scale(1)'
    }
    if (state.standCellId) {
      store.activeCellId = state.standCellId
      store.panelState = 'stood'
    } else if (store.panelState === 'stood' || store.panelState === '2d') {
      store.activeCellId = null
      store.panelState = 'idle'
    }
  }

  const nextSub = (state.subtitle || '').trim()
  if (directorSubtitle.value !== nextSub) {
    directorSubtitle.value = nextSub
  }
  if (state.subtitleStyle) {
    const cur = directorSubtitleStyle.value
    const sStyle = state.subtitleStyle
    if (
      cur.posX !== sStyle.posX ||
      cur.posY !== sStyle.posY ||
      cur.fontSizePct !== sStyle.fontSizePct ||
      cur.color !== sStyle.color ||
      cur.outlineColor !== sStyle.outlineColor ||
      cur.outlineWidth !== sStyle.outlineWidth ||
      cur.bold !== sStyle.bold
    ) {
      directorSubtitleStyle.value = { ...cur, ...sStyle }
    }
  }

  const s = finalScale.toFixed(4)
  const nextTransform =
    `translate3d(${store.pan.x.toFixed(2)}px, ${store.pan.y.toFixed(2)}px, 0px) ` +
    `scale3d(${s}, ${s}, ${s}) ` +
    `rotateX(${clampedTiltX.toFixed(3)}deg) ` +
    `rotateY(${store.settings.tiltY.toFixed(3)}deg)`
  // 同步直接写入 --stand-angle 与 worldPlane transform，确保 seekAllThreeCardsFrame 读取 DOM 几何前两者零延迟精确抵消
  if (stageShellRef.value) {
    stageShellRef.value.style.setProperty('--stand-angle', `-${clampedTiltX.toFixed(3)}deg`)
  }
  if (worldPlaneRef.value && lastWorldPlaneTransform !== nextTransform) {
    lastWorldPlaneTransform = nextTransform
    worldPlaneRef.value.style.transform = nextTransform
  }

  // 同步驱动 Three.js 3D 卡确定性定帧（支持每张卡独立 cardTimes 与多子动效独立通道 cardAnimTimes）
  const timeSec = Math.max(0, (state.timeMs || 0) / 1000)
  const previewFast = !isExportMode && directorDeterministic
  seekAllThreeCardsFrame(
    timeSec,
    clampedTiltX,
    store.settings.tiltY,
    finalScale,
    state.cardTimes,
    state.cardAnimTimes,
    previewFast,
  )

  // 通知视口内 Motion Canvas 网页卡 iframe：跳过离屏与未变化帧，避免无意义的跨 iframe 重绘
  document.querySelectorAll<HTMLIFrameElement>('iframe').forEach((frame) => {
    try {
      const cellEl = frame.closest('[data-cell-id]') as HTMLElement | null
      const cid = cellEl?.dataset.cellId || ''
      const hasOverride = Boolean(cid && state.cardTimes && typeof state.cardTimes[cid] === 'number')
      if (hasOverride) {
        const targetT = state.cardTimes![cid]
        const key = `o:${targetT.toFixed(4)}`
        if (lastIframeSeekState.get(frame) === key) return
        if (!isExportMode) {
          const r = frame.getBoundingClientRect()
          if (r.right < -120 || r.left > window.innerWidth + 120 || r.bottom < -120 || r.top > window.innerHeight + 120) {
            return
          }
        }
        lastIframeSeekState.set(frame, key)
        frame.contentWindow?.postMessage({ type: 'cf:mc-seek', timeSec: targetT, clamp: true }, '*')
      } else if (directorDeterministic) {
        const key = `d:${timeSec.toFixed(4)}`
        if (lastIframeSeekState.get(frame) === key) return
        if (!isExportMode) {
          const r = frame.getBoundingClientRect()
          if (r.right < -120 || r.left > window.innerWidth + 120 || r.bottom < -120 || r.top > window.innerHeight + 120) {
            return
          }
        }
        lastIframeSeekState.set(frame, key)
        frame.contentWindow?.postMessage({ type: 'cf:mc-seek', timeSec, clamp: false }, '*')
      } else {
        if (lastIframeSeekState.get(frame) === 'resume') return
        lastIframeSeekState.set(frame, 'resume')
        frame.contentWindow?.postMessage({ type: 'cf:mc-resume' }, '*')
      }
    } catch {
      /* ignore cross-origin */
    }
  })
}

const embeddedInHost = isEmbeddedInHost()
let disposeHostBridge: (() => void) | null = null
let syncingFromHost = false
let autoSaveTimer: number | null = null

function scheduleAutoSaveToHost() {
  if (!embeddedInHost || syncingFromHost) return
  if (autoSaveTimer !== null) window.clearTimeout(autoSaveTimer)
  autoSaveTimer = window.setTimeout(() => {
    autoSaveTimer = null
    saveSchemaToHost(store.sceneData, true)
  }, 400)
}

watch(
  () => store.settings.aspectRatio,
  () => {
    nextTick(() => {
      updateBaseScale()
    })
  },
)

watch(
  () => store.sceneData,
  () => {
    invalidateLayoutCaches()
    scheduleAutoSaveToHost()
  },
  { deep: true },
)

onMounted(() => {
  if (isDirectorMode) {
    store.settings.breathing = false
    store.settings.parallax = false
  }
  disposeHostBridge = setupHostBridge({
    onInit: ({ schema }) => {
      if (schema) {
        syncingFromHost = true
        store.setSceneData(schema)
        nextTick(() => {
          syncingFromHost = false
          updateBaseScale()
          if (!isDirectorMode) {
            panToNode(0, false)
          }
        })
      } else if (embeddedInHost && !isDirectorMode) {
        // 无上游输入时，把当前默认场景同步一次给画布节点
        saveSchemaToHost(store.sceneData, true)
      }
    },
    onDirectorApply: (state) => {
      applyDirectorFrame(state)
    },
    onDirectorPanMode: (enabled) => {
      directorPanMode.value = enabled
      if (enabled) {
        directorDeterministic = false
      }
    },
    onDirectorGetCamera: (requestId, focusCellId, targetScale, targetTiltX, targetTiltY) => {
      const useScale = typeof targetScale === 'number' && targetScale > 0 ? targetScale : store.settings.userScale
      const useTiltX = typeof targetTiltX === 'number' ? targetTiltX : store.settings.tiltX
      const useTiltY = typeof targetTiltY === 'number' ? targetTiltY : store.settings.tiltY
      let panX = store.pan.x
      let panY = store.pan.y
      if (focusCellId) {
        const centered = computeCellCenterPan(focusCellId, useScale, useTiltX, useTiltY)
        if (centered) {
          panX = centered.panX
          panY = centered.panY
        }
      }
      postDirectorCameraToHost({
        requestId,
        panX: Math.round(panX * 10) / 10,
        panY: Math.round(panY * 10) / 10,
        userScale: Math.round(useScale * 1000) / 1000,
        tiltX: Math.round(useTiltX * 10) / 10,
        tiltY: Math.round(useTiltY * 10) / 10,
        standCellId: store.panelState === 'stood' ? store.activeCellId : null,
      })
    },
  })

  // 暴露给无头 Chrome 逐帧导出的全局接口
  const win = window as unknown as Record<string, unknown>
  win.__directorLoadSchema = async (schema: Parameters<typeof store.setSceneData>[0]) => {
    syncingFromHost = true
    store.setSceneData(schema)
    await nextTick()
    syncingFromHost = false
    updateBaseScale()
  }
  win.__directorApply = async (state: DirectorFrameState) => {
    applyDirectorFrame(state)
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
  }
  win.__directorReady = true
  updateBaseScale()
  panToNode(0, false)
  window.addEventListener('resize', handleWindowResize)
  window.addEventListener('pointerdown', handleWindowPointerDown, true)
  window.addEventListener('pointerup', handleWindowPointerUp, true)
  window.addEventListener('pointermove', handleWindowPointerMove)
  window.addEventListener('pointercancel', handleWindowBlur)
  window.addEventListener('blur', handleWindowBlur)
  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('keyup', handleKeyUp)

  cameraRafId = requestAnimationFrame(updateAmbientCamera)
  canvasRafId = requestAnimationFrame(renderLiveCanvases)
  pillarTimerId = window.setTimeout(animatePillarsEntrance, 160)
})

onBeforeUnmount(() => {
  disposeHostBridge?.()
  disposeHostBridge = null
  if (autoSaveTimer !== null) {
    window.clearTimeout(autoSaveTimer)
    autoSaveTimer = null
  }
  window.removeEventListener('resize', handleWindowResize)
  window.removeEventListener('pointerdown', handleWindowPointerDown, true)
  window.removeEventListener('pointerup', handleWindowPointerUp, true)
  window.removeEventListener('pointermove', handleWindowPointerMove)
  window.removeEventListener('pointercancel', handleWindowBlur)
  window.removeEventListener('blur', handleWindowBlur)
  window.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('keyup', handleKeyUp)

  cancelAnimationFrame(cameraRafId)
  cancelAnimationFrame(canvasRafId)
  cancelPanAnim()
  if (transitionRafId !== null) cancelAnimationFrame(transitionRafId)
  if (pillarTimerId !== null) clearTimeout(pillarTimerId)
})
</script>
