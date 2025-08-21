// 从Node.js的url模块导入fileURLToPath和URL工具
// fileURLToPath用于将文件URL转换为文件路径
// URL用于创建和解析URL对象
import { fileURLToPath, URL } from 'node:url'

// 从vite导入defineConfig方法，用于定义Vite配置
import { defineConfig } from 'vite'
// 导入Vite的Vue插件，用于支持Vue单文件组件
import vue from '@vitejs/plugin-vue'
// 导入Vue开发者工具插件，用于开发调试
import vueDevTools from 'vite-plugin-vue-devtools'

// Vite配置导出，参考文档：https://vite.dev/config/
export default defineConfig({
  // 插件配置
  plugins: [
    vue(), // 使用Vue插件
    vueDevTools(), // 使用Vue开发者工具插件
  ],

  // 路径解析配置
  resolve: {
    // 路径别名配置
    alias: {
      // 设置@别名指向项目根目录下的src目录
      // fileURLToPath将URL转换为文件系统路径
      // new URL('./src', import.meta.url)创建指向src目录的URL
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },

  // 开发服务器配置
  server: {
    port: 8888, // 设置开发服务器端口为8888
    open: true, // 启动时自动打开浏览器

    // 代理配置
    proxy: {
      // 配置/api前缀的请求代理
      '/api': {
        target: 'http://localhost:80', // 代理目标地址
        changeOrigin: true, // 改变请求头中的origin为目标地址
        // 路径重写函数，移除请求路径中的/api前缀
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }
})