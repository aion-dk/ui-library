# Welcome to the Assembly Voting UI Library

This library based on our Design System is meant to help you build `Vue` applications faster.

Here, you can search among our UI components, grab the ones you need, install them on your applications, customize them and you're ready to go.

## Setup

`npm i @assemblyvoting/electa-ui`

`yarn add @assemblyvoting/electa-ui`

## Importing library as a plugin (recommended)

In the main file:

```
import * as UILibrary from "@assemblyvoting/electa-ui"; // Imports components
import "@assemblyvoting/electa-ui/styles"; // Imports styles

const app = createApp(App);
app.use(UILibrary.default); // Plugin-in the library
app.mount("#app");
```

You can also provide a i18n instance from the parent application, if this is the case the library will ignore its internal i18n instance, so it is important that you provide translations for all of the components you will use.

In case you don't pass a i18n instance, you can pass the locale as a param to any component that needs to be translated.

```
app.use(UILibrary.default, i18n);
```

The provided translations need to follow this format:

```
js:
  components:
    AVComponentName:
      key_1: Translation1
      key_2: Translation2
      key_3: Translation3
```

## Importing components individually

In the file you want to use it:

```
import { ComponentName } from "@assemblyvoting/electa-ui"

<ComponentName />

```

## What the package exports

| Import path                                     | What it is                                                                               |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `@assemblyvoting/electa-ui`                     | The Vue plugin (default export), every component, helpers, Bootstrap's JS and prop types |
| `@assemblyvoting/electa-ui/styles`              | The compiled component styles (`styles.css`), without Bootstrap's core                   |
| `@assemblyvoting/electa-ui/eslint`              | ESLint rule settings for Vue templates                                                   |
| `@assemblyvoting/electa-ui/stylelint`           | Stylelint rules for RTL-safe SCSS                                                        |
| `@assemblyvoting/electa-ui/stylelint-dark-mode` | The same, plus the colours that ignore dark mode                                         |
| `@assemblyvoting/electa-ui/browsers`            | `cssTarget`, the oldest browsers conference supports, for Vite                           |

The package also ships the raw Bootstrap theme, `dist/src/bootstrap/bootstrap.customized.scss`, for apps that compile Bootstrap themselves (conference adds `dist/src` to its Sass load paths and imports `bootstrap/bootstrap.customized`).

### Main entry

Besides the plugin and the components:

- Helpers: `setDocumentLocale(locale)` sets `lang` and `dir` on `<html>` (the components read the text direction from there), `humanizeDate`, `getMeaningfulLabel`, `getTextContrastColor` and `iconNames`.
- Bootstrap's JS components (`Modal`, `Collapse`, `Dropdown`, `Tooltip`, ...), with their types as `IModal`, `ICollapse`, ..., so apps don't need their own Bootstrap dependency.
- `animate` from `motion`.
- Types: the component prop types (`AVRecommendationListPublicType`, ...) and some domain types (`SupportedLocale`, `Resource`, ...). The components are declared in Vue's `GlobalComponents`, so an app's `vue-tsc` checks the props it passes to them.

### Lint and build config

The same rules this library lints itself with, so apps don't copy them. They're plain settings: the app installs the plugins and parsers.

```js
// eslint.config.js: register eslint-plugin-vue, eslint-plugin-vuejs-accessibility and
// @intlify/eslint-plugin-vue-i18n, then:
import { templateRules } from "@assemblyvoting/electa-ui/eslint";

export default [
  // ...
  {
    files: ["src/**/*.vue"],
    plugins: { "@intlify/vue-i18n": vueI18n },
    rules: templateRules(), // translated text, labelled controls, RTL-safe classes and inline styles
  },
];
```

`templateRules({ darkMode: true })` also bans the fixed colours that don't follow `data-bs-theme` (`bg-light`, `bg-white`, `text-muted`, ...). It's off by default, so apps without dark mode can opt in later. The module also exports the lists on their own: `rtlRestrictedClasses`, `darkModeRestrictedClasses` and `noRawTextIgnorePattern`.

```json
// .stylelintrc.json
{
  "extends": ["stylelint-config-standard-scss", "@assemblyvoting/electa-ui/stylelint"]
}
```

Use `@assemblyvoting/electa-ui/stylelint-dark-mode` instead to also ban literal colours and the `--bs-*` tokens that ignore dark mode.

```ts
// vite.config.ts
import { cssTarget } from "@assemblyvoting/electa-ui/browsers";

export default defineConfig({ build: { cssTarget } });
```

## Project Setup

```sh
yarn --frozen-lockfile
```

### Compile and Hot-Reload for Development

```sh
yarn dev
```

### Type-Check, Compile and Minify for Production

```sh
yarn build
```

### Run Unit Tests with [Vitest](https://vitest.dev/)

```sh
yarn test
```

### Lint with [ESLint](https://eslint.org/)

```sh
yarn lint
```

### Start [Storybook](https://storybook.js.org/) for Development

```sh
yarn storybook
```

### Compile [Storybook](https://storybook.js.org/) for Production

```sh
yarn build-storybook
```
