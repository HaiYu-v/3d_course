<template>
  <!-- 实时深色 Canvas 渲染实录（1280x720 坐标系，支持多种动效类型） -->
  <div class="relative h-full w-full bg-[#0b0e11]">
    <!-- 实时渲染画布 -->
    <canvas
      ref="canvasRef"
      class="block h-full w-full"
      width="1280"
      height="720"
    ></canvas>

    <!-- 底部录制状态栏 -->
    <div
      class="absolute inset-x-0 bottom-0 flex h-[74px] items-center justify-between bg-gradient-to-t from-[#0a0808]/95 to-[#0a0808]/50 px-[34px] font-mono text-[22px] tracking-[0.03em] text-white/85"
    >
      <!-- 左侧：实时脉冲灯与标题 -->
      <div class="flex items-center gap-4">
        <span class="scene-live-dot-anim h-3.5 w-3.5 rounded-full bg-emeraldBrand-bright shadow-[0_0_16px_#10b981]"></span>
        <span>{{ meta.left }}</span>
      </div>
      <!-- 右侧：帧率与状态标签 -->
      <div class="text-[20px] text-white/55">{{ meta.right }}</div>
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

const LABEL_MAP: Record<CanvasAnimationType, { left: string; right: string }> = {
  foom: { left: 'OPUS 4.5 · 主动理解演示实录', right: '16:9 · LOOP · MUTED' },
  wave: { left: 'OPUS 4.5 · 自发审美韵律场', right: '60 FPS · REALTIME' },
  jvmHeap: { left: 'JVM HEAP · G1 分代内存与扫描实录', right: 'STW < 8ms · 60 FPS' },
  chmBuckets: { left: 'CHM 1.8 · 16 桶并发 CAS + 细粒度桶锁', right: 'LOCK-FREE HEAD · LIVE' },
  lruCache: { left: 'CAFFEINE · W-TinyLFU 热键缓存淘汰流', right: 'O(1) INDEX · HIT 98.4%' },
  threadPool: { left: 'JUC · ThreadPoolExecutor 任务调度流', right: 'CORE=3 · MAX=4 · LIVE' },
  virtualThread: { left: 'JDK 21 · Virtual Threads M:N 挂载调度', right: 'LOOM · ZERO BLOCK' },
  perfWave: { left: 'PROD BENCHMARK · ZGC + 虚拟线程压测场', right: '124.8K QPS · P99 3.4ms' }
}

const meta = computed(() => LABEL_MAP[props.canvasType] ?? LABEL_MAP.jvmHeap)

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
