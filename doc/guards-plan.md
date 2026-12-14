# Plan: recurring-bug guards for ui-library

This plan is temporary and will be deleted once done: no lasting file should link to it.

Repo-level work only. The company-wide pieces (the `lumi-preflight` plugin, the weekly bug report, the PR review step) live elsewhere and are not part of this plan.

## Why

This comes from the Phase 0 baseline, a classification of every fix and board bug since January 2025. For ui-library it found:

- 52 product bugs. The top categories were voting-type rendering (11), layout and responsive (11), colours and dark mode (9), and input validation (4).
- 9 PRs that did nothing but bump the version after the PR that should have done it. Twice a beta version reached main and needed a follow-up PR. 52 of the 126 PRs that changed `src/` merged without a bump.
- Several rules in `CLAUDE.md` that nothing enforces:
  - colour tokens instead of literal colours
  - no `text-muted`, `text-gray-*` or `bg-secondary`
  - every locale in `SUPPORTED_LOCALES` in every messages file

Each step below turns one of these into a check that runs in CI, and in the pre-commit hook where it's fast enough.

## Current state (checked 2026-12-14)

- `yarn lint` runs oxlint then eslint. CI runs lint, then coverage, then build, then build-storybook. `test-storybook` runs every story with axe at `error`.
- The husky pre-commit runs `npx lint-staged --no-stash`. Two lint-staged configs exist: `package.json` (eslint on JS and TS, prettier on js/css/md) and `.lintstagedrc.json`, which is dead. oxlint doesn't run on commit, and nothing lints SCSS. `CLAUDE.md` says the hook runs `yarn format` over `src/`, which is out of date.
- 12 component SCSS files contain literal colours, mostly `rgba(0, 0, 0, …)` box-shadows plus a white gradient in `AVShowMore`.
- 21 uses of deprecated utility classes in 8 components: `bg-secondary`, `text-gray-800`, `bg-gray-300`, `bg-gray-700` and `text-muted`.
- 27 `*.messages.ts` files, all registered in `src/i18n/LocalMessages.ts`. Nothing checks that each one has every locale in `SUPPORTED_LOCALES` and the same keys.
- Storybook has RTL (`storybook-addon-rtl`) but no dark-mode switch, so axe never checks contrast in dark mode.
- Versioning and tagging are manual. A tag `vX.Y.Z` triggers `publish`.

## Steps

Each step is one PR and can ship on its own. Where a check would fail on existing code, start with an allowlist or a warning and remove it in a follow-up. Don't fix everything in the PR that adds the check.

### 1. Version checks on PRs into main, and in publish

Releases (`X.Y.Z`) come only from main; pre-releases (`X.Y.Z-<name>.N`, hotfixes included) from any other branch. So the checks run only on PRs that target main, and branches stay free to publish pre-releases.

- A GitHub Action, `version-check`, runs `scripts/check-version.mjs` on PRs into main (CircleCI doesn't know a PR's target branch). It fails when:
  - `package.json` has a pre-release version. No exceptions.
  - the PR changes `src/` (stories, specs and `App.vue` excluded) or runtime dependencies, and the version isn't above main's or is already on npm.
- Dependabot PRs and PRs with the `skip-version` label (or `[skip version]` in the title) don't need a bump. The pre-release rule still applies to them.
- The CircleCI `publish` job checks that the tag matches `package.json`, publishes a pre-release to the dist-tag named by its first identifier (`beta`, `sprintname`, `hotfix`), and refuses a release whose commit isn't on main.
- After merge, make `version-check` a required status check on main.
- Optional, as a separate PR: a job on `main` that creates and pushes the `vX.Y.Z` tag when the version changed. That removes the manual tag step too. Needs a deploy key or token with push rights to tags.

Done when a PR into main that changes a component without a bump, or carries a `-beta` version, fails with a message saying which version main has.

### 2. One pre-commit setup that matches CI

- Delete `.lintstagedrc.json` and keep the `package.json` config.
- In lint-staged, add oxlint on staged JS and TS, prettier on `*.scss` and `*.vue`, and stylelint once step 3 lands.
- Fix the pre-commit description in `AGENTS.md` (step 8).

Done when a commit that would fail `yarn lint` in CI is stopped locally.

### 3. Stylelint for SCSS

- Add `stylelint`, `stylelint-config-standard-scss` and a small config. Rules:
  - `color-no-hex`, plus `function-disallowed-list: ["rgb", "rgba", "hsl", "hsla"]` for component SCSS (`src/components/**`). Not for `src/bootstrap/**`, which defines the palette.
  - `declaration-property-value-disallowed-list` / `custom-property-pattern` checks so that `var(` must be followed by `--`. Catches `var(bg-gray-300)` (commit `1760437`).
  - Disallow `--bs-gray-*` in component SCSS.
- Add `lint:stylelint` to `yarn lint`, so CI and lint-staged pick it up.
- Baseline: allowlist the 12 files with literal colours. Follow-up PR: move the shared `0 1px 1px rgba(0,0,0,.1)` shadow to a token (for example `--av-shadow-sm` or Bootstrap's `$box-shadow-sm`) and make `AVShowMore`'s gradient use `--bs-body-bg-rgb`, which also fixes it in dark mode.

Done when a new literal colour in component SCSS fails `yarn lint`.

### 4. Deprecated utility classes in templates

- Enable `vue/no-restricted-class` in `eslint.config.js` for `text-muted`, `/^text-gray-\d+$/`, `/^bg-gray-\d+$/`, `bg-secondary` and `text-secondary`. Add a message pointing to the `text-body-*` / `bg-body-*` utilities.
- Start as `warn`. Migrate the 8 components (AVOption, AVSummaryOption, AVPileSummary, AVSplitHelper, AVSplitWeightHelper, AVSubmissionHelper, AVResourceSection), then switch to `error`.
- Same idea for the legacy `theme` prop: once AVVerticalStep and AVAnimatedMenuButton are migrated, a spec or lint rule that fails if any component declares a `theme` prop.

Done when `bg-secondary` in a new template fails lint.

### 5. Translations

- Add a unit spec, for example `src/i18n/messages.spec.ts`, that loads every `src/components/**/*.messages.ts` with `import.meta.glob` and asserts:
  - every locale in `SUPPORTED_LOCALES` is present;
  - every locale has exactly the same keys as `en`, nested keys included;
  - no value is empty;
  - `_html` keys only in pairs across locales (same key in every locale);
  - every messages file is registered in `LocalMessages.ts`.
- Enable `vue/no-bare-strings-in-template` (with an allowlist for symbols and numbers) as `warn`. Count the hits, fix them, then switch to `error`.

Done when a messages file missing a locale, or a key in one locale, fails `yarn test-coverage`.

### 6. Dark mode, RTL, small screens and large data in Storybook

This is where the top ui-library categories are: layout, colours and dark mode, and voting-type rendering.

- **Dark mode switch:** add a `theme` global and decorator in `.storybook/preview.ts` that sets `data-bs-theme` on the story root, plus a toolbar item.
- **axe in dark mode:** run the Storybook test project a second time with the theme global set to dark, for example a second `storybookTest` project or an env var read by `.storybook/vitest.setup.ts`. axe's `color-contrast` then fails CI on unreadable dark-mode text. Expect a first batch of failures; disable them per story with a written reason, then burn them down.
- **Viewports:** add a 375 px viewport preset. Stories for anything that lays out buttons or option lists get a `Mobile` story or a play test at 375 px that checks nothing overflows (`scrollWidth <= clientWidth` on the root).
- **Large data and long text:** add factories in `src/examples`, such as `getContest({ optionCount: 200 })`, very long option titles and long parent list names. Give list-like components (AVBallot, AVPileSummary, AVResultOption, AVRecommendationList, AVSearchBallot, gallery views) `ManyItems` and `LongText` stories. These run through axe like every other story, and they are what people check by eye.
- **Voting types:** for components that render per voting type (ranked, quadratic, write-ins, children options, multiple votes per option, gallery), a story per type built from the factories, so a change to one type shows the others.

Done when every component has dark-mode coverage in CI, and every list-like component has `ManyItems`, `LongText` and `Mobile` stories.

### 7. Accessibility lint as an error

Nothing lints accessibility in templates today: oxlint's a11y rules are JSX-only, and the axe checks in `test-storybook` only see what the stories render.

- Add `eslint-plugin-vuejs-accessibility` (MIT, supports ESLint 10) and its `flat/recommended` config to `eslint.config.js`, with every rule set to `warn` at first.
- Count the warnings, fix them, then remove the downgrade so they fail lint. The Storybook axe gate stays as it is.

Done when a template accessibility error, such as an `<img>` without `alt`, fails `yarn lint`.

### 8. `CLAUDE.md` becomes `AGENTS.md`

The project rules should be readable by any agent, including the Copilot reviewer, not only Claude.

- `git mv CLAUDE.md AGENTS.md`, then `ln -s AGENTS.md CLAUDE.md` and commit the symlink. Claude Code keeps reading `CLAUDE.md` through it.
- Retitle the file and remove Claude-specific wording. The `.claude/skills/new-component/` pointer stays, since other agents can read it too.
- Point the links at `AGENTS.md`: `.github/copilot-instructions.md`, `doc/architecture.md`, `.claude/skills/new-component/SKILL.md`.
- Check which instruction files Copilot code review reads. If it doesn't read `AGENTS.md`, keep `.github/copilot-instructions.md` as a short file that points to it, rather than two rule sets that drift apart.
- Caveat: on Windows, git checks a symlink out as a plain text file unless `core.symlinks` is on. If anyone on the team works on Windows, use a one-line `CLAUDE.md` containing `@AGENTS.md` instead.

Done when `CLAUDE.md` is a symlink to `AGENTS.md` and nothing links to a path that no longer exists.

### 9. Copilot reviewer agent checks what CI can't

A PR template would be ignored like the rules it repeats. The Copilot reviewer already runs on every PR when it's ready, so the manual checks go into its instructions in `.github/agents/Reviewer.agent.md`.

- Fix the `tools` list. Some entries (for example `vscode/askQuestions` and `vscode/vscodeAPI`) are no longer valid tool names. Check each one against the tools currently available to custom agents and keep only read-only ones: the reviewer shouldn't edit files.
- Point it at `AGENTS.md` (step 8) for the project rules, instead of only `copilot-instructions.md`.
- Remove or fix checks that are stale or now automated:
  - "i18n keys in `src/constants`": translations live in each component's `*.messages.ts`, and step 5 checks them.
  - "package version is updated": step 1 checks this. Keep only: if the PR has the `skip-version` label, the description says why.
- Add the checks no CI step covers. The reviewer asks for evidence in the PR (a screenshot, or a sentence saying it was checked):
  - the changed stories were looked at in dark mode, RTL and at 375 px;
  - list-like components were tried with many items and long text (`ManyItems` / `LongText` stories);
  - every voting type the component renders was checked;
  - props and settings that hide or disable something are respected in every state.

Done when the reviewer's comment on a component PR asks about these checks if the PR doesn't show them.

### 10. Keep the docs in step

- In `AGENTS.md` and `.github/copilot-instructions.md`, mark each rule that is now enforced and name the check. Readers then know which rules they can rely on CI for.
- Update `.claude/skills/new-component/SKILL.md`. A new component needs `ManyItems`, `LongText` and `Mobile` stories where it renders lists, and its messages file is checked by the spec.

## Suggested order

1 → 8 → 2 → 5 → 3 → 4 → 9 → 6 → 7 → 10.

Steps 1, 2 and 5 are small and catch the most repeated misses. Step 8 goes early because later steps edit `AGENTS.md`, and step 9 needs it. Step 6 is the largest, and the one that catches the layout and dark-mode bugs.

## Out of scope here

- The `lumi-preflight` plugin, the weekly bug-classification job and the company-wide PR review step, which live in devbox. This repo's own Copilot reviewer agent (step 9) is in scope.
- The same guards in the consuming apps: conference, election-client and election-verification-site.
