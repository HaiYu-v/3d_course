<template>
  <!-- 卡片上/下区域渲染器：支持指定注册组件或直接渲染 HTML -->
  <div class="flex h-full w-full items-center" :class="alignCenter ? 'justify-center' : 'justify-start'">
    <!-- 模式 A：按组件名动态挂载注册组件 -->
    <component
      :is="resolvedComponent"
      v-if="slotConfig?.mode === 'component' && resolvedComponent"
      v-bind="slotConfig.componentProps"
    />
    <!-- 模式 B：直接渲染数据中定义的 HTML -->
    <div
      v-else-if="slotConfig?.mode === 'html' && slotConfig.html"
      class="w-full"
      v-html="slotConfig.html"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { CellSlotConfig } from '@/types/infographic'
import { resolveSlotComponent } from '../registry/componentRegistry'

const props = withDefaults(
  defineProps<{
    slotConfig?: CellSlotConfig
    alignCenter?: boolean
  }>(),
  {
    slotConfig: undefined,
    alignCenter: false
  }
)

const resolvedComponent = computed(() =>
  props.slotConfig?.mode === 'component'
    ? resolveSlotComponent(props.slotConfig.componentName)
    : null
)
</script>
