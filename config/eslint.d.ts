import type { Linter } from "eslint";

export declare const rtlRestrictedClasses: string[];
export declare const darkModeRestrictedClasses: string[];
export declare const noRawTextIgnorePattern: string;

/**
 * Template rules for apps using electa-ui: translated text, labelled controls and RTL-safe
 * classes and inline styles. `darkMode` also bans the fixed colours that ignore
 * `data-bs-theme`. Register eslint-plugin-vue, eslint-plugin-vuejs-accessibility and
 * `@intlify/eslint-plugin-vue-i18n` in the same config.
 */
export declare function templateRules(options?: { darkMode?: boolean }): Linter.RulesRecord;
