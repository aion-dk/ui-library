import { useEffect, useGlobals } from "storybook/preview-api";
import type { Decorator } from "@storybook/vue3-vite";
import { switchLocale } from "../src/i18n";
import { computed, ref, watch, type ComputedRef, type Ref } from "vue";

const sbLocale = ref<Locale>("en");

const decorators: Decorator[] = [
  (story, context): ReturnType<Decorator> => {
    const [{ locale }] = useGlobals();

    useEffect(() => {
      sbLocale.value = locale ?? "en";
    }, [locale]);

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
          const dir = newLocale === "ar" ? "rtl" : "ltr";
          document.querySelector("html")?.setAttribute("dir", dir);
          document.querySelector("html")?.setAttribute("lang", newLocale);
        });
        return { element, colorMode };
      },
    };
  },
];

export default decorators;
