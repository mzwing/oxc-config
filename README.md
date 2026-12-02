# @mzwing/oxc-config

Shared [Oxlint](https://oxc.rs/docs/guide/usage/linter/) and [Oxfmt](https://oxc.rs/docs/guide/usage/formatter/) configuration built on [`@antfu/eslint-config`](https://github.com/antfu/eslint-config).

Unsupported upstream lint rules are tracked in [`migration.md`](./migration.md).

## CLI

Run the interactive wizard:

```bash
pnpm dlx @mzwing/oxc-config@latest
```

Or run non-interactively:

```bash
pnpm dlx @mzwing/oxc-config@latest --yes --typescript --framework react --framework nextjs
```

The CLI detects TypeScript and frameworks (`angular`, `astro`, `nextjs`, `react`, `solid`, `svelte`, `unocss`, `vue`), creates `oxlint.config.ts` and `oxfmt.config.ts`, updates `package.json` (`scripts`, `lint-staged`, and `devDependencies`), migrates `.eslintignore` and `.prettierignore`, and updates `.vscode/settings.json`. It never deletes legacy ESLint or Prettier files or overwrites existing Oxc configs.

## Manual Install

```bash
pnpm add -D @mzwing/oxc-config oxlint oxfmt
```

Create `oxlint.config.ts` and `oxfmt.config.ts`:

```ts
// oxlint.config.ts
import oxlint from '@mzwing/oxc-config'

export default oxlint()
```

```ts
// oxfmt.config.ts
import { oxfmt } from '@mzwing/oxc-config'

export default oxfmt()
```

Add scripts to `package.json`:

```json
{
  "scripts": {
    "format": "oxfmt --write .",
    "format:check": "oxfmt --check .",
    "lint": "oxlint",
    "lint:fix": "oxlint --fix"
  }
}
```

## Oxlint

TypeScript, Vue, and Astro are auto-detected when installed, and can be overridden with the `typescript`, `vue`, and `astro` options. For `.astro` files, Oxlint checks frontmatter and `<script>` blocks while template and compiler diagnostics require `astro check`. Type-aware rules require `oxlint-tsgolint` (`pnpm add -D oxlint-tsgolint`); pass `--tsconfig ./path/to/tsconfig.json` to the `oxlint` CLI when using a custom `tsconfig.json` path.

Pass `jsPlugins: false` to keep only native Rust rules. `jsdoc`, `node`, and `react` also accept `{ jsPlugin: false }` to disable only their JS plugins. Optional integrations `angular`, `solid`, `unocss`, and `antislop` (`eslint-plugin-slop` and `eslint-plugin-sonarjs`) require JS plugins and cannot be combined with `jsPlugins: false`.

## Oxfmt

`oxfmt()` applies Antfu-style formatting defaults (`oxfmtDefaults` in [`src/oxfmt.ts`](./src/oxfmt.ts)) and forwards native Oxfmt options. Use `ignores` instead of `ignorePatterns`.

```ts
import { oxfmt } from '@mzwing/oxc-config'

export default oxfmt({
  singleQuote: false,
  useTabs: true,
})
```

Enable `svelte: true` or `astro: true` to format `.svelte` and `.astro` files when `svelte` or `@astrojs/compiler-rs` is installed:

```ts
export default oxfmt({
  astro: true,
  svelte: true,
})
```

## Editor

Install the `oxc.oxc-vscode` extension and set it as the default formatter. The CLI updates `.vscode/settings.json` without removing comments or unrelated settings.

## Credits

Built on [`@antfu/eslint-config`](https://github.com/antfu/eslint-config).

## License

MIT
