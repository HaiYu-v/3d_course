import { createRouter, createMemoryHistory, type RouteRecordRaw } from 'vue-router'
import { WORKBENCH_ROUTE_PREFIX } from '@/constants/infographic'
import WorkbenchLayout from '@/views/layouts/WorkbenchLayout.vue'
import InfographicView from '@/views/infographic/index.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: `${WORKBENCH_ROUTE_PREFIX}/infographic`
  },
  {
    path: WORKBENCH_ROUTE_PREFIX,
    component: WorkbenchLayout,
    redirect: `${WORKBENCH_ROUTE_PREFIX}/infographic`,
    children: [
      {
        path: 'infographic',
        name: 'WorkbenchInfographic',
        component: InfographicView,
        meta: {
          title: '工程实现 VS 主动理解 · 3D 透视信息图'
        }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: `${WORKBENCH_ROUTE_PREFIX}/infographic`
  }
]

const router = createRouter({
  history: createMemoryHistory(),
  routes
})

export default router
