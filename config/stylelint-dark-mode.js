// stylelint.js plus the colours that ignore dark mode (`@assemblyvoting/electa-ui/stylelint-dark-mode`).
// It restates declaration-property-value-disallowed-list, since a rule can't be merged across configs.
import base, {
  rtlDisallowedValues,
  varAndRtlMessage,
  varMustNameCustomProperty,
} from "./stylelint.js";

export default {
  rules: {
    ...base.rules,
    "color-no-hex": true,
    "color-named": "never",
    "declaration-property-value-disallowed-list": [
      {
        "/.*/": [
          varMustNameCustomProperty,
          "/--bs-gray-/",
          "/--bs-(?:light|dark|white|black)(?![-\\w])/",
          "/(?:rgba?|hsla?)\\(\\s*[\\d.]/",
        ],
        ...rtlDisallowedValues,
      },
      {
        message: `Use var(--bs-*) tokens that follow the colour mode: no literal rgb()/hsl() colours, no --bs-gray-* or --bs-light/dark/white/black (use the body-opacity or body tokens). ${varAndRtlMessage}`,
      },
    ],
  },
};
