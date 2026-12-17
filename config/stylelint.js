// Stylelint rules shared with the apps that use electa-ui (`@assemblyvoting/electa-ui/stylelint`):
// `"extends": ["stylelint-config-standard-scss", "@assemblyvoting/electa-ui/stylelint"]`.
// stylelint-dark-mode.js adds the colour rules on top.

export const varMustNameCustomProperty = "/var\\(\\s*(?!--)/";

export const rtlDisallowedValues = {
  "text-align": ["left", "right"],
  float: ["left", "right"],
  clear: ["left", "right"],
};

export const varAndRtlMessage =
  'var() must reference a custom property starting with "--". For RTL, use text-align: start/end; float and clear need a [dir] pair with a disable comment';

export default {
  rules: {
    "declaration-property-value-disallowed-list": [
      { "/.*/": [varMustNameCustomProperty], ...rtlDisallowedValues },
      { message: varAndRtlMessage },
    ],
    "property-disallowed-list": [
      ["/^(?:margin|padding|border)-(?:left|right)/", "left", "right"],
      {
        message:
          "Not mirrored in RTL: use margin/padding/border-inline-start/end. left/right have no logical equivalent our target browsers support: use a [dir] pair with a disable comment",
      },
    ],
  },
};
