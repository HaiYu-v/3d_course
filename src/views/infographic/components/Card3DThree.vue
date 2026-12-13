<template>
  <!-- Three.js 真 3D 卡片：虚线底座贴合 XY 平面，透明 3D 画布沿底边铰链垂直立于画板之上 -->
  <div
    class="pop-stage preserve-3d relative h-full w-full cursor-default"
    data-card-type="stand"
    data-card-kind="3d"
  >
    <div
      ref="boxRef"
      class="model-box preserve-3d relative h-full w-full rounded-[18px] bg-[#f8fafc]/45"
      style="border: var(--bw-thin) dashed rgba(148, 163, 184, 0.55); transform: translateZ(2px)"
    >
      <!-- 工作台 CSS 3D 参考 XYZ 轴（红 +X 向右 150px，绿 +Y 向上 150px，蓝 +Z 垂直画板冲出 150px） -->
      <div
        v-if="store.settings.showAxes"
        class="preserve-3d pointer-events-none absolute left-1/2 top-1/2 z-[30]"
        style="transform: translateZ(3px)"
      >
        <!-- CSS +X（红，向右） -->
        <div
          class="absolute left-0 top-[-1px] h-[2px] w-[150px] bg-red-500/80"
          style="border-top: 2px dashed #dc2626"
        >
          <span class="absolute -right-8 -top-2.5 font-mono text-[10px] font-bold text-red-600">+X</span>
        </div>
        <!-- CSS +Y（绿，向上） -->
        <div
          class="absolute bottom-0 left-[-1px] h-[150px] w-[2px] bg-green-500/80"
          style="border-left: 2px dashed #16a34a"
        >
          <span class="absolute -left-2 -top-4 font-mono text-[10px] font-bold text-green-600">+Y</span>
        </div>
        <!-- CSS +Z（蓝，垂直画板向上冲出） -->
        <div
          class="absolute left-0 top-[-1px] h-[2px] w-[150px] bg-blue-500/80"
          style="transform-origin: 0 50%; transform: rotateY(-90deg)"
        >
          <span class="absolute -right-7 -top-2.5 font-mono text-[10px] font-bold text-blue-600">+Z</span>
        </div>
      </div>

      <!-- 四周各扩展 50% 透明画布（宽 200% / 高 200%），以画布最底边为旋转轴抬起，确保整张画布都在卡片表面之上、绝不穿模被白板裁切 -->
      <div
        class="pointer-events-none absolute -bottom-[50%] -left-[50%] h-[200%] w-[200%]"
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
  cellId?: string
  title?: string
  code?: string
}>()

const store = useInfographicStore()
const boxRef = ref<HTMLElement | null>(null)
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
    cellId: props.cellId,
    canvas: canvasRef.value,
    anchorEl: boxRef.value,
    code,
    getTiltX: () => store.settings.tiltX,
    getScale: () => store.settings.baseScale * store.settings.userScale,
    getShowAxes: () => store.settings.showAxes,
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
