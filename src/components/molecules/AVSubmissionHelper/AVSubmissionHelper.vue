<script setup lang="ts">
import { computed } from "vue";
import type { PropType, SupportedLocale, Error, VoiceCredits } from "@/types";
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
    type: Object as PropType<VoiceCredits | null>,
    default: null,
  },
  locale: {
    type: String as PropType<SupportedLocale>,
    default: null,
  },
});

const errorMessages = computed(() => {
  // Hint to i18n-tasks that these translations should be present:
  // t("submission_helper.errors.too_many")
  // t("submission_helper.errors.blank")
  // t("submission_helper.errors.write_in_required")
  // t("submission_helper.errors.write_in_too_long")
  // t("submission_helper.errors.write_in_not_supported")
  // t("submission_helper.errors.write_in_empty")
  // t("submission_helper.errors.exceeded_list_limit")
  // t("submission_helper.errors.exclusive")
  // t("submission_helper.errors.cross_party_voting")
  // t("submission_helper.errors.too_many_credits")
  return props.errors.map((e) => {
    if (e.keys) {
      Object.keys(e.keys).forEach((key) => {
        if (typeof e.keys[key] === "object") {
          e.keys[key] = e.keys[key][i18nLocale.value];
        }
      });

      return t(`js.components.AVSubmissionHelper.errors.${e.message}`, e.keys);
    } else {
      return t(`js.components.AVSubmissionHelper.errors.${e.message}`);
    }
  });
});

const scrollToBottom = (): void =>
  document
    .querySelector("#ballot-action-buttons")
    ?.scrollIntoView({ behavior: "smooth", block: "start" });

const { locale: i18nLocale, t } = useLocalization(() => props.locale);
</script>

<template>
  <div class="sticky-bottom">
    <button
      v-if="displayScrollToBottom"
      type="button"
      class="btn bg-body-alt-10 rounded-0 border-0 w-100"
      data-test="scroll-bottom"
      @click="scrollToBottom"
    >
      <AVIcon icon="chevron-down" />
      {{ t("js.components.AVSubmissionHelper.go_to_bottom") }}
    </button>
    <div
      class="p-3"
      :class="{
        'bg-body-alt-80': !errors.length,
        'text-body-alt': !errors.length,
        'bg-theme-danger': errors.length > 0,
      }"
      data-test="submission-helper"
    >
      <!-- QUADRATIC VOTING DATA -->
      <div
        v-if="voiceCredits"
        class="AVSubmissionHelper--quadratic"
        :class="{
          'text-body-alt': !errors.length,
        }"
        data-test="submission-helper-quadratic"
      >
        <span>{{ t("js.components.AVSubmissionHelper.remaining_credits") }}</span>
        <strong>{{ voiceCredits.remaining }}</strong>
        <span>/</span>
        <strong>{{ voiceCredits.total }}</strong>
      </div>

      <!-- ERRORS -->
      <div v-if="errors.length > 0">
        <div
          v-for="errorMessage in errorMessages"
          :key="errorMessage"
          role="alert"
          v-text="errorMessage"
          data-test="submission-helper-error"
        ></div>
        <hr class="my-3" />
      </div>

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
