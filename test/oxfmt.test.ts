import type { TempDir } from './helpers.ts'
import fs from 'node:fs/promises'
import path from 'node:path'
import { x } from 'tinyexec'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { oxfmt } from '../src/index.ts'
import { createTempDir } from './helpers.ts'

const formatInputRoot = path.resolve('fixtures/format/input')
const formatOutputRoot = path.resolve('fixtures/format/output')
let directory: TempDir
let runtimePath: string

const supportedFormatFixtures = [
  'angular-inline.component.ts',
  'angular.component.html',
  'angular.component.ts',
  'astro.astro',
  'css.css',
  'html.html',
  'javascript.js',
  'jsx.jsx',
  'markdown.md',
  'svelte.svelte',
  'toml.toml',
  'tsconfig.json',
  'tsx.tsx',
  'typescript.ts',
  'vue-ts.vue',
  'vue.vue',
] as const

const customFormatFixtures = ['javascript.js', 'jsx.jsx', 'typescript.ts', 'vue-ts.vue'] as const
const unsupportedFormatFixtures = ['svg.svg', 'xml.xml'] as const

beforeAll(async () => {
  directory = await createTempDir('oxfmt-fixtures')
  runtimePath = directory.path
  await Promise.all([
    fs.writeFile(
      path.join(runtimePath, 'oxfmt.config.mjs'),
      "import { oxfmt } from '../../dist/oxfmt.mjs'\nexport default oxfmt({ astro: true, svelte: true })\n",
    ),
    fs.writeFile(
      path.join(runtimePath, 'oxfmt.no-astro.config.mjs'),
      "import { oxfmt } from '../../dist/oxfmt.mjs'\nexport default oxfmt({ svelte: true })\n",
    ),
    fs.writeFile(
      path.join(runtimePath, 'oxfmt.custom.config.mjs'),
      "import { oxfmt } from '../../dist/oxfmt.mjs'\nexport default oxfmt({ singleQuote: false, svelte: true, useTabs: true })\n",
    ),
  ])
})

afterAll(async () => {
  await directory.remove()
})

async function formatFixture(name: string, configName: string): Promise<string> {
  const input = await fs.readFile(path.join(formatInputRoot, name), 'utf8')
  const result = await x(
    'oxfmt',
    ['--config', path.join(runtimePath, configName), '--stdin-filepath', path.join(runtimePath, name)],
    { stdin: input },
  )

  expect(result.exitCode, `${name}: ${result.stderr}`).toBe(0)
  return result.stdout
}

describe('oxfmt', () => {
  it('preserves the intentional Antfu-inspired defaults', () => {
    const config = oxfmt()

    expect(config).toMatchObject({
      arrowParens: 'avoid',
      jsxSingleQuote: false,
      printWidth: 120,
      proseWrap: 'preserve',
      semi: false,
      singleQuote: true,
      sortPackageJson: true,
      tabWidth: 2,
      trailingComma: 'all',
      useTabs: false,
    })
    expect(config.sortImports).toMatchObject({ newlinesBetween: false, sortSideEffects: false })
  })

  it('lets native options override defaults while extending ignores', () => {
    const config = oxfmt({
      ignores: ['generated'],
      printWidth: 88,
      singleQuote: false,
      sortImports: { order: 'desc' },
    })

    expect(config.printWidth).toBe(88)
    expect(config.singleQuote).toBe(false)
    expect(config.ignorePatterns).toContain('generated')
    expect(config.sortImports).toMatchObject({ order: 'desc', sortSideEffects: false })
  })

  it('supports functional ignores with replacement semantics', () => {
    const config = oxfmt({
      ignores: originals => {
        expect(originals).toContain('**/node_modules')
        return ['only-this']
      },
    })

    expect(config.ignorePatterns).toEqual(['only-this'])
  })

  it('rejects the native ignorePatterns input in favor of ignores', () => {
    expect(() => oxfmt({ ignorePatterns: ['generated'] } as never)).toThrow(
      'Unsupported `ignorePatterns` option. Use `ignores` instead.',
    )
  })
})

describe('oxfmt fixture corpus', () => {
  it.each(supportedFormatFixtures)('formats %s with the shared defaults', async name => {
    const actual = await formatFixture(name, 'oxfmt.config.mjs')
    const expected = await fs.readFile(path.join(formatOutputRoot, 'default', name), 'utf8')

    expect(actual).toBe(expected)
  })

  it.each(customFormatFixtures)('formats %s with tabs and double quotes', async name => {
    const actual = await formatFixture(name, 'oxfmt.custom.config.mjs')
    const expected = await fs.readFile(path.join(formatOutputRoot, 'tabs-double-quotes', name), 'utf8')

    expect(actual).toBe(expected)
  })

  it.each(unsupportedFormatFixtures)('reports %s as unsupported', async name => {
    const input = await fs.readFile(path.join(formatInputRoot, name), 'utf8')
    const result = await x(
      'oxfmt',
      ['--config', path.join(runtimePath, 'oxfmt.config.mjs'), '--stdin-filepath', path.join(runtimePath, name)],
      { stdin: input },
    )

    expect(result.exitCode).toBe(1)
    expect(result.stderr).toContain('Unsupported file type')
  })

  it('leaves astro.astro unformatted when the Astro option is not enabled', async () => {
    const input = await fs.readFile(path.join(formatInputRoot, 'astro.astro'), 'utf8')
    const actual = await formatFixture('astro.astro', 'oxfmt.no-astro.config.mjs')

    expect(actual).toBe(input)
  })
})
