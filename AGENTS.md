# AGENTS.md — @assemblyvoting/electa-ui

Project rules for every coding agent and reviewer (Claude Code reads it through the
`CLAUDE.md` symlink).

Vue 3 + Bootstrap 5.3 component library ("Electa UI") for Assembly Voting / Lumi election
products. Published to npm; consumed by election-client, conference,
verification site and rustee app — both as an npm dependency and live via devbox `dist/` bind-mounts.

Also read: [.github/copilot-instructions.md](.github/copilot-instructions.md) (team style
rules) and [doc/architecture.md](doc/architecture.md) (the "why" behind the design).
Repeatable procedures: `.claude/skills/new-component/`. Reviewing a PR: also follow
[REVIEW.md](REVIEW.md), which Copilot code review reads on every PR.

Where CI enforces a rule, the rule names the check that fails. A rule without one relies
on review (REVIEW.md).

## Commands (Yarn 1 only — never npm/pnpm; `packageManager: yarn@1.22.22`)

```sh
yarn --frozen-lockfile      # install
yarn dev                    # playground (src/App.vue) — hack freely, NEVER commit App.vue changes
yarn storybook              # Storybook dev on :6006
yarn test                   # unit tests, watch mode (jsdom)
yarn test-coverage          # unit tests + coverage — CI gate
yarn test-storybook         # every story in headless Chromium + axe, light and dark — CI gate
yarn lint                   # oxlint, eslint, then stylelint, all --fix
yarn build                  # type-check (vue-tsc) + vite lib build → dist/
yarn build-storybook        # already sets NODE_OPTIONS=--max_old_space_size=8096; raw `storybook build` OOMs
```

CI (CircleCI) runs on every branch: `yarn lint` → `yarn test-coverage` → `yarn build` →
`yarn build-storybook`, plus a license check and the storybook/Playwright test job.
Before finishing non-trivial work run: `yarn lint && yarn test-coverage && yarn build`.

## Architecture in one paragraph

Components live in `src/components/{atoms,molecules,organisms,templates}/AVName/` with all
assets co-located. Everything public flows through two barrels — `src/components/index.ts`
and `src/index.ts` — and the package installs as a Vue plugin whose `install()` globally
registers every component and `provide`s the i18n instance and `iconNames` (DI contract —
do not break it). `src/index.ts` registers, re-exports and declares in Vue's
`GlobalComponents` (so host apps' `vue-tsc` checks the props they pass) whatever
`src/components/index.ts` exports, so that barrel exports components and nothing else. Domain types come from `@assemblyvoting/types`, always imported via
`@/types`. Story/spec fixtures come from factories in `src/examples` (`getOption`,
`getContest`, ...) — never inline domain objects.

## Adding a component — definition of done

Full procedure + file templates: `.claude/skills/new-component/SKILL.md`. The 6 touchpoints:

1. `src/components/<level>/AVFoo/` — `AVFoo.vue`, `AVFoo.scss`, `AVFoo.stories.ts`,
   `AVFoo.spec.ts`, `index.ts` (3-line default export); plus `AVFoo.messages.ts` if it has
   text and `AVFoo.types.ts` if it has public prop types.
2. `src/components/index.ts` — export in the correct `// ATOMS/MOLECULES/...` section.
   That alone registers, exports and types it in `src/index.ts`.
3. Translated? Register the messages file in `src/i18n/LocalMessages.ts`
   (`src/i18n/messages.spec.ts` fails if you don't).
4. Has `.types.ts`? Re-export from `src/types/components.ts`, which `src/index.ts` exports
   to consumers.
5. New option unions? `as const` array in `src/constants/components.ts` (SCREAMING_SNAKE,
   grouped under a `// AVFoo` comment) + derived type; reuse the array as Storybook options.
6. Rendered inside other components' stories? Also register in `.storybook/preview.ts`.

Missing `.spec.ts` will sink the coverage gate: thresholds are lines 90 / functions 90 /
statements 80 / branches 70 over `src/components/**` + `src/helpers/**` (exclusions in
`vitest.config.ts` need written rationale).

## House patterns (follow the majority, not the exceptions)

- `<script setup lang="ts">` + Composition API. `AVIcon`'s render-function style is a
  legacy special case — don't copy it.
- Props: runtime object form, `type: String as PropType<X>`. **Zero** components use
  `withDefaults` or `defineProps<T>()` — don't introduce them.
- Emits: array-form `defineEmits([...])`; `v-model` events are `update:propName`.
- i18n: components **never** call `useI18n()` or `inject("i18n")` directly. They take a
  `locale: PropType<SupportedLocale>` prop and one line —
  `const { locale: i18nLocale, t } = useLocalization(() => props.locale)`
  (`src/composables/useLocalization.ts`). Precedence is prop → locale provided by the
  nearest AV ancestor → injected i18n instance; `localI18n` is the inject default, which
  is what keeps tests, Storybook and the playground working. Never destructure
  `i18n.global.t` — it binds to the host app's global locale, so the library's chrome
  would stay in the admin language while content translated. Only entry-point components
  need `:locale`; it reaches children via `provide`, so don't hand-forward it.
- Translation keys: `t("js.components.AVFoo.snake_case_key")`; HTML-bearing strings get
  an `_html` suffix. Messages files must cover **every locale** in `SUPPORTED_LOCALES`
  (from `@assemblyvoting/types`). These files are only used locally (Storybook, tests,
  playground). In production the translations come from the host app: in most cases from
  conference's translations endpoint (`js.components.*` keys in conference's
  `config/locales/frontend/js.<locale>.yml`); some apps ship their own, such as
  rustee-app (`src/locales/<locale>.yml`). So no translator ever fills these files in.
  Whenever you add or change a key, write the translation in every locale yourself: never
  leave it empty or in English. `src/i18n/messages.spec.ts` fails on a missing locale, a
  key that differs from `en`, an empty value or an unregistered messages file.
- Untranslated text in component templates fails lint, through two rules in
  `eslint.config.js`: `vue/no-bare-strings-in-template` (plain text and static attributes
  such as `aria-label="..."`) and `@intlify/vue-i18n/no-raw-text` (string literals inside
  `{{ }}`, such as `{{ ok ? "Yes" : "No" }}`). Text made only of punctuation is allowed.
  - If a new symbol trips them (say `±`), add it to `noRawTextIgnorePattern` in
    `config/eslint.js` instead of adding a disable comment on that line.
  - A disable comment is only for text no voter ever sees (Storybook-only content). Name
    the rule and give a reason after `--`. When the text starts on the comment's own line,
    `disable-next-line` doesn't apply; use an `eslint-disable` / `eslint-enable` pair (see
    `AVResourceSection.vue`).
  - Punctuation that is part of a sentence or depends on the locale belongs in the
    translation, not the template: French writes `50 %` and `Statut :`.
  - **Reviewers:** lint can't see text that reaches the template any other way. Check for
    untranslated strings in bound attributes (`:title="'Close'"`, ``:aria-label="`...`"``),
    in values returned by methods and computed properties, in props passed to child
    components, and in messages built in `<script>` (toasts, errors, `alert`).
- Styles: external file linked as `<style scoped lang="scss" src="./AVFoo.scss" />`;
  class names `AVFoo--modifier`; layout via Bootstrap utilities in the template, SCSS only
  for what utilities can't express.
- Test hooks: `data-test="kebab-case"` attributes, used by both specs and stories.
- Stories: CSF3 with `render: Template` functions, `tags: ["autodocs"]`,
  `title: "Design System/<Level>/AVFoo"`, `Meta` imported from `@/types`.

## Styling rules — each one broke production before being written down

The library ships **two** style deliverables (see doc/architecture.md §styling):
compiled `dist/styles.css` (component styles only, no Bootstrap core) and the **raw**
`src/bootstrap/bootstrap.customized.scss`, which consumer apps compile themselves.

1. Every Bootstrap variable override in `bootstrap.customized.scss` must be `!default`
   unless it's non-negotiable brand styling — the file ships raw, and a hard-set value
   silently blocks downstream overrides (commit `6cf1b9a`).
2. Bootstrap SCSS imports use the full relative `../../node_modules/bootstrap/scss/...`
   path — never an alias. The path must resolve from `dist/src/bootstrap/` inside a
   consumer's `node_modules` (warning comment in `vite.config.ts`; this is why
   `bundledDependencies: ["bootstrap"]` exists).
3. Use `var(--bs-*)` tokens, not literal colors, and check the prefix character by
   character: `var(bg-gray-300)` compiles fine and renders nothing (commit `1760437`).
   Stylelint (`config/stylelint-dark-mode.js`, applied to `src/components` by
   `.stylelintrc.json`) enforces this in component SCSS: no hex, named or
   numeric `rgb()`/`hsl()` colours, no `--bs-gray-*` or `--bs-light/dark/white/black`
   (they ignore dark mode), and `var()` must name a `--` property. A token inside
   `rgb()` is fine, e.g. `rgb(var(--bs-black-rgb), 0.1)` for a shadow. A deliberate
   fixed colour (text on a coloured fill) takes a `stylelint-disable-next-line` with the
   reason. Keep the comma form: the `--bs-*-rgb` variables hold comma triplets, so
   `rgb(var(--bs-black-rgb) / 10%)` is invalid CSS.
4. `--av-theme-*` variables are the host app's contract — the library only consumes them.
   `src/bootstrap/mock.scss` mocks them for Storybook/dev and must never ship.
5. Fonts are self-hosted `@fontsource` only — election clients must not call third-party
   CDNs (commit `85945d5`). A bare `@fontsource/<font>` import gives only weight 400;
   import every weight you use (commit `260d5c7`).
6. Never `@import` Bootstrap SCSS inside a scoped `<style>` — it re-emits the whole
   utilities layer per component into `styles.css`. Four legacy offenders exist
   (AVOption, AVSubmissionHelper, AVSplitHelper, AVResourceSection); don't add a fifth.
7. RTL: no consumer app builds an RTL Bootstrap, so the directional utilities (`ms-*`,
   `pe-*`, `text-start`, `float-end`, `start-0`, `border-end`, ...) are plain left/right
   and don't flip in Arabic. `vue/no-restricted-class` fails lint on them. Use `gap-*`
   between siblings, or a class in the component's SCSS with logical properties
   (`margin-inline-start`, `padding-inline-end`, `border-inline-start`,
   `text-align: start`); in inline styles too (`border-inline-start-color: ${color}`).
   Stylelint fails on `margin-left`, `padding-right`, `text-align: left` and the like in
   SCSS, and ESLint in `style`, `:style` and style strings built in `<script>`. Not every
   logical property works in our target browsers (see Pitfalls): `inset-inline-*` (for
   `left`/`right`) and `float: inline-*` don't. For those, set the LTR side as the default
   and override it under `[dir="rtl"] &` in SCSS, with a `stylelint-disable` comment (see
   `AVOption.scss`). Don't use a `[dir="ltr"]` rule: hosts that set no `dir` would get
   neither side. Don't read the direction in JavaScript either.
   Wrap data text (option titles, write-ins, values) that sits next to punctuation or
   other text in `<bdi>`, so a Latin name in an Arabic sentence doesn't reorder the line.
   In Storybook, the RTL toolbar toggle or the Arabic locale sets `dir` on `<html>`, as the
   host apps do. Nothing in CI checks the result, so look at changed stories in RTL.
8. Order inside `bootstrap.customized.scss` is load-bearing: flags/maps → `functions` →
   palette/overrides → `variables` → `$utilities`/`$theme-colors` merges → `bootstrap`.
   Insert changes at the correct layer.
9. Dark mode is Bootstrap-native (`$enable-dark-mode`, `$color-mode-type: data`): the host
   app sets `data-bs-theme="dark"` on an ancestor and components inherit it. Components
   **never** take a `theme` prop and never branch on one in the template — paint with
   body tokens (`text-body`, `text-body-70`, `bg-body-alt-10`, from `_body_opacity.scss`) and
   put anything that needs a real dark-mode override behind a `[data-bs-theme="dark"]`
   selector in the component's SCSS or in `_dark_mode.scss`. `AVVerticalStep` and
   `AVAnimatedMenuButton` still carry the legacy `theme` prop (`Theme` from
   `@assemblyvoting/types`; AB#31421); migrate them when touched, don't copy them.
   `yarn test-storybook` runs axe on every story in dark mode too, so unreadable dark-mode
   text fails CI. Non-text contrast (borders, icons, surfaces) and a new `theme` prop
   aren't checked: review catches those.
   Any new partial `bootstrap.customized.scss` `@import`s must also be added to the
   `viteStaticCopy` targets in `vite.config.ts` — the raw SCSS ships and a missing
   partial breaks the consumer's Sass build, not ours.
10. **Always prefer the body-opacity utilities for neutrals**, in this order:
    1. `text-body-{10..90}` / `bg-body-{10..90}` (and the `-alt-*` counterparts for
       inverted surfaces) from `_body_opacity.scss` — derived from `--bs-body-color-rgb`,
       so they follow `data-bs-theme` _and_ give 10% emphasis steps. `bg-body-*` is the
       opposite mode's body colour, so in dark mode it nearly matches the page: for a grey
       surface that must stand out in both modes (badges, panels, the old `bg-secondary`)
       use `bg-body-alt-*`, e.g. `bg-body-alt-10`.
    2. Plain Bootstrap body tokens (`text-body`, `bg-body`, `bg-body-tertiary`) when a
       coarse step is genuinely all you need.
    3. Never `text-muted` (deprecated in Bootstrap 5.3 — it's now just an alias for
       `var(--bs-secondary-color)` — and a single fixed muting level): use `text-body-70`
       or whichever step reads right.
    4. Never `--bs-gray-*` / `text-gray-*` / `bg-gray-*`, and not the `secondary`
       utilities either. `bg-secondary`/`text-secondary` resolve to the brand `$secondary`
       (`#eeeeee`), a fixed light grey that stays light in dark mode; `--bs-gray-*` is a
       frozen palette. `text-body-secondary` does adapt, but it's one coarse step with no
       emphasis control, so reach for `text-body-70` instead.
    5. Not `text-dark`, `bg-white`, `bg-light` or `bg-dark` either: fixed colours that
       don't follow the mode. Use `text-body`, `bg-body`, `bg-body-tertiary` or
       `bg-body-alt-*`.

    In component templates, `vue/no-restricted-class` fails lint on all of these. For a
    deliberate fixed colour (e.g. a white card on a coloured hero), disable it on that line
    with a reason.

## Shared with the apps

`config/` holds lint and build settings that ui-library uses and the apps import, so the
rules above aren't copied into every repo. The build copies it to `dist/config/`, and
`package.json` exports it:

- `@assemblyvoting/electa-ui/eslint`: `templateRules({ darkMode })` for Vue templates
  (translated text, labelled controls, RTL-safe classes and inline styles; `darkMode` adds
  the fixed-colour bans from styling rule 10). Apps register the plugins themselves.
- `@assemblyvoting/electa-ui/stylelint` and `/stylelint-dark-mode`: the RTL and `var()`
  rules, and those plus the colour rules from styling rule 3.
- `@assemblyvoting/electa-ui/browsers`: `cssTarget` for Vite.

A change in `config/` changes the apps' lint or build, so `version-check` counts it as
shipped code. `setDocumentLocale(locale)` (main entry) sets `lang` and `dir` on `<html>`
with types' `isRtlLocale()`: apps call it instead of keeping their own RTL list.

## Testing

- **Unit** (`yarn test-coverage`): jsdom, chai-style assertions, co-located
  `AVFoo.spec.ts`. Standard mount options: `global.provide: { i18n: localI18n }`
  (import from `@/i18n`), real children in `global.components`, stub `AVIcon` as
  `{ template: "<span />" }` and the FloatingVue directive as `tooltip: () => {}`.
- **Storybook** (`yarn test-storybook`): every story is smoke-rendered in Chromium with
  axe checks at `test: "error"`, twice: in light mode (`storybook` project) and in dark
  mode (`storybook-dark`). An a11y violation in either fails CI. Components must meet
  WCAG AA. Exceptions require a justified rule-disable in `.storybook/parameters.ts`
  or story-level `parameters` (see `AVIcon.stories.ts` for the pattern). Never give a
  disabled rule a `selector`: axe then limits the rule to that selector instead of
  skipping it, so it ends up off everywhere. To skip elements, use `context.exclude`.
- **Accessibility lint** (`yarn lint`): `eslint-plugin-vuejs-accessibility` checks templates
  (missing `alt`, clickable elements without a keyboard handler, ...). Use a real `<button>`
  for anything clickable. A wrapper whose click only gives the mouse a bigger target, while
  a control inside handles the keyboard, takes a disable comment naming that control.
- **Layout stories:** components that render lists or lay out buttons get `Mobile` stories
  (`globals: { viewport: { value: "mobile375" } }`) and, for lists, `ManyItems` and
  `LongText` stories built from the `many` / `long_text` factory arguments. Give them
  `play: expectNoOverflow` from `.storybook/checks.ts`: it fails when content is wider
  than its box, which Storybook's padded canvas often hides.

## Release & branches

- **Two kinds of version**: releases `X.Y.Z` are published **only from main** and go to
  npm `latest`. Pre-releases `X.Y.Z-<name>.N` (`-beta.0`, `-sprintname.0`, `-hotfix.1`, ...)
  are published from any other branch and go to the dist-tag `<name>` (the first
  pre-release identifier: `6.2.0-beta.1` → `--tag beta`).
- **PRs into main are checked** by the `version-check` GitHub Action
  (`scripts/check-version.mjs`):
  - a pre-release version never merges into main, no exceptions;
  - a PR that changes `src/` (stories, specs and `App.vue` excluded) or runtime
    dependencies must bump the version above main's, to one not yet on npm.
  - Exempt from the bump (not from the pre-release rule): dependabot PRs, and PRs with the
    `skip-version` label or `[skip version]` in the title — give the reason in the PR.
- **Publishing is tag-driven**: after merge, push a `vX.Y.Z` git tag that exactly matches
  `package.json`. The tag triggers the CircleCI `publish` job (only after lint/test/build,
  license check, and Playwright all pass). The job fails if the tag doesn't match
  `package.json`, or if a release version's commit isn't on main. `prepublishOnly`
  rebuilds, so the publish is always from a fresh build.
- **Branch strategy**: `main` = stable line. `SPRINT/sprintname` = long-lived customer branch,
  version-suffixed `-sprintname`, periodically synced **from** main ("Sync sprintname with main"
  PRs) — never the other direction without review. `v*-hotfix*` branches patch old lines
  and publish as `X.Y.Z-hotfix.N`.
- **License gate**: any new dependency with a license not already permitted in
  `doc/dependency_decisions.yml` fails the `docker/license-checker` job. Add a decision
  entry (license_finder format) in the same PR.

## Pitfalls

- The library's compiled CSS targets the oldest browsers conference supports
  (`cssTarget` in `config/browsers.js`, copied from conference's `browsers.json`), so the
  minifier writes `min-width` media queries and adds the vendor prefixes those browsers
  need. Don't hand-write vendor prefixes, and update the target when `browsers.json` changes.
- `bootstrap.customized.scss` disables two stylelint rules at the top
  (`scss/no-global-function-names`, `no-invalid-position-at-import-rule`). Both go away
  with the pending `@use` migration, not before.
- `src/App.vue` is a playground. Use it, never commit changes to it.
- In devbox, consuming apps bind-mount this repo's `dist/` directly into their
  `node_modules`. `vite build --watch` deliberately does NOT empty `dist/`
  (`emptyOutDir: !isWatch` in `vite.config.ts`) — keep it that way.
- Playwright is pinned in three places that must move together: `package.json`
  `resolutions`, and the CircleCI `mcr.microsoft.com/playwright:v<X>-noble` executor image.
- Pre-commit (husky) runs lint-staged (config in `package.json`) on staged files only:
  oxlint, eslint and prettier, the same linters as `yarn lint` in CI.
- ESLint only runs what oxlint can't (mainly Vue template rules): `eslint-plugin-oxlint` turns
  off the rest, except in files oxlint ignores (specs, stories), which ESLint lints in full.
  To silence an oxlint rule use `oxlint-disable-next-line <rule>`; `eslint --fix` deletes
  `eslint-disable` comments for rules ESLint no longer runs.
- The SCSS layer still uses `@import` (deprecated by Sass; deprecations silenced in
  `vite.config.ts`). A `@use` migration is pending — don't half-migrate single files.
- `vue/max-props` is capped at 14 (oxlint fails above it). If a component needs more, its API is wrong —
  group props into an object type in `.types.ts` instead.
