import { isRtlLocale } from "@assemblyvoting/types/constants";

/**
 * Sets `lang` and `dir` on `<html>`. The components read the direction from there, so host apps
 * call this whenever the locale changes instead of keeping their own list of RTL locales.
 */
export const setDocumentLocale = (locale: string): void => {
  document.documentElement.lang = locale;
  document.documentElement.dir = isRtlLocale(locale) ? "rtl" : "ltr";
};
