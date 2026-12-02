import type { OptionsConfig } from '../types.ts'
import type { NativePlugin, OxlintContext, ReadonlyRuleMap } from './types.ts'
import type { DummyRuleMap, ExternalPluginEntry, OxlintConfig, OxlintOverride } from 'oxlint'
import path from 'node:path'
import process from 'node:process'
import { sourceExtensions, sourceGlob } from '../globs.ts'
import { renameRuleNames, renameRulePrefix } from './aliases.ts'
import { applyCoreIntegrations, applyRootPluginRules, baseRules } from './core.ts'
import { isInEditorEnvironment, isPackageInstalled, optionObject } from './environment.ts'
import { applyFrameworkIntegrations, applyOptionalPluginIntegrations, vueGlobals } from './frameworks.ts'
import { resolveIgnorePatterns } from './ignores.ts'
import { applyTypeScriptAndTestIntegrations } from './typescript.ts'

function defaultDisableOverrides(jsPlugins: boolean, typescript: boolean): OxlintOverride[] {
  const disables: OxlintOverride[] = [
    {
      files: [`**/scripts/${sourceGlob}`],
      rules: {
        ...(jsPlugins ? { 'antfu/no-top-level-await': 'off' } : {}),
        'no-console': 'off',
        ...(typescript ? { 'typescript/explicit-function-return-type': 'off' } : {}),
      },
    },
    {
      files: [`**/cli/${sourceGlob}`, `**/cli.${sourceExtensions}`],
      rules: {
        ...(jsPlugins ? { 'antfu/no-top-level-await': 'off' } : {}),
        'no-console': 'off',
      },
    },
    {
      files: ['**/bin/**/*', `**/bin.${sourceExtensions}`],
      rules: jsPlugins ? { 'antfu/no-import-dist': 'off', 'antfu/no-import-node-modules-by-path': 'off' } : {},
    },
    {
      files: ['**/*.d.{ts,mts,cts}'],
      rules: {
        ...(jsPlugins ? { 'eslint-comments/no-unlimited-disable': 'off' } : {}),
        'no-unused-vars': 'off',
      },
    },
    {
      files: ['**/*.js', '**/*.cjs'],
      rules: typescript ? { 'typescript/no-require-imports': 'off' } : {},
    },
    {
      files: [`**/*.config.${sourceExtensions}`, `**/*.config.*.${sourceExtensions}`],
      rules: {
        ...(jsPlugins ? { 'antfu/no-top-level-await': 'off' } : {}),
        'no-console': 'off',
        ...(typescript ? { 'typescript/explicit-function-return-type': 'off' } : {}),
      },
    },
  ]

  return disables.filter(override => Object.keys(override.rules ?? {}).length > 0)
}

function applyUserRootRules(state: OxlintContext): DummyRuleMap {
  const { normalize, options, useUnicornJs, renameRules, overrides, rootRules } = state
  const userRootRules = normalize(options.rules)
  const resolvedUserRootRules =
    useUnicornJs && renameRules && userRootRules !== undefined
      ? renameRulePrefix(userRootRules, 'unicorn', 'unicorn-js')
      : userRootRules
  if (resolvedUserRootRules !== undefined) {
    overrides.push({
      files: ['**/*'],
      rules: resolvedUserRootRules,
    })
  }

  return Object.assign({}, rootRules, resolvedUserRootRules)
}

export function oxlint(options: OptionsConfig = {}): OxlintConfig {
  const renameRules = options.autoRenamePlugins !== false
  const isInEditor = options.isInEditor ?? isInEditorEnvironment()
  const projectType = options.type ?? 'app'
  const typescriptDetected = isPackageInstalled('typescript') || isPackageInstalled('@typescript/native-preview')
  const astroDetected = isPackageInstalled('astro')
  const vueDetected = ['vue', 'nuxt', 'vitepress', '@slidev/cli'].some(isPackageInstalled)
  const typescriptEnabled = optionObject(options.typescript, typescriptDetected) !== false
  const astroEnabled = optionObject(options.astro, astroDetected) !== false
  const vueEnabled = optionObject(options.vue, vueDetected) !== false
  const node = optionObject(options.node, true)
  const unicorn = optionObject(options.unicorn, true)
  const antislop = optionObject(options.antislop, false)
  const e18e = optionObject(options.e18e, true)
  const useJsPlugins = options.jsPlugins !== false
  const useE18ePlugin = useJsPlugins && e18e !== false
  const useNodeExtra = node !== false && useJsPlugins && node.jsPlugin !== false
  const useUnicornJs = unicorn !== false && unicorn.allRecommended === true
  const plugins = new Set<NativePlugin>(['oxc', ...(options.plugins ?? [])])
  const jsPlugins: ExternalPluginEntry[] = []
  const overrides: OxlintOverride[] = []
  const normalize = (rules: ReadonlyRuleMap | undefined): DummyRuleMap | undefined =>
    rules === undefined ? undefined : renameRules ? renameRuleNames(rules) : ({ ...rules } as DummyRuleMap)
  const addOverride = (
    files: string[],
    rules: ReadonlyRuleMap,
    userRules?: ReadonlyRuleMap,
    excludeFiles?: string[],
  ): void => {
    overrides.push({
      ...(excludeFiles === undefined ? {} : { excludeFiles }),
      files,
      rules: Object.assign({}, rules, normalize(userRules)),
    })
  }
  const rootRules: Record<string, unknown> = Object.assign({}, baseRules, normalize(options.javascript?.overrides))
  const state: OxlintContext = {
    options,
    plugins,
    jsPlugins,
    overrides,
    rootRules,
    isInEditor,
    projectType,
    renameRules,
    useJsPlugins,
    useE18ePlugin,
    useNodeExtra,
    useUnicornJs,
    typescriptEnabled,
    astroEnabled,
    vueEnabled,
    normalize,
    addOverride,
  }
  applyCoreIntegrations(state)
  applyTypeScriptAndTestIntegrations(state)
  applyFrameworkIntegrations(state)
  applyOptionalPluginIntegrations(state)
  applyRootPluginRules(state)
  overrides.push(...defaultDisableOverrides(useJsPlugins, typescriptEnabled))
  const rules = applyUserRootRules(state)

  const settings =
    antislop !== false && typeof antislop.slop === 'object'
      ? { slop: { ...antislop.slop, cwd: path.resolve(antislop.slop.cwd ?? process.cwd()) }, ...options.settings }
      : options.settings

  return {
    categories: { correctness: 'off' },
    env: {
      browser: true,
      builtin: true,
      es2026: true,
      node: true,
      vue: vueEnabled,
    },
    globals: vueEnabled ? vueGlobals : undefined,
    ignorePatterns: resolveIgnorePatterns(options.ignores, typescriptEnabled, options.gitignore),
    jsPlugins: jsPlugins.length > 0 ? jsPlugins : undefined,
    options: {
      reportUnusedDisableDirectives: 'error',
      typeAware: typescriptEnabled,
    },
    overrides,
    plugins: [...plugins],
    rules,
    settings,
  }
}
