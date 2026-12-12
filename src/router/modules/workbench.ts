import type { RouteRecordRaw } from 'vue-router'
import { WORKBENCH_ROUTE_PREFIX } from '@/constants/infographic'

const workbenchRoutes: RouteRecordRaw[] = [
  {
    path: WORKBENCH_ROUTE_PREFIX,
    component: () => import('@/views/layouts/WorkbenchLayout.vue'),
    redirect: `${WORKBENCH_ROUTE_PREFIX}/infographic`,
    children: [
      {
        path: 'infographic',
        name: 'WorkbenchInfographic',
        component: () => import('@/views/infographic/index.vue'),
        meta: {
          title: '工程实现 VS 主动理解 · 3D 透视信息图'
        }
      }
    ]
  }
]

export default workbenchRoutes
