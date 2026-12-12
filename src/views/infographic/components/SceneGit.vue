<template>
  <!-- 界面 01：Git 工程实现终端（1280x720 坐标系） -->
  <div class="flex h-full w-full flex-col bg-white font-mono">
    <!-- 终端顶部标题栏 -->
    <div class="flex h-[68px] shrink-0 items-center justify-between bg-[#1e1f22] px-8 text-[24px]">
      <!-- 窗口控制圆点 -->
      <div class="flex gap-3">
        <span class="h-4 w-4 rounded-full bg-white/35"></span>
        <span class="h-4 w-4 rounded-full bg-white/35"></span>
        <span class="h-4 w-4 rounded-full bg-white/35"></span>
      </div>
      <!-- 命令文本 -->
      <div class="font-semibold text-[#e4e4e7]">git log --graph --stat  src/anim.js</div>
      <!-- 代码增删统计 -->
      <div class="flex gap-4 font-bold">
        <span class="text-[#34d399]">+142</span>
        <span class="text-[#f87171]">-18</span>
      </div>
    </div>

    <!-- 终端主体：左侧分支图 + 右侧提交卡片 -->
    <div class="grid flex-1 grid-cols-[360px_1fr] gap-6 bg-white pb-[30px] pl-[22px] pr-[34px] pt-7">
      <!-- 左侧：Git 分支 SVG 图 -->
      <div class="h-full w-full">
        <svg class="block h-full w-full" viewBox="0 0 160 220" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="28" y1="24" x2="28" y2="196" stroke="#18181b" stroke-width="3" stroke-linecap="round" />
          <path d="M 28 74 C 70 74, 76 88, 76 110 C 76 132, 70 148, 28 148" stroke="#10b981" stroke-width="3" fill="none" stroke-linecap="round" />
          <circle cx="28" cy="196" r="11" fill="rgba(249, 115, 22, 0.16)" stroke="#f97316" stroke-width="2" />
          <circle cx="28" cy="24" r="6" fill="#18181b" />
          <circle cx="28" cy="74" r="5.5" fill="#18181b" />
          <circle cx="28" cy="148" r="5.5" fill="#18181b" />
          <circle cx="28" cy="196" r="5" fill="#18181b" />
          <circle cx="76" cy="110" r="5.5" fill="#10b981" stroke="#ffffff" stroke-width="2" />
          <text x="44" y="29" fill="#18181b" font-family="var(--font-mono)" font-size="11" font-weight="700">HEAD -&gt; main</text>
          <text x="88" y="114" fill="#10b981" font-family="var(--font-mono)" font-size="11" font-weight="700">feat/css</text>
          <text x="46" y="200" fill="#71717a" font-family="var(--font-mono)" font-size="11" font-weight="600">init spec</text>
        </svg>
      </div>

      <!-- 右侧：Commit 记录列表 -->
      <div class="flex flex-col justify-between gap-4">
        <div
          v-for="commit in GIT_COMMITS"
          :key="commit.id"
          class="flex flex-1 flex-col justify-center gap-1 rounded-2xl px-6 py-4"
          :class="
            commit.highlight
              ? 'border-[3px] border-[#222222] bg-[#faf6ee] shadow-[0_6px_18px_rgba(0,0,0,0.06)]'
              : 'border-2 border-[#e4e4e7] bg-[#fafafa]'
          "
        >
          <div
            class="text-[20px] font-bold"
            :class="commit.highlight ? 'text-ink-dark' : 'text-[#0d9488]'"
          >
            {{ commit.meta }}
          </div>
          <div class="text-[27px] font-extrabold text-ink-dark">
            <span v-if="commit.passed" class="mr-2 text-emeraldBrand-bright">✓</span>{{ commit.message }}
          </div>
          <div class="text-[19px] text-ink-muted">{{ commit.sub }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { GIT_COMMITS } from '@/constants/infographic'
</script>
