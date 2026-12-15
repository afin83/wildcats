import { globSync, readFileSync } from 'node:fs'

const files = ['index.html', ...globSync(
  '{src,packages/design-system,design-system-preview}/**/*.{css,html,js,jsx,ts,tsx}',
)].sort()

const stockFontSize = /(?<![\w-])text-(?:xs|sm|base|lg|xl|[2-9]xl)(?![\w-])/g
const violations = []

// Compare shared metrics, leaving families and weights to the role utilities.
const theme = readFileSync('packages/design-system/tailwind.css', 'utf8')
const tokens = readFileSync('packages/design-system/tokens.css', 'utf8')
const values = new Map(Array.from(
  (tokens + '\n' + theme).matchAll(/^\s*(--(?:text-)?ds-[\w-]+):\s*([^;]+);/gm),
  ([, name, value]) => [name, value.trim()],
))
const resolve = value => value.replace(/var\((--ds-[\w-]+)\)/g, (ref, name) => values.get(name) ?? ref)
const pairs = new Map()
for (const [name, size] of values) {
  if (!name.startsWith('--text-ds-') || name.includes('--', 2)) continue
  const height = values.get(name + '--line-height')
  if (!height) {
    violations.push(`${name} needs a matching line height`)
    continue
  }
  const pair = resolve(size) + '/' + resolve(height)
  if (pairs.has(pair)) violations.push(`${name} duplicates ${pairs.get(pair)} (${pair}). Reuse the existing size utility.`)
  pairs.set(pair, name)
}

for (const file of files) {
  const lines = readFileSync(file, 'utf8').split(/\r?\n/)
  for (const [index, line] of lines.entries()) {
    for (const match of line.matchAll(stockFontSize)) {
      violations.push(`${file}:${index + 1}: use a design-system font size instead of ${match[0]}`)
    }
  }
}

if (violations.length) {
  console.error(violations.join('\n'))
  process.exitCode = 1
} else {
  console.log('Design-system typography check passed.')
}
