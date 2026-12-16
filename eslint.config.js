import pluginVue from "eslint-plugin-vue";
import vueTsEslintConfig from "@vue/eslint-config-typescript";
import pluginVitest from "@vitest/eslint-plugin";
import skipFormatting from "@vue/eslint-config-prettier/skip-formatting";
import oxlint from "eslint-plugin-oxlint";
import storybook from "eslint-plugin-storybook";
import vueI18n from "@intlify/eslint-plugin-vue-i18n";
import vueA11y from "eslint-plugin-vuejs-accessibility";

// Inline styles (style="", :style, style strings built in <script>) that don't flip in RTL.
// Stylelint covers the SCSS files; this covers what it can't see (AGENTS.md, styling rule 7).
const physicalStyle =
  "/(margin|padding|border)-(left|right)|(^|[ ;{])(left|right) *:|(text-align|float) *: *(left|right)/";
const physicalStyleMessage =
  "Not mirrored in RTL: use margin/padding/border-inline-start/end and text-align: start/end (AGENTS.md, styling rule 7).";
const physicalStyleSelectors = [
  { selector: `Literal[value=${physicalStyle}]`, message: physicalStyleMessage },
  { selector: `TemplateElement[value.raw=${physicalStyle}]`, message: physicalStyleMessage },
  {
    selector: "Property > Identifier.key[name=/^(margin|padding|border)(Left|Right)/]",
    message: physicalStyleMessage,
  },
];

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
    rules: {
      "vue/no-bare-strings-in-template": "error",
      // A label needs either to wrap its input or point at it with for/id, not both.
      "vuejs-accessibility/label-has-for": ["error", { required: { some: ["nesting", "id"] } }],
      "no-restricted-syntax": ["error", ...physicalStyleSelectors],
      "vue/no-restricted-syntax": [
        "error",
        ...physicalStyleSelectors,
        {
          selector: `VAttribute[key.name='style'] > VLiteral[value=${physicalStyle}]`,
          message: physicalStyleMessage,
        },
      ],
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
        // Our Bootstrap build is LTR, so these are left/right and don't flip in RTL: use logical
        // CSS (margin-inline-start, text-align: start, ...) in the component's SCSS, or gap-*.
        "/^[mp][se]-(?:(?:sm|md|lg|xl|xxl)-)?(?:auto|n?[0-5])$/",
        "/^text-(?:(?:sm|md|lg|xl|xxl)-)?(?:start|end)$/",
        "/^float-(?:(?:sm|md|lg|xl|xxl)-)?(?:start|end)$/",
        "/^(?:start|end)-(?:0|50|100)$/",
        "/^border-(?:start|end)(?:-0)?$/",
        "/^rounded-(?:start|end)(?:-\\d)?$/",
      ],
    },
  },

  // Must stay last: turns off the ESLint rules oxlint already runs.
  ...oxlintRulesOff,
];
