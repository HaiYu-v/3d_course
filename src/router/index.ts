import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { WORKBENCH_ROUTE_PREFIX } from '@/constants/infographic'
import workbenchRoutes from './modules/workbench'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: `${WORKBENCH_ROUTE_PREFIX}/infographic`
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: {
      title: '登录'
    }
  },
  ...workbenchRoutes,
  {
    path: '/:pathMatch(.*)*',
    redirect: `${WORKBENCH_ROUTE_PREFIX}/infographic`
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.afterEach((to) => {
  if (typeof to.meta?.title === 'string') {
    document.title = to.meta.title
  }
})

export default router
