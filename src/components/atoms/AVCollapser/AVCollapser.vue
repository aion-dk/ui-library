<script setup lang="ts">
import { ref, onMounted, nextTick } from "vue";
import type { PropType, SupportedLocale } from "@/types";
import { useLocalization } from "@/composables/useLocalization";

const props = defineProps({
  collapsable: {
    type: Boolean,
    default: false,
  },
  startCollapsed: {
    type: Boolean,
    default: false,
  },
  paneId: {
    type: String,
    required: true,
  },
  optionReference: {
    type: String,
    default: null,
  },
  subOptionSelected: {
    type: Number,
    default: null,
  },
  invalid: {
    type: Boolean,
    default: false,
  },
  useDeferredButton: {
    type: Boolean,
    default: false,
  },
  locale: {
    type: String as PropType<SupportedLocale>,
    default: null,
  },
});

const emit = defineEmits<{
  (event: "accordionOpen"): void;
}>();

const isMounted = ref<boolean>(false);

const isOpen = ref<boolean>(false);

const animateAccordion = ref<boolean>(true);

onMounted(() => {
  if (props.collapsable) isOpen.value = !props.startCollapsed;
  nextTick(() => (isMounted.value = true));
});

const toggleAccordion = (force: boolean | null = null, animate = true): void => {
  if (!props.collapsable) return;

  animateAccordion.value = animate;
  if (force === null) isOpen.value = !isOpen.value;
  else isOpen.value = !!force;
  if (isOpen.value) emit("accordionOpen");
};

const triggerAccordion = (): void => {
  if (props.useDeferredButton) return;

  toggleAccordion();
};

const { t } = useLocalization(() => props.locale);
</script>

<template>
  <template v-if="collapsable">
    <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events, vuejs-accessibility/no-static-element-interactions -- with the deferred button, that button is the keyboard control and this is a bigger target for the mouse -->
    <div
      :aria-controls="paneId"
      :aria-expanded="useDeferredButton ? undefined : isOpen"
      :role="useDeferredButton ? undefined : 'button'"
      :tabindex="useDeferredButton ? undefined : 0"
      :class="{
        AVCollapser: !useDeferredButton,
      }"
      data-test="collapser-button"
      @click="triggerAccordion()"
      @keydown.enter.space.self.prevent="!useDeferredButton && triggerAccordion()"
    >
      <slot name="toggle" :is-open="isOpen" :collapsable="collapsable" />
    </div>
    <slot name="results" />
    <AVAnimatedTransition :skip-transition="!animateAccordion">
      <div v-show="isOpen" :id="paneId" :aria-hidden="!isOpen">
        <slot name="pane" :is-open="isOpen" :toggle-collapse="toggleAccordion" />
      </div>
    </AVAnimatedTransition>

    <Teleport v-if="useDeferredButton && isMounted" defer :to="`#${paneId}_btn`">
      <button
        class="AVCollapser-collapse-btn w-100 border-0 hstack gap-2 p-3"
        data-test="option-children"
        type="button"
        :aria-label="
          isOpen
            ? t('js.components.AVCollapser.collapse_text')
            : `${t('js.components.AVCollapser.expand_text')} ${subOptionSelected && !isOpen ? t('js.components.AVCollapser.sub_options_select', { n: subOptionSelected }) : ''}`
        "
        @click.stop.prevent="toggleAccordion()"
      >
        <div
          :id="`option_${optionReference}_dropdown`"
          class="hstack gap-2 text-body"
          aria-hidden="true"
          data-test="option-expander"
        >
          <AVIcon
            icon="chevron-right"
            class="AVCollapser--expander-icon"
            :class="{
              'AVCollapser--expander-icon-opened': isOpen,
            }"
          />
          <span
            v-html="
              isOpen
                ? t('js.components.AVCollapser.collapse_text')
                : t('js.components.AVCollapser.expand_text')
            "
          />
        </div>
        <span
          v-if="subOptionSelected && !isOpen"
          class="badge"
          :class="{
            'bg-theme-danger': invalid,
            'AVCollapser--selected-badge': !invalid,
          }"
          data-test="option-child-selected"
        >
          {{ t("js.components.AVCollapser.sub_options_select", { n: subOptionSelected }) }}
        </span>
      </button>
    </Teleport>
  </template>
  <template v-else>
    <slot name="toggle" :is-open="true" :collapsable="false" />
    <slot name="results" />
    <slot name="pane" :is-open="true" :toggle-collapse="toggleAccordion" />
  </template>
</template>

<style scoped lang="scss" src="./AVCollapser.scss" />
