<template>
  <!-- 右上角：可折叠场景与数据设置面板（外层 pointer-events-none 防止遮挡画布拖拽） -->
  <aside
    class="settings-wrapper pointer-events-none absolute right-[18px] top-4 z-[45] flex flex-col items-end gap-2.5 transition-opacity duration-200"
    :class="hidden ? 'opacity-0' : 'opacity-100'"
    aria-label="画面参数设置"
    @click.stop
  >
    <!-- 折叠开关按钮（Ant Design Button） -->
    <a-button
      shape="round"
      class="pointer-events-auto inline-flex h-9 items-center gap-1.5 border-[1.5px] px-3.5 text-xs font-bold shadow-[0_8px_24px_rgba(0,0,0,0.08)] backdrop-blur-md"
      :class="
        store.settingsOpen
          ? 'border-ink-dark bg-ink-dark text-white hover:border-ink-dark hover:bg-ink-dark hover:text-white'
          : 'border-ink-dark/15 bg-white/90 text-ink-dark hover:border-ink-dark/30 hover:bg-white hover:text-ink-dark'
      "
      @click="store.settingsOpen = !store.settingsOpen"
    >
      <template #icon>
        <SettingOutlined />
      </template>
      设置
    </a-button>

    <!-- 展开的设置表单卡片 -->
    <div
      class="w-[288px] max-h-[calc(100vh-76px)] origin-top-right overflow-y-auto rounded-2xl border-[1.5px] border-ink-dark/15 bg-white/95 p-4 shadow-[0_20px_48px_rgba(0,0,0,0.14)] backdrop-blur-lg transition-all duration-200"
      :class="
        store.settingsOpen
          ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
          : 'pointer-events-none -translate-y-2 scale-95 opacity-0'
      "
    >
      <!-- 表单头部 -->
      <div class="mb-3 flex items-center justify-between pb-1">
        <span class="text-[13px] font-extrabold text-ink-dark">场景与数据设置</span>
        <a-button
          size="small"
          type="text"
          class="h-6 rounded-full px-2 text-[11px] font-bold text-ink-muted hover:bg-black/5 hover:text-ink-dark"
          @click="$emit('reset-all')"
        >
          重置默认
        </a-button>
      </div>

      <!-- 分组 1：3D 视角与交互 -->
      <div class="mb-3">
        <div class="mb-2 text-[10px] font-extrabold uppercase tracking-[0.04em] text-ink-muted">
          3D 视角与交互
        </div>

        <!-- 画布比例切换 -->
        <div class="mb-2.5">
          <div class="mb-1.5 flex items-center justify-between text-[11.5px] font-semibold">
            <span>画布比例</span>
            <span class="font-mono text-[11px] font-bold text-emeraldBrand">{{ store.settings.aspectRatio }}</span>
          </div>
          <div class="grid grid-cols-4 gap-1.5">
            <button
              v-for="ratio in ASPECT_RATIOS"
              :key="ratio"
              type="button"
              class="flex h-7 items-center justify-center rounded-lg text-[11px] font-bold transition"
              :class="
                store.settings.aspectRatio === ratio
                  ? 'bg-ink-dark text-white shadow-sm'
                  : 'bg-[#f4f4f5] text-ink-muted hover:bg-[#e4e4e7] hover:text-ink-dark'
              "
              @click="onAspectRatioChange(ratio)"
            >
              {{ ratio }}
            </button>
          </div>
        </div>

        <!-- 画板倾角滑块 -->
        <div class="mb-2">
          <div class="flex items-center justify-between text-[11.5px] font-semibold">
            <span>画板倾角</span>
            <span class="font-mono text-[11px] font-bold text-emeraldBrand">{{ store.settings.tiltX }}°</span>
          </div>
          <a-slider
            :value="store.settings.tiltX"
            :min="0"
            :max="50"
            :step="1"
            :tooltip-open="false"
            class="my-1"
            @change="onTiltChange"
          />
        </div>

        <!-- 画面缩放滑块 -->
        <div>
          <div class="flex items-center justify-between text-[11.5px] font-semibold">
            <span>画面缩放</span>
            <span class="font-mono text-[11px] font-bold text-emeraldBrand">{{ scalePercent }}%</span>
          </div>
          <a-slider
            :value="scalePercent"
            :min="40"
            :max="220"
            :step="1"
            :tooltip-open="false"
            class="my-1"
            @change="onScaleChange"
          />
        </div>
      </div>

      <!-- 分组 2：视觉与动效开关 -->
      <div class="mb-3">
        <div class="mb-2 text-[10px] font-extrabold uppercase tracking-[0.04em] text-ink-muted">
          视觉与动效
        </div>

        <div class="flex items-center justify-between py-1 text-[11.5px] font-semibold">
          <span>待机呼吸微晃</span>
          <a-switch v-model:checked="store.settings.breathing" size="small" />
        </div>
        <div class="flex items-center justify-between py-1 text-[11.5px] font-semibold">
          <span>鼠标视差微动</span>
          <a-switch v-model:checked="store.settings.parallax" size="small" @change="$emit('parallax-toggle')" />
        </div>
        <div class="flex items-center justify-between py-1 text-[11.5px] font-semibold">
          <span>无限网格地面</span>
          <a-switch v-model:checked="store.settings.grid" size="small" />
        </div>
        <div class="flex items-center justify-between py-1 text-[11.5px] font-semibold">
          <span>实录动效运行</span>
          <a-switch v-model:checked="store.settings.foomAnim" size="small" />
        </div>
        <div class="flex items-center justify-between py-1 text-[11.5px] font-semibold">
          <span>显示 XYZ 坐标轴</span>
          <a-switch v-model:checked="store.settings.showAxes" size="small" />
        </div>
      </div>

      <!-- 快捷键说明小字 -->
      <p class="mb-0 mt-1 text-center text-[10px] leading-relaxed text-ink-muted/80">
        拖拽 / 方向键 移动 · 滚轮 调倾角 · Ctrl/左键+滚轮 缩放 · R 归位 · ESC 退出 2D
      </p>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { SettingOutlined } from '@ant-design/icons-vue'
import { useInfographicStore } from '@/store/modules/infographic'
import type { StageAspectRatio } from '@/types/infographic'

const ASPECT_RATIOS: StageAspectRatio[] = ['16:9', '4:3', '3:4', '9:16']

defineProps<{
  hidden: boolean
}>()

const emit = defineEmits<{
  (e: 'interaction'): void
  (e: 'parallax-toggle'): void
  (e: 'pillar-score-change', id: string, score: number): void
  (e: 'reset-all'): void
}>()

const store = useInfographicStore()

const scalePercent = computed(() => Math.round(store.settings.userScale * 100))

function onAspectRatioChange(ratio: StageAspectRatio) {
  store.settings.aspectRatio = ratio
  emit('interaction')
}

function onTiltChange(val: number | [number, number]) {
  if (typeof val === 'number') {
    store.setTiltX(val)
    emit('interaction')
  }
}

function onScaleChange(val: number | [number, number]) {
  if (typeof val === 'number') {
    store.setUserScale(val / 100)
    emit('interaction')
  }
}
</script>
