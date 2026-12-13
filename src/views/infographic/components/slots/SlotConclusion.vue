<template>
  <!-- 槽位组件：卡片底部结论文案 -->
  <div
    class="w-full text-center text-[18px] font-extrabold tracking-[0.01em]"
    :class="accent === 'emerald' ? 'text-emeraldBrand' : 'text-ink-dark'"
  >
    {{ text }}
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    text: string
    accent?: 'dark' | 'emerald'
  }>(),
  {
    accent: 'dark'
  }
)
</script>
