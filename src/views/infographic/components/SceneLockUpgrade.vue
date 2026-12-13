<template>
  <!-- 卡片 11：64-bit 寄存器位图 + 物理高度递增的 4 级锁升级阶梯 -->
  <div class="flex h-full w-full flex-col justify-between bg-[#eef2f6] p-8 font-mono text-[#0f172a]">
    <!-- 顶部：64-bit Mark Word 二进制位域标尺 -->
    <div>
      <div class="mb-3 flex items-baseline justify-between">
        <span class="text-[28px] font-black tracking-tight">64-BIT MARK WORD · 锁膨胀阶梯</span>
        <span class="text-[16px] font-extrabold text-[#0f766e]">单向升级 · 竞争驱动</span>
      </div>
      <div class="grid grid-cols-[25fr_31fr_1fr_4fr_1fr_2fr] overflow-hidden rounded-xl border-2 border-[#0f172a] bg-white text-center text-[15px] font-bold">
        <div class="border-r border-[#cbd5e1] py-2.5 text-[#64748b]">unused (25 bit)</div>
        <div class="border-r border-[#cbd5e1] bg-[#f8fafc] py-2.5 text-[#0f172a]">identity_hashcode (31 bit)</div>
        <div class="border-r border-[#cbd5e1] py-2.5 text-[#64748b]">0</div>
        <div class="border-r border-[#cbd5e1] bg-[#ecfdf5] py-2.5 text-[#047857]">age(4b)</div>
        <div class="border-r border-[#cbd5e1] bg-[#fef3c7] py-2.5 text-[#b45309]">B</div>
        <div class="bg-[#0f172a] py-2.5 text-[#34d399]">01</div>
      </div>
    </div>

    <!-- 主体：真正高度递增的 4 级锁升级物理阶梯（视觉直译 Escalation） -->
    <div class="grid flex-1 grid-cols-4 items-end gap-5 pt-4">
      <!-- 阶梯 1：无锁（最矮） -->
      <div class="flex h-[215px] flex-col justify-between rounded-t-2xl border-2 border-b-0 border-[#94a3b8] bg-white p-5">
        <div class="flex items-center justify-between">
          <span class="text-[15px] font-black text-[#64748b]">STEP 01</span>
          <span class="rounded bg-[#e2e8f0] px-2.5 py-0.5 text-[14px] font-black">01</span>
        </div>
        <div>
          <div class="text-[28px] font-black">无锁态</div>
          <div class="mt-1 text-[16px] text-[#475569]">无竞争直接读写对象头 HashCode</div>
        </div>
        <div class="border-t border-[#e2e8f0] pt-2 text-[15px] font-extrabold text-[#64748b]">开销：0 ns</div>
      </div>

      <!-- 阶梯 2：偏向锁（升高） -->
      <div class="flex h-[290px] flex-col justify-between rounded-t-2xl border-2 border-b-0 border-[#10b981] bg-[#d1fae5] p-5">
        <div class="flex items-center justify-between">
          <span class="text-[15px] font-black text-[#047857]">STEP 02</span>
          <span class="rounded bg-[#10b981] px-2.5 py-0.5 text-[14px] font-black text-white">101</span>
        </div>
        <div>
          <div class="text-[30px] font-black text-[#065f46]">偏向锁</div>
          <div class="mt-2 text-[17px] text-[#064e3b]">Mark Word 写入当前线程 ID，同线程重入零 CAS 指令</div>
        </div>
        <div class="border-t border-[#10b981]/30 pt-2 text-[15px] font-extrabold text-[#047857]">单线程重入极速</div>
      </div>

      <!-- 阶梯 3：轻量级锁（再升高） -->
      <div class="flex h-[370px] flex-col justify-between rounded-t-2xl border-2 border-b-0 border-[#f59e0b] bg-[#fef3c7] p-5">
        <div class="flex items-center justify-between">
          <span class="text-[15px] font-black text-[#b45309]">STEP 03</span>
          <span class="rounded bg-[#f59e0b] px-2.5 py-0.5 text-[14px] font-black text-white">00</span>
        </div>
        <div>
          <div class="text-[30px] font-black text-[#92400e]">轻量级锁</div>
          <div class="mt-2 text-[17px] text-[#78350f]">双线程交替竞争：栈帧创建 Lock Record，CAS 自旋替换指针</div>
        </div>
        <div class="rounded-lg bg-white/70 px-3 py-2 text-[15px] font-bold text-[#b45309]">用户态自适应自旋 · 不切内核态</div>
      </div>

      <!-- 阶梯 4：重量级锁（最高深色巨碑） -->
      <div class="flex h-[455px] flex-col justify-between rounded-t-2xl bg-[#0f172a] p-6 text-white shadow-2xl">
        <div class="flex items-center justify-between">
          <span class="text-[15px] font-black text-[#34d399]">STEP 04 · PEAK</span>
          <span class="rounded bg-[#34d399] px-2.5 py-0.5 text-[14px] font-black text-[#0f172a]">10</span>
        </div>
        <div>
          <div class="text-[32px] font-black">重量级锁</div>
          <div class="mt-3 text-[17px] leading-relaxed text-white/80">
            高并发激烈冲突：膨胀为 C++ <b class="text-[#34d399]">ObjectMonitor</b>，未抢到线程进入 EntryList 阻塞挂起，由 OS Mutex 唤醒调度
          </div>
        </div>
        <div class="rounded-lg border border-[#34d399]/40 bg-[#1e293b] px-3.5 py-2.5 text-[15px] font-bold text-[#6ee7b7]">
          兜底保障：高竞争避免 CPU 空转烧满
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 卡片 11：64 位位域图 + 物理递增 4 级锁升级阶梯
</script>
