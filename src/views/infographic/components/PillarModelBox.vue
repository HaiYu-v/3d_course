<template>
  <!-- 静态 3D 柱状图底座（不响应点击与悬浮抬起） -->
  <div class="pop-stage preserve-3d relative cursor-default" data-card-type="stand" :data-panel="modelBox.panelKey">
    <div
      class="model-box preserve-3d relative flex h-[210px] items-end justify-center gap-[66px] rounded-[18px] pb-8"
      :class="
        modelBox.brand === 'openai'
          ? 'bg-[#f8fafc]/45'
          : 'bg-[#ecfdf5]/30'
      "
      :style="{
        border:
          modelBox.brand === 'openai'
            ? 'var(--bw-thin) dashed rgba(148, 163, 184, 0.65)'
            : 'var(--bw-thin) dashed rgba(52, 211, 153, 0.65)',
        transform: 'translateZ(2px)'
      }"
    >
      <!-- 背景品牌水印图标 -->
      <div
        class="pointer-events-none absolute inset-0 flex items-center justify-center"
        style="transform: translateZ(1px)"
        aria-hidden="true"
      >
        <svg
          v-if="modelBox.brand === 'openai'"
          class="h-[152px] w-[152px] text-black/[0.06]"
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          stroke-width="7.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <g transform="translate(50 50)">
            <path d="M-12,-28 A18,18 0 0,1 22,-18 L14,6 L-12,-10 Z" />
            <path d="M-12,-28 A18,18 0 0,1 22,-18 L14,6 L-12,-10 Z" transform="rotate(60)" />
            <path d="M-12,-28 A18,18 0 0,1 22,-18 L14,6 L-12,-10 Z" transform="rotate(120)" />
            <path d="M-12,-28 A18,18 0 0,1 22,-18 L14,6 L-12,-10 Z" transform="rotate(180)" />
            <path d="M-12,-28 A18,18 0 0,1 22,-18 L14,6 L-12,-10 Z" transform="rotate(240)" />
            <path d="M-12,-28 A18,18 0 0,1 22,-18 L14,6 L-12,-10 Z" transform="rotate(300)" />
          </g>
        </svg>

        <svg
          v-else
          class="h-[152px] w-[152px] text-black/[0.06]"
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          stroke-width="7.2"
          stroke-linecap="round"
        >
          <g transform="translate(50 50)">
            <line x1="0" y1="-10" x2="0" y2="-40" />
            <line x1="0" y1="-10" x2="0" y2="-40" transform="rotate(36)" />
            <line x1="0" y1="-10" x2="0" y2="-40" transform="rotate(72)" />
            <line x1="0" y1="-10" x2="0" y2="-40" transform="rotate(108)" />
            <line x1="0" y1="-10" x2="0" y2="-40" transform="rotate(144)" />
            <line x1="0" y1="-10" x2="0" y2="-40" transform="rotate(180)" />
            <line x1="0" y1="-10" x2="0" y2="-40" transform="rotate(216)" />
            <line x1="0" y1="-10" x2="0" y2="-40" transform="rotate(252)" />
            <line x1="0" y1="-10" x2="0" y2="-40" transform="rotate(288)" />
            <line x1="0" y1="-10" x2="0" y2="-40" transform="rotate(324)" />
          </g>
        </svg>
      </div>

      <!-- 双 3D 立体圆角柱体 -->
      <div
        v-for="pillar in boxPillars"
        :key="pillar.id"
        class="preserve-3d relative h-[78px] w-[78px]"
        :style="{ '--h': `${animatedHeights[pillar.id] ?? 0}px` }"
      >
        <!-- 柱体地面投影 -->
        <div
          class="pointer-events-none absolute -inset-1 rounded-2xl opacity-55 blur-[10px]"
          :style="{
            transform: 'translateZ(1px) translate(8px, 14px)',
            background:
              pillar.theme === 'emerald'
                ? 'rgba(16, 185, 129, 0.38)'
                : 'rgba(15, 23, 42, 0.34)'
          }"
        ></div>

        <!-- 64 层无接缝圆角实体挤出切片 -->
        <div class="preserve-3d pointer-events-none absolute inset-0">
          <div
            v-for="slice in getSlices(pillar.theme)"
            :key="slice.index"
            class="pointer-events-none absolute inset-0 rounded-[14px]"
            :style="{
              transform: `translateZ(calc(var(--h) * ${slice.ratio}))`,
              background: slice.bg
            }"
          ></div>
        </div>

        <!-- 柱体顶盖数值区 -->
        <div
          class="absolute inset-0 flex flex-col items-center justify-center rounded-[14px] text-white"
          :class="pillar.theme === 'emerald' ? 'pillar-top-emerald' : 'pillar-top-dark'"
          style="transform: translateZ(var(--h))"
        >
          <span class="font-mono text-[24px] font-extrabold leading-[1.05]">{{ pillar.score }}</span>
          <span class="mt-0.5 text-[11px] font-semibold opacity-85">{{ pillar.label }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { PILLAR_SLICE_COUNT } from '@/constants/infographic'
import type { ModelBoxConfig, PillarItem, PillarTheme } from '@/types/infographic'

const props = defineProps<{
  modelBox: ModelBoxConfig
  pillars: PillarItem[]
  animatedHeights: Record<string, number>
}>()

interface PillarSliceStyle {
  index: number
  ratio: string
  bg: string
}

function buildSlices(theme: PillarTheme): PillarSliceStyle[] {
  const list: PillarSliceStyle[] = []
  for (let i = 0; i < PILLAR_SLICE_COUNT; i++) {
    const ratio = i / PILLAR_SLICE_COUNT
    const shade = 0.78 + ratio * 0.22
    const bg =
      theme === 'emerald'
        ? `linear-gradient(115deg, rgb(${Math.round(13 * shade)}, ${Math.round(115 * shade)}, ${Math.round(83 * shade)}) 0%, rgb(${Math.round(30 * shade)}, ${Math.round(185 * shade)}, ${Math.round(136 * shade)}) 28%, rgb(${Math.round(11 * shade)}, ${Math.round(102 * shade)}, ${Math.round(73 * shade)}) 100%)`
        : `linear-gradient(115deg, rgb(${Math.round(18 * shade)}, ${Math.round(20 * shade)}, ${Math.round(24 * shade)}) 0%, rgb(${Math.round(45 * shade)}, ${Math.round(49 * shade)}, ${Math.round(56 * shade)}) 28%, rgb(${Math.round(16 * shade)}, ${Math.round(18 * shade)}, ${Math.round(22 * shade)}) 100%)`
    list.push({
      index: i,
      ratio: ratio.toFixed(4),
      bg
    })
  }
  return list
}

const darkSlices = buildSlices('dark')
const emeraldSlices = buildSlices('emerald')

function getSlices(theme: PillarTheme): PillarSliceStyle[] {
  return theme === 'emerald' ? emeraldSlices : darkSlices
}

const boxPillars = computed(() =>
  props.modelBox.pillarIds
    .map((id) => props.pillars.find((p) => p.id === id))
    .filter((p): p is PillarItem => Boolean(p))
)
</script>
