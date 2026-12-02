import type { ExternalPluginEntry } from 'oxlint'
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const jsPluginPackages = {
  angular: '@angular-eslint/eslint-plugin',
  antfu: 'eslint-plugin-antfu',
  command: 'eslint-plugin-command',
  e18e: '@e18e/eslint-plugin',
  'erasable-syntax-only': 'eslint-plugin-erasable-syntax-only',
  'eslint-comments': '@eslint-community/eslint-plugin-eslint-comments',
  'jsdoc-extra': 'eslint-plugin-jsdoc',
  'node-extra': 'eslint-plugin-n',
  'react-x': '@eslint-react/eslint-plugin',
  regexp: 'eslint-plugin-regexp',
  slop: 'eslint-plugin-slop',
  solid: 'eslint-plugin-solid',
  sonarjs: 'eslint-plugin-sonarjs',
  'unicorn-js': 'eslint-plugin-unicorn',
  unocss: '@unocss/eslint-plugin',
} as const

export type JsPluginName = keyof typeof jsPluginPackages

const isTypeScriptSource = path.extname(fileURLToPath(import.meta.url)) === '.ts'

export function resolvePlugin(name: JsPluginName): ExternalPluginEntry {
  return {
    name,
    // Built chunks sit at dist/ root beside dist/js-plugins
    specifier: isTypeScriptSource
      ? import.meta.resolve(jsPluginPackages[name])
      : fileURLToPath(new URL(`./js-plugins/${name}.mjs`, import.meta.url)),
  }
}

export function optionObject<T extends object>(value: boolean | T | undefined, enabledByDefault: boolean): T | false {
  if (value === false || (value === undefined && !enabledByDefault)) return false
  return typeof value === 'object' ? value : ({} as T)
}

export function requireJsPlugins(useJsPlugins: boolean, subject: string): void {
  if (!useJsPlugins) throw new Error(`[@mzwing/oxc-config] ${subject} requires JS plugins.`)
}

export function isPackageInstalled(packageName: string): boolean {
  let directory = path.resolve(process.cwd())
  const root = path.parse(directory).root
  while (true) {
    if (fs.existsSync(path.join(directory, 'node_modules', packageName, 'package.json'))) return true
    if (directory === root) return false
    directory = path.dirname(directory)
  }
}

export function isInEditorEnvironment(): boolean {
  const hasEnvironmentVariable = (name: string): boolean => {
    const value = process.env[name]
    return value !== undefined && value !== ''
  }
  if (
    hasEnvironmentVariable('CI') ||
    hasEnvironmentVariable('GIT_PARAMS') ||
    hasEnvironmentVariable('VSCODE_GIT_COMMAND')
  ) {
    return false
  }
  if (process.env.npm_lifecycle_script?.startsWith('lint-staged')) return false
  return (
    hasEnvironmentVariable('VSCODE_PID') ||
    hasEnvironmentVariable('VSCODE_CWD') ||
    hasEnvironmentVariable('JETBRAINS_IDE') ||
    hasEnvironmentVariable('VIM') ||
    hasEnvironmentVariable('NVIM') ||
    (hasEnvironmentVariable('ZED_ENVIRONMENT') && !hasEnvironmentVariable('ZED_TERM'))
  )
}

export function withSeverity(rule: unknown, severity: 'error' | 'warn'): unknown {
  if (!Array.isArray(rule)) return severity
  const ruleOptions = rule as unknown[]
  return [severity, ...ruleOptions.slice(1)]
}
