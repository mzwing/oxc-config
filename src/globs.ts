export const sourceExtensions = '{js,mjs,cjs,jsx,mjsx,cjsx,ts,mts,cts,tsx,mtsx,ctsx}'

export const sourceGlob = `**/*.${sourceExtensions}`
export const jsxGlob = '**/*.{jsx,mjsx,cjsx}'
export const typescriptGlob = '**/*.{ts,mts,cts}'
export const tsxGlob = '**/*.{tsx,mtsx,ctsx}'
export const astroGlob = '**/*.astro'
export const vueGlob = '**/*.vue'

export const testGlobs = [
  `**/__tests__/**/*.${sourceExtensions}`,
  `**/*.spec.${sourceExtensions}`,
  `**/*.test.${sourceExtensions}`,
  `**/*.bench.${sourceExtensions}`,
  `**/*.benchmark.${sourceExtensions}`,
]

export const defaultExcludeGlobs = [
  '**/node_modules',
  '**/dist',
  '**/coverage',
  '**/output',
  '**/.output',
  '**/.next',
  '**/.nuxt',
  '**/.svelte-kit',
  '**/.vercel',
  '**/.cache',
  '**/.temp',
  '**/.tmp',
  '**/tmp',
  '**/.history',
  '**/.vitepress/cache',
  '**/.changeset',
  '**/.idea',
  '**/.yarn',
  '**/package-lock.json',
  '**/yarn.lock',
  '**/pnpm-lock.yaml',
  '**/bun.lockb',
  '**/CHANGELOG*.md',
  '**/LICENSE*',
  '**/*.min.*',
  '**/__snapshots__',
  '**/vite.config.*.timestamp-*',
  '**/auto-import?(s).d.ts',
  '**/components.d.ts',
  '**/.context',
  '**/.claude',
  '**/.agents',
  '**/.*/skills',
]
