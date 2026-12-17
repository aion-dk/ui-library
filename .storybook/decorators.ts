import { useEffect, useGlobals } from "storybook/preview-api";
import type { Decorator } from "@storybook/vue3-vite";
import { switchLocale } from "../src/i18n";
import { isRtlLocale } from "@assemblyvoting/types/constants";
import { computed, ref, watch, type ComputedRef, type Ref } from "vue";

const sbLocale = ref<Locale>("en");
let lastLocale: string | null = null;

const decorators: Decorator[] = [
  (story, context): ReturnType<Decorator> => {
    const [{ locale, addonRtl }, updateGlobals] = useGlobals();

    useEffect(() => {
      sbLocale.value = locale ?? "en";
    }, [locale]);

    // The RTL toolbar toggle (storybook-addon-rtl) only sets dir on the story canvas, but
    // components read it from <html>, as the host apps set it there. Keep both in step, and
    // let a locale change pick the direction; the toggle can still flip it afterwards.
    useEffect(() => {
      const localeChanged = lastLocale !== null && locale !== lastLocale;
      lastLocale = locale;
      if (!localeChanged && !isRtlLocale(locale)) return;
      const localeDir = isRtlLocale(locale) ? "rtl" : "ltr";
      if (addonRtl !== localeDir) updateGlobals({ addonRtl: localeDir });
    }, [locale]);

    useEffect(() => {
      document.documentElement.setAttribute("dir", addonRtl ?? "ltr");
    }, [addonRtl]);

    return {
      template: `<div ref="element" :data-bs-theme="colorMode" class="text-body"><story /></div>`,
      components: { story },
      setup(): { element: Ref<string>; colorMode: ComputedRef<"dark" | "light"> } {
        const element = ref("");
        const colorMode = computed(() =>
          context.globals.backgrounds?.value === "dark" ? "dark" : "light",
        );
        watch(sbLocale, (newLocale) => {
          switchLocale(newLocale);
          document.querySelector("html")?.setAttribute("lang", newLocale);
        });
        return { element, colorMode };
      },
    };
  },
];

export default decorators;
