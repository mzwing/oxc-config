import type { ReadonlyRuleMap } from './types.ts'
import type { DummyRuleMap } from 'oxlint'
import { reactRules, reactXRules } from './frameworks.ts'

const legacyRuleAliases: Readonly<Record<string, string>> = {
  'antfu/import-dedupe': 'import/no-duplicates',
  'jsdoc/check-param-names': 'jsdoc-extra/check-param-names',
  'jsdoc/check-types': 'jsdoc-extra/check-types',
  'jsdoc/require-returns-check': 'jsdoc-extra/require-returns-check',
  'jsdoc/require-yields-check': 'jsdoc-extra/require-yields-check',
  'jsx-a11y/label-has-for': 'jsx-a11y/label-has-associated-control',
  'no-empty-character-class': 'regexp/no-empty-character-class',
  'no-invalid-regexp': 'regexp/no-invalid-regexp',
  'no-new-symbol': 'no-new-native-nonconstructor',
  'no-useless-backreference': 'regexp/no-useless-backreference',
  'node/no-deprecated-api': 'node-extra/no-deprecated-api',
  'node/prefer-global/buffer': 'node-extra/prefer-global/buffer',
  'node/prefer-global/process': 'node-extra/prefer-global/process',
  'node/process-exit-as-throw': 'node-extra/process-exit-as-throw',
  'react-refresh/only-export-components': 'react/only-export-components',
  'react/dom-no-string-style-prop': 'react/style-prop-object',
  'react/dom-no-unknown-property': 'react/no-unknown-property',
  'test/no-only-tests': 'vitest/no-focused-tests',
  'ts/no-array-constructor': 'no-array-constructor',
  'ts/no-dupe-class-members': 'no-dupe-class-members',
  'ts/no-redeclare': 'no-redeclare',
  'ts/no-unused-expressions': 'no-unused-expressions',
  'ts/no-use-before-define': 'no-use-before-define',
  'unused-imports/no-unused-imports': 'no-unused-vars',
  'unused-imports/no-unused-vars': 'no-unused-vars',
}

function normalizeRuleName(name: string): string {
  const exactAlias = legacyRuleAliases[name]
  if (exactAlias !== undefined) return exactAlias
  if (name.startsWith('ts/')) return `typescript/${name.slice(3)}`
  if (name.startsWith('test/')) return `vitest/${name.slice(5)}`
  if (name.startsWith('next/')) return `nextjs/${name.slice(5)}`

  if (name.startsWith('react/')) {
    const reactXName = `react-x/${name.slice(6)}`
    if (reactXName in reactXRules && !(name in reactRules) && name !== 'react/only-export-components') return reactXName
  }

  return name
}

/** Explicit canonical rule names take precedence over legacy aliases */
export function renameRuleNames(rules: ReadonlyRuleMap): DummyRuleMap {
  const entries = Object.entries(rules)
  const normalized: Record<string, unknown> = {}

  for (const [name, value] of entries) {
    const canonicalName = normalizeRuleName(name)
    if (canonicalName !== name) normalized[canonicalName] = value
  }
  for (const [name, value] of entries) {
    if (normalizeRuleName(name) === name) normalized[name] = value
  }

  return normalized as DummyRuleMap
}

export function renameRulePrefix(rules: ReadonlyRuleMap, from: string, to: string): DummyRuleMap {
  return Object.fromEntries(
    Object.entries(rules).map(([name, value]) => [
      name.startsWith(`${from}/`) ? `${to}${name.slice(from.length)}` : name,
      value,
    ]),
  ) as DummyRuleMap
}
