<template>
  <!-- 纯 CSS 3D 卡片容器：保持普通 DOM 树以完整继承外层 preserve-3d 真实 3D 空间（不通过 Shadow DOM 压扁） -->
  <div
    class="pop-stage preserve-3d relative h-full w-full cursor-default"
    data-card-type="stand"
    data-card-kind="3d"
  >
    <div
      class="model-box preserve-3d relative flex h-full w-full items-center justify-center rounded-[18px] bg-[#f8fafc]/50"
      :class="scopeClass"
      style="border: var(--bw-thin) dashed rgba(148, 163, 184, 0.65); transform: translateZ(2px)"
    >
      <component :is="'style'" v-if="scopedCss">{{ scopedCss }}</component>
      <div class="css3d-root preserve-3d relative flex h-full w-full items-center justify-center" v-html="html || ''" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  title?: string
  html?: string
  css?: string
}>()

const scopeClass = `css3d-s-${Math.random().toString(36).slice(2, 8)}`

/** 给每条选择器自动加上作用域前缀，既防止样式污染全局，又保持 preserve-3d 不断层 */
function scopeCssText(rawCss: string, scope: string): string {
  if (!rawCss.trim()) return ''
  return rawCss.replace(/(^|\})\s*([^{}@]+)\s*\{/g, (match, prefix, selectors: string) => {
    const trimmed = selectors.trim()
    if (!trimmed || trimmed.startsWith('@') || trimmed.startsWith('from') || trimmed.startsWith('to') || /^\d+%/.test(trimmed)) {
      return match
    }
    const scoped = trimmed
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => (s.includes(`.${scope}`) ? s : `.${scope} ${s}`))
      .join(', ')
    return `${prefix}\n${scoped} {`
  })
}

const scopedCss = computed(() => {
  const base = `
    .${scopeClass}, .${scopeClass} .css3d-root {
      transform-style: preserve-3d;
    }
  `
  return `${base}\n${scopeCssText(props.css || '', scopeClass)}`
})
</script>
