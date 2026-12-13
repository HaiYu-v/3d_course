<template>
  <!-- Three.js 真 3D 卡片：虚线底座贴合 XY 平面，透明 3D 画布沿底边铰链垂直立于画板之上（Z > 0，绝不穿模截断） -->
  <div
    class="pop-stage preserve-3d relative h-full w-full cursor-default"
    data-card-type="stand"
    data-card-kind="3d"
  >
    <div
      class="model-box preserve-3d relative h-full w-full rounded-[18px] bg-[#f8fafc]/45"
      style="border: var(--bw-thin) dashed rgba(148, 163, 184, 0.55); transform: translateZ(2px)"
    >
      <!-- 铰链固定在底边（50% 100%），整张画布 100% 位于画板 Z > 0 上方；顶部多留 25% 供 3D 物体出框，相机通过 setViewOffset 将 y=0 精确对齐虚线框中心 -->
      <div
        class="pointer-events-none absolute bottom-0 left-0 h-[125%] w-full"
        style="transform-origin: 50% 100%; transform: translateZ(4px) rotateX(var(--stand-angle))"
      >
        <canvas ref="canvasRef" class="h-full w-full" />
      </div>

      <div
        v-if="errorMsg"
        class="pointer-events-none absolute inset-0 flex items-center justify-center rounded-[18px] bg-black/55 p-4 text-center text-xs text-red-300"
      >
        <div>
          <div class="mb-1 font-bold">{{ title || 'Three.js 3D 卡' }}</div>
          <div class="opacity-90">{{ errorMsg }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useInfographicStore } from '@/store/modules/infographic'
import { registerThreeCard } from '@/utils/sharedThreeRenderer'

const props = defineProps<{
  title?: string
  code?: string
}>()

const store = useInfographicStore()
const canvasRef = ref<HTMLCanvasElement | null>(null)
const errorMsg = ref('')
const instanceId = `three-card-${Math.random().toString(36).slice(2, 9)}`
let cleanup: (() => void) | null = null

function mountScene() {
  cleanup?.()
  cleanup = null
  if (!canvasRef.value) return
  const code = (props.code || '').trim()
  if (!code) {
    errorMsg.value = '暂无 Three.js 代码'
    return
  }
  cleanup = registerThreeCard({
    id: instanceId,
    canvas: canvasRef.value,
    code,
    getTiltX: () => store.settings.tiltX,
    onError: (msg) => {
      errorMsg.value = msg
    },
  })
}

onMounted(() => {
  mountScene()
})

watch(
  () => props.code,
  () => {
    mountScene()
  },
)

onBeforeUnmount(() => {
  cleanup?.()
  cleanup = null
})
</script>
