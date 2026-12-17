<script setup lang="ts">
import type { PropType, SupportedLocale, PartialResult } from "@/types";
import { useLocalization } from "@/composables/useLocalization";

const props = defineProps({
  checked: {
    type: Boolean,
    required: true,
  },
  error: {
    type: Boolean,
    required: true,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  partialResults: {
    type: Object as PropType<PartialResult | null>,
    default: null,
  },
  accentColor: {
    type: String,
    default: null,
  },
  observerMode: {
    type: Boolean,
    default: false,
  },
  galleryMode: {
    type: Boolean,
    default: false,
  },
  locale: {
    type: String as PropType<SupportedLocale>,
    default: null,
  },
  invalid: {
    type: Boolean,
    default: false,
  },
});

const emits = defineEmits(["toggleBlank"]);

const { t } = useLocalization(() => props.locale);

const optionReference = "blank";
</script>

<template>
  <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events, vuejs-accessibility/no-static-element-interactions -- a bigger target for the mouse; the checkbox inside is the keyboard control -->
  <div
    class="cursor-pointer"
    :class="{
      'AVBlankOption--disabled': disabled,
      'h-100': galleryMode,
    }"
    data-test="blank-option"
    @click="emits('toggleBlank')"
  >
    <div
      class="AVBlankOption card position-relative"
      :class="{
        'AVBlankOption--accent': accentColor,
        'h-100': galleryMode,
      }"
      :style="accentColor ? `border-inline-start-color: ${accentColor};` : ''"
      :aria-label="t('js.components.AVBlankOption.aria_labels.option')"
      data-test="option-container"
    >
      <div class="hstack justify-content-between p-3" data-test="option-content">
        <h5 id="option_blank_title" class="AVBlankOption--title m-0">
          {{ t("js.components.AVBlankOption.title") }}
        </h5>
        <span id="option_blank_handle" class="visually-hidden">{{ optionReference }}</span>
        <div class="p-1">
          <AVOptionCheckbox
            :option-reference="optionReference"
            :rank="null"
            :checked="checked"
            :exclusive-error="error"
            :invalid="invalid"
            :disabled="disabled || observerMode"
            :gallery-mode="galleryMode"
            @toggled="emits('toggleBlank')"
            data-test="blank-checkbox"
          />
        </div>
        <AVOptionLiveResults
          v-if="partialResults && (observerMode || disabled)"
          :option-reference="optionReference"
          :partial-results="partialResults"
          mode="internal"
          :show-percentage="partialResults.showPercentage"
        />
      </div>
    </div>

    <AVOptionLiveResults
      v-if="!disabled && partialResults && !observerMode"
      :option-reference="optionReference"
      :partial-results="partialResults"
      mode="external"
      :show-percentage="partialResults.showPercentage"
    />
  </div>
</template>

<style scoped lang="scss" src="./AVBlankOption.scss" />
