<template>
  <!-- 可展开 16:9 卡片列容器 -->
  <div class="preserve-3d flex min-w-0 flex-col">
    <!-- 卡片顶部编号标题 -->
    <h2
      class="mb-3 flex items-center gap-1.5 text-[20px] font-extrabold tracking-[-0.02em]"
      :class="panel.accent === 'emerald' ? 'text-emeraldBrand' : 'text-ink-dark'"
    >
      {{ panel.title }}
    </h2>

    <!-- 底部铰链立起交互舞台 -->
    <div
      class="pop-stage pop-stage-expandable preserve-3d relative cursor-pointer"
      :class="{ 'is-stood': isStood }"
      :data-panel="panel.code"
      data-card-type="expandable"
      @click.stop="$emit('card-click', panel.code)"
    >
      <!-- 卡片立起后留下的虚线底座轮廓 -->
      <div
        class="pop-footprint-el pointer-events-none absolute inset-0 rounded-[15px] border-[1.5px] border-dashed border-[#cbd5e1] bg-[#f1f5f9]/55 opacity-0 transition-opacity duration-300"
        style="transform: translateZ(0.5px)"
        aria-hidden="true"
      ></div>

      <!-- 卡片底部动态投影 -->
      <div
        class="pop-shadow-el pointer-events-none absolute -bottom-2 left-[6%] right-[6%] h-9 rounded-full opacity-0 blur-[8px] transition-all duration-500"
        style="background: radial-gradient(ellipse at center, rgba(15, 23, 42, 0.36) 0%, rgba(15, 23, 42, 0) 72%); transform: translateZ(1px) scaleX(0.88)"
        aria-hidden="true"
      ></div>

      <!-- 16:9 卡片实体外壳 -->
      <div
        ref="cardElRef"
        class="pop-card pop-card-hinge relative aspect-video w-full overflow-hidden rounded-[14px]"
        :class="panel.darkFrame ? 'card-frame-dark bg-[#0f0f11]' : 'card-frame-light bg-white'"
        :style="{ visibility: isHiddenIn2D ? 'hidden' : 'visible' }"
      >
        <!-- 右上角状态提示胶囊 -->
        <span
          class="panel-hint-pill pointer-events-none absolute right-2.5 top-2.5 z-10 inline-flex -translate-y-1 items-center gap-1.5 rounded-full bg-ink-dark/80 px-2.5 py-[3px] text-[10.5px] font-bold tracking-[0.02em] text-white opacity-0 transition-all duration-200"
        >
          <span class="h-1.5 w-1.5 rounded-full bg-emeraldBrand-bright"></span>
          {{ hintText }}
        </span>

        <!-- 1280x720 等比缩放内部画布 -->
        <div
          class="scaled-1280 pointer-events-none absolute left-0 top-0 overflow-hidden"
          :style="{ '--s': scaleRatio }"
        >
          <SceneGit v-if="panel.code === '0'" />
          <SceneLiveCanvas
            v-else-if="panel.code === '1'"
            canvas-type="foom"
            :register-canvas="registerCanvas"
            :unregister-canvas="unregisterCanvas"
          />
          <SceneSpec v-else-if="panel.code === '2'" />
          <SceneLiveCanvas
            v-else-if="panel.code === '3'"
            canvas-type="wave"
            :register-canvas="registerCanvas"
            :unregister-canvas="unregisterCanvas"
          />
        </div>
      </div>
    </div>

    <!-- 卡片底部结论标语 -->
    <div
      class="mt-[13px] text-center text-[18px] font-extrabold tracking-[0.01em]"
      :class="panel.accent === 'emerald' ? 'text-emeraldBrand' : 'text-ink-dark'"
    >
      {{ panel.conclusion }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { CanvasAnimationType, ExpandablePanelItem, SceneTemplateCode } from '@/types/infographic'
import SceneGit from './SceneGit.vue'
import SceneSpec from './SceneSpec.vue'
import SceneLiveCanvas from './SceneLiveCanvas.vue'

const props = defineProps<{
  panel: ExpandablePanelItem
  isStood: boolean
  isHiddenIn2D: boolean
  isFlat: boolean
  registerCanvas: (type: CanvasAnimationType, el: HTMLCanvasElement) => void
  unregisterCanvas: (type: CanvasAnimationType, el: HTMLCanvasElement) => void
}>()

defineEmits<{
  (e: 'card-click', code: SceneTemplateCode): void
}>()

const cardElRef = ref<HTMLElement | null>(null)
const scaleRatio = ref('0.4')
let ro: ResizeObserver | null = null

const hintText = computed(() => {
  if (props.isFlat) return '点击进入 2D'
  return props.isStood ? '再点进入 2D' : '点击立起'
})

function syncScale() {
  if (!cardElRef.value) return
  const w = cardElRef.value.clientWidth
  if (w > 0) {
    scaleRatio.value = (w / 1280).toFixed(5)
  }
}

function getCardElement(): HTMLElement | null {
  return cardElRef.value
}

defineExpose({
  getCardElement,
  syncScale
})

onMounted(() => {
  syncScale()
  if (typeof ResizeObserver !== 'undefined' && cardElRef.value) {
    ro = new ResizeObserver(syncScale)
    ro.observe(cardElRef.value)
  }
})

onBeforeUnmount(() => {
  ro?.disconnect()
})
</script>
