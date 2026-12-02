import type { FrameworkOption, MigrationOptions, PackageJson } from './types.ts'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { installPackage } from '@antfu/install-pkg'
import * as p from '@clack/prompts'
import c from 'ansis'
import { updateConfigFiles } from './stages/update-config-files.ts'
import { getDependencyVersions, updatePackageJson } from './stages/update-package-json.ts'
import { updateVscodeSettings } from './stages/update-vscode-settings.ts'
import { detectFrameworks, detectTypescript, hasUncommittedChanges, normalizeFrameworks } from './utils.ts'

const frameworkOptions: { label: string; value: FrameworkOption }[] = [
  { label: c.green('Vue'), value: 'vue' },
  { label: c.cyan('React'), value: 'react' },
  { label: c.blue('Next.js'), value: 'nextjs' },
  { label: c.red('Svelte'), value: 'svelte' },
  { label: c.magenta('Astro'), value: 'astro' },
  { label: c.yellow('Solid'), value: 'solid' },
  { label: c.red('Angular'), value: 'angular' },
  { label: c.cyan('UnoCSS'), value: 'unocss' },
]

async function promptOrCancel<T>(prompt: Promise<T>): Promise<Exclude<T, symbol> | undefined> {
  const value = await prompt
  if (!p.isCancel(value)) return value as Exclude<T, symbol>

  p.cancel('Operation cancelled.')

  return undefined
}

export interface CliRunOptions {
  frameworks?: string[]
  install?: boolean
  typescript?: boolean
  updateVscodeSettings?: boolean
  yes?: boolean
}

async function promptMigrationOptions(cwd: string, defaults: MigrationOptions): Promise<MigrationOptions | undefined> {
  if (hasUncommittedChanges(cwd)) {
    const confirmed = await p.confirm({
      initialValue: false,
      message: 'There are uncommitted changes. Continue with the Oxc migration?',
    })
    if (confirmed !== true) {
      p.cancel('Operation cancelled.')
      return
    }
  }

  const frameworks = await promptOrCancel(
    p.multiselect<FrameworkOption>({
      initialValues: defaults.frameworks,
      message: 'Select project integrations:',
      options: frameworkOptions,
      required: false,
    }),
  )
  if (frameworks === undefined) return

  const typescript = await promptOrCancel(
    p.confirm({
      initialValue: defaults.typescript,
      message: 'Enable TypeScript and type-aware linting with oxlint-tsgolint?',
    }),
  )
  if (typescript === undefined) return

  const updateSettings = await promptOrCancel(
    p.confirm({
      initialValue: defaults.updateVscodeSettings,
      message: 'Update VS Code settings for Oxlint and Oxfmt?',
    }),
  )
  if (updateSettings === undefined) return

  return { frameworks: normalizeFrameworks(frameworks), typescript, updateVscodeSettings: updateSettings }
}

export async function run(options: CliRunOptions = {}): Promise<void> {
  const cwd = process.cwd()
  const packagePath = path.join(cwd, 'package.json')
  if (!fs.existsSync(packagePath)) throw new Error('No package.json found in the current directory.')

  const existingTargets = ['oxlint.config.ts', 'oxfmt.config.ts'].filter(file => fs.existsSync(path.join(cwd, file)))
  if (existingTargets.length > 0)
    throw new Error(`Refusing to overwrite existing config: ${existingTargets.join(', ')}`)

  const pkg = JSON.parse(await fsp.readFile(packagePath, 'utf8')) as PackageJson
  const detectedFrameworks = detectFrameworks(pkg, cwd)
  const detectedTypescript = detectTypescript(pkg, cwd)
  const requestedFrameworks =
    options.frameworks !== undefined && options.frameworks.length > 0
      ? normalizeFrameworks(options.frameworks)
      : detectedFrameworks
  const requestedTypescript = options.typescript ?? detectedTypescript

  let migrationOptions: MigrationOptions = {
    frameworks: requestedFrameworks,
    typescript: requestedTypescript,
    updateVscodeSettings: options.updateVscodeSettings ?? true,
  }

  if (options.yes !== true) {
    const prompted = await promptMigrationOptions(cwd, migrationOptions)
    if (prompted === undefined) return
    migrationOptions = prompted
  }

  await updateConfigFiles(migrationOptions)
  await updatePackageJson(migrationOptions)
  await updateVscodeSettings(migrationOptions)

  if (options.install !== false) {
    const dependencies = getDependencyVersions(migrationOptions)
    const packages = Object.entries(dependencies).map(([name, version]) => `${name}@${version}`)
    p.log.step(c.cyan('Installing Oxc dependencies'))
    await installPackage(packages, { dev: true })
  }

  p.log.success(c.green('Oxc setup completed'))
  p.outro(`Run ${c.blue('pnpm lint')} and ${c.blue('pnpm format:check')} to verify the migration.\n`)
}
