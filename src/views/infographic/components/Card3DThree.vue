<template>
  <!-- Three.js 真 3D 卡片：虚线底座贴合 XY 平面，透明 3D 画布沿底边铰链反向立起并突破 2D 框上边界 -->
  <div
    class="pop-stage preserve-3d relative h-full w-full cursor-default"
    data-card-type="stand"
    data-card-kind="3d"
  >
    <!-- 贴合画板 XY 平面的虚线底座（不裁剪，允许 3D 物体向上冲出边界） -->
    <div
      class="model-box preserve-3d relative h-full w-full rounded-[18px] bg-[#f8fafc]/45"
      style="border: var(--bw-thin) dashed rgba(148, 163, 184, 0.55); transform: translateZ(2px)"
    >
      <!-- 沿底边铰链垂直立起的透明 Three.js 立体层：突破 XY 平面与卡片上边框 -->
      <div
        class="pointer-events-none absolute bottom-0 left-[-12%] h-[152%] w-[124%]"
        style="transform-origin: 50% 100%; transform: translateZ(6px) rotateX(var(--stand-angle))"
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
