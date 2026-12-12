<template>
  <!-- 左下角：画布漫游操作提示与归位按钮 -->
  <div
    class="pan-hud absolute bottom-4 left-[18px] z-[35] flex items-center gap-2.5 rounded-full border border-ink-dark/15 bg-white/90 py-1.5 pl-3.5 pr-2.5 text-[11.5px] font-semibold text-ink-muted shadow-[0_8px_24px_rgba(0,0,0,0.08)] backdrop-blur-md transition-opacity duration-200"
    :class="hidden ? 'pointer-events-none opacity-0' : 'opacity-100'"
    @click.stop
  >
    <span>拖拽空白画布 / 方向键 移动 · Ctrl 或 左键+滚轮 缩放 · ESC 退出 2D</span>
    <!-- Ant Design 归位按钮 -->
    <a-button
      type="primary"
      shape="round"
      size="small"
      class="h-6 border-none bg-ink-dark px-2.5 text-[11px] font-bold text-white hover:bg-emeraldBrand"
      @click="$emit('reset-pan')"
    >
      归位 (R)
    </a-button>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  hidden: boolean
}>()

defineEmits<{
  (e: 'reset-pan'): void
}>()
</script>
