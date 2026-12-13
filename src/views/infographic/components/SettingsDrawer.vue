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
      class="w-[288px] max-h-[calc(min(100vh,56.25vw)-76px)] origin-top-right overflow-y-auto rounded-2xl border-[1.5px] border-ink-dark/15 bg-white/95 p-4 shadow-[0_20px_48px_rgba(0,0,0,0.14)] backdrop-blur-lg transition-all duration-200"
      :class="
        store.settingsOpen
          ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
          : 'pointer-events-none -translate-y-2 scale-95 opacity-0'
      "
    >
      <!-- 表单头部 -->
      <div class="mb-3 flex items-center justify-between border-b border-dashed border-[#e4e4e7] pb-2.5">
        <span class="text-[13px] font-extrabold text-ink-dark">场景与数据设置</span>
        <a-tag color="success" class="m-0 rounded-full border-0 font-mono text-[10px] font-bold">4 CHAPTERS</a-tag>
      </div>

      <!-- 分组 1：3D 视角与交互 -->
      <div class="mb-3">
        <div class="mb-2 text-[10px] font-extrabold uppercase tracking-[0.04em] text-ink-muted">
          3D 视角与交互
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

      <!-- 分组 2：3D 柱状图数值 -->
      <div class="mb-3">
        <div class="mb-2 text-[10px] font-extrabold uppercase tracking-[0.04em] text-ink-muted">
          3D 柱状图数值 (10-100)
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div
            v-for="pillar in store.pillars"
            :key="pillar.id"
            class="flex flex-col gap-1 rounded-[9px] border border-[#e4e4e7] bg-[#fafafa] px-2 py-1.5"
          >
            <span class="text-[10px] font-bold text-ink-muted">{{ formatPillarTitle(pillar.code) }}</span>
            <!-- Ant Design 数字输入框 -->
            <a-input-number
              :value="pillar.score"
              :min="10"
              :max="100"
              :controls="false"
              size="small"
              class="w-full border-none bg-transparent p-0 font-mono text-[13.5px] font-extrabold shadow-none"
              :class="pillar.theme === 'emerald' ? 'text-emeraldBrand' : 'text-ink-dark'"
              @change="(val: number | string | null) => onPillarScoreChange(pillar.id, val)"
            />
          </div>
        </div>
      </div>

      <!-- 分组 3：视觉与动效开关 -->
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
      </div>

      <!-- 底部操作按钮组 -->
      <div class="flex gap-2 border-t border-dashed border-[#e4e4e7] pt-2.5">
        <a-button block size="small" class="h-8 rounded-[9px] text-[11.5px] font-bold" @click="$emit('reset-all')">
          重置默认
        </a-button>
        <a-button
          type="primary"
          block
          size="small"
          class="h-8 rounded-[9px] border-ink-dark bg-ink-dark text-[11.5px] font-bold text-white hover:bg-emeraldBrand"
          @click="store.settingsOpen = false"
        >
          完成
        </a-button>
      </div>

      <!-- 快捷键说明小字 -->
      <p class="mb-0 mt-2.5 text-center text-[10px] leading-relaxed text-ink-muted/80">
        拖拽画布 / 方向键 移动 · Ctrl 或 左键+滚轮 缩放 · R 归位 · ESC 退出 2D
      </p>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { SettingOutlined } from '@ant-design/icons-vue'
import { useInfographicStore } from '@/store/modules/infographic'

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

function formatPillarTitle(code: string): string {
  const map: Record<string, string> = {
    JIT_INTERP: 'JIT 解释执行',
    JIT_C2: 'JIT C2 优化',
    GC_G1: 'G1 吞吐量',
    GC_ZGC: 'ZGC 低延迟',
    LIST_LINKED: 'LinkedList',
    LIST_ARRAY: 'ArrayList',
    MAP_HASHTABLE: 'Hashtable',
    MAP_CHM: 'CHM 1.8',
    LOCK_MUTEX: '重量级锁',
    LOCK_CAS: '无锁 CAS',
    QUEUE_BQ: '阻塞队列',
    QUEUE_DISRUPTOR: 'Disruptor',
    THREAD_OS: '平台线程',
    THREAD_VIRTUAL: '虚拟线程',
    IO_BIO: '传统阻塞 IO',
    IO_LOOM_ZGC: 'Loom + ZGC'
  }
  return map[code] ?? code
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

function onPillarScoreChange(id: string, val: number | string | null) {
  if (val === null || val === '') return
  const num = Number(val)
  if (Number.isNaN(num)) return
  emit('pillar-score-change', id, num)
}
</script>
