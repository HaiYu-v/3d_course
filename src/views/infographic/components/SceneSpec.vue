<template>
  <!-- 界面 03：像素级复刻对照（1280x720 坐标系） -->
  <div class="flex h-full w-full flex-col bg-[#f8fafc] font-mono text-ink-dark">
    <!-- 顶部规范状态栏 -->
    <div class="flex h-[72px] items-center justify-between border-b-2 border-[#e2e8f0] bg-white px-[34px] text-[23px] font-bold">
      <span>SPEC DIFF · 像素级约束对照</span>
      <span class="rounded-full bg-ink-dark px-[18px] py-1.5 text-[19px] text-white">DIFF 0.00px</span>
    </div>

    <!-- 主体双栏：左侧线框网格 + 右侧指标卡片 -->
    <div class="grid flex-1 grid-cols-[1.15fr_0.85fr] gap-7 px-[34px] py-8">
      <!-- 左侧：线框约束示意区 -->
      <div class="spec-wireframe-grid relative flex flex-col justify-between rounded-[20px] border-[2.5px] border-dashed border-[#94a3b8] p-[34px]">
        <!-- 顶部主画布框 -->
        <div class="flex h-[220px] flex-col items-center justify-center gap-2.5 rounded-2xl border-[3px] border-ink-dark bg-[#10b981]/10">
          <strong class="text-[38px] tracking-[-0.02em]">1280 × 720 · 16:9</strong>
          <span class="text-[21px] font-bold text-[#059669]">GRID LOCKED · EXACT TOKENS</span>
        </div>

        <!-- 底部三栏间距标注卡 -->
        <div class="grid grid-cols-3 gap-[18px]">
          <div class="flex h-[150px] flex-col justify-between rounded-[14px] border-2 border-[#cbd5e1] bg-white p-[18px]">
            <div class="h-3.5 w-[68%] rounded-full bg-ink-dark"></div>
            <div class="text-[18px] font-bold text-[#64748b]">pad: 24px</div>
          </div>
          <div class="flex h-[150px] flex-col justify-between rounded-[14px] border-2 border-[#cbd5e1] bg-white p-[18px]">
            <div class="h-3.5 w-[82%] rounded-full bg-emeraldBrand-bright"></div>
            <div class="text-[18px] font-bold text-[#64748b]">gap: 18px</div>
          </div>
          <div class="flex h-[150px] flex-col justify-between rounded-[14px] border-2 border-[#cbd5e1] bg-white p-[18px]">
            <div class="h-3.5 w-[54%] rounded-full bg-ink-dark"></div>
            <div class="text-[18px] font-bold text-[#64748b]">rad: 14px</div>
          </div>
        </div>
      </div>

      <!-- 右侧：量化指标卡片列表 -->
      <div class="flex flex-col justify-between gap-5">
        <div class="flex flex-1 flex-col justify-center gap-2 rounded-[18px] border-2 border-ink-dark bg-ink-dark px-7 py-6 text-white">
          <div class="text-[20px] font-bold opacity-70">LAYOUT ACCURACY</div>
          <div class="text-[46px] font-black tracking-[-0.02em] text-[#34d399]">99.8%</div>
        </div>
        <div class="flex flex-1 flex-col justify-center gap-2 rounded-[18px] border-2 border-[#e2e8f0] bg-white px-7 py-6">
          <div class="text-[20px] font-bold opacity-70">TOKEN MATCH</div>
          <div class="text-[46px] font-black tracking-[-0.02em]">48 / 48</div>
        </div>
        <div class="flex flex-1 flex-col justify-center gap-2 rounded-[18px] border-2 border-[#e2e8f0] bg-white px-7 py-6">
          <div class="text-[20px] font-bold opacity-70">BUILD ERRORS</div>
          <div class="text-[46px] font-black tracking-[-0.02em]">0</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 纯静态 1280x720 像素规范对照视图
</script>
