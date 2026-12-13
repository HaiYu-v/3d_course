<template>
  <!-- 纯 CSS 3D 卡片容器：普通 DOM 树完整继承外层 preserve-3d 立体空间，并内置 3D 积木自动切片挤出 -->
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
      <component :is="'style'">{{ scopedCss }}</component>
      <div
        ref="rootRef"
        class="css3d-root preserve-3d relative flex h-full w-full items-center justify-center"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'

const props = defineProps<{
  title?: string
  html?: string
  css?: string
}>()

const rootRef = ref<HTMLElement | null>(null)
const scopeClass = `css3d-s-${Math.random().toString(36).slice(2, 8)}`

const BUILTIN_PRIMITIVES_CSS = `
.cf-3d-row {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 54px;
  padding: 20px 24px 34px;
  transform-style: preserve-3d;
}
.cf-3d-grid {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 28px;
  padding: 22px;
  transform-style: preserve-3d;
}
.cf-stack {
  position: relative;
  width: 310px;
  height: 185px;
  transform-style: preserve-3d;
}
.cf-pillar, .cf-block, .cf-layer {
  position: relative;
  transform-style: preserve-3d;
  --h: 80px;
  --z: 0px;
  --r: 14px;
  --c-side: linear-gradient(115deg, #16181c 0%, #2d3138 28%, #101216 100%);
  --c-top: linear-gradient(145deg, #32363d 0%, #1d2024 100%);
  --c-ring: rgba(255, 255, 255, 0.16);
  --c-shadow: rgba(15, 23, 42, 0.32);
}
.cf-pillar {
  width: 96px;
  height: 96px;
}
.cf-block {
  min-width: 112px;
  min-height: 76px;
  --h: 42px;
}
.cf-layer {
  position: absolute;
  inset: 0;
  --h: 18px;
  transform: translateZ(var(--z));
}
[data-theme="emerald"] {
  --c-side: linear-gradient(115deg, #0d7353 0%, #1eb988 28%, #0b6649 100%);
  --c-top: linear-gradient(145deg, #22c593 0%, #128e67 100%);
  --c-ring: rgba(255, 255, 255, 0.28);
  --c-shadow: rgba(16, 185, 129, 0.36);
}
[data-theme="blue"] {
  --c-side: linear-gradient(115deg, #1d4ed8 0%, #3b82f6 28%, #1e40af 100%);
  --c-top: linear-gradient(145deg, #60a5fa 0%, #2563eb 100%);
  --c-ring: rgba(255, 255, 255, 0.28);
  --c-shadow: rgba(37, 99, 235, 0.34);
}
[data-theme="amber"] {
  --c-side: linear-gradient(115deg, #b45309 0%, #f59e0b 28%, #92400e 100%);
  --c-top: linear-gradient(145deg, #fbbf24 0%, #d97706 100%);
  --c-ring: rgba(255, 255, 255, 0.3);
  --c-shadow: rgba(217, 119, 6, 0.34);
}
[data-theme="violet"] {
  --c-side: linear-gradient(115deg, #5b21b6 0%, #8b5cf6 28%, #4c1d95 100%);
  --c-top: linear-gradient(145deg, #a78bfa 0%, #7c3aed 100%);
  --c-ring: rgba(255, 255, 255, 0.28);
  --c-shadow: rgba(124, 58, 237, 0.34);
}
[data-theme="rose"] {
  --c-side: linear-gradient(115deg, #be123c 0%, #f43f5e 28%, #9f1239 100%);
  --c-top: linear-gradient(145deg, #fb7185 0%, #e11d48 100%);
  --c-ring: rgba(255, 255, 255, 0.28);
  --c-shadow: rgba(225, 29, 72, 0.34);
}
.cf-3d-shadow {
  position: absolute;
  inset: -4px;
  border-radius: calc(var(--r) + 2px);
  background: var(--c-shadow);
  opacity: 0.52;
  filter: blur(10px);
  pointer-events: none;
  transform: translateZ(1px) translate(8px, 14px);
}
.cf-3d-slices {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  pointer-events: none;
}
.cf-3d-slices i {
  position: absolute;
  inset: 0;
  border-radius: var(--r);
  background: var(--c-side);
}
.cf-3d-cap {
  position: absolute;
  inset: 0;
  border-radius: var(--r);
  background: var(--c-top);
  box-shadow: inset 0 0 0 1.5px var(--c-ring);
  color: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 8px;
  text-align: center;
  transform: translateZ(var(--h));
  backface-visibility: hidden;
}
.cf-3d-cap b {
  font-family: ui-monospace, monospace;
  font-size: 22px;
  font-weight: 800;
  line-height: 1.08;
}
.cf-3d-cap span {
  font-size: 11px;
  font-weight: 600;
  opacity: 0.9;
  line-height: 1.2;
}
`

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
  return `${base}\n${scopeCssText(BUILTIN_PRIMITIVES_CSS, scopeClass)}\n${scopeCssText(props.css || '', scopeClass)}`
})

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
  renderContent()
})

watch(
  () => props.html,
  () => {
    renderContent()
  },
)
</script>
