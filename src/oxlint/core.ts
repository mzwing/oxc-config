import type { OptionsE18e, OptionsRegExp } from '../types.ts'
import type { OxlintContext, ReadonlyRuleMap } from './types.ts'
import type { DummyRuleMap } from 'oxlint'
import { createRequire } from 'node:module'
import { sourceGlob } from '../globs.ts'
import { renameRulePrefix } from './aliases.ts'
import { optionObject, requireJsPlugins, resolvePlugin, withSeverity } from './environment.ts'

const antfuRules = {
  'antfu/no-top-level-await': 'error',
} as const

const antfuImportRules = {
  'antfu/no-import-dist': 'error',
  'antfu/no-import-node-modules-by-path': 'error',
} as const

export const baseRules = {
  'accessor-pairs': [
    'error',
    {
      enforceForClassMembers: true,
      setWithoutGet: true,
    },
  ],
  'array-callback-return': 'error',
  'block-scoped-var': 'error',
  'constructor-super': 'error',
  'default-case-last': 'error',
  eqeqeq: ['error', 'smart'],
  'new-cap': [
    'error',
    {
      capIsNew: false,
      newIsCap: true,
      properties: true,
    },
  ],
  'no-alert': 'error',
  'no-array-constructor': 'error',
  'no-async-promise-executor': 'error',
  'no-caller': 'error',
  'no-case-declarations': 'error',
  'no-class-assign': 'error',
  'no-compare-neg-zero': 'error',
  'no-cond-assign': ['error', 'always'],
  'no-console': [
    'error',
    {
      allow: ['warn', 'error'],
    },
  ],
  'no-const-assign': 'error',
  'no-control-regex': 'error',
  'no-debugger': 'error',
  'no-delete-var': 'error',
  'no-dupe-class-members': 'error',
  'no-dupe-keys': 'error',
  'no-duplicate-case': 'error',
  'no-empty': [
    'error',
    {
      allowEmptyCatch: true,
    },
  ],
  'no-empty-pattern': 'error',
  'no-eval': 'error',
  'no-ex-assign': 'error',
  'no-extend-native': 'error',
  'no-extra-bind': 'error',
  'no-extra-boolean-cast': 'error',
  'no-fallthrough': 'error',
  'no-func-assign': 'error',
  'no-global-assign': 'error',
  'no-implied-eval': 'error',
  'no-import-assign': 'error',
  'no-irregular-whitespace': 'error',
  'no-iterator': 'error',
  'no-labels': [
    'error',
    {
      allowLoop: false,
      allowSwitch: false,
    },
  ],
  'no-lone-blocks': 'error',
  'no-loss-of-precision': 'error',
  'no-misleading-character-class': 'error',
  'no-multi-str': 'error',
  'no-new': 'error',
  'no-new-func': 'error',
  'no-new-native-nonconstructor': 'error',
  'no-new-wrappers': 'error',
  'no-obj-calls': 'error',
  'no-proto': 'error',
  'no-prototype-builtins': 'error',
  'no-redeclare': [
    'error',
    {
      builtinGlobals: false,
    },
  ],
  'no-regex-spaces': 'error',
  'no-restricted-globals': [
    'error',
    {
      message: 'Use `globalThis` instead.',
      name: 'global',
    },
    {
      message: 'Use `globalThis` instead.',
      name: 'self',
    },
  ],
  'no-restricted-properties': [
    'error',
    {
      message: 'Use `Object.getPrototypeOf` or `Object.setPrototypeOf` instead.',
      property: '__proto__',
    },
    {
      message: 'Use `Object.defineProperty` instead.',
      property: '__defineGetter__',
    },
    {
      message: 'Use `Object.defineProperty` instead.',
      property: '__defineSetter__',
    },
    {
      message: 'Use `Object.getOwnPropertyDescriptor` instead.',
      property: '__lookupGetter__',
    },
    {
      message: 'Use `Object.getOwnPropertyDescriptor` instead.',
      property: '__lookupSetter__',
    },
  ],
  'no-self-assign': [
    'error',
    {
      props: true,
    },
  ],
  'no-self-compare': 'error',
  'no-sequences': 'error',
  'no-shadow-restricted-names': 'error',
  'no-sparse-arrays': 'error',
  'no-template-curly-in-string': 'error',
  'no-this-before-super': 'error',
  'no-throw-literal': 'error',
  'no-unexpected-multiline': 'error',
  'no-unmodified-loop-condition': 'error',
  'no-unneeded-ternary': [
    'error',
    {
      defaultAssignment: false,
    },
  ],
  'no-unreachable': 'error',
  'no-unsafe-finally': 'error',
  'no-unsafe-negation': 'error',
  'no-unused-expressions': [
    'error',
    {
      allowShortCircuit: true,
      allowTaggedTemplates: true,
      allowTernary: true,
    },
  ],
  'no-unused-vars': [
    'error',
    {
      args: 'after-used',
      argsIgnorePattern: '^_',
      caughtErrors: 'none',
      fix: {
        imports: 'safe-fix',
        variables: 'suggestion',
      },
      ignoreRestSiblings: true,
      vars: 'all',
      varsIgnorePattern: '^_',
    },
  ],
  'no-use-before-define': [
    'error',
    {
      classes: false,
      functions: false,
      variables: true,
    },
  ],
  'no-useless-call': 'error',
  'no-useless-catch': 'error',
  'no-useless-computed-key': 'error',
  'no-useless-constructor': 'error',
  'no-useless-rename': 'error',
  'no-useless-return': 'error',
  'no-var': 'error',
  'no-with': 'error',
  'object-shorthand': [
    'error',
    'always',
    {
      avoidQuotes: true,
      ignoreConstructors: false,
    },
  ],
  'prefer-arrow-callback': [
    'error',
    {
      allowNamedFunctions: false,
      allowUnboundThis: true,
    },
  ],
  'prefer-const': [
    'error',
    {
      destructuring: 'all',
      ignoreReadBeforeAssign: true,
    },
  ],
  'prefer-exponentiation-operator': 'error',
  'prefer-promise-reject-errors': 'error',
  'prefer-regex-literals': [
    'error',
    {
      disallowRedundantWrapping: true,
    },
  ],
  'prefer-rest-params': 'error',
  'prefer-spread': 'error',
  'prefer-template': 'error',
  'symbol-description': 'error',
  'unicode-bom': ['error', 'never'],
  'use-isnan': [
    'error',
    {
      enforceForIndexOf: true,
      enforceForSwitchCase: true,
    },
  ],
  'valid-typeof': [
    'error',
    {
      requireStringLiterals: true,
    },
  ],
  'vars-on-top': 'error',
  yoda: ['error', 'never'],
} as const

const importRules = {
  'import/consistent-type-specifier-style': ['error', 'prefer-top-level'],
  'import/first': 'error',
  'import/no-duplicates': 'error',
  'import/no-mutable-exports': 'error',
  'import/no-named-default': 'error',
} as const

const commandRules = {
  'command/command': 'error',
} as const

const commentsRules = {
  'eslint-comments/no-aggregating-enable': 'error',
  'eslint-comments/no-duplicate-disable': 'error',
  'eslint-comments/no-unlimited-disable': 'error',
  'eslint-comments/no-unused-enable': 'error',
} as const

const e18eModernizationRules = {
  'e18e/prefer-array-at': 'error',
  'e18e/prefer-array-fill': 'error',
  'e18e/prefer-includes': 'error',
  'e18e/prefer-array-to-reversed': 'error',
  'e18e/prefer-array-to-sorted': 'error',
  'e18e/prefer-array-to-spliced': 'error',
  'e18e/prefer-nullish-coalescing': 'error',
  'e18e/prefer-object-has-own': 'error',
  'e18e/prefer-spread-syntax': 'error',
  'e18e/prefer-url-canparse': 'error',
} as const

const e18eModuleReplacementRules = {
  'e18e/ban-dependencies': 'error',
} as const

const e18ePerformanceRules = {
  'e18e/prefer-array-from-map': 'error',
  'e18e/prefer-timer-args': 'error',
  'e18e/prefer-date-now': 'error',
  'e18e/prefer-regex-test': 'error',
  'e18e/prefer-array-some': 'error',
  'e18e/prefer-static-regex': 'error',
  'e18e/prefer-string-fromcharcode': 'error',
} as const

const jsdocRules = {
  'jsdoc/check-access': 'warn',
  'jsdoc/check-property-names': 'warn',
  'jsdoc/empty-tags': 'warn',
  'jsdoc/implements-on-classes': 'warn',
  'jsdoc/no-defaults': 'warn',
  'jsdoc/require-param-name': 'warn',
  'jsdoc/require-property': 'warn',
  'jsdoc/require-property-description': 'warn',
  'jsdoc/require-property-name': 'warn',
  'jsdoc/require-returns-description': 'warn',
} as const

const nodeRules = {
  'node/handle-callback-err': ['error', '^(err|error)$'],
  'node/no-exports-assign': 'error',
  'node/no-new-require': 'error',
  'node/no-path-concat': 'error',
} as const

const regexpRules = {
  'regexp/confusing-quantifier': 'warn',
  'regexp/control-character-escape': 'error',
  'regexp/match-any': 'error',
  'regexp/negation': 'error',
  'regexp/no-contradiction-with-assertion': 'error',
  'regexp/no-dupe-characters-character-class': 'error',
  'regexp/no-dupe-disjunctions': 'error',
  'regexp/no-empty-alternative': 'warn',
  'regexp/no-empty-capturing-group': 'error',
  'regexp/no-empty-character-class': 'error',
  'regexp/no-empty-group': 'error',
  'regexp/no-empty-lookarounds-assertion': 'error',
  'regexp/no-empty-string-literal': 'error',
  'regexp/no-escape-backspace': 'error',
  'regexp/no-extra-lookaround-assertions': 'error',
  'regexp/no-invalid-regexp': 'error',
  'regexp/no-invisible-character': 'error',
  'regexp/no-lazy-ends': 'warn',
  'regexp/no-legacy-features': 'error',
  'regexp/no-misleading-capturing-group': 'error',
  'regexp/no-misleading-unicode-character': 'error',
  'regexp/no-missing-g-flag': 'error',
  'regexp/no-non-standard-flag': 'error',
  'regexp/no-obscure-range': 'error',
  'regexp/no-optional-assertion': 'error',
  'regexp/no-potentially-useless-backreference': 'warn',
  'regexp/no-super-linear-backtracking': 'error',
  'regexp/no-trivially-nested-assertion': 'error',
  'regexp/no-trivially-nested-quantifier': 'error',
  'regexp/no-unused-capturing-group': 'error',
  'regexp/no-useless-assertions': 'error',
  'regexp/no-useless-backreference': 'error',
  'regexp/no-useless-character-class': 'error',
  'regexp/no-useless-dollar-replacements': 'error',
  'regexp/no-useless-escape': 'error',
  'regexp/no-useless-flag': 'warn',
  'regexp/no-useless-lazy': 'error',
  'regexp/no-useless-non-capturing-group': 'error',
  'regexp/no-useless-quantifier': 'error',
  'regexp/no-useless-range': 'error',
  'regexp/no-useless-set-operand': 'error',
  'regexp/no-useless-string-literal': 'error',
  'regexp/no-useless-two-nums-quantifier': 'error',
  'regexp/no-zero-quantifier': 'error',
  'regexp/optimal-lookaround-quantifier': 'warn',
  'regexp/optimal-quantifier-concatenation': 'error',
  'regexp/prefer-character-class': 'error',
  'regexp/prefer-d': 'error',
  'regexp/prefer-plus-quantifier': 'error',
  'regexp/prefer-predefined-assertion': 'error',
  'regexp/prefer-question-quantifier': 'error',
  'regexp/prefer-range': 'error',
  'regexp/prefer-set-operation': 'error',
  'regexp/prefer-star-quantifier': 'error',
  'regexp/prefer-unicode-codepoint-escapes': 'error',
  'regexp/prefer-w': 'error',
  'regexp/simplify-set-operations': 'error',
  'regexp/sort-flags': 'error',
  'regexp/strict': 'error',
  'regexp/use-ignore-case': 'error',
} as const

const unicornRules = {
  'unicorn/consistent-empty-array-spread': 'error',
  'unicorn/error-message': 'error',
  'unicorn/escape-case': 'error',
  'unicorn/new-for-builtins': 'error',
  'unicorn/no-instanceof-builtins': 'error',
  'unicorn/no-new-array': 'error',
  'unicorn/no-new-buffer': 'error',
  'unicorn/number-literal-case': 'error',
  'unicorn/prefer-dom-node-text-content': 'error',
  'unicorn/prefer-includes': 'error',
  'unicorn/prefer-node-protocol': 'error',
  'unicorn/prefer-number-properties': 'error',
  'unicorn/prefer-string-starts-ends-with': 'error',
  'unicorn/prefer-type-error': 'error',
  'unicorn/throw-new-error': 'error',
} as const

const jsdocExtraRules = {
  'jsdoc-extra/check-param-names': 'warn',
  'jsdoc-extra/check-types': 'warn',
  'jsdoc-extra/require-returns-check': 'warn',
  'jsdoc-extra/require-yields-check': 'warn',
} as const

const nodeExtraRules = {
  'node-extra/no-deprecated-api': 'error',
  'node-extra/prefer-global/buffer': ['error', 'never'],
  'node-extra/prefer-global/process': ['error', 'never'],
  'node-extra/process-exit-as-throw': 'error',
} as const

function loadUnicornRecommendedRules(): ReadonlyRuleMap {
  const require = createRequire(import.meta.url)
  const module = require('eslint-plugin-unicorn') as {
    default?: { configs: { recommended: { rules: ReadonlyRuleMap } } }
    configs?: { recommended: { rules: ReadonlyRuleMap } }
  }
  const plugin = module.default ?? module

  if (plugin.configs === undefined) {
    throw new Error('[@mzwing/oxc-config] Failed to load `eslint-plugin-unicorn` recommended rules.')
  }

  return plugin.configs.recommended.rules
}

function buildE18eRules(options: OptionsE18e, type: 'app' | 'lib', isInEditor: boolean): DummyRuleMap {
  const rules: DummyRuleMap = {}

  if (options.modernization !== false) Object.assign(rules, e18eModernizationRules)
  if (options.moduleReplacements ?? (type === 'lib' && isInEditor)) Object.assign(rules, e18eModuleReplacementRules)
  if (options.performanceImprovements !== false) Object.assign(rules, e18ePerformanceRules)

  Object.assign(rules, {
    'e18e/prefer-array-at': 'off',
    'e18e/prefer-array-from-map': 'off',
    'e18e/prefer-array-to-reversed': 'off',
    'e18e/prefer-array-to-sorted': 'off',
    'e18e/prefer-array-to-spliced': 'off',
    'e18e/prefer-spread-syntax': 'off',
    ...(type === 'lib' ? {} : { 'e18e/prefer-static-regex': 'off' }),
  })

  return rules
}

function buildRegexpRules(options: OptionsRegExp): DummyRuleMap {
  return Object.fromEntries(
    Object.entries(regexpRules).map(([name, value]) => [
      name,
      options.level === 'warn' && value === 'error' ? 'warn' : value,
    ]),
  )
}

export function applyCoreIntegrations(state: OxlintContext): void {
  const { options, rootRules, isInEditor, plugins, normalize, useJsPlugins } = state
  if (isInEditor) {
    rootRules['prefer-const'] = withSeverity(rootRules['prefer-const'], 'warn')
    rootRules['no-unused-vars'] = withSeverity(rootRules['no-unused-vars'], 'warn')
  }

  if (options.imports !== false) {
    plugins.add('import')
    Object.assign(
      rootRules,
      importRules,
      normalize(typeof options.imports === 'object' ? options.imports.overrides : undefined),
    )
    if (useJsPlugins) Object.assign(rootRules, antfuImportRules)
  }

  applyNodeAndJsdocIntegrations(state)
  applyUnicornIntegration(state)
}

function applyNodeAndJsdocIntegrations(state: OxlintContext): void {
  const { plugins, useJsPlugins, useNodeExtra, addOverride, jsPlugins, options } = state
  const node = optionObject(options.node, true)
  const jsdoc = optionObject(options.jsdoc, true)
  if (node !== false) {
    plugins.add('node')
    addOverride([sourceGlob], useNodeExtra ? { ...nodeRules, ...nodeExtraRules } : nodeRules)
    if (useNodeExtra) jsPlugins.push(resolvePlugin('node-extra'))
  }

  if (jsdoc !== false) {
    plugins.add('jsdoc')
    const useJsdocExtra = useJsPlugins && jsdoc.jsPlugin !== false
    addOverride([sourceGlob], useJsdocExtra ? { ...jsdocRules, ...jsdocExtraRules } : jsdocRules)
    if (useJsdocExtra) jsPlugins.push(resolvePlugin('jsdoc-extra'))
  }
}

function applyUnicornIntegration(state: OxlintContext): void {
  const { options, useUnicornJs, useJsPlugins, jsPlugins, normalize, addOverride, renameRules, plugins } = state
  const unicorn = optionObject(options.unicorn, true)
  if (unicorn !== false) {
    if (useUnicornJs) {
      requireJsPlugins(useJsPlugins, '`unicorn.allRecommended`')
      jsPlugins.push(resolvePlugin('unicorn-js'))
      const userRules = normalize(unicorn.overrides)
      addOverride([sourceGlob], {
        ...renameRulePrefix(loadUnicornRecommendedRules(), 'unicorn', 'unicorn-js'),
        ...(renameRules && userRules !== undefined ? renameRulePrefix(userRules, 'unicorn', 'unicorn-js') : userRules),
      })
    } else {
      plugins.add('unicorn')
      addOverride([sourceGlob], unicornRules, unicorn.overrides)
    }
  }
}

export function applyRootPluginRules(state: OxlintContext): void {
  const { useJsPlugins, jsPlugins, rootRules, options, projectType, isInEditor, normalize } = state
  const e18e = optionObject(options.e18e, true)
  const regexp = optionObject(options.regexp, true)
  if (useJsPlugins) {
    jsPlugins.push(resolvePlugin('antfu'))
    Object.assign(rootRules, antfuRules)
    if (!options.lessOpinionated) {
      rootRules['antfu/curly'] = 'error'
      rootRules['antfu/top-level-function'] = 'error'
    }

    jsPlugins.push(resolvePlugin('eslint-comments'))
    Object.assign(rootRules, commentsRules)
    jsPlugins.push(resolvePlugin('command'))
    Object.assign(rootRules, commandRules)

    if (e18e !== false) {
      jsPlugins.push(resolvePlugin('e18e'))
      Object.assign(rootRules, buildE18eRules(e18e, projectType, isInEditor), normalize(e18e.overrides))
    }
    if (regexp !== false) {
      jsPlugins.push(resolvePlugin('regexp'))
      Object.assign(rootRules, buildRegexpRules(regexp), normalize(regexp.overrides))
    }
  }
  if (options.lessOpinionated) rootRules.curly = ['error', 'all']

  if (!useJsPlugins && (options.additionalJsPlugins?.length ?? 0) > 0)
    throw new Error('[@mzwing/oxc-config] `additionalJsPlugins` cannot be used when `jsPlugins` is false.')
  if (options.additionalJsPlugins) jsPlugins.push(...options.additionalJsPlugins)
}
