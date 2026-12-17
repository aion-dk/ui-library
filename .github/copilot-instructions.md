# Project Guidelines

> Companion docs: [AGENTS.md](../AGENTS.md) (extended rules incl. styling sharp edges and
> the release/branch model) and [doc/architecture.md](../doc/architecture.md) (the "why"
> behind the build, styling, i18n, and release design). Step-by-step procedures live in
> [.claude/skills/](../.claude/skills/). This file stays the quick style reference.
> Rules marked _(lint)_ or _(CI)_ fail a check, so there's no need to point them out in a
> review; [REVIEW.md](../REVIEW.md) lists what only a reviewer can catch.

## Code Style

- Use Vue 3 SFCs with `<script setup lang="ts">` and Composition API patterns used under `src/components/**`. NEVER use Options API or class-based components.
- Keep component assets co-located in the component directory:
  - `.vue`, `.types.ts`, `.messages.ts`, `.scss`, `.spec.ts`, `.stories.ts`, and `index.ts`.
- Prefer shared types and constants from `src/types/**` and `src/constants/**` instead of redefining local enums/unions.
- Use `@` imports for project source paths (alias to `src/`).
- Use always yarn for package management and scripts; avoid npm, pnpm or similar if possible.

## Dark Mode And Styling

- Dark mode is Bootstrap-native: the host app sets `data-bs-theme="dark"` on an ancestor and components inherit it. Never add a `theme` prop to a component and never branch on one in a template.
- For neutrals, always prefer the body-opacity utilities — `text-body-{10..90}` / `bg-body-{10..90}` and their `-alt-*` counterparts from `src/bootstrap/_body_opacity.scss` — over anything else. They derive from `--bs-body-color-rgb`, so they follow `data-bs-theme` and still give 10% emphasis steps.
- Never use `text-muted` _(lint)_ — Bootstrap deprecated it in 5.3 (now just an alias for `var(--bs-secondary-color)`) and it offers one fixed muting level. Use `text-body-70`, or whichever step reads right.
- Never use `--bs-gray-*` / `text-gray-*` / `bg-gray-*` (frozen palette) and avoid the `secondary` utilities too _(lint)_: `bg-secondary`/`text-secondary` are the brand `$secondary` (`#eeeeee`) and stay light in dark mode, while `text-body-secondary` adapts but is a single coarse step — use `text-body-70`. Plain `text-body`/`bg-body`/`bg-body-tertiary` are fine when a coarse step really is all you need.
- Anything a token can't express goes behind a `[data-bs-theme="dark"]` selector in the component's `.scss`.
- No literal colours in component SCSS: hex, named and numeric `rgb()`/`hsl()` fail stylelint _(lint)_. Use `var(--bs-*)` tokens.
- RTL: no host app builds an RTL Bootstrap, so `ms-*`/`pe-*`/`text-start`/`start-0` and `margin-left`/`padding-right` don't flip _(lint)_. Use `gap-*` or logical properties (`margin-inline-start`) in the component's SCSS; see AGENTS.md, styling rule 7.
- `AVVerticalStep` and `AVAnimatedMenuButton` still use the legacy `theme` prop; migrate them when you touch them rather than following their pattern.
- In Storybook the backgrounds toolbar is the dark/light switch — it sets `data-bs-theme` on the story wrapper (`.storybook/decorators.ts`). `yarn test-storybook` runs every story in both modes with axe _(CI)_.

## Architecture

- This is a component library organized by design-system levels in `src/components/`:
  - `atoms/`, `molecules/`, `organisms/`, `templates/`.
- Register and export components through the central barrels:
  - `src/components/index.ts`
  - `src/index.ts`
- The library is installed as a Vue plugin and provides shared dependencies through DI; preserve this contract when changing component initialization.

## i18n And Dependency Injection

- Components are expected to support provided i18n from host apps and local fallback i18n.
- Translated components get their locale and `t`/`d` from `useLocalization` (`src/composables/useLocalization.ts`), e.g. `const { locale: i18nLocale, t } = useLocalization(() => props.locale);` (for example `src/components/atoms/AVSpinner/AVSpinner.vue`). Never call `useI18n()`, never `inject("i18n")` directly, and never destructure `i18n.global.t` — that binds translations to the host app's global locale rather than the resolved one.
- Precedence is `locale` prop → locale provided by the nearest AV ancestor → injected i18n instance. Only entry-point components need to be passed `:locale`; it propagates to children automatically, so don't add manual `:locale` forwarding.
- Do not remove i18n fallback behavior; it is required for tests, Storybook, and playground usage.
- Add every new i18n key to all languages (`SUPPORTED_LOCALES`) in the component's `*.messages.ts`, translated, never empty or in English. `src/i18n/messages.spec.ts` fails on a missing locale or key _(CI)_.
- Text in templates must go through `t()`: untranslated text fails lint _(lint)_.

## Build And Test

- Install: `yarn --frozen-lockfile`
- Dev server: `yarn dev`
- Build library: `yarn build` (runs type-check + build)
- Type-check only: `yarn type-check`
- Unit tests: `yarn test`
- Coverage: `yarn test-coverage`
- Stories with axe, light and dark: `yarn test-storybook`
- Lint/fix: `yarn lint`
- Storybook dev: `yarn storybook`
- Storybook build: `yarn build-storybook` (can require high memory)

Before finalizing non-trivial changes, run the most relevant checks (usually `yarn test-coverage`, `yarn build` and `yarn build-storybook`).

## Testing And Coverage Conventions

- Vitest coverage targets `src/components/**` with thresholds configured in `vitest.config.ts` _(CI)_.
- Components that render lists or lay out buttons get `Mobile`, `ManyItems` and `LongText` stories with `play: expectNoOverflow` (AGENTS.md, Testing).
- Anything clickable is a real `<button>` or has keyboard handlers _(lint)_.
- Avoid adding coverage exclusions without clear rationale.
- Storybook docs and some support files are intentionally excluded from coverage (`*.stories.ts`, `*.mdx`, `*.messages.ts`, `*.types.ts`).

## Repo-Specific Pitfalls

- `storybook-static/`, `coverage/`, and `dist/` are generated outputs; avoid manual edits.
- In SCSS files, do not introduce bootstrap path aliases; follow the note in `vite.config.ts`.
- Keep exports and plugin registration synchronized when adding/removing components so both named imports and plugin usage remain correct.
