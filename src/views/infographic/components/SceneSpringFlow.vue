<template>
  <!-- 卡片 13：OpenTelemetry / Grafana 分布式链路追踪瀑布火焰图（APM 生产实录风格） -->
  <div class="flex h-full w-full flex-col bg-[#0d1117] font-mono text-[#e6edf3]">
    <!-- APM 顶部 Trace 摘要栏 -->
    <div class="flex h-[68px] shrink-0 items-center justify-between border-b border-white/10 bg-[#161b22] px-7">
      <div class="flex items-center gap-4">
        <span class="rounded bg-[#10b981] px-3 py-1 text-[16px] font-black text-[#042f2e]">POST 200</span>
        <span class="text-[22px] font-black text-white">/api/v1/orders/create</span>
        <span class="text-[16px] text-white/45">trace_id: 9f4c8a21e7</span>
      </div>
      <div class="flex items-center gap-6 text-[16px] font-bold">
        <span>SPANS: <b class="text-[#38bdf8]">7</b></span>
        <span>CACHE HIT: <b class="text-[#34d399]">98.6%</b></span>
        <span>DURATION: <b class="text-[#fbbf24]">3.40 ms</b></span>
      </div>
    </div>

    <!-- 毫秒时间标尺 -->
    <div class="grid grid-cols-[360px_1fr] border-b border-white/10 bg-[#11161d] px-7 py-2.5 text-[14px] font-bold text-white/45">
      <span>SERVICE &amp; OPERATION SPAN</span>
      <div class="flex justify-between">
        <span>0.0 ms</span>
        <span>0.85 ms</span>
        <span>1.70 ms</span>
        <span>2.55 ms</span>
        <span>3.40 ms</span>
      </div>
    </div>

    <!-- 主体：7 条真实错落分布的 Span 甘特火焰条 -->
    <div class="flex flex-1 flex-col justify-between px-7 py-5">
      <div
        v-for="span in spans"
        :key="span.name"
        class="grid grid-cols-[360px_1fr] items-center gap-4 border-b border-white/[0.05] py-2"
      >
        <div class="truncate pr-3">
          <div class="text-[18px] font-extrabold text-white" :style="{ paddingLeft: `${span.depth * 16}px` }">
            <span class="mr-2 inline-block h-2.5 w-2.5 rounded-full" :style="{ background: span.color }"></span>
            {{ span.name }}
          </div>
          <div class="text-[13px] text-white/50" :style="{ paddingLeft: `${span.depth * 16 + 18}px` }">
            {{ span.detail }}
          </div>
        </div>

        <!-- 甘特瀑布进度槽 -->
        <div class="relative h-10 rounded bg-white/[0.03]">
          <div
            class="absolute top-1.5 flex h-7 items-center rounded px-3 text-[14px] font-black text-[#090d10]"
            :style="{
              left: `${span.left}%`,
              width: `${span.width}%`,
              background: span.color
            }"
          >
            {{ span.duration }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const spans = [
  {
    name: 'Tomcat · VirtualThread',
    detail: 'JDK 21 Loom Executor 零阻塞接入',
    depth: 0,
    left: 0,
    width: 100,
    duration: '3.40 ms',
    color: '#38bdf8'
  },
  {
    name: 'SecurityFilterChain',
    detail: 'JWT 验签 + Sentinel 限流放行',
    depth: 1,
    left: 3,
    width: 12,
    duration: '0.34 ms',
    color: '#a78bfa'
  },
  {
    name: 'DispatcherServlet',
    detail: 'HandlerMapping → 参数校验路由',
    depth: 1,
    left: 15,
    width: 11,
    duration: '0.36 ms',
    color: '#60a5fa'
  },
  {
    name: 'CGLIB @Transactional',
    detail: 'AOP 事务切面织入与提交边界',
    depth: 1,
    left: 26,
    width: 66,
    duration: '2.28 ms',
    color: '#34d399'
  },
  {
    name: 'Caffeine + Redis L2',
    detail: '多级缓存预检 · 命中率 98.6%',
    depth: 2,
    left: 29,
    width: 14,
    duration: '0.42 ms',
    color: '#fbbf24'
  },
  {
    name: 'HikariCP → MySQL',
    detail: 'FastList 0.08ms 取连接 + 落盘',
    depth: 2,
    left: 44,
    width: 44,
    duration: '1.52 ms',
    color: '#10b981'
  },
  {
    name: 'Micrometer + Commit',
    detail: '事务提交 + 指标异步上报',
    depth: 1,
    left: 91,
    width: 9,
    duration: '0.30 ms',
    color: '#f472b6'
  }
]
</script>
