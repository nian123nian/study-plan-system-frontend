import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import { fileURLToPath } from 'url'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      // package.json 里是 "type": "module"，这里不要用 __dirname（可能不存在/不稳定）
      '@': path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'src')
    }
  },
  server: {
    port: 3000,
    host: true,
    allowedHosts: [
      '4f1139e9.r10.vip.cpolar.cn'
    ],
    proxy: {
      '/api': {
        target: 'http://localhost:8082',
        changeOrigin: true
      }
    }
  }
})