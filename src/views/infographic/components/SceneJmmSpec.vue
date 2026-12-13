<template>
  <!-- 卡片 09：多核 CPU 硬件总线与 MESI 缓存一致性电路图（PCB 硬件架构风） -->
  <div class="relative flex h-full w-full flex-col justify-between bg-[#111418] p-8 font-mono text-[#e5e7eb]">
    <!-- 顶部：DDR 主内存硅片条 -->
    <div class="flex items-center justify-between rounded-xl border-2 border-[#34d399]/60 bg-[#07261d] px-7 py-4 shadow-[0_0_24px_rgba(16,185,129,0.18)]">
      <div>
        <div class="text-[14px] font-bold tracking-[0.18em] text-[#6ee7b7]">DDR5 SHARED RAM · JMM MAIN MEMORY</div>
        <div class="mt-0.5 text-[28px] font-black text-white">volatile boolean ready = false;</div>
      </div>
      <div class="flex gap-3 text-[15px] font-extrabold">
        <span class="rounded bg-[#10b981]/25 px-3.5 py-1.5 text-[#34d399]">VISIBILITY 可见性</span>
        <span class="rounded bg-[#38bdf8]/20 px-3.5 py-1.5 text-[#38bdf8]">ORDERING 有序性</span>
        <span class="rounded bg-[#fbbf24]/20 px-3.5 py-1.5 text-[#fbbf24]">CAS ATOMICITY</span>
      </div>
    </div>

    <!-- 中央：SVG 硬件总线走线 + 横切激光内存屏障 -->
    <div class="relative my-1 flex h-[170px] items-center justify-center">
      <svg class="h-full w-full" viewBox="0 0 1200 170" fill="none">
        <!-- 左核总线 -->
        <path d="M290 0 V170" stroke="#34d399" stroke-width="5" stroke-dasharray="10 6" />
        <path d="M330 0 V170" stroke="#38bdf8" stroke-width="4" />
        <!-- 右核总线 -->
        <path d="M870 0 V170" stroke="#38bdf8" stroke-width="4" />
        <path d="M910 0 V170" stroke="#34d399" stroke-width="5" stroke-dasharray="10 6" />
        <!-- 中央 MESI 嗅探互连横线 -->
        <path d="M330 46 H870" stroke="#fbbf24" stroke-width="3.5" stroke-dasharray="8 6" />
        <rect x="465" y="25" width="270" height="42" rx="21" fill="#1f242c" stroke="#fbbf24" stroke-width="2" />
        <text x="600" y="52" text-anchor="middle" fill="#fde68a" font-size="16" font-weight="900">MESI Cache Snooping Bus</text>

        <!-- 横切全宽的 StoreLoad 红色激光内存屏障 -->
        <line x1="20" y1="118" x2="1180" y2="118" stroke="#f43f5e" stroke-width="4" />
        <rect x="360" y="96" width="480" height="44" rx="8" fill="#4c0519" stroke="#f43f5e" stroke-width="2.5" />
        <text x="600" y="124" text-anchor="middle" fill="#fda4af" font-size="17" font-weight="900">LOCK; addl $0, 0(%rsp) · StoreLoad Fence</text>
      </svg>
    </div>

    <!-- 底部：双核 CPU 芯片（含 L1/L2 与 Store Buffer / Invalidate Queue） -->
    <div class="grid grid-cols-2 gap-8">
      <!-- CPU CORE 0 -->
      <div class="rounded-2xl border-2 border-[#38bdf8]/45 bg-[#171c24] p-6">
        <div class="flex items-center justify-between border-b border-white/10 pb-3">
          <span class="text-[22px] font-black text-white">CPU CORE 0 · Thread A</span>
          <span class="rounded bg-[#38bdf8]/20 px-3 py-0.5 text-[14px] font-bold text-[#7dd3fc]">WRITE PATH</span>
        </div>
        <div class="mt-4 grid grid-cols-2 gap-4">
          <div class="rounded-lg bg-[#0d1117] p-4">
            <div class="text-[13px] font-bold text-white/45">EXECUTION</div>
            <div class="mt-1 text-[18px] font-bold text-[#34d399]">data = 42;</div>
            <div class="text-[18px] font-bold text-[#fbbf24]">ready = true;</div>
          </div>
          <div class="rounded-lg border border-[#34d399]/30 bg-[#06241b] p-4">
            <div class="text-[13px] font-bold text-[#6ee7b7]">STORE BUFFER</div>
            <div class="mt-1 text-[16px] font-bold text-white">StoreStore + StoreLoad</div>
            <div class="mt-1 text-[14px] text-white/65">强制刷回主存，禁止写重排</div>
          </div>
        </div>
      </div>

      <!-- CPU CORE 1 -->
      <div class="rounded-2xl border-2 border-[#34d399]/45 bg-[#171c24] p-6">
        <div class="flex items-center justify-between border-b border-white/10 pb-3">
          <span class="text-[22px] font-black text-white">CPU CORE 1 · Thread B</span>
          <span class="rounded bg-[#10b981]/20 px-3 py-0.5 text-[14px] font-bold text-[#6ee7b7]">READ PATH</span>
        </div>
        <div class="mt-4 grid grid-cols-2 gap-4">
          <div class="rounded-lg bg-[#0d1117] p-4">
            <div class="text-[13px] font-bold text-white/45">EXECUTION</div>
            <div class="mt-1 text-[18px] font-bold text-[#fbbf24]">if (ready)</div>
            <div class="text-[18px] font-bold text-[#34d399]">use(data); // 42</div>
          </div>
          <div class="rounded-lg border border-[#38bdf8]/30 bg-[#0a1d30] p-4">
            <div class="text-[13px] font-bold text-[#7dd3fc]">INVALIDATE QUEUE</div>
            <div class="mt-1 text-[16px] font-bold text-white">LoadLoad + LoadStore</div>
            <div class="mt-1 text-[14px] text-white/65">嗅探缓存失效，强制重读主存</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 卡片 09：多核 CPU 硬件总线与 MESI 缓存一致性电路图
</script>
