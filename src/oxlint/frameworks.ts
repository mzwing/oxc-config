import type { OxlintContext } from './types.ts'
import { astroGlob, jsxGlob, sourceGlob, tsxGlob, typescriptGlob, vueGlob } from '../globs.ts'
import { isPackageInstalled, optionObject, requireJsPlugins, resolvePlugin } from './environment.ts'

const jsxA11yRules = {
  'jsx-a11y/alt-text': 'error',
  'jsx-a11y/anchor-ambiguous-text': 'off',
  'jsx-a11y/anchor-has-content': 'error',
  'jsx-a11y/anchor-is-valid': 'error',
  'jsx-a11y/aria-activedescendant-has-tabindex': 'error',
  'jsx-a11y/aria-props': 'error',
  'jsx-a11y/aria-proptypes': 'error',
  'jsx-a11y/aria-role': 'error',
  'jsx-a11y/aria-unsupported-elements': 'error',
  'jsx-a11y/autocomplete-valid': 'error',
  'jsx-a11y/click-events-have-key-events': 'error',
  'jsx-a11y/control-has-associated-label': 'off',
  'jsx-a11y/heading-has-content': 'error',
  'jsx-a11y/html-has-lang': 'error',
  'jsx-a11y/iframe-has-title': 'error',
  'jsx-a11y/img-redundant-alt': 'error',
  'jsx-a11y/interactive-supports-focus': [
    'error',
    {
      tabbable: ['button', 'checkbox', 'link', 'searchbox', 'spinbutton', 'switch', 'textbox'],
    },
  ],
  'jsx-a11y/label-has-associated-control': 'error',
  'jsx-a11y/media-has-caption': 'error',
  'jsx-a11y/mouse-events-have-key-events': 'error',
  'jsx-a11y/no-access-key': 'error',
  'jsx-a11y/no-autofocus': 'error',
  'jsx-a11y/no-distracting-elements': 'error',
  'jsx-a11y/no-interactive-element-to-noninteractive-role': [
    'error',
    {
      tr: ['none', 'presentation'],
      canvas: ['img'],
    },
  ],
  'jsx-a11y/no-noninteractive-element-interactions': [
    'error',
    {
      handlers: ['onClick', 'onError', 'onLoad', 'onMouseDown', 'onMouseUp', 'onKeyPress', 'onKeyDown', 'onKeyUp'],
      alert: ['onKeyUp', 'onKeyDown', 'onKeyPress'],
      body: ['onError', 'onLoad'],
      dialog: ['onKeyUp', 'onKeyDown', 'onKeyPress'],
      iframe: ['onError', 'onLoad'],
      img: ['onError', 'onLoad'],
    },
  ],
  'jsx-a11y/no-noninteractive-element-to-interactive-role': [
    'error',
    {
      ul: ['listbox', 'menu', 'menubar', 'radiogroup', 'tablist', 'tree', 'treegrid'],
      ol: ['listbox', 'menu', 'menubar', 'radiogroup', 'tablist', 'tree', 'treegrid'],
      li: ['menuitem', 'menuitemradio', 'menuitemcheckbox', 'option', 'row', 'tab', 'treeitem'],
      table: ['grid'],
      td: ['gridcell'],
      fieldset: ['radiogroup', 'presentation'],
    },
  ],
  'jsx-a11y/no-noninteractive-tabindex': [
    'error',
    {
      tags: [],
      roles: ['tabpanel'],
      allowExpressionValues: true,
    },
  ],
  'jsx-a11y/no-redundant-roles': 'error',
  'jsx-a11y/no-static-element-interactions': [
    'error',
    {
      allowExpressionValues: true,
      handlers: ['onClick', 'onMouseDown', 'onMouseUp', 'onKeyPress', 'onKeyDown', 'onKeyUp'],
    },
  ],
  'jsx-a11y/role-has-required-aria-props': 'error',
  'jsx-a11y/role-supports-aria-props': 'error',
  'jsx-a11y/scope': 'error',
  'jsx-a11y/tabindex-no-positive': 'error',
} as const

const vueRules = {
  'vue/no-arrow-functions-in-watch': 'error',
  'vue/no-async-in-computed-properties': 'error',
  'vue/no-computed-properties-in-data': 'error',
  'vue/no-deprecated-data-object-declaration': 'error',
  'vue/no-deprecated-delete-set': 'error',
  'vue/no-deprecated-destroyed-lifecycle': 'error',
  'vue/no-deprecated-events-api': 'error',
  'vue/no-deprecated-model-definition': 'error',
  'vue/no-deprecated-props-default-this': 'error',
  'vue/no-deprecated-vue-config-keycodes': 'error',
  'vue/no-dupe-keys': 'off',
  'vue/no-export-in-script-setup': 'error',
  'vue/no-expose-after-await': 'error',
  'vue/no-lifecycle-after-await': 'error',
  'vue/no-reserved-component-names': 'error',
  'vue/no-reserved-keys': 'error',
  'vue/no-reserved-props': 'error',
  'vue/no-shared-component-data': 'error',
  'vue/no-side-effects-in-computed-properties': 'error',
  'vue/no-watch-after-await': 'error',
  'vue/prefer-import-from-vue': 'error',
  'vue/require-prop-type-constructor': 'error',
  'vue/require-render-return': 'error',
  'vue/require-slots-as-functions': 'error',
  'vue/return-in-computed-property': 'error',
  'vue/return-in-emits-validator': 'error',
  'vue/valid-define-emits': 'error',
  'vue/valid-define-options': 'error',
  'vue/valid-define-props': 'error',
  'vue/valid-next-tick': 'error',
  'vue/component-definition-name-casing': 'warn',
  'vue/prop-name-casing': ['error', 'camelCase'],
  'vue/require-default-prop': 'off',
  'vue/require-prop-types': 'off',
  'vue/no-multiple-slot-args': 'warn',
  'vue/no-required-prop-with-default': 'warn',
} as const

export const reactRules = {
  'react/error-boundaries': 'error',
  'react/exhaustive-deps': 'warn',
  'react/jsx-no-comment-textnodes': 'warn',
  'react/no-array-index-key': 'warn',
  'react/no-clone-element': 'warn',
  'react/no-direct-mutation-state': 'error',
  'react/no-unknown-property': 'error',
  'react/purity': 'warn',
  'react/rules-of-hooks': 'error',
  'react/set-state-in-effect': 'warn',
  'react/set-state-in-render': 'error',
  'react/static-components': 'error',
  'react/style-prop-object': 'error',
  'react/unsupported-syntax': 'error',
  'react/use-memo': 'error',
  'react/void-use-memo': 'error',
} as const

export const reactXRules = {
  'react-x/no-access-state-in-setstate': 'error',
  'react-x/no-children-count': 'warn',
  'react-x/no-children-for-each': 'warn',
  'react-x/no-children-map': 'warn',
  'react-x/no-children-only': 'warn',
  'react-x/no-children-to-array': 'warn',
  'react-x/no-component-will-mount': 'error',
  'react-x/no-component-will-receive-props': 'error',
  'react-x/no-component-will-update': 'error',
  'react-x/no-context-provider': 'warn',
  'react-x/no-create-ref': 'error',
  'react-x/no-forward-ref': 'warn',
  'react-x/no-missing-key': 'error',
  'react-x/no-nested-component-definitions': 'error',
  'react-x/no-nested-lazy-component-declarations': 'error',
  'react-x/no-set-state-in-component-did-mount': 'warn',
  'react-x/no-set-state-in-component-did-update': 'warn',
  'react-x/no-set-state-in-component-will-update': 'warn',
  'react-x/no-unnecessary-use-prefix': 'warn',
  'react-x/no-unsafe-component-will-mount': 'warn',
  'react-x/no-unsafe-component-will-receive-props': 'warn',
  'react-x/no-unsafe-component-will-update': 'warn',
  'react-x/no-unused-class-component-members': 'warn',
  'react-x/no-use-context': 'warn',
  'react-x/use-state': 'warn',
  'react-x/jsx-no-children-prop': 'warn',
  'react-x/jsx-no-children-prop-with-children': 'error',
  'react-x/jsx-no-key-after-spread': 'error',
  'react-x/jsx-no-leaked-dollar': 'warn',
  'react-x/jsx-no-leaked-semicolon': 'warn',
  'react-x/jsx-no-namespace': 'error',
  'react-x/rsc-function-definition': 'error',
  'react-x/dom-no-dangerously-set-innerhtml': 'warn',
  'react-x/dom-no-dangerously-set-innerhtml-with-children': 'error',
  'react-x/dom-no-find-dom-node': 'error',
  'react-x/dom-no-flush-sync': 'error',
  'react-x/dom-no-hydrate': 'error',
  'react-x/dom-no-render': 'error',
  'react-x/dom-no-render-return-value': 'error',
  'react-x/dom-no-script-url': 'warn',
  'react-x/dom-no-unsafe-iframe-sandbox': 'warn',
  'react-x/dom-no-use-form-state': 'error',
  'react-x/dom-no-void-elements-with-children': 'error',
  'react-x/web-api-no-leaked-event-listener': 'warn',
  'react-x/web-api-no-leaked-fetch': 'warn',
  'react-x/web-api-no-leaked-intersection-observer': 'warn',
  'react-x/web-api-no-leaked-interval': 'warn',
  'react-x/web-api-no-leaked-resize-observer': 'warn',
  'react-x/web-api-no-leaked-timeout': 'warn',
  'react-x/naming-convention-context-name': 'warn',
  'react-x/naming-convention-id-name': 'warn',
  'react-x/naming-convention-ref-name': 'warn',
} as const

const solidRules = {
  'solid/components-return-once': 'warn',
  'solid/event-handlers': [
    'error',
    {
      ignoreCase: false,
      warnOnSpread: false,
    },
  ],
  'solid/imports': 'error',
  'solid/jsx-no-duplicate-props': 'error',
  'solid/jsx-no-script-url': 'error',
  'solid/jsx-uses-vars': 'error',
  'solid/no-destructure': 'error',
  'solid/no-innerhtml': [
    'error',
    {
      allowStatic: true,
    },
  ],
  'solid/no-react-deps': 'error',
  'solid/no-react-specific-props': 'error',
  'solid/no-unknown-namespaces': 'off',
  'solid/prefer-for': 'error',
  'solid/reactivity': 'warn',
  'solid/self-closing-comp': 'error',
  'solid/style-prop': [
    'error',
    {
      styleProps: ['style', 'css'],
    },
  ],
} as const

const slopRules = {
  'slop/max-comment-length': 'error',
  'slop/no-chained-type-assertions': 'error',
  'slop/no-em-dash': 'error',
  'slop/no-jargon': 'error',
  'slop/no-trivial-functions': 'error',
  'slop/no-trivial-type-aliases': 'error',
  'slop/prefer-jsdoc': 'error',
} as const

const sonarjsRules = {
  'sonarjs/no-all-duplicated-branches': 'error',
  'sonarjs/no-collapsible-if': 'error',
  'sonarjs/no-commented-code': 'error',
  'sonarjs/no-dead-store': 'error',
  'sonarjs/no-duplicated-branches': 'error',
  'sonarjs/no-element-overwrite': 'error',
  'sonarjs/no-empty-collection': 'error',
  'sonarjs/no-gratuitous-expressions': 'error',
  'sonarjs/no-identical-conditions': 'error',
  'sonarjs/no-identical-expressions': 'error',
  'sonarjs/no-identical-functions': 'error',
  'sonarjs/no-invariant-returns': 'error',
  'sonarjs/no-inverted-boolean-check': 'error',
  'sonarjs/no-redundant-boolean': 'error',
  'sonarjs/no-redundant-jump': 'error',
  'sonarjs/no-unused-collection': 'error',
  'sonarjs/no-use-of-empty-return-value': 'error',
  'sonarjs/prefer-single-boolean-return': 'error',
} as const

export const vueGlobals = {
  computed: 'readonly',
  defineEmits: 'readonly',
  defineExpose: 'readonly',
  defineProps: 'readonly',
  onMounted: 'readonly',
  onUnmounted: 'readonly',
  reactive: 'readonly',
  ref: 'readonly',
  shallowReactive: 'readonly',
  shallowRef: 'readonly',
  toRef: 'readonly',
  toRefs: 'readonly',
  watch: 'readonly',
  watchEffect: 'readonly',
} as const

const astroGlobals = {
  Astro: 'readonly',
  Fragment: 'readonly',
} as const

const nextjsRules = {
  'nextjs/google-font-display': 'warn',
  'nextjs/google-font-preconnect': 'warn',
  'nextjs/inline-script-id': 'error',
  'nextjs/next-script-for-ga': 'warn',
  'nextjs/no-assign-module-variable': 'error',
  'nextjs/no-async-client-component': 'error',
  'nextjs/no-before-interactive-script-outside-document': 'error',
  'nextjs/no-css-tags': 'error',
  'nextjs/no-document-import-in-page': 'error',
  'nextjs/no-duplicate-head': 'error',
  'nextjs/no-head-element': 'error',
  'nextjs/no-head-import-in-document': 'error',
  'nextjs/no-html-link-for-pages': 'error',
  'nextjs/no-img-element': 'warn',
  'nextjs/no-page-custom-font': 'error',
  'nextjs/no-script-component-in-head': 'error',
  'nextjs/no-styled-jsx-in-document': 'error',
  'nextjs/no-sync-scripts': 'error',
  'nextjs/no-title-in-document-head': 'error',
  'nextjs/no-typos': 'warn',
  'nextjs/no-unwanted-polyfillio': 'error',
} as const

const angularRules = {
  'angular/contextual-lifecycle': 'error',
  'angular/no-empty-lifecycle-method': 'error',
  'angular/no-input-rename': 'error',
  'angular/no-inputs-metadata-property': 'error',
  'angular/no-output-native': 'error',
  'angular/no-output-on-prefix': 'error',
  'angular/no-output-rename': 'error',
  'angular/no-outputs-metadata-property': 'error',
  'angular/prefer-inject': 'error',
  'angular/prefer-standalone': 'error',
  'angular/use-lifecycle-interface': 'error',
  'angular/use-pipe-transform-interface': 'error',
} as const

const remixPackages = ['@remix-run/node', '@remix-run/react', '@remix-run/serve', '@remix-run/dev']
const reactRouterPackages = ['@react-router/node', '@react-router/react', '@react-router/serve', '@react-router/dev']

function reactRefreshRule(): readonly [string, { allowConstantExport: boolean; allowExportNames: string[] }] {
  const isUsingNext = isPackageInstalled('next')
  const isUsingRemix = remixPackages.some(packageName => isPackageInstalled(packageName))
  const isUsingReactRouter = reactRouterPackages.some(packageName => isPackageInstalled(packageName))

  return [
    'error',
    {
      allowConstantExport: isPackageInstalled('vite'),
      allowExportNames: [
        ...(isUsingNext
          ? [
              'dynamic',
              'dynamicParams',
              'revalidate',
              'fetchCache',
              'runtime',
              'preferredRegion',
              'maxDuration',
              'generateStaticParams',
              'metadata',
              'generateMetadata',
              'viewport',
              'generateViewport',
              'generateImageMetadata',
              'generateSitemaps',
            ]
          : []),
        ...(isUsingRemix || isUsingReactRouter
          ? [
              'meta',
              'links',
              'headers',
              'loader',
              'action',
              'clientLoader',
              'clientAction',
              'handle',
              'shouldRevalidate',
            ]
          : []),
      ],
    },
  ]
}

export function applyFrameworkIntegrations(state: OxlintContext): void {
  const { options, vueEnabled, plugins, addOverride, useJsPlugins, useNodeExtra, typescriptEnabled } = state
  const jsx = optionObject(options.jsx, true)
  const jsxA11y = jsx === false ? false : optionObject(jsx.a11y, false)
  const vue = optionObject(options.vue, vueEnabled)
  const nextjs = optionObject(options.nextjs, false)
  if (jsxA11y !== false) {
    plugins.add('jsx-a11y')
    addOverride([jsxGlob, tsxGlob], jsxA11yRules, jsxA11y.overrides)
  }

  applyAstroIntegration(state)

  if (vue !== false) {
    plugins.add('vue')
    addOverride(
      [vueGlob],
      {
        ...vueRules,
        ...(useJsPlugins ? { 'antfu/no-top-level-await': 'off' } : {}),
        ...(useNodeExtra ? { 'node-extra/prefer-global/process': 'off' } : {}),
        ...(typescriptEnabled ? { 'typescript/explicit-function-return-type': 'off' } : {}),
      },
      vue.overrides,
    )
  }

  applyReactIntegration(state)

  if (nextjs !== false) {
    plugins.add('nextjs')
    addOverride([sourceGlob], nextjsRules, nextjs.overrides)
  }
}

function applyAstroIntegration(state: OxlintContext): void {
  const { options, astroEnabled, overrides, normalize, useJsPlugins, useNodeExtra, typescriptEnabled } = state
  const astro = optionObject(options.astro, astroEnabled)
  if (astro === false) return

  overrides.push({
    files: [astroGlob],
    globals: astroGlobals,
    rules: Object.assign(
      {
        ...(useJsPlugins ? { 'antfu/no-top-level-await': 'off' } : {}),
        ...(useNodeExtra ? { 'node-extra/prefer-global/process': 'off' } : {}),
        ...(typescriptEnabled ? { 'typescript/explicit-function-return-type': 'off' } : {}),
      },
      normalize(astro.overrides),
    ),
  })
}

function applyReactIntegration(state: OxlintContext): void {
  const { options, plugins, useJsPlugins, addOverride, jsPlugins, typescriptEnabled } = state
  const react = optionObject(options.react, false)
  if (react !== false) {
    plugins.add('react')
    const useReactX = useJsPlugins && react.jsPlugin !== false
    addOverride(
      [sourceGlob],
      {
        ...reactRules,
        'react/only-export-components': reactRefreshRule(),
        ...(useReactX ? reactXRules : {}),
      },
      react.overrides,
    )
    if (useReactX) jsPlugins.push(resolvePlugin('react-x'))
    if (typescriptEnabled) {
      addOverride([typescriptGlob, tsxGlob], {
        'react/no-unknown-property': 'off',
        'react/style-prop-object': 'off',
      })
    }
  }
}

export function applyOptionalPluginIntegrations(state: OxlintContext): void {
  const { options, useJsPlugins, jsPlugins, addOverride, typescriptEnabled } = state
  const solid = optionObject(options.solid, false)
  const angular = optionObject(options.angular, false)
  const unocss = optionObject(options.unocss, false)
  if (solid !== false) {
    requireJsPlugins(useJsPlugins, 'The Solid integration')
    jsPlugins.push(resolvePlugin('solid'))
    addOverride(
      [jsxGlob, tsxGlob],
      {
        ...solidRules,
        'solid/jsx-no-undef': ['error', { typescriptEnabled }],
      },
      solid.overrides,
    )
  }

  if (angular !== false) {
    requireJsPlugins(useJsPlugins, 'The Angular integration')
    jsPlugins.push(resolvePlugin('angular'))
    addOverride([typescriptGlob], angularRules, angular.overrides)
  }

  applyAntislopIntegration(state)

  if (unocss !== false) {
    requireJsPlugins(useJsPlugins, 'The UnoCSS integration')
    jsPlugins.push(resolvePlugin('unocss'))
    addOverride(
      [sourceGlob],
      {
        'unocss/order': 'warn',
        ...(unocss.attributify === false ? {} : { 'unocss/order-attributify': 'warn' }),
        ...(unocss.strict === true ? { 'unocss/blocklist': 'error' } : {}),
      },
      unocss.overrides,
    )
  }
}

function applyAntislopIntegration(state: OxlintContext): void {
  const { options, useJsPlugins, jsPlugins, addOverride } = state
  const antislop = optionObject(options.antislop, false)
  if (antislop === false) return
  requireJsPlugins(useJsPlugins, 'The antislop integration')
  const useSlop = antislop.slop !== false
  const useSonarjs = antislop.sonarjs !== false
  const cognitiveComplexity = antislop.cognitiveComplexity ?? 15

  if (useSlop) jsPlugins.push(resolvePlugin('slop'))
  if (useSonarjs) jsPlugins.push(resolvePlugin('sonarjs'))

  addOverride(
    [sourceGlob],
    {
      ...(useSlop ? slopRules : {}),
      ...(useSonarjs
        ? {
            ...(cognitiveComplexity === false
              ? {}
              : { 'sonarjs/cognitive-complexity': ['error', cognitiveComplexity] }),
            ...sonarjsRules,
          }
        : {}),
    },
    antislop.overrides,
  )
}
