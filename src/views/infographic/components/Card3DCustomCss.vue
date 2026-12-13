<template>
  <!-- 纯 CSS 3D 卡片容器：普通 DOM 树完整继承外层 preserve-3d 立体空间，并自动切片挤出内置 3D 积木 -->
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
      <div
        ref="rootRef"
        class="css3d-root preserve-3d relative flex h-full w-full items-center justify-center"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps<{
  title?: string
  html?: string
  css?: string
}>()

const rootRef = ref<HTMLElement | null>(null)
const scopeClass = `css3d-s-${Math.random().toString(36).slice(2, 8)}`
let customStyleEl: HTMLStyleElement | null = null

function scopeCssText(rawCss: string, scope: string): string {
  if (!rawCss.trim()) return ''
  return rawCss.replace(/(^|\})\s*([^{}@]+)\s*\{/g, (match, prefix, selectors: string) => {
    const trimmed = selectors.trim()
    if (
      !trimmed ||
      trimmed.startsWith('@') ||
      trimmed.startsWith('from') ||
      trimmed.startsWith('to') ||
      /^\d+%/.test(trimmed)
    ) {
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

function syncCustomCss() {
  const text = scopeCssText(props.css || '', scopeClass).trim()
  if (!text) {
    if (customStyleEl) {
      customStyleEl.remove()
      customStyleEl = null
    }
    return
  }
  if (!customStyleEl) {
    customStyleEl = document.createElement('style')
    customStyleEl.dataset.cf3dScope = scopeClass
    document.head.appendChild(customStyleEl)
  }
  customStyleEl.textContent = text
}

/** 自动将 .cf-pillar / .cf-block / .cf-layer 增强为真 Z 轴圆角实体切片挤出结构 */
function hydrate3DPrimitives(container: HTMLElement) {
  const targets = container.querySelectorAll<HTMLElement>('.cf-pillar, .cf-block, .cf-layer')
  targets.forEach((el) => {
    if (el.dataset.cf3dHydrated === '1') return
    el.dataset.cf3dHydrated = '1'
    const isLayer = el.classList.contains('cf-layer')
    const defaultH = isLayer ? 18 : el.classList.contains('cf-block') ? 42 : 84
    const hVal = Number(el.dataset.h)
    const h = Number.isFinite(hVal) && hVal > 0 ? Math.min(180, hVal) : defaultH
    el.style.setProperty('--h', `${h}px`)
    if (el.dataset.z !== undefined) {
      const zVal = Number(el.dataset.z)
      if (Number.isFinite(zVal)) el.style.setProperty('--z', `${zVal}px`)
    }
    const sliceCount = isLayer ? 10 : Math.max(14, Math.min(28, Math.round(h / 4)))
    const originalHtml = el.innerHTML
    el.innerHTML = ''

    if (!isLayer || Number(el.dataset.z || 0) <= 24) {
      const shadow = document.createElement('div')
      shadow.className = 'cf-3d-shadow'
      el.appendChild(shadow)
    }

    const slices = document.createElement('div')
    slices.className = 'cf-3d-slices'
    for (let i = 0; i < sliceCount; i++) {
      const slice = document.createElement('i')
      slice.style.transform = `translateZ(${((h * i) / sliceCount).toFixed(2)}px)`
      slices.appendChild(slice)
    }
    el.appendChild(slices)

    const cap = document.createElement('div')
    cap.className = 'cf-3d-cap'
    cap.innerHTML = originalHtml
    el.appendChild(cap)
  })
}

function renderContent() {
  if (!rootRef.value) return
  rootRef.value.innerHTML = props.html || ''
  hydrate3DPrimitives(rootRef.value)
}

onMounted(() => {
  syncCustomCss()
  renderContent()
})

watch(
  () => props.html,
  () => {
    renderContent()
  },
  { flush: 'post' },
)

watch(
  () => props.css,
  () => {
    syncCustomCss()
  },
)

onBeforeUnmount(() => {
  if (customStyleEl) {
    customStyleEl.remove()
    customStyleEl = null
  }
})
</script>
