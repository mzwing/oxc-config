import type { TempDir } from '../helpers.ts'
import fs from 'node:fs/promises'
import path from 'node:path'
import { x } from 'tinyexec'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createTempDir } from '../helpers.ts'

interface OxlintDiagnostic {
  code: string
  severity: string
}

interface OxlintReport {
  diagnostics: OxlintDiagnostic[]
}

const formatInputRoot = path.resolve('fixtures/format/input')
const lintInputRoot = path.resolve('fixtures/lint')
let directory: TempDir
let runtimePath: string

beforeAll(async () => {
  directory = await createTempDir('oxlint-fixtures')
  runtimePath = directory.path
  await Promise.all([
    fs.writeFile(
      path.join(runtimePath, 'oxlint.config.mjs'),
      "import oxlint from '../../dist/index.mjs'\nexport default oxlint()\n",
    ),
    fs.writeFile(
      path.join(runtimePath, 'oxlint.react.config.mjs'),
      "import oxlint from '../../dist/index.mjs'\nexport default oxlint({ react: true })\n",
    ),
    fs.writeFile(
      path.join(runtimePath, 'oxlint.typescript.config.mjs'),
      "import oxlint from '../../dist/index.mjs'\nexport default oxlint({ jsPlugins: false, typescript: true })\n",
    ),
    fs.writeFile(
      path.join(runtimePath, 'oxlint.angular.config.mjs'),
      "import oxlint from '../../dist/index.mjs'\nexport default oxlint({ angular: true })\n",
    ),
    fs.writeFile(
      path.join(runtimePath, 'oxlint.vue.config.mjs'),
      "import oxlint from '../../dist/index.mjs'\nexport default oxlint({ vue: true })\n",
    ),
    fs.writeFile(
      path.join(runtimePath, 'oxlint.astro.config.mjs'),
      "import oxlint from '../../dist/index.mjs'\nexport default oxlint({ astro: true })\n",
    ),
    fs.writeFile(
      path.join(runtimePath, 'oxlint.a11y.config.mjs'),
      "import oxlint from '../../dist/index.mjs'\nexport default oxlint({ jsx: { a11y: true }, react: true })\n",
    ),
    fs.writeFile(
      path.join(runtimePath, 'oxlint.a11y-disabled.config.mjs'),
      "import oxlint from '../../dist/index.mjs'\nexport default oxlint({ jsx: { a11y: false }, react: true })\n",
    ),
    fs.writeFile(
      path.join(runtimePath, 'oxlint.a11y-override.config.mjs'),
      "import oxlint from '../../dist/index.mjs'\nexport default oxlint({ jsx: { a11y: { overrides: { 'jsx-a11y/anchor-is-valid': 'off' } } }, react: true })\n",
    ),
  ])
})

afterAll(async () => {
  await directory.remove()
})

async function lintFixture(
  filePath: string,
  configName: string,
  extraArguments: string[] = [],
): Promise<OxlintDiagnostic[]> {
  const result = await x('oxlint', [
    '--format',
    'json',
    '--config',
    path.join(runtimePath, configName),
    ...extraArguments,
    filePath,
  ])
  const report = JSON.parse(result.stdout) as OxlintReport
  return report.diagnostics
}

function expectDiagnostic(diagnostics: OxlintDiagnostic[], code: string, severity: OxlintDiagnostic['severity']): void {
  expect(diagnostics).toEqual(expect.arrayContaining([expect.objectContaining({ code, severity })]))
}

function a11yDiagnostics(diagnostics: OxlintDiagnostic[]): OxlintDiagnostic[] {
  return diagnostics.filter(diagnostic => diagnostic.code.startsWith('jsx-a11y('))
}

describe('oxlint JSX accessibility fixtures', () => {
  it('reports invalid anchor targets when enabled', async () => {
    const diagnostics = a11yDiagnostics(
      await lintFixture(path.join(lintInputRoot, 'jsx-a11y/invalid.jsx'), 'oxlint.a11y.config.mjs'),
    )

    expectDiagnostic(diagnostics, 'jsx-a11y(anchor-is-valid)', 'error')
  })

  it('does not report accessibility diagnostics when disabled', async () => {
    const diagnostics = a11yDiagnostics(
      await lintFixture(path.join(lintInputRoot, 'jsx-a11y/invalid.jsx'), 'oxlint.a11y-disabled.config.mjs'),
    )

    expect(diagnostics).toEqual([])
  })

  it('respects an accessibility rule override', async () => {
    const diagnostics = a11yDiagnostics(
      await lintFixture(path.join(lintInputRoot, 'jsx-a11y/invalid.jsx'), 'oxlint.a11y-override.config.mjs'),
    )

    expect(diagnostics.map(diagnostic => diagnostic.code)).not.toContain('jsx-a11y(anchor-is-valid)')
  })

  it('accepts the valid accessibility sample', async () => {
    const diagnostics = a11yDiagnostics(
      await lintFixture(path.join(lintInputRoot, 'jsx-a11y/valid.jsx'), 'oxlint.a11y.config.mjs'),
    )

    expect(diagnostics).toEqual([])
  })
})

describe('oxlint language fixtures', () => {
  it('checks JavaScript with the default rules', async () => {
    const diagnostics = await lintFixture(path.join(formatInputRoot, 'javascript.js'), 'oxlint.config.mjs')

    expectDiagnostic(diagnostics, 'eslint(no-var)', 'error')
  })

  it('checks JSX with the React rules', async () => {
    const diagnostics = await lintFixture(path.join(lintInputRoot, 'react/invalid.jsx'), 'oxlint.react.config.mjs')

    expectDiagnostic(diagnostics, 'react(no-unknown-property)', 'error')
  })

  it('checks TypeScript with its native rules', async () => {
    const diagnostics = await lintFixture(path.join(formatInputRoot, 'typescript.ts'), 'oxlint.typescript.config.mjs', [
      '--tsconfig',
      path.join(formatInputRoot, 'tsconfig.json'),
    ])

    expectDiagnostic(diagnostics, 'eslint(no-var)', 'error')
    expectDiagnostic(diagnostics, 'typescript(no-explicit-any)', 'warning')
  })

  it('lets TypeScript handle React DOM properties in TSX', async () => {
    const diagnostics = await lintFixture(path.join(formatInputRoot, 'tsx.tsx'), 'oxlint.react.config.mjs')

    expect(diagnostics.map(diagnostic => diagnostic.code)).not.toContain('react(no-unknown-property)')
  })

  it('checks Angular with its external plugin', async () => {
    const diagnostics = await lintFixture(
      path.join(lintInputRoot, 'angular/invalid.component.ts'),
      'oxlint.angular.config.mjs',
    )

    expectDiagnostic(diagnostics, 'angular(no-empty-lifecycle-method)', 'error')
  })

  it('checks Vue with its native rules', async () => {
    const diagnostics = await lintFixture(path.join(formatInputRoot, 'vue.vue'), 'oxlint.vue.config.mjs')

    expectDiagnostic(diagnostics, 'vue(prefer-import-from-vue)', 'error')
  })

  it('checks Astro frontmatter and scripts while allowing top-level await', async () => {
    const diagnostics = await lintFixture(path.join(lintInputRoot, 'astro/invalid.astro'), 'oxlint.astro.config.mjs')

    expectDiagnostic(diagnostics, 'eslint(no-var)', 'error')
    expect(diagnostics.map(diagnostic => diagnostic.code)).not.toContain('antfu(no-top-level-await)')
  })
})
