<script setup lang="ts">
import { computed } from "vue";
import type { PropType, SupportedLocale, IterableObject, NormalResultListOption } from "@/types";
import { getMeaningfulLabel } from "@/helpers/meaningfulLabel";
import { useLocalization } from "@/composables/useLocalization";

const props = defineProps({
  option: {
    type: Object as PropType<NormalResultListOption>,
    required: true,
  },
  total: {
    type: Number,
    required: true,
  },
  hideElected: {
    type: Boolean,
    default: false,
  },
  hideTied: {
    type: Boolean,
    default: false,
  },
  list: {
    type: Boolean,
    default: false,
  },
  hidePercentage: {
    type: Boolean,
    default: false,
  },
  locale: {
    type: String as PropType<SupportedLocale>,
    default: null,
  },
});

const votes = computed(() => props.option.count);
const optionPercent = computed(() =>
  props.total > 0 ? Math.round((votes.value / props.total) * 10000) / 100 : 0,
);

const truncatedVotes = computed(() => Math.round(votes.value * 100) / 100);
const elected = computed(() => !props.hideElected && props.option.elected);
const tied = computed(() => !props.hideTied && props.option.tied);
const ineligible = computed(() => props.option.ineligible);

const { locale: i18nLocale, t } = useLocalization(() => props.locale);
</script>

<template>
  <div
    class="d-flex p-3"
    :class="{
      'text-body': true,
      'bg-body-alt-10': !tied && !elected && !ineligible && !list,
      'bg-body': list && !tied && !elected && !ineligible,
      'border border-2': list,
      'AVResultOption--highlighted': elected || tied,
      'bg-success-faded': elected,
      'bg-warning-faded': tied && !elected,
      'bg-danger-faded': ineligible,
    }"
    data-test="result-option"
  >
    <div
      class="hstack justify-content-between gap-3 w-100"
      v-tooltip="
        getMeaningfulLabel(
          option as unknown as IterableObject,
          i18nLocale,
          t('js.components.AVOption.aria_labels.option'),
        )
      "
    >
      <div class="hstack flex-grow-1 gap-3 overflow-hidden text-nowrap">
        <img
          v-if="option.imageUrl"
          :src="option.imageUrl"
          class="AVResultOption--image ratio ratio-1x1"
          alt=""
          aria-hidden="true"
          data-test="result-image"
        />
        <span class="text-truncate" data-test="result-title">
          {{
            getMeaningfulLabel(
              option as unknown as IterableObject,
              i18nLocale,
              t("js.components.AVOption.aria_labels.option"),
            )
          }}
        </span>
      </div>
      <div
        class="vstack flex-grow-0 flex-shrink-0 align-items-end justify-content-center gap-1"
        data-test="result-results"
      >
        <p class="mb-0">{{ truncatedVotes }}</p>
        <p v-if="!hidePercentage" class="mb-0">{{ optionPercent }}%</p>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss" src="./AVResultOption.scss" />
