<template>
  <!-- 盒子组件：内部按 rows 动态渲染无痕 4:3 分格与行间箭头虚线 -->
  <section
    class="board board-surface preserve-3d relative w-[1160px] shrink-0 cursor-default rounded-[26px] bg-board px-9 pb-[30px] pt-7"
    :aria-label="board.ariaLabel"
  >
    <template v-for="row in board.rows" :key="row.id">
      <!-- 单行格子容器：每行中间带垂直分割虚线，所有格子均为 4:3 -->
      <div
        class="preserve-3d relative grid gap-11"
        :class="[
          row.showMiddleDivider ? 'top-section-divider' : '',
          row.columns === 3 ? 'grid-cols-3' : 'grid-cols-2'
        ]"
      >
        <BoardCell
          v-for="cell in row.cells"
          :key="cell.id"
          :ref="(el) => onCellRef(cell.id, el)"
          :cell="cell"
          :is-stood="panelState === 'stood' && activeCellId === cell.id"
          :is-hidden-in2-d="hidden2DCellId === cell.id"
          :is-flat="isFlat"
          :pillars="pillars"
          :animated-heights="animatedHeights"
          :register-canvas="registerCanvas"
          :unregister-canvas="unregisterCanvas"
          @card-click="(id) => $emit('card-click', id)"
        />
      </div>

      <!-- 两行格子中间：水平分割虚线 + 居中覆盖虚线的箭头 -->
      <BoardRowDivider
        v-if="row.afterDivider?.showLine"
        :arrows="row.afterDivider.arrows"
      />
    </template>
  </section>
</template>

<script setup lang="ts">
import type {
  BoardNodeSchema,
  CanvasAnimationType,
  PanelInteractionState,
  PillarItem
} from '@/types/infographic'
import BoardCell from './BoardCell.vue'
import BoardRowDivider from './BoardRowDivider.vue'

defineProps<{
  board: BoardNodeSchema
  panelState: PanelInteractionState
  activeCellId: string | null
  hidden2DCellId: string | null
  isFlat: boolean
  pillars: PillarItem[]
  animatedHeights: Record<string, number>
  registerCanvas: (type: CanvasAnimationType, el: HTMLCanvasElement) => void
  unregisterCanvas: (type: CanvasAnimationType, el: HTMLCanvasElement) => void
  onCellRef: (cellId: string, el: unknown) => void
}>()

defineEmits<{
  (e: 'card-click', cellId: string): void
}>()
</script>
