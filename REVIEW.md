# Review checklist — @assemblyvoting/electa-ui

Read by Copilot code review on every PR, and by anyone reviewing by hand. The project rules
are in [AGENTS.md](AGENTS.md); this file only lists what CI can't check. Lint (including
colour tokens, RTL-unsafe classes and properties, untranslated template text and template
accessibility), unit tests, coverage, Storybook axe in light and dark mode, overflow at
375 px in the layout stories, translation completeness and the version check already run
in CI — don't repeat their findings.

For each item below that applies to the PR, look for evidence in the PR description (a
screenshot, a video, or a sentence saying it was checked). If it's missing, ask for it.

## Visual checks

- The changed components' stories were looked at in **dark mode**, **RTL** (Arabic) and at
  **375 px** wide.
- List-like components were tried with **many items** and **long text** (long titles,
  long translations, many options).
- Every **voting type** the component renders was checked (for example single vote,
  multi vote, ranked, quadratic, split, gallery mode), not just the default one.
- Props and settings that **hide or disable** something are respected in every state
  (collapsed, observer mode, disabled, invalid).

## Accessibility (WCAG AA)

Axe runs on every story in light and dark mode, but only on what it can detect, and lint
only sees the template. Also check:

- Everything clickable has a **visible focus ring** and a sensible focus order. A lint
  disable on a clickable wrapper must name the control inside that handles the keyboard.
- **Screen reader text** says what the control does, not how it looks ("Remove option",
  not "X"), is translated, and isn't duplicated by visible text read twice.
- State changes are announced: `aria-expanded`, `aria-checked`, `aria-invalid`, or a live
  region for errors and counters.
- **Non-text contrast in dark mode**, which axe doesn't check: icons, borders and grey
  surfaces (badges, panels) stay visible on their background.
- Animations respect `prefers-reduced-motion` when they move content.

## Code checks lint can't do

- **Untranslated text** that reaches the template without being a literal in it: bound
  attributes (`:title="'Close'"`), values returned by methods and computed properties,
  props passed to child components, and messages built in `<script>` (toasts, errors).
- **Fixed colours** in templates or SCSS that are switched off with a disable comment must
  give a reason that holds: the colour has to stay the same in light and dark mode (text on
  a coloured fill, for example).
- **No new `theme` prop** and no branching on colour mode in templates: dark mode goes
  through `data-bs-theme` and body tokens (AGENTS.md, styling rules 9 and 10).
- **RTL disable comments** are only for `left`/`right` and `float`, with the LTR side as
  the default and a `[dir="rtl"]` override (AGENTS.md, styling rule 7). Data text next to
  punctuation or other text (titles, write-ins, values) is wrapped in `<bdi>`.
- **Public API changes** (props, emits, slots, exported types, CSS classes consumers may
  target) are called out in the PR description, with what consumers have to change. A
  breaking change needs a major version.
- New features come with specs and stories, and the stories cover the new states.
- A new locale also updates `.storybook/globals.ts` and `src/App.vue`.

## PR hygiene

- `src/App.vue` (the playground) has no committed changes.
- A PR with the `skip-version` label or `[skip version]` in its title says why in the
  description.
