import pluginVue from "eslint-plugin-vue";
import vueTsEslintConfig from "@vue/eslint-config-typescript";
import pluginVitest from "@vitest/eslint-plugin";
import skipFormatting from "@vue/eslint-config-prettier/skip-formatting";
import oxlint from "eslint-plugin-oxlint";
import storybook from "eslint-plugin-storybook";
import vueI18n from "@intlify/eslint-plugin-vue-i18n";
import vueA11y from "eslint-plugin-vuejs-accessibility";
import { templateRules } from "./config/eslint.js";

// The plugin turns oxlint's ignorePatterns into global ESLint ignores; apply them only to
// its rules-off entries instead, so ESLint still lints the files oxlint skips (specs, stories).
const oxlintConfigs = oxlint.buildFromOxlintConfigFile("./.oxlintrc.json");
const oxlintIgnores =
  oxlintConfigs.find(({ name }) => name === "oxlint/oxlint-config-ignore-patterns")?.ignores ?? [];
const oxlintRulesOff = oxlintConfigs
  .filter(({ rules }) => rules)
  .map((config) => ({ ...config, ignores: [...(config.ignores ?? []), ...oxlintIgnores] }));

export default [
  {
    name: "app/files-to-lint",
    files: ["**/*.{ts,mts,tsx,vue}"],
  },

  {
    name: "app/files-to-ignore",
    ignores: ["**/dist/**", "**/dist-ssr/**", "**/coverage/**", "**/storybook-static/**"],
  },

  ...pluginVue.configs["flat/essential"],
  ...vueA11y.configs["flat/recommended"],
  ...vueTsEslintConfig(),

  {
    ...pluginVitest.configs.recommended,
    files: ["src/**/__tests__/*"],
  },

  ...storybook.configs["flat/recommended"],

  skipFormatting,

  {
    files: ["**/*.{ts,mts,tsx,vue}"],
    rules: {
      "@typescript-eslint/no-unused-expressions": "off",
    },
  },

  {
    files: ["src/components/**/*.vue"],
    plugins: { "@intlify/vue-i18n": vueI18n },
    // Shared with the apps as @assemblyvoting/electa-ui/eslint (config/eslint.js).
    rules: templateRules({ darkMode: true }),
  },

  // Must stay last: turns off the ESLint rules oxlint already runs.
  ...oxlintRulesOff,
];
