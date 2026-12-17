import { SUPPORTED_LOCALES } from "../src/constants";
import localI18n from "../src/i18n";

const parameters = {
  locale: localI18n.global.locale.value,
  locales: SUPPORTED_LOCALES,
  actions: { argTypesRegex: "^on.*" },
  backgrounds: {
    options: {
      light: { name: "Light", value: "#FFFFFF" },
      dark: { name: "Dark", value: "#2A3034" },
    },
  },
  viewport: {
    options: {
      mobile375: {
        name: "Mobile 375",
        styles: { width: "375px", height: "667px" },
        type: "mobile",
      },
    },
  },
  controls: {
    matchers: {
      color: /(background|color)$/i,
      date: /Date$/,
    },
  },
  // See https://github.com/dequelabs/axe-core/blob/develop/doc/API.md#options-parameter
  a11y: {
    // A rule entry with a `selector` doesn't exclude that selector: it limits the rule to it, so
    // with `enabled: false` the rule is off everywhere. Exclude elements here instead.
    context: {
      include: ["body"],
      // Vue devtools' floating button, not ours.
      exclude: [".panel-entry-btn"],
    },
    config: {
      rules: [
        {
          // Isolated components are never inside a page landmark, so this would flag every story.
          id: "region",
          enabled: false,
        },
        {
          // Don't look at heading order because we are analyzing isolated components, so sometimes this won't make sense as it will be missing context.
          id: "heading-order",
          enabled: false,
        },
        {
          // These will always be Youtube/Vimeo embedded videos that we cannot change/fix, so we also don't care about accessibility inside them.
          id: "frame-tested",
          enabled: false,
        },
      ],
    },
    test: "error",
  },
};

export default parameters;
