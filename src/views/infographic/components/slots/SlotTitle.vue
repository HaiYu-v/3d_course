<template>
  <!-- 槽位组件：卡片顶部标题 -->
  <h2
    class="m-0 flex items-center gap-1.5 font-extrabold tracking-[-0.02em]"
    :class="[
      accent === 'emerald' ? 'text-emeraldBrand' : 'text-ink-dark',
      size === 'sm' ? 'text-[18px]' : 'text-[20px]'
    ]"
  >
    {{ text }}
  </h2>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    text: string
    accent?: 'dark' | 'emerald'
    size?: 'md' | 'sm'
  }>(),
  {
    accent: 'dark',
    size: 'md'
  }
)
</script>
