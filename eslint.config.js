import pluginVue from "eslint-plugin-vue";
import vueTsEslintConfig from "@vue/eslint-config-typescript";
import pluginVitest from "@vitest/eslint-plugin";
import skipFormatting from "@vue/eslint-config-prettier/skip-formatting";
import oxlint from "eslint-plugin-oxlint";
import storybook from "eslint-plugin-storybook";
import vueI18n from "@intlify/eslint-plugin-vue-i18n";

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
    rules: {
      "vue/no-bare-strings-in-template": "error",
      "@intlify/vue-i18n/no-raw-text": ["error", { ignorePattern: "^[-#:()&/%+,.!?|*\\s]*$" }],
      // Fixed colours that ignore dark mode: use text-body-* / bg-body-* (AGENTS.md, styling rule 10).
      "vue/no-restricted-class": [
        "error",
        "text-muted",
        "/^text-gray-\\d+$/",
        "/^bg-gray-\\d+$/",
        "bg-secondary",
        "text-secondary",
        "text-bg-secondary",
        "text-dark",
        "bg-white",
        "bg-light",
        "bg-dark",
      ],
    },
  },

  // Must stay last: turns off the ESLint rules oxlint already runs.
  ...oxlintRulesOff,
];
