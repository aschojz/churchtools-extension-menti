import ui from '@nuxt/ui/vite'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'
import { isolateCss } from './scripts/isolate-css.js'
import { demoApi } from './scripts/demo-api.js'

export default defineConfig(({ mode, command, isPreview }) => {
  const env = loadEnv(mode, process.cwd())
  const key = env.VITE_KEY || 'menti'
  if (!/^[a-z][a-z0-9]*$/i.test(key)) throw Error('Ungültiger Extension-Key')
  const demo = command === 'serve' && !isPreview && !env.VITE_BASE_URL
  return {
    base: '/ccm/' + key + '/',
    define: { __DEMO__: JSON.stringify(demo) },
    css: { postcss: { plugins: [isolateCss()] } },
    plugins: [
      vue(),
      tailwindcss(),
      ui({
        colorMode: false,
        theme: { prefix: 'menti' },
        experimental: { componentDetection: true },
        icon: { clientBundle: { scan: true } },
      }),
      demo && demoApi(key),
    ],
    resolve: { dedupe: ['vue', '@tanstack/vue-query'] },
  }
})
