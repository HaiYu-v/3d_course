<template>
  <div
    class="relative flex h-[720px] w-[1280px] items-center justify-center overflow-hidden"
    :class="darkFrame !== false ? 'bg-[#0f172a] text-white' : 'bg-white text-slate-900'"
  >
    <iframe
      v-if="playerSrc"
      :src="playerSrc"
      class="pointer-events-none h-full w-full border-0"
    />
    <div v-else-if="compiling" class="flex flex-col items-center gap-3 text-slate-300">
      <div class="h-8 w-8 animate-spin rounded-full border-2 border-sky-400 border-t-transparent" />
      <span class="text-xl font-semibold">正在编译 Motion Canvas 动效...</span>
    </div>
    <div v-else-if="errorMsg" class="max-w-[900px] px-8 text-center text-red-400">
      <div class="mb-2 text-2xl font-bold">{{ title || 'Motion Canvas 网页卡' }}</div>
      <div class="text-base opacity-85">{{ errorMsg }}</div>
    </div>
    <div v-else class="text-2xl font-bold opacity-60">
      {{ title || 'Motion Canvas 网页卡' }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = defineProps<{
  title?: string
  code?: string
  htmlUrl?: string
  durationSec?: number
  darkFrame?: boolean
}>()

const compiledUrl = ref('')
const compiling = ref(false)
const errorMsg = ref('')

const playerSrc = computed(() => {
  const raw = (props.htmlUrl || compiledUrl.value || '').trim()
  if (!raw) return ''
  const sep = raw.includes('?') ? '&' : '?'
  return raw.includes('cardMode=') ? raw : `${raw}${sep}cardMode=1`
})

async function ensureCompiled() {
  if (props.htmlUrl?.trim()) {
    compiledUrl.value = ''
    errorMsg.value = ''
    return
  }
  const code = (props.code || '').trim()
  if (!code) return
  compiling.value = true
  errorMsg.value = ''
  try {
    const res = await fetch('/api/motion-canvas/bundle-html', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: props.title || 'Motion Canvas 卡片',
        width: 1280,
        height: 720,
        fps: 30,
        cardMode: true,
        scenes: [
          {
            id: `card-${Date.now().toString(36)}`,
            name: props.title || 'card',
            shotType: 'canvas',
            code,
            durationSec: props.durationSec || 4,
          },
        ],
      }),
    })
    const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string }
    if (!res.ok || !data.url) {
      throw new Error(data.error || `编译失败 (${res.status})`)
    }
    compiledUrl.value = data.url
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : String(err)
  } finally {
    compiling.value = false
  }
}

watch(
  () => [props.htmlUrl, props.code],
  () => {
    void ensureCompiled()
  },
  { immediate: true },
)
</script>
