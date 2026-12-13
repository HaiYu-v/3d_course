<template>
  <!-- 卡片 12：工业铁路调度盘风格 — AQS 原子仪表盘 + CLH 双向轨道 + 4 路分岔道岔 -->
  <div class="flex h-full w-full flex-col justify-between bg-[#0c1322] p-8 font-mono text-white">
    <!-- 上半区：左侧 state 原子仪表盘 + 右侧 CLH 双向链表调度轨道 -->
    <div class="grid grid-cols-[340px_1fr] gap-7">
      <!-- 原子状态仪表 -->
      <div class="flex flex-col items-center justify-center rounded-2xl border-2 border-[#34d399]/50 bg-[#071c1b] p-6 text-center">
        <div class="text-[14px] font-bold tracking-[0.16em] text-[#6ee7b7]">AQS ATOMIC COUNTER</div>
        <div class="my-3 flex h-[126px] w-[126px] flex-col items-center justify-center rounded-full border-[6px] border-[#10b981] bg-[#042f2e] shadow-[0_0_32px_rgba(16,185,129,0.35)]">
          <span class="text-[13px] font-bold text-[#6ee7b7]">state</span>
          <span class="text-[46px] font-black leading-none text-white">1</span>
        </div>
        <div class="text-[16px] font-bold text-[#a7f3d0]">compareAndSetState(0, 1)</div>
      </div>

      <!-- CLH 双向链表调度轨道 -->
      <div class="flex flex-col justify-between rounded-2xl border border-white/15 bg-[#111c33] p-6">
        <div class="flex items-center justify-between">
          <span class="text-[22px] font-black text-[#38bdf8]">CLH SYNC TRACK · FIFO 双向等待队列</span>
          <span class="text-[15px] font-bold text-white/55">LockSupport.park() / unpark()</span>
        </div>

        <!-- SVG 轨道与双向指针节点 -->
        <svg class="h-[168px] w-full" viewBox="0 0 800 168" fill="none">
          <!-- 轨道底线 -->
          <line x1="20" y1="84" x2="780" y2="84" stroke="rgba(56,189,248,0.28)" stroke-width="6" stroke-dasharray="12 8" />

          <!-- Head (Owner) -->
          <rect x="20" y="34" width="152" height="100" rx="16" fill="#10b981" />
          <text x="96" y="76" text-anchor="middle" fill="#022c22" font-size="22" font-weight="900">HEAD</text>
          <text x="96" y="106" text-anchor="middle" fill="#064e3b" font-size="15" font-weight="800">Owner 运行中</text>

          <!-- 双向箭头 1 -->
          <text x="196" y="92" text-anchor="middle" fill="#34d399" font-size="26" font-weight="900">⇄</text>

          <!-- Node 1 -->
          <rect x="222" y="34" width="164" height="100" rx="16" fill="#1e293b" stroke="#38bdf8" stroke-width="3" />
          <text x="304" y="76" text-anchor="middle" fill="#ffffff" font-size="20" font-weight="900">Node 1</text>
          <text x="304" y="106" text-anchor="middle" fill="#7dd3fc" font-size="14" font-weight="700">SIGNAL (-1)</text>

          <!-- 双向箭头 2 -->
          <text x="410" y="92" text-anchor="middle" fill="#38bdf8" font-size="26" font-weight="900">⇄</text>

          <!-- Node 2 -->
          <rect x="436" y="34" width="164" height="100" rx="16" fill="#1e293b" stroke="#38bdf8" stroke-width="3" />
          <text x="518" y="76" text-anchor="middle" fill="#ffffff" font-size="20" font-weight="900">Node 2</text>
          <text x="518" y="106" text-anchor="middle" fill="#94a3b8" font-size="14" font-weight="700">park() 休眠</text>

          <!-- 双向箭头 3 -->
          <text x="624" y="92" text-anchor="middle" fill="#fbbf24" font-size="26" font-weight="900">⇄</text>

          <!-- Tail -->
          <rect x="648" y="34" width="134" height="100" rx="16" fill="#172033" stroke="#fbbf24" stroke-width="3" stroke-dasharray="7 5" />
          <text x="715" y="76" text-anchor="middle" fill="#fde68a" font-size="20" font-weight="900">TAIL</text>
          <text x="715" y="106" text-anchor="middle" fill="#fbbf24" font-size="14" font-weight="700">CAS 入队</text>
        </svg>

        <div class="text-[15px] text-white/65">释放锁时 Head 唤醒后继有效节点（从尾向前扫描跳过 CANCELLED 节点）</div>
      </div>
    </div>

    <!-- 下半区：4 路并发道岔分流面板（模板方法模式派生） -->
    <div class="grid grid-cols-4 gap-5 border-t border-white/15 pt-6">
      <div class="border-t-4 border-[#34d399] bg-white/[0.04] p-5">
        <div class="text-[13px] font-bold text-[#34d399]">EXCLUSIVE · 独占</div>
        <div class="mt-1 text-[23px] font-black">ReentrantLock</div>
        <div class="mt-2 text-[15px] text-white/70">state 记录重入次数，支持公平/非公平与多 Condition</div>
      </div>
      <div class="border-t-4 border-[#38bdf8] bg-white/[0.04] p-5">
        <div class="text-[13px] font-bold text-[#38bdf8]">SPLIT 16+16 BIT</div>
        <div class="mt-1 text-[23px] font-black">ReadWriteLock</div>
        <div class="mt-2 text-[15px] text-white/70">高 16 位读锁计数、低 16 位写锁，实现读读共享</div>
      </div>
      <div class="border-t-4 border-[#fbbf24] bg-white/[0.04] p-5">
        <div class="text-[13px] font-bold text-[#fbbf24]">SHARED · 倒计时</div>
        <div class="mt-1 text-[23px] font-black">CountDownLatch</div>
        <div class="mt-2 text-[15px] text-white/70">state 递减归零时一次性传播唤醒所有等待线程</div>
      </div>
      <div class="border-t-4 border-[#a78bfa] bg-white/[0.04] p-5">
        <div class="text-[13px] font-bold text-[#a78bfa]">SHARED · 限流器</div>
        <div class="mt-1 text-[23px] font-black">Semaphore</div>
        <div class="mt-2 text-[15px] text-white/70">state 充当许可池，精准控制并发访问资源上限</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 卡片 12：工业铁路调度盘风格 AQS 同步队列视图
</script>
