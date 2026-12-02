import type { OptionsConfig } from '../types.ts'
import type { DummyRuleMap, ExternalPluginEntry, OxlintConfig, OxlintOverride } from 'oxlint'

export type NativePlugin = NonNullable<OxlintConfig['plugins']>[number]
export type ReadonlyRuleMap = Readonly<Record<string, unknown>>

export interface OxlintContext {
  options: OptionsConfig
  plugins: Set<NativePlugin>
  jsPlugins: ExternalPluginEntry[]
  overrides: OxlintOverride[]
  rootRules: Record<string, unknown>
  isInEditor: boolean
  projectType: 'app' | 'lib'
  renameRules: boolean
  typescriptEnabled: boolean
  astroEnabled: boolean
  vueEnabled: boolean
  useJsPlugins: boolean
  useE18ePlugin: boolean
  useNodeExtra: boolean
  useUnicornJs: boolean
  normalize: (rules: ReadonlyRuleMap | undefined) => DummyRuleMap | undefined
  addOverride: (files: string[], rules: ReadonlyRuleMap, userRules?: ReadonlyRuleMap, excludeFiles?: string[]) => void
}
