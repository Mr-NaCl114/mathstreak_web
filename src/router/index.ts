import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { installGuards } from '@/router/guards'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    /** 要求已登录（非游客） */
    requiresAuth?: boolean
    /** 进入该路由所需的页面标识，与后端下发的 pages[].pageKey 对应 */
    pageKey?: string
    /** 容器页：自身或任意子页面可见即可进入，如 settings */
    pagePrefix?: string
  }
}

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/play' },
  {
    path: '/play',
    name: 'play',
    component: () => import('@/views/PlayView.vue'),
    meta: { title: '答题', pageKey: 'play' },
  },
  {
    path: '/ai',
    name: 'ai-chat',
    component: () => import('@/views/AiChatView.vue'),
    meta: { title: 'AI 对话', requiresAuth: true },
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('@/views/SettingsView.vue'),
    meta: { title: '设置', pagePrefix: 'settings' },
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { title: '登录' },
  },
  {
    path: '/403',
    name: 'forbidden',
    component: () => import('@/views/ForbiddenView.vue'),
    meta: { title: '无权访问' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: '页面不存在' },
  },
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

installGuards(router)
