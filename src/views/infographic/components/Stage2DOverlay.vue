<template>
  <!-- 全屏 2D 展开层（严格 16:9 铺满、无圆角、无导航栏，按 ESC 退回 3D） -->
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
      <!-- 四个 1280x720 同源槽位 -->
      <div
        v-for="slotCode in slotCodes"
        :key="slotCode"
        class="absolute inset-0"
        :class="activeSlot === slotCode ? 'block' : 'hidden'"
      >
        <div
          class="scaled-1280 pointer-events-none absolute left-0 top-0 overflow-hidden"
          :style="{ '--s': scaleRatio }"
        >
          <SceneGit v-if="slotCode === '0'" />
          <SceneLiveCanvas
            v-else-if="slotCode === '1'"
            canvas-type="foom"
            :register-canvas="registerCanvas"
            :unregister-canvas="unregisterCanvas"
          />
          <SceneSpec v-else-if="slotCode === '2'" />
          <SceneLiveCanvas
            v-else-if="slotCode === '3'"
            canvas-type="wave"
            :register-canvas="registerCanvas"
            :unregister-canvas="unregisterCanvas"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { CanvasAnimationType, SceneTemplateCode } from '@/types/infographic'
import SceneGit from './SceneGit.vue'
import SceneSpec from './SceneSpec.vue'
import SceneLiveCanvas from './SceneLiveCanvas.vue'

const props = defineProps<{
  open: boolean
  activeSlot: SceneTemplateCode | null
  frameTransform: string
  registerCanvas: (type: CanvasAnimationType, el: HTMLCanvasElement) => void
  unregisterCanvas: (type: CanvasAnimationType, el: HTMLCanvasElement) => void
}>()

const slotCodes: SceneTemplateCode[] = ['0', '1', '2', '3']
const frameRef = ref<HTMLElement | null>(null)
const scaleRatio = ref('1')
let ro: ResizeObserver | null = null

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
