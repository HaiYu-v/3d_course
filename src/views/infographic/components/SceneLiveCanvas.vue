<template>
  <!-- 界面 02 & 04：深色 Canvas 实时渲染实录（1280x720 坐标系） -->
  <div class="relative h-full w-full bg-[#0f0f11]">
    <!-- 实时渲染画布 -->
    <canvas
      ref="canvasRef"
      class="block h-full w-full"
      width="1280"
      height="720"
    ></canvas>

    <!-- 底部录制状态栏 -->
    <div
      class="absolute inset-x-0 bottom-0 flex h-[74px] items-center justify-between bg-gradient-to-t from-[#0a0808]/90 to-[#0a0808]/45 px-[34px] font-mono text-[23px] tracking-[0.03em] text-white/85"
    >
      <!-- 左侧：实时脉冲灯与标题 -->
      <div class="flex items-center gap-4">
        <span class="scene-live-dot-anim h-3.5 w-3.5 rounded-full bg-emeraldBrand-bright shadow-[0_0_16px_#10b981]"></span>
        <span>{{ leftLabel }}</span>
      </div>
      <!-- 右侧：帧率与状态标签 -->
      <div class="text-[21px] text-white/50">{{ rightLabel }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { CanvasAnimationType } from '@/types/infographic'

const props = defineProps<{
  canvasType: CanvasAnimationType
  registerCanvas: (type: CanvasAnimationType, el: HTMLCanvasElement) => void
  unregisterCanvas: (type: CanvasAnimationType, el: HTMLCanvasElement) => void
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)

const leftLabel = computed(() =>
  props.canvasType === 'foom' ? 'OPUS 4.5 · 主动理解演示实录' : 'OPUS 4.5 · 自发审美韵律场'
)

const rightLabel = computed(() =>
  props.canvasType === 'foom' ? '16:9 · LOOP · MUTED' : '60 FPS · REALTIME'
)

onMounted(() => {
  if (canvasRef.value) {
    props.registerCanvas(props.canvasType, canvasRef.value)
  }
})

onBeforeUnmount(() => {
  if (canvasRef.value) {
    props.unregisterCanvas(props.canvasType, canvasRef.value)
  }
})
</script>
