<template>
  <!-- 全屏 2D 展开层（按数据自动收集全部网页卡，严格 16:9 铺满、按 ESC 退回 3D） -->
  <div
    class="absolute inset-0 z-[60] items-center justify-center bg-transparent"
    :class="open ? 'pointer-events-auto flex' : 'pointer-events-none hidden'"
    :aria-hidden="!open"
  >
    <!-- 动画缩放帧容器 -->
    <div
      ref="frameRef"
      class="relative h-full w-full origin-center overflow-hidden bg-white will-change-transform"
      :style="{ transform: frameTransform }"
    >
      <!-- 数据驱动的 1280x720 同源网页卡槽位 -->
      <div
        v-for="cell in webCells"
        :key="cell.id"
        class="absolute inset-0"
        :class="activeCellId === cell.id ? 'block' : 'hidden'"
      >
        <div
          v-if="getCardComponentName(cell) === 'WebCardMotionCanvas'"
          class="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <component
            :is="resolveCardComponent(getCardComponentName(cell))"
            v-if="resolveCardComponent(getCardComponentName(cell))"
            v-bind="buildCardProps(cell)"
          />
        </div>
        <div
          v-else
          class="scaled-1280 pointer-events-none absolute left-0 top-0 overflow-hidden"
          :style="{ '--s': scaleRatio }"
        >
          <component
            :is="resolveCardComponent(getCardComponentName(cell))"
            v-if="resolveCardComponent(getCardComponentName(cell))"
            v-bind="buildCardProps(cell)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { BoardCellSchema, CanvasAnimationType } from '@/types/infographic'
import { resolveCardComponent } from '../registry/componentRegistry'

const props = defineProps<{
  open: boolean
  activeCellId: string | null
  webCells: BoardCellSchema[]
  frameTransform: string
  registerCanvas: (type: CanvasAnimationType, el: HTMLCanvasElement) => void
  unregisterCanvas: (type: CanvasAnimationType, el: HTMLCanvasElement) => void
}>()

const frameRef = ref<HTMLElement | null>(null)
const scaleRatio = ref('1')
let ro: ResizeObserver | null = null

function getCardComponentName(cell: BoardCellSchema): string {
  return cell.card.componentName || (cell.card as unknown as { component?: string }).component || ''
}

function buildCardProps(cell: BoardCellSchema) {
  const base =
    cell.card.componentProps ??
    (cell.card as unknown as { props?: Record<string, unknown> }).props ??
    {}
  return {
    ...base,
    registerCanvas: props.registerCanvas,
    unregisterCanvas: props.unregisterCanvas
  }
}

function syncScale() {
  if (!frameRef.value) return
  const w = frameRef.value.clientWidth
  if (w > 0) {
    scaleRatio.value = (w / 1280).toFixed(5)
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      requestAnimationFrame(syncScale)
    }
  }
)

onMounted(() => {
  syncScale()
  if (typeof ResizeObserver !== 'undefined' && frameRef.value) {
    ro = new ResizeObserver(syncScale)
    ro.observe(frameRef.value)
  }
})

onBeforeUnmount(() => {
  ro?.disconnect()
})

defineExpose({
  syncScale
})
</script>
