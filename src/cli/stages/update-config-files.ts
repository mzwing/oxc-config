import type { MigrationOptions } from '../types.ts'
import fsp from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import * as p from '@clack/prompts'
import c from 'ansis'
import parse from 'parse-gitignore'

const legacyConfigName = /eslint|prettier/i

async function readIgnorePatterns(filePath: string): Promise<string[]> {
  let content: string
  try {
    content = await fsp.readFile(filePath, 'utf8')
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return []
    throw error
  }
  const patterns: string[] = []

  for (const glob of parse(content).globs()) {
    if (glob.type === 'ignore') patterns.push(...glob.patterns)
    else if (glob.type === 'unignore') patterns.push(...glob.patterns.map((pattern: string) => `!${pattern}`))
  }

  return patterns
}

function renderOptions(entries: [string, unknown][]): string {
  if (!entries.length) return ''

  return `${entries.map(([key, value]) => `  ${key}: ${JSON.stringify(value)},`).join('\n')}\n`
}

function renderFactory(name: 'oxfmt' | 'oxlint', entries: [string, unknown][]): string {
  return entries.length ? `${name}({\n${renderOptions(entries)}})` : `${name}()`
}

export async function updateConfigFiles(options: MigrationOptions): Promise<void> {
  const cwd = process.cwd()
  const lintIgnorePath = path.join(cwd, '.eslintignore')
  const formatIgnorePath = path.join(cwd, '.prettierignore')
  const lintIgnores = await readIgnorePatterns(lintIgnorePath)
  const formatIgnores = await readIgnorePatterns(formatIgnorePath)

  const lintOptions: [string, unknown][] = options.frameworks
    .filter(framework => framework !== 'svelte')
    .map(framework => [framework, true])
  if (options.typescript) lintOptions.push(['typescript', true])
  if (lintIgnores.length) lintOptions.push(['ignores', lintIgnores])

  const formatOptions: [string, unknown][] = []
  if (options.frameworks.includes('astro')) formatOptions.push(['astro', true])
  if (options.frameworks.includes('svelte')) formatOptions.push(['svelte', true])
  if (formatIgnores.length) formatOptions.push(['ignores', formatIgnores])

  const lintConfig = `import oxlint from '@mzwing/oxc-config'\n\nexport default ${renderFactory('oxlint', lintOptions)}\n`
  const formatConfig = `import { oxfmt } from '@mzwing/oxc-config'\n\nexport default ${renderFactory('oxfmt', formatOptions)}\n`

  await Promise.all([
    fsp.writeFile(path.join(cwd, 'oxlint.config.ts'), lintConfig),
    fsp.writeFile(path.join(cwd, 'oxfmt.config.ts'), formatConfig),
  ])
  p.log.success(c.green('Created oxlint.config.ts and oxfmt.config.ts'))
  if (options.frameworks.includes('astro')) {
    p.note(
      'Oxlint checks Astro frontmatter and <script> blocks; run astro check for template diagnostics.',
      'Astro migration gap',
    )
  }

  const legacyFiles = (await fsp.readdir(cwd)).filter(file => legacyConfigName.test(file)).sort()

  if (legacyFiles.length)
    p.note(c.dim(legacyFiles.join(', ')), 'Review and remove legacy config files after verification')
}
