import { defineConfig } from 'vite'

// 开发服务器绑定 0.0.0.0，并允许预览域名 host，便于在线 LIVE PREVIEW
export default defineConfig({
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    allowedHosts: true,
  },
  preview: {
    host: true,
    allowedHosts: true,
  },
})
