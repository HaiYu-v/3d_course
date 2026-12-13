<template>
  <!-- 两行格子中间的水平分割虚线（支持箭头直接居中覆盖虚线） -->
  <div class="relative my-3">
    <!-- 可选 Zone 标签说明行 -->
    <div v-if="zoneCode || zoneDesc" class="mb-2 flex items-center gap-2.5">
      <span
        v-if="zoneCode"
        class="inline-flex items-center justify-center rounded-full bg-board px-[9px] py-[2px] font-mono text-[10px] font-extrabold tracking-[0.04em] text-ink-dark"
        style="border: var(--bw-thin) solid #222222"
      >
        {{ zoneCode }}
      </span>
      <span v-if="zoneDesc" class="font-mono text-[11px] font-semibold tracking-[0.02em] text-[#52525b]">
        {{ zoneDesc }}
      </span>
    </div>

    <!-- 水平虚线轨道 + 居中覆盖虚线的箭头槽位 -->
    <div class="dashed-track-line relative flex h-7 w-full items-center">
      <div
        v-for="arrow in arrows"
        :key="arrow.id"
        class="absolute top-1/2 z-[2] flex h-7 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center bg-board"
        :class="arrow.accent === 'emerald' ? 'text-emeraldBrand' : 'text-ink-dark'"
        :style="{ left: arrow.column === 'left' ? 'calc(25% - 11px)' : 'calc(75% + 11px)' }"
        aria-hidden="true"
      >
        <svg
          width="20"
          height="22"
          viewBox="0 0 20 22"
          fill="none"
          :class="arrow.direction === 'down' ? 'rotate-180' : ''"
        >
          <path
            d="M10 19V3M10 3L4 9M10 3L16 9"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { RowDividerArrow } from '@/types/infographic'

withDefaults(
  defineProps<{
    zoneCode?: string
    zoneDesc?: string
    arrows?: RowDividerArrow[]
  }>(),
  {
    zoneCode: '',
    zoneDesc: '',
    arrows: () => []
  }
)
</script>
