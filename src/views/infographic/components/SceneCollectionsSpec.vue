<template>
  <!-- 卡片 07：瑞士平面海报式 50/50 双色对决版面（ArrayList vs CopyOnWriteArrayList） -->
  <div class="relative grid h-full w-full grid-cols-2 font-mono">
    <!-- 中央悬浮 VS 徽章 -->
    <div
      class="pointer-events-none absolute left-1/2 top-1/2 z-10 flex h-[92px] w-[92px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[5px] border-white bg-[#18181b] text-[30px] font-black italic text-[#34d399] shadow-2xl"
    >
      VS
    </div>

    <!-- 左半页：浅灰瑞士海报风格 ArrayList -->
    <div class="flex flex-col justify-between bg-[#f4f4f5] p-10 pr-14 text-[#18181b]">
      <div>
        <div class="text-[16px] font-extrabold tracking-[0.18em] text-[#71717a]">01 · SINGLE-THREAD KING</div>
        <div class="mt-2 text-[58px] font-black leading-none tracking-[-0.04em]">ArrayList</div>
        <div class="mt-3 text-[20px] font-bold text-[#3f3f46]">连续内存数组 · CPU 缓存行预取极速 O(1)</div>
      </div>

      <!-- 连续数组 1.5x 扩容图示 -->
      <div class="my-4">
        <div class="mb-2 text-[15px] font-bold text-[#52525b]">GROW FORMULA: oldCap + (oldCap &gt;&gt; 1) = 1.5x</div>
        <div class="grid grid-cols-10 gap-1.5">
          <div
            v-for="n in 10"
            :key="n"
            class="flex h-12 items-center justify-center rounded font-bold"
            :class="n <= 7 ? 'bg-[#18181b] text-white' : 'border-2 border-dashed border-[#a1a1aa] text-[#71717a]'"
          >
            {{ n - 1 }}
          </div>
        </div>
        <div class="mt-3 text-[16px] font-semibold text-[#52525b]">中间插入/删除触发 System.arraycopy → O(n)</div>
      </div>

      <!-- 红色警告印章：Fail-Fast -->
      <div class="flex items-center justify-between border-t-4 border-[#18181b] pt-5">
        <div>
          <div class="text-[22px] font-black text-[#dc2626]">FAIL-FAST 快速失败</div>
          <div class="text-[16px] font-bold text-[#52525b]">modCount != expectedModCount → 抛 CME</div>
        </div>
        <span class="rotate-[-6deg] border-4 border-[#dc2626] px-3 py-1 text-[16px] font-black text-[#dc2626]">NO REMOVE</span>
      </div>
    </div>

    <!-- 右半页：深祖母绿海报风格 CopyOnWriteArrayList -->
    <div class="flex flex-col justify-between bg-[#064e3b] p-10 pl-14 text-white">
      <div>
        <div class="text-[16px] font-extrabold tracking-[0.18em] text-[#6ee7b7]">02 · LOCK-FREE SNAPSHOT READ</div>
        <div class="mt-2 text-[46px] font-black leading-none tracking-[-0.04em]">CopyOnWrite</div>
        <div class="mt-3 text-[20px] font-bold text-[#a7f3d0]">读操作 0 锁开销 · 写时加锁拷贝新数组</div>
      </div>

      <!-- 双数组快照切换图示 -->
      <div class="my-4 space-y-3">
        <div class="flex items-center gap-3">
          <span class="w-24 text-[15px] font-bold text-[#6ee7b7]">READERS</span>
          <div class="flex flex-1 gap-1.5">
            <div v-for="n in 6" :key="`r-${n}`" class="flex h-11 flex-1 items-center justify-center rounded bg-white/15 text-[15px] font-bold">v1[{{ n - 1 }}]</div>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <span class="w-24 text-[15px] font-bold text-[#fbbf24]">WRITER 🔒</span>
          <div class="flex flex-1 gap-1.5">
            <div v-for="n in 7" :key="`w-${n}`" class="flex h-11 flex-1 items-center justify-center rounded bg-[#34d399] text-[15px] font-black text-[#022c22]">{{ n === 7 ? '+NEW' : `v2` }}</div>
          </div>
        </div>
        <div class="text-[15px] font-bold text-[#a7f3d0]">volatile array = newArray; // 原子切换引用，绝不抛 CME</div>
      </div>

      <!-- 适用与避坑底栏 -->
      <div class="border-t-4 border-[#34d399] pt-5">
        <div class="text-[20px] font-black text-[#fef08a]">适用：黑白名单 / 监听器 / 路由表</div>
        <div class="mt-1 text-[16px] text-white/80">避坑：大集合高频写会导致内存翻倍与频繁 Young GC</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 卡片 07：瑞士海报双色 50/50 对决视图
</script>
