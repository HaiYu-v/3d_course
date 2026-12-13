<template>
  <!-- 纯 CSS 3D 卡片容器：通过 Shadow DOM 隔离样式，并继承外层 preserve-3d 透视空间 -->
  <div
    ref="hostRef"
    class="preserve-3d relative flex h-full w-full items-center justify-center"
  />
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'

const props = defineProps<{
  title?: string
  html?: string
  css?: string
}>()

const hostRef = ref<HTMLElement | null>(null)
let shadow: ShadowRoot | null = null

function renderShadow() {
  if (!hostRef.value) return
  if (!shadow) {
    shadow = hostRef.value.attachShadow({ mode: 'open' })
  }
  const baseCss = `
    :host {
      display: flex;
      width: 100%;
      height: 100%;
      align-items: center;
      justify-content: center;
      transform-style: preserve-3d;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    * { box-sizing: border-box; }
    .css3d-root {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      transform-style: preserve-3d;
    }
  `
  shadow.innerHTML = `<style>${baseCss}\n${props.css || ''}</style><div class="css3d-root">${props.html || ''}</div>`
}

onMounted(() => {
  renderShadow()
})

watch(
  () => [props.html, props.css],
  () => {
    renderShadow()
  },
)
</script>
