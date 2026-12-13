<template>
  <!-- 卡片 03：暖纸建筑蓝图风格 — 同心层级委派塔 + 地铁轨道式 5 阶段生命周期 -->
  <div class="relative flex h-full w-full bg-[#f5f1e8] font-mono text-[#1c1917]">
    <!-- 左侧：同心嵌套层级沙箱图（无常规盒子堆叠） -->
    <div class="relative flex w-[610px] shrink-0 flex-col justify-between border-r-2 border-dashed border-[#1c1917]/20 p-8">
      <div>
        <div class="text-[15px] font-extrabold tracking-[0.14em] text-[#0f766e]">PARENT DELEGATION · SANDBOX MODEL</div>
        <div class="mt-1 text-[34px] font-black tracking-tight">双亲委派沙箱金字塔</div>
      </div>

      <!-- 同心嵌套层级视觉 -->
      <div class="relative my-2 flex flex-1 items-center justify-center">
        <!-- 最外层：AppClassLoader -->
        <div class="flex h-[420px] w-[520px] flex-col items-center justify-start rounded-[34px] border-[2.5px] border-[#1c1917]/30 bg-white/80 pt-5 shadow-sm">
          <div class="text-[18px] font-black text-[#1c1917]">Application ClassLoader · 业务 ClassPath</div>
          <!-- 中层：PlatformClassLoader -->
          <div class="mt-4 flex h-[310px] w-[420px] flex-col items-center justify-start rounded-[28px] border-[2.5px] border-[#0f766e] bg-[#ccfbf1]/55 pt-5">
            <div class="text-[18px] font-black text-[#0f766e]">Platform ClassLoader · JDK 扩展模块</div>
            <!-- 核心层：BootstrapClassLoader -->
            <div class="mt-5 flex h-[190px] w-[300px] flex-col items-center justify-center rounded-[22px] bg-[#1c1917] px-5 text-center text-white shadow-lg">
              <span class="rounded-full bg-[#34d399] px-3 py-0.5 text-[13px] font-black text-[#1c1917]">C++ CORE</span>
              <div class="mt-2 text-[24px] font-black">Bootstrap</div>
              <div class="mt-1 text-[15px] text-white/75">java.lang.* / java.base</div>
              <div class="mt-2 text-[14px] font-bold text-[#34d399]">核心类唯一性 · 防止伪造 String</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 底部红色虚线破壁注记 -->
      <div class="flex items-center justify-between border-t-2 border-dashed border-[#b45309]/40 pt-3 text-[16px] font-bold text-[#9a3412]">
        <span>⚡ 打破双亲委派特例</span>
        <span>JDBC SPI (TCCL) · Tomcat WebApp 隔离</span>
      </div>
    </div>

    <!-- 右侧：纵向地铁轨道 5 阶段加载链路 -->
    <div class="flex flex-1 flex-col justify-between p-9">
      <div class="flex items-baseline justify-between">
        <span class="text-[28px] font-black">类加载 5 阶段流水线</span>
        <span class="text-[16px] font-bold text-[#0f766e]">METASPACE</span>
      </div>

      <div class="relative flex flex-1 flex-col justify-between py-4 pl-10">
        <!-- 贯通轨道竖线 -->
        <div class="absolute bottom-8 left-[15px] top-8 w-[4px] rounded-full bg-[#1c1917]/20"></div>

        <div class="relative flex items-start gap-5">
          <span class="absolute -left-[34px] top-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#1c1917] text-[14px] font-black text-white">1</span>
          <div>
            <div class="text-[22px] font-black">Loading 加载</div>
            <div class="text-[17px] text-[#57534e]">读取 .class 二进制流 → 元空间元数据 + 堆内 Class 对象</div>
          </div>
        </div>

        <div class="relative flex items-start gap-5">
          <span class="absolute -left-[34px] top-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#0f766e] text-[14px] font-black text-white">2</span>
          <div>
            <div class="text-[22px] font-black">Verification 验证</div>
            <div class="text-[17px] text-[#57534e]">魔数 <code class="rounded bg-[#1c1917]/10 px-1.5 font-bold">0xCAFEBABE</code> 与字节码语义安全校验</div>
          </div>
        </div>

        <div class="relative flex items-start gap-5">
          <span class="absolute -left-[34px] top-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#0f766e] text-[14px] font-black text-white">3</span>
          <div>
            <div class="text-[22px] font-black">Preparation 准备</div>
            <div class="text-[17px] text-[#57534e]">static 变量分配内存并赋零值（static final 常量直接赋值）</div>
          </div>
        </div>

        <div class="relative flex items-start gap-5">
          <span class="absolute -left-[34px] top-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#0f766e] text-[14px] font-black text-white">4</span>
          <div>
            <div class="text-[22px] font-black">Resolution 解析</div>
            <div class="text-[17px] text-[#57534e]">常量池符号引用转换为直接内存指针地址</div>
          </div>
        </div>

        <div class="relative flex items-start gap-5">
          <span class="absolute -left-[34px] top-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#10b981] text-[16px] font-black text-white shadow-[0_0_0_5px_rgba(16,185,129,0.22)]">✓</span>
          <div>
            <div class="text-[22px] font-black text-[#0f766e]">Initialization 初始化</div>
            <div class="text-[17px] font-bold text-[#1c1917]">线程安全加锁执行 &lt;clinit&gt; 静态赋值与代码块</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 卡片 03：暖纸建筑蓝图风格类加载与双亲委派视图
</script>
