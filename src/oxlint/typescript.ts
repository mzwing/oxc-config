import type { OxlintContext } from './types.ts'
import { astroGlob, testGlobs, tsxGlob, typescriptGlob, vueGlob } from '../globs.ts'
import { baseRules } from './core.ts'
import { optionObject, requireJsPlugins, resolvePlugin, withSeverity } from './environment.ts'

const typescriptRules = {
  'constructor-super': 'off',
  'getter-return': 'off',
  'no-class-assign': 'off',
  'no-const-assign': 'off',
  'no-dupe-keys': 'off',
  'no-func-assign': 'off',
  'no-import-assign': 'off',
  'no-new-native-nonconstructor': 'off',
  'no-obj-calls': 'off',
  'no-redeclare': baseRules['no-redeclare'],
  'no-setter-return': 'off',
  'no-this-before-super': 'off',
  'no-unreachable': 'off',
  'no-unsafe-negation': 'off',
  'no-with': 'off',
  'prefer-const': baseRules['prefer-const'],
  'no-unused-expressions': baseRules['no-unused-expressions'],
  'no-useless-constructor': 'off',
  'no-use-before-define': baseRules['no-use-before-define'],
  'typescript/ban-ts-comment': [
    'error',
    {
      'ts-expect-error': 'allow-with-description',
    },
  ],
  'typescript/no-duplicate-enum-values': 'error',
  'typescript/no-dynamic-delete': 'off',
  'typescript/no-empty-object-type': [
    'error',
    {
      allowInterfaces: 'always',
    },
  ],
  'typescript/no-explicit-any': 'warn',
  'typescript/no-extra-non-null-assertion': 'error',
  'typescript/no-extraneous-class': 'off',
  'typescript/no-invalid-void-type': 'off',
  'typescript/no-misused-new': 'error',
  'typescript/no-namespace': 'error',
  'typescript/no-non-null-asserted-nullish-coalescing': 'error',
  'typescript/no-non-null-asserted-optional-chain': 'error',
  'typescript/no-non-null-assertion': 'off',
  'typescript/no-require-imports': 'error',
  'typescript/no-this-alias': 'error',
  'typescript/no-unnecessary-type-constraint': 'error',
  'typescript/no-unsafe-declaration-merging': 'error',
  'typescript/no-unsafe-function-type': 'error',
  'typescript/no-wrapper-object-types': 'error',
  'typescript/prefer-as-const': 'error',
  'typescript/prefer-literal-enum-member': 'error',
  'typescript/prefer-namespace-keyword': 'error',
  'typescript/triple-slash-reference': 'off',
  'typescript/unified-signatures': 'off',
  'typescript/consistent-type-definitions': ['error', 'interface'],
  'typescript/consistent-type-imports': [
    'error',
    {
      disallowTypeAnnotations: false,
      fixStyle: 'separate-type-imports',
      prefer: 'type-imports',
    },
  ],
  'typescript/method-signature-style': ['error', 'property'],
  'typescript/no-import-type-side-effects': 'error',
} as const

const typescriptLibraryRules = {
  'typescript/explicit-function-return-type': [
    'error',
    {
      allowExpressions: true,
      allowHigherOrderFunctions: true,
      allowIIFEs: true,
    },
  ],
} as const

const testRules = {
  'vitest/consistent-test-it': [
    'error',
    {
      fn: 'it',
      withinDescribe: 'it',
    },
  ],
  'vitest/no-identical-title': 'error',
  'vitest/no-import-node-test': 'error',
  'vitest/prefer-hooks-in-order': 'error',
  'vitest/prefer-lowercase-title': 'error',
  'no-unused-expressions': 'off',
} as const

const typeAwareRules = {
  'typescript/await-thenable': 'error',
  'typescript/dot-notation': ['error', { allowKeywords: true }],
  'typescript/no-floating-promises': 'error',
  'typescript/no-for-in-array': 'error',
  'typescript/no-implied-eval': 'error',
  'typescript/no-misused-promises': 'error',
  'typescript/no-unnecessary-type-assertion': 'error',
  'typescript/no-unsafe-argument': 'error',
  'typescript/no-unsafe-assignment': 'error',
  'typescript/no-unsafe-call': 'error',
  'typescript/no-unsafe-member-access': 'error',
  'typescript/no-unsafe-return': 'error',
  'typescript/promise-function-async': 'error',
  'typescript/restrict-plus-operands': 'error',
  'typescript/restrict-template-expressions': 'error',
  'typescript/return-await': ['error', 'in-try-catch'],
  'typescript/strict-boolean-expressions': ['error', { allowNullableBoolean: true, allowNullableObject: true }],
  'typescript/switch-exhaustiveness-check': 'error',
  'typescript/unbound-method': 'error',
} as const

const erasableSyntaxOnlyRules = {
  'erasable-syntax-only/enums': 'error',
  'erasable-syntax-only/export-aliases': 'error',
  'erasable-syntax-only/import-aliases': 'error',
  'erasable-syntax-only/namespaces': 'error',
  'erasable-syntax-only/parameter-properties': 'error',
} as const

export function applyTypeScriptAndTestIntegrations(state: OxlintContext): void {
  const {
    options,
    typescriptEnabled,
    astroEnabled,
    vueEnabled,
    plugins,
    addOverride,
    projectType,
    isInEditor,
    useJsPlugins,
    jsPlugins,
  } = state
  const typescript = optionObject(options.typescript, typescriptEnabled)
  if (typescript !== false) {
    plugins.add('typescript')
    addOverride(
      [typescriptGlob, tsxGlob, ...(astroEnabled ? [astroGlob] : []), ...(vueEnabled ? [vueGlob] : [])],
      {
        ...typescriptRules,
        ...(projectType === 'lib' ? typescriptLibraryRules : {}),
        ...(isInEditor ? { 'prefer-const': withSeverity(typescriptRules['prefer-const'], 'warn') } : {}),
      },
      typescript.overrides,
    )
    addOverride(
      typescript.filesTypeAware ?? [typescriptGlob, tsxGlob],
      typeAwareRules,
      typescript.overridesTypeAware,
      typescript.ignoresTypeAware,
    )
    if (typescript.erasableOnly) {
      requireJsPlugins(useJsPlugins, '`typescript.erasableOnly`')
      jsPlugins.push(resolvePlugin('erasable-syntax-only'))
      addOverride([typescriptGlob, tsxGlob], erasableSyntaxOnlyRules)
    }
  }

  applyTestIntegration(state)
}

function applyTestIntegration(state: OxlintContext): void {
  const { options, plugins, addOverride, isInEditor, useJsPlugins, useE18ePlugin, useNodeExtra, typescriptEnabled } =
    state
  const test = optionObject(options.test, true)
  if (test !== false) {
    plugins.add('vitest')
    addOverride(
      testGlobs,
      {
        ...testRules,
        'vitest/no-focused-tests': isInEditor ? 'warn' : 'error',
        ...(useJsPlugins ? { 'antfu/no-top-level-await': 'off' } : {}),
        ...(useE18ePlugin ? { 'e18e/prefer-static-regex': 'off' } : {}),
        ...(useNodeExtra ? { 'node-extra/prefer-global/process': 'off' } : {}),
        ...(typescriptEnabled ? { 'typescript/explicit-function-return-type': 'off' } : {}),
      },
      test.overrides,
    )
  }
}
