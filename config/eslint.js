// ESLint rule settings for Vue templates, shared with the apps that use electa-ui
// (`@assemblyvoting/electa-ui/eslint`). ui-library's own eslint.config.js uses them too.
// They name rules from eslint-plugin-vue, eslint-plugin-vuejs-accessibility and
// @intlify/eslint-plugin-vue-i18n: the app registers those plugins.

// Inline styles (style="", :style, style strings built in <script>) that don't flip in RTL.
// Stylelint covers SCSS files; this covers what it can't see.
const physicalStyle =
  "/(margin|padding|border)-(left|right)|(^|[ ;{])(left|right) *:|(text-align|float) *: *(left|right)/";
const physicalStyleMessage =
  "Not mirrored in RTL: use margin/padding/border-inline-start/end and text-align: start/end.";
const physicalStyleSelectors = [
  { selector: `Literal[value=${physicalStyle}]`, message: physicalStyleMessage },
  { selector: `TemplateElement[value.raw=${physicalStyle}]`, message: physicalStyleMessage },
  {
    selector: "Property > Identifier.key[name=/^(margin|padding|border)(Left|Right)/]",
    message: physicalStyleMessage,
  },
];

// No app builds an RTL Bootstrap, so these are left/right and don't flip in RTL: use gap-*
// between siblings, or logical CSS (margin-inline-start, text-align: start, ...).
export const rtlRestrictedClasses = [
  "/^[mp][se]-(?:(?:sm|md|lg|xl|xxl)-)?(?:auto|n?[0-5])$/",
  "/^text-(?:(?:sm|md|lg|xl|xxl)-)?(?:start|end)$/",
  "/^float-(?:(?:sm|md|lg|xl|xxl)-)?(?:start|end)$/",
  "/^(?:start|end)-(?:0|50|100)$/",
  "/^border-(?:start|end)(?:-0)?$/",
  "/^rounded-(?:start|end)(?:-\\d)?$/",
];

// Fixed colours that ignore dark mode: use text-body-* / bg-body-* / bg-body-alt-*.
export const darkModeRestrictedClasses = [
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
];

// Text made only of punctuation needs no translation. Add a symbol here rather than a
// disable comment where it's used.
export const noRawTextIgnorePattern = "^[-#:()&/%+,.!?|*\\s]*$";

export function templateRules({ darkMode = false } = {}) {
  return {
    "vue/no-bare-strings-in-template": "error",
    "@intlify/vue-i18n/no-raw-text": ["error", { ignorePattern: noRawTextIgnorePattern }],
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
    "vue/no-restricted-class": [
      "error",
      ...(darkMode ? darkModeRestrictedClasses : []),
      ...rtlRestrictedClasses,
    ],
  };
}
