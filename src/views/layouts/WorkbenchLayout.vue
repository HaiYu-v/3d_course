<template>
  <!-- 工作台全屏居中承载容器 -->
  <div class="flex h-screen w-screen select-none items-center justify-center overflow-hidden bg-outer">
    <!-- 子路由页面出口 -->
    <router-view />
  </div>
</template>

<script setup lang="ts">
// 工作台根布局：为 /workbench 路由前缀提供统一视口容器
</script>
