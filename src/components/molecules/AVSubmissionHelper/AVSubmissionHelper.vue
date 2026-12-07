<script setup lang="ts">
import { computed } from "vue";
import type { PropType, SupportedLocale, Error, VoiceCredits, ValidationResult } from "@/types";
import { useLocalization } from "@/composables/useLocalization";

const props = defineProps({
  minMarks: {
    type: Number,
    required: true,
  },
  maxMarks: {
    type: Number,
    required: true,
  },
  errors: {
    type: Array as PropType<Error[]>,
    required: true,
  },
  chosenCount: {
    type: Number,
    required: true,
  },
  displayScrollToBottom: {
    type: Boolean,
    default: false,
  },
  hasExclusiveOptions: {
    type: Boolean,
    default: false,
  },
  voiceCredits: {
    type: Object as PropType<VoiceCredits>,
    default: null,
  },
  locale: {
    type: String as PropType<SupportedLocale>,
    default: null,
  },
  policyInlineResults: {
    type: Array as PropType<ValidationResult[]>,
    default: () => [],
  },
  displayErrorModal: {
    type: Boolean,
    default: false,
  },
});

const errorMessages = computed(() => {
  return props.errors.map((e) => {
    if (e.keys) {
      // Copy instead of mutating the prop, so LocalString params re-localize on locale change.
      const keys = { ...e.keys };
      for (const key of Object.keys(keys)) {
        if (typeof keys[key] === "object") {
          keys[key] = keys[key][i18nLocale.value];
        }
      }

      return t(`js.components.AVSubmissionHelper.errors.${e.message}`, keys);
    } else {
      return t(`js.components.AVSubmissionHelper.errors.${e.message}`);
    }
  });
});

// Policy feedback normally waits for a first selection, so an untouched ballot stays quiet. A blank
// vote is the exception: it only exists with nothing selected, so its message must show right away.
const showPolicyFeedback = computed(
  () =>
    props.policyInlineResults.length > 0 &&
    (props.chosenCount > 0 || props.policyInlineResults.some((r) => r.scenario === "blank_vote")),
);

const isDanger = computed(
  () =>
    (props.errors.length > 0 && props.chosenCount > 0) ||
    (showPolicyFeedback.value && props.policyInlineResults.some((r) => r.blocked)),
);

const scrollToBottom = (): void =>
  document
    .querySelector("#ballot-action-buttons")
    ?.scrollIntoView({ behavior: "smooth", block: "start" });

const { locale: i18nLocale, t } = useLocalization(() => props.locale);
</script>

<template>
  <div class="mt-2 sticky-bottom">
    <button
      v-if="displayScrollToBottom"
      type="button"
      class="btn bg-gray-300 rounded-0 border-0 w-100"
      data-test="scroll-bottom"
      @click="scrollToBottom"
    >
      <AVIcon icon="chevron-down" />
      {{ t("js.components.AVSubmissionHelper.go_to_bottom") }}
    </button>
    <!-- The neutral surface is an inverted panel that follows data-bs-theme (Colors.mdx), so the
         white highlights below only belong on the danger surface; in dark mode that panel is light. -->
    <div
      class="p-3"
      :class="{
        'bg-body-alt-90': !isDanger,
        'text-body-alt': !isDanger,
        'bg-theme-danger': isDanger,
      }"
      data-test="submission-helper"
    >
      <!-- QUADRATIC VOTING DATA -->
      <div
        v-if="voiceCredits"
        class="AVSubmissionHelper--quadratic"
        :class="{
          'text-white': isDanger && !errors.length,
        }"
        data-test="submission-helper-quadratic"
      >
        <span>{{ t("js.components.AVSubmissionHelper.remaining_credits") }}</span>
        <strong>{{ voiceCredits.remaining }}</strong>
        <span>/</span>
        <strong>{{ voiceCredits.total }}</strong>
      </div>

      <!-- ERRORS -->
      <div>
        <div
          v-for="errorMessage in errorMessages"
          :key="errorMessage"
          role="alert"
          v-text="errorMessage"
          data-test="submission-helper-error"
        ></div>
      </div>
      <div v-if="showPolicyFeedback">
        <div
          v-for="result in policyInlineResults"
          :key="result.scenario"
          role="alert"
          :class="{
            'text-white': isDanger && (result.warning || result.blocked),
          }"
          data-test="submission-helper-policy-feedback"
        >
          {{
            result.isRawMessage
              ? result.feedbackMessage
              : t(
                  `js.components.AVSubmissionHelper.${result.feedbackMessage}`,
                  result.feedbackParams,
                )
          }}
        </div>
      </div>
      <hr v-if="errors.length > 0 || showPolicyFeedback" class="my-3" />

      <div v-if="maxMarks > 1">
        <div class="d-block justify-content-between align-items-center">
          <div v-if="minMarks === maxMarks">
            {{
              `${t("js.components.AVSubmissionHelper.select_exactly", {
                min_marks: minMarks,
              })}`
            }}
          </div>
          <div v-else>
            {{
              `${
                hasExclusiveOptions
                  ? t("js.components.AVSubmissionHelper.select_multiple_with_exclusives", {
                      min_marks: minMarks,
                      max_marks: maxMarks,
                    })
                  : t("js.components.AVSubmissionHelper.select_multiple", {
                      min_marks: minMarks,
                      max_marks: maxMarks,
                    })
              }`
            }}
          </div>
          <div
            v-if="chosenCount > 0"
            v-html="
              t('js.components.AVSubmissionHelper.selected', {
                selected: chosenCount,
              })
            "
            class="mt-2 mt-sm-0"
            data-test="submission-helper-count"
          ></div>
        </div>
      </div>

      <div v-else>
        <div>{{ t("js.components.AVSubmissionHelper.select_single") }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss" src="./AVSubmissionHelper.scss" />
