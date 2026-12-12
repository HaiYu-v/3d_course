<template>
  <!-- Ant Design Vue 全局主题与中文语言配置 -->
  <a-config-provider :locale="zhCN" :theme="antdTheme">
    <!-- 路由视图容器 -->
    <router-view />
  </a-config-provider>
</template>

<script setup lang="ts">
import zhCN from 'ant-design-vue/es/locale/zh_CN'

const antdTheme = {
  token: {
    colorPrimary: '#12966d',
    borderRadius: 10
  }
}
</script>
