<template>
  <!-- 登录页外层居中容器 -->
  <div class="flex h-screen w-screen items-center justify-center bg-floor p-6">
    <!-- Ant Design 卡片登录面板 -->
    <a-card class="w-full max-w-md rounded-2xl shadow-xl" :bordered="false">
      <!-- 登录标题区 -->
      <div class="mb-6 text-center">
        <h1 class="text-xl font-extrabold text-ink-dark">工作台登录</h1>
        <p class="mt-1 text-xs text-ink-muted">工程实现 VS 主动理解 · 3D 透视信息图</p>
      </div>

      <!-- 登录表单 -->
      <a-form layout="vertical" :model="formState" @finish="handleSubmit">
        <a-form-item label="账号" name="username">
          <a-input v-model:value="formState.username" placeholder="请输入账号" size="large" />
        </a-form-item>
        <a-form-item label="密码" name="password">
          <a-input-password v-model:value="formState.password" placeholder="请输入密码" size="large" />
        </a-form-item>
        <a-button type="primary" html-type="submit" block size="large">
          进入工作台
        </a-button>
      </a-form>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { WORKBENCH_ROUTE_PREFIX } from '@/constants/infographic'

const router = useRouter()

const formState = reactive({
  username: '',
  password: ''
})

function handleSubmit() {
  router.push(`${WORKBENCH_ROUTE_PREFIX}/infographic`)
}
</script>
