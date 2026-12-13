<template>
  <!-- 独立 3D卡主体组件：16:9 静态 3D 立体柱状图（Java 技术主题水印 + 柱体 ID 数据驱动） -->
  <div
    class="pop-stage preserve-3d relative h-full w-full cursor-default"
    data-card-type="stand"
    data-card-kind="3d"
    :data-panel="panelKey"
  >
    <div
      class="model-box preserve-3d relative flex h-full w-full items-end justify-center gap-[66px] rounded-[18px] pb-9"
      :class="isEmeraldAccent ? 'bg-[#ecfdf5]/35' : 'bg-[#f8fafc]/50'"
      :style="{
        border: isEmeraldAccent
          ? 'var(--bw-thin) dashed rgba(52, 211, 153, 0.65)'
          : 'var(--bw-thin) dashed rgba(148, 163, 184, 0.65)',
        transform: 'translateZ(2px)'
      }"
    >
      <!-- 背景 Java 技术主题 SVG 水印 -->
      <div
        class="pointer-events-none absolute inset-0 flex items-center justify-center"
        style="transform: translateZ(1px)"
        aria-hidden="true"
      >
        <!-- JIT 编译闪电芯片水印 -->
        <svg
          v-if="brand === 'jit'"
          class="h-[146px] w-[146px] text-black/[0.06]"
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          stroke-width="6.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <rect x="22" y="22" width="56" height="56" rx="12" />
          <path d="M54 32 L38 52 H52 L46 68 L62 48 H48 Z" />
          <line x1="36" y1="10" x2="36" y2="22" />
          <line x1="64" y1="10" x2="64" y2="22" />
          <line x1="36" y1="78" x2="36" y2="90" />
          <line x1="64" y1="78" x2="64" y2="90" />
        </svg>

        <!-- GC 回收循环环水印 -->
        <svg
          v-else-if="brand === 'gc'"
          class="h-[148px] w-[148px] text-emeraldBrand/[0.09]"
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          stroke-width="6.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M76 42 A28 28 0 1 0 72 68" />
          <polyline points="62,38 77,43 79,27" />
          <circle cx="50" cy="50" r="10" />
        </svg>

        <!-- HashMap 哈希桶网格水印 -->
        <svg
          v-else-if="brand === 'hash'"
          class="h-[146px] w-[146px] text-black/[0.06]"
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          stroke-width="6.5"
          stroke-linecap="round"
        >
          <line x1="34" y1="18" x2="26" y2="82" />
          <line x1="74" y1="18" x2="66" y2="82" />
          <line x1="16" y1="38" x2="84" y2="38" />
          <line x1="14" y1="64" x2="82" y2="64" />
        </svg>

        <!-- 集合数组与链表水印 -->
        <svg
          v-else-if="brand === 'list'"
          class="h-[146px] w-[146px] text-emeraldBrand/[0.09]"
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          stroke-width="6.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <rect x="14" y="24" width="22" height="22" rx="5" />
          <rect x="64" y="24" width="22" height="22" rx="5" />
          <rect x="39" y="58" width="22" height="22" rx="5" />
          <line x1="36" y1="35" x2="64" y2="35" />
          <line x1="50" y1="35" x2="50" y2="58" />
        </svg>

        <!-- 锁与 CAS 盾牌水印 -->
        <svg
          v-else-if="brand === 'lock'"
          class="h-[146px] w-[146px] text-black/[0.06]"
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          stroke-width="6.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <rect x="24" y="46" width="52" height="38" rx="10" />
          <path d="M35 46 V34 A15 15 0 0 1 65 34 V46" />
          <circle cx="50" cy="65" r="5" />
        </svg>

        <!-- 队列与无锁环形缓冲水印 -->
        <svg
          v-else-if="brand === 'queue'"
          class="h-[146px] w-[146px] text-emeraldBrand/[0.09]"
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          stroke-width="6.5"
          stroke-linecap="round"
        >
          <circle cx="50" cy="50" r="32" stroke-dasharray="14 10" />
          <circle cx="50" cy="50" r="14" />
        </svg>

        <!-- Project Loom 虚拟线程纤维网水印 -->
        <svg
          v-else-if="brand === 'loom'"
          class="h-[148px] w-[148px] text-black/[0.06]"
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          stroke-width="6"
          stroke-linecap="round"
        >
          <path d="M18 32 C38 14, 62 50, 82 32" />
          <path d="M18 52 C38 34, 62 70, 82 52" />
          <path d="M18 72 C38 54, 62 90, 82 72" />
        </svg>

        <!-- Spring 生态叶片水印（及兜底） -->
        <svg
          v-else
          class="h-[148px] w-[148px] text-emeraldBrand/[0.09]"
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          stroke-width="6.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M22 76 C24 38, 48 20, 80 20 C80 54, 62 78, 22 76 Z" />
          <path d="M24 74 C40 58, 56 44, 72 32" />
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
import type { Card3DThemeBrand, PillarItem, PillarTheme } from '@/types/infographic'

const props = defineProps<{
  brand: Card3DThemeBrand
  accent?: 'dark' | 'emerald'
  panelKey: string
  pillarIds: string[]
  pillars: PillarItem[]
  animatedHeights: Record<string, number>
}>()

const isEmeraldAccent = computed(() => {
  if (props.accent) return props.accent === 'emerald'
  return ['gc', 'list', 'queue', 'spring', 'claude'].includes(props.brand)
})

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
  props.pillarIds
    .map((id) => props.pillars.find((p) => p.id === id))
    .filter((p): p is PillarItem => Boolean(p))
)
</script>
