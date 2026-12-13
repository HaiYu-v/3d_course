<template>
  <!-- 卡片 15：暖白工厂闭环图（左 SVG 三级缓存循环依赖闭环）+ 右红色生产告警工单 -->
  <div class="grid h-full w-full grid-cols-[1.06fr_0.94fr] bg-[#faf7f2] font-mono text-[#1c1917]">
    <!-- 左栏：SVG 三级缓存闭环流程图 -->
    <div class="flex flex-col justify-between border-r-2 border-dashed border-[#1c1917]/15 p-8">
      <div>
        <div class="text-[14px] font-extrabold tracking-[0.16em] text-[#0f766e]">SPRING IOC · 3-LEVEL CACHE CYCLE</div>
        <div class="mt-1 text-[30px] font-black">三级缓存破 Setter 循环依赖</div>
      </div>

      <!-- 循环闭环 SVG 拓扑 -->
      <svg class="h-[480px] w-full" viewBox="0 0 600 480" fill="none">
        <!-- 闭环大圆虚线轨道 -->
        <circle cx="300" cy="242" r="168" stroke="#0f766e" stroke-width="3" stroke-dasharray="10 8" opacity="0.45" />

        <!-- 顶部：L3 singletonFactories -->
        <rect x="132" y="24" width="336" height="96" rx="18" fill="#ffffff" stroke="#1c1917" stroke-width="3" />
        <text x="300" y="62" text-anchor="middle" fill="#0f766e" font-size="16" font-weight="900">L3 · singletonFactories</text>
        <text x="300" y="92" text-anchor="middle" fill="#1c1917" font-size="17" font-weight="800">ObjectFactory 延迟暴露工厂</text>

        <!-- 左下：L2 earlySingletonObjects -->
        <rect x="20" y="308" width="256" height="106" rx="18" fill="#d1fae5" stroke="#0f766e" stroke-width="3" />
        <text x="148" y="346" text-anchor="middle" fill="#065f46" font-size="16" font-weight="900">L2 · earlySingletonObjects</text>
        <text x="148" y="376" text-anchor="middle" fill="#1c1917" font-size="16" font-weight="800">半成品 / 早期 AOP 代理</text>

        <!-- 右下：L1 singletonObjects -->
        <rect x="324" y="308" width="256" height="106" rx="18" fill="#1c1917" />
        <text x="452" y="346" text-anchor="middle" fill="#34d399" font-size="16" font-weight="900">L1 · singletonObjects</text>
        <text x="452" y="376" text-anchor="middle" fill="#ffffff" font-size="16" font-weight="800">最终初始化成品 Bean 池</text>

        <!-- 中央环标：A <-> B -->
        <circle cx="300" cy="236" r="64" fill="#fef3c7" stroke="#b45309" stroke-width="3" />
        <text x="300" y="228" text-anchor="middle" fill="#92400e" font-size="22" font-weight="900">A ⇄ B</text>
        <text x="300" y="254" text-anchor="middle" fill="#b45309" font-size="13" font-weight="800">仅限 Setter</text>

        <!-- 底部注脚 -->
        <text x="300" y="458" text-anchor="middle" fill="#57534e" font-size="15" font-weight="800">构造器循环依赖无法解决 → 需加 @Lazy 延迟代理</text>
      </svg>
    </div>

    <!-- 右栏：4 张带红色印章的生产事故告警工单 -->
    <div class="flex flex-col justify-between bg-[#f3ede2] p-8">
      <div class="flex items-center justify-between">
        <span class="text-[28px] font-black text-[#b91c1c]">@Transactional 失效告警单</span>
        <span class="rounded border-2 border-[#b91c1c] px-2.5 py-0.5 text-[14px] font-black text-[#b91c1c]">4 INCIDENTS</span>
      </div>

      <div class="space-y-4">
        <div class="border-l-[6px] border-[#dc2626] bg-white px-5 py-4 shadow-sm">
          <div class="flex items-center justify-between text-[15px] font-black text-[#dc2626]">
            <span>#INC-01 · SELF-INVOCATION</span>
            <span>HIGH RISK</span>
          </div>
          <div class="mt-1 text-[21px] font-black">同类内部 this.save() 自调用</div>
          <div class="mt-0.5 text-[15px] text-[#57534e]">直接走目标对象而非 CGLIB 代理，事务切面完全未触发</div>
        </div>

        <div class="border-l-[6px] border-[#ea580c] bg-white px-5 py-4 shadow-sm">
          <div class="flex items-center justify-between text-[15px] font-black text-[#ea580c]">
            <span>#INC-02 · CHECKED EXCEPTION</span>
            <span>CONFIG</span>
          </div>
          <div class="mt-1 text-[21px] font-black">未配 rollbackFor = Exception.class</div>
          <div class="mt-0.5 text-[15px] text-[#57534e]">默认仅回滚 RuntimeException 与 Error，IOException 直接提交</div>
        </div>

        <div class="border-l-[6px] border-[#d97706] bg-white px-5 py-4 shadow-sm">
          <div class="flex items-center justify-between text-[15px] font-black text-[#d97706]">
            <span>#INC-03 · SWALLOWED / PRIVATE</span>
            <span>CODE SMELL</span>
          </div>
          <div class="mt-1 text-[21px] font-black">异常被 catch 吞掉或方法非 public</div>
          <div class="mt-0.5 text-[15px] text-[#57534e]">TransactionInterceptor 捕获不到异常信号则照常提交</div>
        </div>

        <div class="border-l-[6px] border-[#0f766e] bg-white px-5 py-4 shadow-sm">
          <div class="flex items-center justify-between text-[15px] font-black text-[#0f766e]">
            <span>#INC-04 · ASYNC THREADLOCAL</span>
            <span>CONCURRENCY</span>
          </div>
          <div class="mt-1 text-[21px] font-black">@Async 新线程脱离事务上下文</div>
          <div class="mt-0.5 text-[15px] text-[#57534e]">数据库连接绑定在当前 ThreadLocal，跨线程无法共享回滚</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 卡片 15：三级缓存闭环图 + 红色生产事故告警单
</script>
