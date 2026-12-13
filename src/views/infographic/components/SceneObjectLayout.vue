<template>
  <!-- 卡片 04：深蓝工程芯片位宽图 / 硬件内存显微镜（32-Byte Address Ruler + Hex Dump） -->
  <div
    class="relative flex h-full w-full flex-col justify-between bg-[#081221] p-9 font-mono text-[#e2e8f0]"
    style="background-image: linear-gradient(rgba(56,189,248,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.06) 1px, transparent 1px); background-size: 32px 32px;"
  >
    <!-- 顶部工程图纸铭牌 -->
    <div class="flex items-end justify-between border-b border-[#38bdf8]/30 pb-4">
      <div>
        <div class="text-[15px] font-bold tracking-[0.16em] text-[#38bdf8]">HARDWARE MEMORY SCHEMATIC · +UseCompressedOops</div>
        <div class="mt-1 text-[34px] font-black text-white">new User(long id, int age, boolean vip)</div>
      </div>
      <div class="text-right">
        <div class="text-[14px] text-[#94a3b8]">8-BYTE ALIGNED SIZE</div>
        <div class="text-[36px] font-black leading-none text-[#34d399]">32 BYTES</div>
      </div>
    </div>

    <!-- 中央：真实字节地址标尺（0x00 -> 0x1F）+ 硅片比例块 + Hex 内存转储 -->
    <div class="my-2">
      <!-- 偏移量刻度 -->
      <div class="mb-2 grid grid-cols-[8fr_4fr_8fr_4fr_1fr_7fr] text-[14px] font-bold text-[#38bdf8]/80">
        <span>0x00</span>
        <span>0x08</span>
        <span>0x0C</span>
        <span>0x14</span>
        <span>0x18</span>
        <span class="flex justify-between"><span>0x19</span><span>0x1F</span></span>
      </div>

      <!-- 32 字节硅片内存带 -->
      <div class="grid h-[148px] grid-cols-[8fr_4fr_8fr_4fr_1fr_7fr] gap-1.5">
        <div class="flex flex-col justify-between border-2 border-[#34d399] bg-[#10b981]/18 p-4">
          <span class="text-[14px] font-bold text-[#6ee7b7]">HEADER · 64b</span>
          <span class="text-[24px] font-black text-white">Mark Word</span>
          <span class="text-[15px] text-[#34d399]">Hash / GC Age / Lock</span>
        </div>
        <div class="flex flex-col justify-between border-2 border-[#38bdf8] bg-[#38bdf8]/15 p-4">
          <span class="text-[14px] font-bold text-[#7dd3fc]">32b</span>
          <span class="text-[22px] font-black text-white">Klass*</span>
          <span class="text-[14px] text-[#7dd3fc]">压缩指针</span>
        </div>
        <div class="flex flex-col justify-between border-2 border-[#a78bfa] bg-[#a78bfa]/15 p-4">
          <span class="text-[14px] font-bold text-[#c4b5fd]">FIELD · 8B</span>
          <span class="text-[24px] font-black text-white">long id</span>
          <span class="text-[15px] text-[#c4b5fd]">重排前置防空洞</span>
        </div>
        <div class="flex flex-col justify-between border-2 border-[#fbbf24] bg-[#fbbf24]/15 p-4">
          <span class="text-[14px] font-bold text-[#fde68a]">4B</span>
          <span class="text-[22px] font-black text-white">int age</span>
          <span class="text-[14px] text-[#fde68a]">32-bit</span>
        </div>
        <div class="flex flex-col items-center justify-between border-2 border-[#fb7185] bg-[#fb7185]/20 py-4">
          <span class="text-[12px] font-bold text-[#fda4af]">1B</span>
          <span class="text-[18px] font-black text-white">B</span>
          <span class="text-[11px] text-[#fda4af]">vip</span>
        </div>
        <div
          class="flex flex-col justify-between border-2 border-dashed border-white/30 p-4"
          style="background: repeating-linear-gradient(-45deg, rgba(255,255,255,0.03), rgba(255,255,255,0.03) 8px, rgba(255,255,255,0.08) 8px, rgba(255,255,255,0.08) 16px);"
        >
          <span class="text-[14px] font-bold text-white/50">ALIGN · 7B</span>
          <span class="text-[22px] font-black text-white/80">Padding</span>
          <span class="text-[14px] text-white/50">补齐 8 字节倍数</span>
        </div>
      </div>

      <!-- 实时 Hex 转储条 -->
      <div class="mt-3 flex items-center justify-between border-y border-[#38bdf8]/20 bg-[#040a14]/80 px-4 py-2 text-[15px] text-[#38bdf8]">
        <span>RAW HEX: 01 00 00 00 00 00 00 00 | 43 C1 00 F8 | 00 00 00 00 00 00 04 00 | 1C 00 00 00 | 01 | 00 00 00 00 00 00 00</span>
        <span class="text-[#34d399]">L1 CACHE LINE: 64B</span>
      </div>
    </div>

    <!-- 底部：无卡片边框的 3 列工程引线批注 -->
    <div class="grid grid-cols-3 gap-8 pt-2">
      <div class="border-l-4 border-[#34d399] pl-5">
        <div class="text-[15px] font-bold text-[#34d399]">01 · SCALAR REPLACEMENT</div>
        <div class="mt-1 text-[24px] font-black text-white">标量替换 · 0 GC</div>
        <div class="mt-1 text-[16px] leading-snug text-[#94a3b8]">未逃逸对象被 C2 拆散为栈上局部变量与寄存器，完全绕过堆分配</div>
      </div>
      <div class="border-l-4 border-[#38bdf8] pl-5">
        <div class="text-[15px] font-bold text-[#38bdf8]">02 · LOCK ELISION</div>
        <div class="mt-1 text-[24px] font-black text-white">同步消除</div>
        <div class="mt-1 text-[16px] leading-snug text-[#94a3b8]">局部 StringBuffer 仅单线程可见，JIT 自动擦除无意义加锁指令</div>
      </div>
      <div class="border-l-4 border-[#fbbf24] pl-5">
        <div class="text-[15px] font-bold text-[#fbbf24]">03 · @CONTENDED</div>
        <div class="mt-1 text-[24px] font-black text-white">128B 防伪共享</div>
        <div class="mt-1 text-[16px] leading-snug text-[#94a3b8]">隔离高并发热点字段缓存行，避免多核 CPU L1 Cache 乒乓失效</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 卡片 04：深蓝芯片位宽图与内存显微镜视图
</script>
