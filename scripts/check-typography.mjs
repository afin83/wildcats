import { globSync, readFileSync } from 'node:fs'

const files = ['index.html', ...globSync(
  '{src,packages/design-system,design-system-preview}/**/*.{css,html,js,jsx,ts,tsx}',
)].sort()

const stockFontSize = /(?<![\w-])text-(?:xs|sm|base|lg|xl|[2-9]xl)(?![\w-])/g
const violations = []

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
