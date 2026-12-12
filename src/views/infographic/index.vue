<template>
  <!-- 严格 16:9 主舞台壳层 -->
  <div
    ref="stageShellRef"
    class="stage-shell relative overflow-hidden bg-floor"
    :style="stageCssVars"
  >
    <!-- 右上角：可折叠场景与数据设置面板 -->
    <SettingsDrawer
      :hidden="store.panelState === '2d'"
      @interaction="markInteraction"
      @parallax-toggle="handleParallaxToggle"
      @pillar-score-change="handlePillarScoreChange"
      @reset-all="handleResetAll"
    />

    <!-- 左下角：画布漫游提示与快捷归位 -->
    <PanHud :hidden="store.panelState === '2d'" @reset-pan="handleResetPan" />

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
      <!-- 3D 世界平面：承载无限网格地面、上下盒子与分段线 -->
      <div
        ref="worldPlaneRef"
        class="preserve-3d relative flex w-[1160px] flex-col items-center gap-0"
        :style="{ transform: worldPlaneTransform }"
      >
        <!-- 无限浅色正方形网格地面 -->
        <div
          class="grid-floor-bg pointer-events-none absolute -left-[2400px] -top-[2200px] h-[5800px] w-[5960px] transition-opacity duration-300"
          :class="store.settings.grid ? 'opacity-100' : 'opacity-0'"
          aria-hidden="true"
        ></div>

        <!-- 上方盒子：BOX 01 · 能力拆解（2 张 16:9 界面卡 + 2 张 3D 柱状图底座） -->
        <section
          class="board board-surface preserve-3d relative w-full cursor-default rounded-[26px] bg-board px-9 pb-[30px] pt-7"
          aria-label="上方盒子：工程实现与主动理解"
        >
          <!-- 上半区：双 16:9 可展开对比卡片 -->
          <div class="top-section-divider preserve-3d relative grid grid-cols-2 gap-11">
            <ExpandableCard
              v-for="panel in topBoardPanels"
              :key="panel.id"
              :ref="(el) => setCardRef(panel.code, el)"
              :panel="panel"
              :is-stood="store.panelState === 'stood' && store.activePanelCode === panel.code"
              :is-hidden-in2-d="hidden2DCardCode === panel.code"
              :is-flat="store.isFlat"
              :register-canvas="registerCanvas"
              :unregister-canvas="unregisterCanvas"
              @card-click="handleCardClick"
            />
          </div>

          <!-- 中间：Zone 01 分隔带与指向箭头 -->
          <div class="relative my-4 mb-[18px]">
            <div class="mb-2.5 flex items-center gap-2.5">
              <span
                class="inline-flex items-center justify-center rounded-full bg-white px-[9px] py-[2px] font-mono text-[10px] font-extrabold tracking-[0.04em] text-ink-dark"
                style="border: var(--bw-thin) solid #222222"
              >
                ZONE 01
              </span>
              <span class="font-mono text-[11px] font-semibold tracking-[0.02em] text-[#52525b]">
                工程实现 (GIT 代码)   VS   主动理解 (OPUS 4.5 实录)
              </span>
            </div>

            <div class="dashed-track-line relative flex h-[18px] w-full items-center">
              <!-- 左侧上指箭头 -->
              <div
                class="absolute -top-3 flex h-7 w-7 -translate-x-1/2 items-center justify-center bg-white text-ink-dark"
                style="left: calc(25% - 11px)"
                aria-hidden="true"
              >
                <svg width="20" height="22" viewBox="0 0 20 22" fill="none">
                  <path d="M10 19V3M10 3L4 9M10 3L16 9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </div>
              <!-- 右侧上指箭头 -->
              <div
                class="absolute -top-3 flex h-7 w-7 -translate-x-1/2 items-center justify-center bg-white text-emeraldBrand"
                style="left: calc(75% + 11px)"
                aria-hidden="true"
              >
                <svg width="20" height="22" viewBox="0 0 20 22" fill="none">
                  <path d="M10 19V3M10 3L4 9M10 3L16 9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </div>
            </div>
          </div>

          <!-- 下半区：双模型 3D 立体柱状图对比底座 -->
          <div class="preserve-3d grid grid-cols-2 gap-11">
            <PillarModelBox
              v-for="modelBox in MODEL_BOXES"
              :key="modelBox.id"
              :model-box="modelBox"
              :pillars="store.pillars"
              :animated-heights="animatedPillarHeights"
            />
          </div>
        </section>

        <!-- 贯穿画布的水平分段线 -->
        <div
          class="canvas-divider-line pointer-events-none relative flex h-[86px] w-[2400px] items-center justify-center"
          style="transform: translateZ(1px)"
          aria-hidden="true"
        >
          <div
            class="relative z-[2] inline-flex items-center gap-2.5 rounded-full bg-white/95 px-[18px] py-1.5 font-mono text-[11px] font-extrabold tracking-[0.06em] text-ink-dark shadow-[0_6px_18px_rgba(0,0,0,0.05)]"
            style="border: var(--bw-card) solid rgba(24, 24, 27, 0.18)"
          >
            <span class="h-[7px] w-[7px] rounded-full bg-emeraldBrand-bright"></span>
            <span>DIVIDER · BOX 01 能力拆解 · BOX 02 实战对比</span>
          </div>
        </div>

        <!-- 下方盒子：BOX 02 · 实战对比（另外两张 16:9 卡片） -->
        <section
          class="board board-surface preserve-3d relative w-full cursor-default rounded-[26px] bg-board px-9 pb-[30px] pt-7"
          aria-label="下方盒子：实战对比"
        >
          <div class="top-section-divider preserve-3d relative grid grid-cols-2 gap-11">
            <ExpandableCard
              v-for="panel in bottomBoardPanels"
              :key="panel.id"
              :ref="(el) => setCardRef(panel.code, el)"
              :panel="panel"
              :is-stood="store.panelState === 'stood' && store.activePanelCode === panel.code"
              :is-hidden-in2-d="hidden2DCardCode === panel.code"
              :is-flat="store.isFlat"
              :register-canvas="registerCanvas"
              :unregister-canvas="unregisterCanvas"
              @card-click="handleCardClick"
            />
          </div>
        </section>
      </div>
    </main>

    <!-- 全屏 2D 展开层 -->
    <Stage2DOverlay
      ref="stage2DRef"
      :open="stage2DOpen"
      :active-slot="store.activePanelCode"
      :frame-transform="stage2DTransform"
      :register-canvas="registerCanvas"
      :unregister-canvas="unregisterCanvas"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { EXPANDABLE_PANELS, MODEL_BOXES } from '@/constants/infographic'
import { scoreToPillarHeight, useInfographicStore } from '@/store/modules/infographic'
import type { CanvasAnimationType, SceneTemplateCode } from '@/types/infographic'
import {
  createFoomParticles,
  drawFoomFrame,
  drawWaveFrame,
  stepFoomParticles
} from '@/utils/canvasRenderer'
import ExpandableCard from './components/ExpandableCard.vue'
import PanHud from './components/PanHud.vue'
import PillarModelBox from './components/PillarModelBox.vue'
import SettingsDrawer from './components/SettingsDrawer.vue'
import Stage2DOverlay from './components/Stage2DOverlay.vue'

const store = useInfographicStore()

const stageShellRef = ref<HTMLElement | null>(null)
const viewportRef = ref<HTMLElement | null>(null)
const worldPlaneRef = ref<HTMLElement | null>(null)
const stage2DRef = ref<InstanceType<typeof Stage2DOverlay> | null>(null)

const cardRefs = new Map<SceneTemplateCode, InstanceType<typeof ExpandableCard>>()
function setCardRef(code: SceneTemplateCode, el: unknown) {
  if (el) {
    cardRefs.set(code, el as InstanceType<typeof ExpandableCard>)
  } else {
    cardRefs.delete(code)
  }
}

const topBoardPanels = computed(() => EXPANDABLE_PANELS.filter((p) => p.boardCode === 'BOX_01'))
const bottomBoardPanels = computed(() => EXPANDABLE_PANELS.filter((p) => p.boardCode === 'BOX_02'))

// 2D 展开层状态
const stage2DOpen = ref(false)
const stage2DTransform = ref('')
const hidden2DCardCode = ref<SceneTemplateCode | null>(null)

// 3D 世界平面实时 transform
const worldPlaneTransform = ref('')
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

  return {
    '--stand-angle': store.standAngleCss,
    '--hover-angle': store.hoverAngleCss,
    '--hover-lift': store.hoverLiftCss,
    '--bw-board': `${bwBoard.toFixed(2)}px`,
    '--bw-card': `${bwCard.toFixed(2)}px`,
    '--bw-thin': `${bwThin.toFixed(2)}px`
  } as Record<string, string>
})

// 画布拖拽、视差与待机呼吸状态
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
let pillarTimerId: number | null = null

// 实时 Canvas 动效注册表
const foomCanvasSet = new Set<HTMLCanvasElement>()
const waveCanvasSet = new Set<HTMLCanvasElement>()
const foomParticles = createFoomParticles(34)
let lastAnimTime = 0
let animElapsed = 0

function registerCanvas(type: CanvasAnimationType, el: HTMLCanvasElement) {
  if (type === 'foom') foomCanvasSet.add(el)
  else waveCanvasSet.add(el)
}

function unregisterCanvas(type: CanvasAnimationType, el: HTMLCanvasElement) {
  if (type === 'foom') foomCanvasSet.delete(el)
  else waveCanvasSet.delete(el)
}

function markInteraction() {
  lastInteractionTime = performance.now()
}

function updateBaseScale() {
  const sw = stageShellRef.value?.clientWidth || window.innerWidth
  const sh = stageShellRef.value?.clientHeight || window.innerHeight
  const scaleW = (sw * 0.8) / 1160
  const scaleH = (sh * 0.86) / 760
  store.setBaseScale(Math.min(scaleW, scaleH))
  cardRefs.forEach((c) => c.syncScale())
  stage2DRef.value?.syncScale()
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

function enterStood(code: SceneTemplateCode) {
  if (store.isTransitioning) return
  store.activePanelCode = code
  store.panelState = 'stood'
}

function enter2D(code: SceneTemplateCode) {
  if (store.isTransitioning) return
  const cardEl = cardRefs.get(code)?.getCardElement()
  if (!cardEl || !stageShellRef.value) return

  store.isTransitioning = true
  store.activePanelCode = code
  store.panelState = '2d'

  const startMetrics = computeFrameTransformFromCard(cardEl)
  stage2DTransform.value = `translate(${startMetrics.x.toFixed(2)}px, ${startMetrics.y.toFixed(2)}px) scale(${startMetrics.s.toFixed(4)})`
  stage2DOpen.value = true
  hidden2DCardCode.value = code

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
  if (store.isTransitioning || store.panelState !== '2d' || !store.activePanelCode) return
  const closingCode = store.activePanelCode
  const cardEl = cardRefs.get(closingCode)?.getCardElement()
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
      hidden2DCardCode.value = null
      stage2DOpen.value = false
      stage2DTransform.value = ''
      store.activePanelCode = null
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
    store.activePanelCode = null
    store.panelState = 'idle'
  }
}

function handleCardClick(code: SceneTemplateCode) {
  if (suppressNextClick || store.isTransitioning) return
  markInteraction()

  if (store.isFlat || (store.panelState === 'stood' && store.activePanelCode === code)) {
    enter2D(code)
  } else {
    enterStood(code)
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
  if (target?.closest('.board, .pop-stage, .model-box, .settings-wrapper, .pan-hud')) return

  e.preventDefault()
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
  markInteraction()
}

function handleWindowBlur() {
  isLeftButtonDown = false
  pressedKeys.clear()
  endCanvasDrag()
}

function handleViewportWheel(e: WheelEvent) {
  if (store.panelState === '2d' || store.isTransitioning) return
  const wantsZoom = e.ctrlKey || e.metaKey || isLeftButtonDown || (e.buttons & 1) === 1
  if (!wantsZoom) return

  markInteraction()
  const factor = Math.exp(-e.deltaY * 0.0018)
  store.setUserScale(store.settings.userScale * factor)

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

  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(k)) {
    pressedKeys.add(k)
  }
}

function handleKeyUp(e: KeyboardEvent) {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key
  pressedKeys.delete(k)
}

function handleResetPan() {
  store.resetPan()
  markInteraction()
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
  markInteraction()
}

function animatePillarsEntrance() {
  const duration = 900
  const startTime = performance.now()

  function step(now: number) {
    const elapsed = now - startTime
    let allDone = true

    store.pillars.forEach((p, idx) => {
      const delay = idx * 100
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
  if (store.panelState !== '2d' && !store.isTransitioning && pressedKeys.size > 0) {
    const speed = 14 / Math.max(0.45, store.settings.userScale)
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
  parallax.curX += (pTargetX - parallax.curX) * 0.08
  parallax.curY += (pTargetY - parallax.curY) * 0.08

  const idleMs = now - lastInteractionTime
  const wantsBreath =
    store.settings.breathing &&
    store.panelState !== '2d' &&
    !store.isTransitioning &&
    !isDragging.value
  const targetBlend = wantsBreath ? (idleMs > 600 ? 1 : 0.25) : 0
  breathBlend += (targetBlend - breathBlend) * 0.04

  const t = now * 0.001
  const bRotX = (Math.sin(t * 0.46) * 0.56 + Math.sin(t * 1.03 + 1.1) * 0.2) * breathBlend
  const bRotY = (Math.cos(t * 0.37 + 0.5) * 0.68 + Math.sin(t * 0.84 + 2.3) * 0.24) * breathBlend
  const bTx = (Math.sin(t * 0.31 + 0.8) * 3.6 + Math.cos(t * 0.72) * 1.4) * breathBlend
  const bTy = (Math.cos(t * 0.41) * 3.0 + Math.sin(t * 0.89 + 1.7) * 1.3) * breathBlend
  const bTz = (Math.sin(t * 0.54 + 0.4) * 5.8 + Math.cos(t * 0.98) * 2.2) * breathBlend

  const finalScale = store.settings.baseScale * store.settings.userScale
  const finalRx = store.settings.tiltX + parallax.curX + bRotX
  const finalRy = store.settings.tiltY + parallax.curY + bRotY

  worldPlaneTransform.value =
    `translate3d(${(store.pan.x + bTx).toFixed(2)}px, ${(store.pan.y + bTy).toFixed(2)}px, ${bTz.toFixed(2)}px) ` +
    `scale(${finalScale.toFixed(4)}) ` +
    `rotateX(${finalRx.toFixed(2)}deg) ` +
    `rotateY(${finalRy.toFixed(2)}deg)`

  cameraRafId = requestAnimationFrame(updateAmbientCamera)
}

function renderLiveCanvases(now: number) {
  if (!lastAnimTime) lastAnimTime = now
  const dt = now - lastAnimTime
  lastAnimTime = now

  if (store.settings.foomAnim) {
    animElapsed += dt
    stepFoomParticles(foomParticles)
  }

  const t = animElapsed * 0.001
  foomCanvasSet.forEach((canvas) => drawFoomFrame(canvas, t, foomParticles))
  waveCanvasSet.forEach((canvas) => drawWaveFrame(canvas, t))

  canvasRafId = requestAnimationFrame(renderLiveCanvases)
}

onMounted(() => {
  updateBaseScale()
  window.addEventListener('resize', updateBaseScale)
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
  window.removeEventListener('resize', updateBaseScale)
  window.removeEventListener('pointerdown', handleWindowPointerDown, true)
  window.removeEventListener('pointerup', handleWindowPointerUp, true)
  window.removeEventListener('pointermove', handleWindowPointerMove)
  window.removeEventListener('pointercancel', handleWindowBlur)
  window.removeEventListener('blur', handleWindowBlur)
  window.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('keyup', handleKeyUp)

  cancelAnimationFrame(cameraRafId)
  cancelAnimationFrame(canvasRafId)
  if (transitionRafId !== null) cancelAnimationFrame(transitionRafId)
  if (pillarTimerId !== null) clearTimeout(pillarTimerId)
})
</script>
