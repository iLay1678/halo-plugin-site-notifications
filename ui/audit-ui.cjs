const { readdirSync, readFileSync } = require('node:fs')
const { join } = require('node:path')
const postcss = require('postcss')

const output = 'build/dist'
const prefix = 'halo-plugin-site-notifications'
const layer = 'halo-plugins.' + prefix
const files = readdirSync(output, { recursive: true }).map((name) => join(output, name))
const manifest = JSON.parse(readFileSync(join(output, 'ui-plugin.json'), 'utf8'))
if (manifest.format !== 'esm') throw Error('UI output must be ESM')

function isolated(node) {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (
      parent.type === 'atrule' &&
      parent.name === 'layer' &&
      (parent.params === layer || parent.params.startsWith(layer + '.'))
    )
      return true
  }
  return false
}
for (const file of files) {
  if (file.endsWith('.js') && /(?:^|[^\w$])require\s*\(/.test(readFileSync(file, 'utf8')))
    throw Error('Unresolved require() in ' + file)
  if (!file.endsWith('.css')) continue
  const root = postcss.parse(readFileSync(file, 'utf8'))
  root.walkAtRules((node) => {
    if (node.name === 'layer' && node.params !== layer && !node.params.startsWith(layer + '.'))
      throw Error('Unexpected CSS layer: ' + node.params)
    if (node.name === 'import' && !node.params.includes('layer(' + layer))
      throw Error('Unisolated CSS import: ' + node.params)
    if (['property', 'keyframes'].includes(node.name) && !node.params.includes(prefix + '-'))
      throw Error('Unprefixed global registration: ' + node.params)
    if (node.name === 'font-face') throw Error('Unexpected font registration')
  })
  root.walkRules((rule) => {
    if (!isolated(rule)) throw Error('Unlayered CSS rule: ' + rule.selector)
    if (/(^|,\s*)(:root\b|html\b|body\b|\*(?=$|[\s:>]))/.test(rule.selector))
      throw Error('Global CSS rule: ' + rule.selector)
  })
  root.walkDecls((node) => {
    if (/^--(?:ui-|spacing(?:$|-)|font-|default-|color-|text-|radius-|shadow-|tw-)/.test(node.prop))
      throw Error('Host/global variable override: ' + node.prop)
  })
}
console.log(
  'Halo UI audit passed: ESM, layered CSS, plugin-prefixed properties, no host overrides.',
)
