import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    proxy: {
      // 后端统一入口：网关 10101，前端不直接访问各微服务
      '/api': { target: 'http://127.0.0.1:10101', changeOrigin: true },
      '/ws': { target: 'ws://127.0.0.1:10101', ws: true },
    },
  },
})
