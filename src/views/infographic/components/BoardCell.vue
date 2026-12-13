<template>
  <!-- 盒子内无痕 4:3 分格（16x12 坐标系：上区 1.5 + 卡片 9 + 下区 1.5 = 12，无背景、无边框、无间距） -->
  <div
    class="preserve-3d relative grid aspect-[4/3] w-full min-w-0 grid-rows-[1.5fr_9fr_1.5fr] gap-0"
    :data-cell-id="cell.id"
  >
    <!-- 上区（占 1.5）：支持注册组件或 HTML -->
    <CellSlotRenderer :slot-config="cell.topSlot" />

    <!-- 中区（占 9）：根据 cell.kind 动态渲染网页卡（web）或 3D卡（3d） -->
    <div
      v-if="cell.kind === 'web'"
      class="pop-stage pop-stage-expandable preserve-3d relative h-full w-full cursor-pointer"
      :class="{ 'is-stood': isStood }"
      :data-panel="cell.id"
      data-card-type="expandable"
      data-card-kind="web"
      @click.stop="$emit('card-click', cell.id)"
    >
      <!-- 卡片立起后留下的虚线底座轮廓 -->
      <div
        class="pop-footprint-el pointer-events-none absolute inset-0 rounded-[15px] border-[1.5px] border-dashed border-[#cbd5e1] bg-[#f1f5f9]/55 opacity-0 transition-opacity duration-300"
        style="transform: translateZ(0.5px)"
        aria-hidden="true"
      ></div>

      <!-- 卡片底部动态投影 -->
      <div
        class="pop-shadow-el pointer-events-none absolute -bottom-2 left-[6%] right-[6%] h-9 rounded-full opacity-0 blur-[8px] transition-all duration-500"
        style="background: radial-gradient(ellipse at center, rgba(15, 23, 42, 0.36) 0%, rgba(15, 23, 42, 0) 72%); transform: translateZ(1px) scaleX(0.88)"
        aria-hidden="true"
      ></div>

      <!-- 16:9 网页卡实体外壳 -->
      <div
        ref="cardElRef"
        class="pop-card pop-card-hinge relative aspect-video h-full w-full overflow-hidden rounded-[14px]"
        :class="cell.card.darkFrame ? 'card-frame-dark bg-[#0f0f11]' : 'card-frame-light bg-white'"
        :style="{ visibility: isHiddenIn2D ? 'hidden' : 'visible' }"
      >
        <!-- 右上角状态提示胶囊 -->
        <span
          class="panel-hint-pill pointer-events-none absolute right-2.5 top-2.5 z-10 inline-flex -translate-y-1 items-center gap-1.5 rounded-full bg-ink-dark/80 px-2.5 py-[3px] text-[10.5px] font-bold tracking-[0.02em] text-white opacity-0 transition-all duration-200"
        >
          <span class="h-1.5 w-1.5 rounded-full bg-emeraldBrand-bright"></span>
          {{ hintText }}
        </span>

        <!-- 动态 Motion Canvas 网页卡直接铺满（避免 scaled-1280 嵌套缩放 iframe 在 3D 下被裁剪） -->
        <div
          v-if="isDirectFillWebCard"
          class="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <component
            :is="resolvedCardComponent"
            v-if="resolvedCardComponent"
            v-bind="mergedCardProps"
          />
        </div>

        <!-- 1280x720 等比缩放内部画布：按数据动态挂载传统网页卡组件 -->
        <div
          v-else
          class="scaled-1280 pointer-events-none absolute left-0 top-0 overflow-hidden"
          :style="{ '--s': scaleRatio }"
        >
          <component
            :is="resolvedCardComponent"
            v-if="resolvedCardComponent"
            v-bind="mergedCardProps"
          />
        </div>
      </div>
    </div>

    <!-- 3D卡（kind === '3d'）：按数据动态挂载 3D卡组件 -->
    <div v-else class="preserve-3d relative h-full w-full">
      <component
        :is="resolvedCardComponent"
        v-if="resolvedCardComponent"
        v-bind="mergedCardProps"
      />
    </div>

    <!-- 下区（占 1.5）：支持注册组件或 HTML -->
    <CellSlotRenderer :slot-config="cell.bottomSlot" align-center />
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { BoardCellSchema, CanvasAnimationType, PillarItem } from '@/types/infographic'
import { resolveCardComponent } from '../registry/componentRegistry'
import CellSlotRenderer from './CellSlotRenderer.vue'

const props = defineProps<{
  cell: BoardCellSchema
  isStood: boolean
  isHiddenIn2D: boolean
  isFlat: boolean
  pillars: PillarItem[]
  animatedHeights: Record<string, number>
  registerCanvas: (type: CanvasAnimationType, el: HTMLCanvasElement) => void
  unregisterCanvas: (type: CanvasAnimationType, el: HTMLCanvasElement) => void
}>()

defineEmits<{
  (e: 'card-click', cellId: string): void
}>()

const cardElRef = ref<HTMLElement | null>(null)
const scaleRatio = ref('0.4')
let ro: ResizeObserver | null = null

const cardComponentName = computed(
  () => props.cell.card.componentName || (props.cell.card as unknown as { component?: string }).component || '',
)

const isDirectFillWebCard = computed(() => cardComponentName.value === 'WebCardMotionCanvas')

const resolvedCardComponent = computed(() => resolveCardComponent(cardComponentName.value))

const mergedCardProps = computed(() => {
  const base =
    props.cell.card.componentProps ??
    (props.cell.card as unknown as { props?: Record<string, unknown> }).props ??
    {}
  if (props.cell.kind === '3d') {
    return {
      ...base,
      cellId: props.cell.id,
      pillars: props.pillars,
      animatedHeights: props.animatedHeights
    }
  }
  return {
    ...base,
    cellId: props.cell.id,
    registerCanvas: props.registerCanvas,
    unregisterCanvas: props.unregisterCanvas
  }
})

const hintText = computed(() => {
  if (props.isFlat) return '点击进入 2D'
  return props.isStood ? '再点进入 2D' : '点击立起'
})

function syncScale() {
  if (!cardElRef.value) return
  const w = cardElRef.value.clientWidth
  if (w > 0) {
    scaleRatio.value = (w / 1280).toFixed(5)
  }
}

function getCardElement(): HTMLElement | null {
  return cardElRef.value
}

defineExpose({
  getCardElement,
  syncScale
})

onMounted(() => {
  syncScale()
  if (typeof ResizeObserver !== 'undefined' && cardElRef.value) {
    ro = new ResizeObserver(syncScale)
    ro.observe(cardElRef.value)
  }
})

onBeforeUnmount(() => {
  ro?.disconnect()
})
</script>
