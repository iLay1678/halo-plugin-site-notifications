import { fileURLToPath, URL } from 'node:url'

import { viteConfig } from '@halo-dev/ui-plugin-bundler-kit/vite'
import Icons from 'unplugin-icons/vite'
import tailwindcss from '@tailwindcss/vite'
import { isolateTailwindProperties } from './css-layer-isolation.ts'

// For more info,
// please see https://github.com/halo-dev/halo/tree/main/ui/packages/ui-plugin-bundler-kit
export default viteConfig({
  vite: {
    plugins: [Icons({ compiler: 'vue3' }), tailwindcss()],
    css: { postcss: { plugins: [isolateTailwindProperties] } },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  },
})
