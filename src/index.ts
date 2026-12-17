import type { App } from "vue";
import type { I18n } from "vue-i18n";
import localI18n from "@/i18n";
import FloatingVue from "floating-vue";
import "floating-vue/dist/style.css";
import { iconNames, humanizeDate, getTextContrastColor, getMeaningfulLabel } from "@/helpers";

export {
  Alert,
  Button,
  Carousel,
  Collapse,
  Dropdown,
  Modal,
  Offcanvas,
  Popover,
  ScrollSpy,
  Tab,
  Toast,
  Tooltip,
} from "bootstrap";

export { animate } from "motion";

export type {
  SupportedLocale,
  IterableObject,
  ItemType,
  ItemPurpose,
  ResourceDataContent,
  ResourceItem,
  ResourceData,
  Resource,
  BootstrapColor,
  BootstrapBasicSize,
  BootstrapExpandedSize,
  ImageOption,
  CandidacyResource,
} from "@/types";

export type {
  Alert as IAlert,
  Button as IButton,
  Carousel as ICarousel,
  Collapse as ICollapse,
  Dropdown as IDropdown,
  Modal as IModal,
  Offcanvas as IOffcanvas,
  Popover as IPopover,
  ScrollSpy as IScrollSpy,
  Tab as ITab,
  Toast as IToast,
  Tooltip as ITooltip,
} from "bootstrap";

import * as components from "@/components";

export default {
  install: (app: App, i18n: I18n | null = null): void => {
    app.use(FloatingVue);

    for (const [name, component] of Object.entries(components)) app.component(name, component);

    // COMPOSABLES
    app.provide("i18n", i18n ? i18n : localI18n);
    app.provide("iconNames", iconNames);
  },
};

export * from "@/components";

export { iconNames, getMeaningfulLabel, getTextContrastColor, humanizeDate };

// Lets the host apps' vue-tsc check the props passed to the globally registered components.
type ElectaComponents = typeof components;
declare module "vue" {
  // oxlint-disable-next-line typescript/no-empty-object-type -- Vue's GlobalComponents can only be extended through an interface
  export interface GlobalComponents extends ElectaComponents {}
}
