import type { Plugin } from 'postcss'

const layer = 'halo-plugins.halo-plugin-site-notifications'
const prefix = '--halo-plugin-site-notifications-tw-'

/**
 * Tailwind's property registration and legacy browser fallback are not scoped
 * by utilities.css's layer(). Keep both private to the plugin.
 */
export const isolateTailwindProperties: Plugin = {
  postcssPlugin: 'site-notifications-isolate-tailwind-properties',
  Once(root) {
    root.walkAtRules('layer', (rule) => {
      if (rule.params !== 'properties') return
      rule.params = layer + '.properties'
      rule.walkRules((fallback) => {
        fallback.selector =
          ':where(.site-notifications-ui, .site-notifications-ui *, .site-notifications-ui::before, .site-notifications-ui::after, .site-notifications-ui *::before, .site-notifications-ui *::after)'
      })
    })
    root.walkAtRules('property', (rule) => {
      if (rule.params.startsWith('--tw-')) rule.params = prefix + rule.params.slice(5)
    })
    root.walkDecls((decl) => {
      if (decl.prop.startsWith('--tw-')) decl.prop = prefix + decl.prop.slice(5)
      decl.value = decl.value.replace(/--tw-([\w-]+)/g, prefix + '$1')
    })
  },
}
