<template>
  <!-- 卡片 01：暗色 IDE 分屏反汇编器（Java 源码 → 字节码 → C2 热点机器码） -->
  <div class="flex h-full w-full flex-col bg-[#0e1116] font-mono text-[#e6edf3]">
    <!-- IDE 极简标签页栏 -->
    <div class="flex h-[54px] shrink-0 items-center justify-between border-b border-white/10 bg-[#161b22] px-6">
      <div class="flex items-center gap-5">
        <div class="flex gap-2">
          <span class="h-3.5 w-3.5 rounded-full bg-[#ff5f56]"></span>
          <span class="h-3.5 w-3.5 rounded-full bg-[#ffbd2e]"></span>
          <span class="h-3.5 w-3.5 rounded-full bg-[#27c93f]"></span>
        </div>
        <div class="flex items-center gap-2 rounded-t-lg border-b-2 border-[#34d399] bg-[#0e1116] px-4 py-2 text-[17px] font-bold text-white">
          <span class="text-[#f59e0b]">J</span> OrderService.java
        </div>
        <div class="text-[16px] text-white/45">javap -c -p OrderService.class</div>
      </div>
      <!-- 热点方法编译温度条 -->
      <div class="flex items-center gap-3">
        <span class="text-[15px] text-white/55">C2 HOTSPOT:</span>
        <div class="h-3 w-36 overflow-hidden rounded-full bg-white/10">
          <div class="h-full w-[92%] rounded-full bg-gradient-to-r from-[#f59e0b] to-[#10b981]"></div>
        </div>
        <span class="text-[15px] font-bold text-[#34d399]">14,820 calls</span>
      </div>
    </div>

    <!-- 主体：左源码编辑区 + 中编译管线束 + 右字节码与汇编 -->
    <div class="grid flex-1 grid-cols-[1fr_76px_1.12fr] overflow-hidden">
      <!-- 左侧：带行号的 Java 源码 -->
      <div class="flex flex-col justify-between border-r border-white/10 bg-[#0d1117] p-7">
        <div class="space-y-2.5 text-[20px] leading-[1.65]">
          <div class="flex gap-5"><span class="w-7 text-right text-white/25">12</span><span><span class="text-[#ff7b72]">public final class</span> <span class="text-[#d2a8ff]">OrderService</span> {</span></div>
          <div class="flex gap-5"><span class="w-7 text-right text-white/25">13</span><span class="pl-4"><span class="text-[#ff7b72]">public long</span> <span class="text-[#79c0ff]">checkout</span>(<span class="text-[#ffa657]">Cart</span> c) {</span></div>
          <div class="flex gap-5 rounded bg-[#34d399]/10 py-0.5"><span class="w-7 text-right text-[#34d399]">14</span><span class="pl-8"><span class="text-[#ff7b72]">synchronized</span> (lock) {</span></div>
          <div class="flex gap-5 rounded bg-[#38bdf8]/10 py-0.5"><span class="w-7 text-right text-[#38bdf8]">15</span><span class="pl-12"><span class="text-[#ff7b72]">return</span> c.<span class="text-[#79c0ff]">calcTotal</span>() + fee;</span></div>
          <div class="flex gap-5"><span class="w-7 text-right text-white/25">16</span><span class="pl-8">}</span></div>
          <div class="flex gap-5"><span class="w-7 text-right text-white/25">17</span><span class="pl-4">}</span></div>
          <div class="flex gap-5"><span class="w-7 text-right text-white/25">18</span><span>}</span></div>
        </div>

        <!-- 底部 Tiered Compilation 4 层阶梯进度 -->
        <div class="rounded-xl border border-white/10 bg-[#161b22] p-5">
          <div class="mb-3 flex items-center justify-between text-[15px] font-bold">
            <span class="text-white/60">TIERED COMPILATION · 分层编译跃迁</span>
            <span class="text-[#34d399]">-XX:+TieredCompilation</span>
          </div>
          <div class="grid grid-cols-4 gap-2 text-center text-[15px] font-bold">
            <div class="rounded bg-white/5 py-2 text-white/65">L0 解释器</div>
            <div class="rounded bg-[#38bdf8]/15 py-2 text-[#38bdf8]">L1-3 C1 采集</div>
            <div class="rounded bg-[#f59e0b]/20 py-2 text-[#fbbf24]">OSR 回边触发</div>
            <div class="rounded bg-[#10b981] py-2 text-[#042f2e]">L4 C2 机器码</div>
          </div>
        </div>
      </div>

      <!-- 中央：竖向编译流向指示带 -->
      <div class="flex flex-col items-center justify-center gap-6 bg-[#131820] text-[#34d399]">
        <span class="text-[13px] font-extrabold tracking-widest text-white/40" style="writing-mode: vertical-rl;">JAVAC → JIT C2</span>
        <svg class="h-14 w-10" viewBox="0 0 40 56" fill="none">
          <path d="M6 28 H32 M22 18 L32 28 L22 38" stroke="#34d399" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </div>

      <!-- 右侧：字节码指令 + C2 汇编内联视图 -->
      <div class="flex flex-col justify-between bg-[#0a0d12] p-7">
        <div>
          <div class="mb-3 text-[15px] font-bold tracking-wider text-[#79c0ff]">BYTECODE DISASSEMBLY · 栈帧指令</div>
          <div class="space-y-2 text-[18px]">
            <div class="flex items-center justify-between rounded-lg bg-[#34d399]/10 px-4 py-2.5">
              <span><b class="text-white/40">00:</b> aload_0 / <b class="text-[#34d399]">monitorenter</b></span>
              <span class="text-[15px] text-[#34d399]">进入管程锁</span>
            </div>
            <div class="flex items-center justify-between rounded-lg bg-[#38bdf8]/10 px-4 py-2.5">
              <span><b class="text-white/40">08:</b> <b class="text-[#38bdf8]">invokevirtual</b> #14 calcTotal</span>
              <span class="text-[15px] text-[#38bdf8]">单态内联优化</span>
            </div>
            <div class="flex items-center justify-between rounded-lg bg-white/[0.04] px-4 py-2.5">
              <span><b class="text-white/40">15:</b> <b class="text-[#fbbf24]">monitorexit</b> / lreturn</span>
              <span class="text-[15px] text-white/60">正常 + 异常双出口</span>
            </div>
          </div>
        </div>

        <!-- C2 生成的原生汇编片段 -->
        <div class="rounded-xl border border-[#10b981]/40 bg-[#06281e]/60 p-5">
          <div class="mb-2 flex items-center justify-between text-[15px] font-bold">
            <span class="text-[#34d399]">C2 NATIVE x86-64 · 方法内联 + 标量替换后</span>
            <span class="rounded bg-[#10b981]/25 px-2.5 py-0.5 text-[13px] text-[#6ee7b7]">+18.4x SPEEDUP</span>
          </div>
          <div class="space-y-1 text-[17px] text-[#d1fae5]">
            <div><span class="text-white/40">0x7f1a04:</span> mov eax, [rsi+0x10] <span class="text-[#34d399]/70">; 内联直接读字段，零虚调用</span></div>
            <div><span class="text-white/40">0x7f1a08:</span> add rax, [rdx+0x18] <span class="text-[#34d399]/70">; 寄存器直接累加，零堆分配</span></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 卡片 01：暗色 IDE 分屏反汇编器视图
</script>
