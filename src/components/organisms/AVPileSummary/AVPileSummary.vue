<script setup lang="ts">
import { ref, computed } from "vue";
import { flattenOptions } from "@/helpers/contestHelpers";
import type {
  PropType,
  SupportedLocale,
  SelectionPile,
  ContestContent,
  OptionContent,
  ImageOption,
  AVPileSummaryOptionSummary,
  AVPileSummaryState,
  AVSummaryOptionObject,
  OptionSelection,
  IterableObject,
} from "@/types";
import { getMeaningfulLabel } from "@/helpers/meaningfulLabel";
import { AVIcon } from "@/components";
import { useLocalization } from "@/composables/useLocalization";

const emits = defineEmits(["editCurrentSelection", "deleteSelection"]);

const props = defineProps({
  selectionPile: {
    type: Object as PropType<SelectionPile>,
    required: true,
  },
  contest: {
    type: Object as PropType<ContestContent>,
    required: true,
  },
  maximumOptionsShown: {
    type: Number,
    default: null,
  },
  activeState: {
    type: String as PropType<AVPileSummaryState>,
    required: true,
  },
  pileIndex: {
    type: Number as PropType<number | null>,
    default: null,
  },
  isEditing: {
    type: Boolean,
    default: false,
  },
  totalPiles: {
    type: Number,
    required: true,
  },
  locale: {
    type: String as PropType<SupportedLocale>,
    default: null,
  },
  imageOption: {
    type: String as PropType<ImageOption>,
    default: "square",
  },
  editable: {
    type: Boolean,
    default: false,
  },
  isPrefilled: {
    type: Boolean,
    default: false,
  },
});

const showAllOptions = ref(false);

const selectionNumber = computed(() => (props.pileIndex ?? 0) + 1);

const blankSelected = computed(() => {
  return props.selectionPile.optionSelections.length === 0;
});

const shownOptions = computed(() => {
  if (!props.maximumOptionsShown || showAllOptions.value) return optionSummaries.value;

  return optionSummaries.value.slice(0, props.maximumOptionsShown);
});

const remainingOptions = computed(() => {
  return optionSummaries.value.length - shownOptions.value.length;
});

const selectableOptions = computed(() => {
  const allOptions = flattenOptions(props.contest.options);
  const allSelectable = allOptions.filter((option) => option.selectable);
  return allSelectable;
});

const getAllParents = (option: OptionContent, parents: OptionContent[]): OptionContent[] => {
  if (option && option.parentContent) {
    parents.push(option.parentContent);
    return getAllParents(option.parentContent, parents);
  } else {
    return parents;
  }
};

const optionSummaries = computed(() => {
  const summaryOptions: AVPileSummaryOptionSummary = [];

  for (let i = 0; i < props.selectionPile.optionSelections.length; i += 1) {
    const selection: OptionSelection = props.selectionPile.optionSelections[i];
    const preexisting = summaryOptions.find((o) => o.handle === selection.reference);

    const optionContent = selectableOptions.value.find((o) => o.reference === selection.reference);

    if (!optionContent) continue;

    if (preexisting) {
      preexisting.crosses += 1;
    } else {
      const summary: AVSummaryOptionObject = {
        reference: optionContent.reference,
        title: optionContent.title,
        handle: selection.reference,
        image: optionContent.image,
        accentColor: optionContent.accentColor as `#${string}`,
        crosses: 1,
        parent: optionContent.parentContent,
        writeIn: selection.text,
      };

      if (props.contest.displayDescriptionOnSummary)
        summary.description = optionContent.description;
      if (props.contest.markingType.voteVariation === "ranked")
        summary.rank = summaryOptions.length + 1;

      summaryOptions.push(summary);
    }
  }

  return summaryOptions;
});

const remainingCredits = computed(() => {
  const { quadraticVoting, quadraticVotingVoiceCredits } = props.contest.markingType;
  if (!quadraticVoting || !quadraticVotingVoiceCredits) return 0;

  const usedCredits = optionSummaries.value.reduce((sum, option) => sum + option.crosses ** 2, 0);
  return Math.max(quadraticVotingVoiceCredits - usedCredits, 0);
});

const getWriteInOption = (reference: string): string | undefined => {
  return props.selectionPile.optionSelections.find(
    (selectedOption) => selectedOption.reference === reference,
  )?.text;
};

const orderedSummaryOptions = computed(() => {
  if (props.contest.markingType.voteVariation === "ranked") return optionSummaries.value;

  return [...optionSummaries.value].toSorted((a, b) => {
    const indexA = selectableOptions.value.findIndex((o) => o.reference === a.reference);
    const indexB = selectableOptions.value.findIndex((o) => o.reference === b.reference);
    return indexA - indexB;
  });
});

const { locale: i18nLocale, t } = useLocalization(() => props.locale);
</script>

<template>
  <div v-if="activeState === 'summary'" class="d-grid flex-grow-1">
    <header
      class="bg-body-alt-10 hstack gap-2 px-3 py-2 position-relative"
      data-test="pile-summary-header"
    >
      <button
        v-if="editable || isPrefilled"
        type="button"
        class="btn btn-link btn-sm stretched-link"
        :aria-label="
          t('js.components.AVPileSummary.aria_labels.edit_selection', {
            ballot_selection: selectionNumber,
          })
        "
        data-test="pile-summary-edit"
        @click="emits('editCurrentSelection')"
      >
        <AVIcon icon="pen-to-square"></AVIcon>
      </button>
      <template v-if="contest.markingType.maxPiles !== 1">
        <span
          >{{ t("js.components.AVPileSummary.selection") }} {{ selectionNumber }} /
          {{ totalPiles }}</span
        >
        <span class="AVPileSummary--summary-header-text my-0">
          {{ selectionPile.multiplier }} {{ t("js.components.AVPileSummary.ballots") }}
        </span>
      </template>
      <template v-else>
        <span>{{ t("js.components.AVPileSummary.selection") }}</span>
      </template>
    </header>

    <div
      class="p-3 border"
      :class="{
        'AVPileSummary--grid': contest.mode === 'gallery',
        'vstack gap-2': contest.mode === 'list',
      }"
    >
      <AVSummaryOption
        v-for="(option, index) in orderedSummaryOptions"
        :key="index"
        :option="option"
        :multiple-votes-allowed="
          contest.markingType.votesAllowedPerOption && contest.markingType.votesAllowedPerOption > 1
        "
        :parents="
          option.parent ? getAllParents(option.parent, option.parent ? [option.parent] : []) : []
        "
        :image-option="imageOption"
        :gallery-mode="contest.mode === 'gallery'"
        :write-in="option.writeIn"
        :counter-interface="contest.multipleVotingInterface === 'counter'"
        :is-quadratic="contest.markingType.quadraticVoting"
        :total-voice-credits="contest.markingType.quadraticVotingVoiceCredits"
      />
      <AVSummaryOption
        v-if="blankSelected"
        :blank="blankSelected"
        :blank-accent-color="contest.blankOptionColor"
      />
      <p
        v-if="remainingCredits > 0"
        class="AVPileSummary--remaining-credits text-body-70 small mb-0"
        data-test="pile-summary-remaining-credits"
      >
        {{ t("js.components.AVSubmissionHelper.remaining_credits") }}
        <strong>{{ remainingCredits }}</strong>
      </p>
    </div>
  </div>

  <div v-else class="AVPileSummary--assign d-flex mb-3">
    <div
      class="AVPileSummary--assign-card vstack border pb-0"
      :class="{
        'AVPileSummary--assign-card-overview': activeState === 'overview',
      }"
    >
      <header
        class="hstack justify-content-between gap-2 py-2 px-3 mb-0 rounded-0 btn bg-body-alt-10 border-0 border-bottom position-relative"
        data-test="pile-summary-header"
      >
        <div class="hstack gap-2">
          <button
            type="button"
            class="btn btn-link btn-sm stretched-link"
            :aria-label="
              t('js.components.AVPileSummary.aria_labels.edit_selection', {
                ballot_selection: selectionNumber,
              })
            "
            data-test="pile-summary-edit"
            @click="emits('editCurrentSelection')"
          >
            <AVIcon icon="pen-to-square"></AVIcon>
          </button>
          <span>{{ t("js.components.AVPileSummary.ballot_selection") }} {{ selectionNumber }}</span>
        </div>
        <span v-if="activeState === 'overview' || isEditing" data-test="pile-summary-assigned">
          {{ t("js.components.AVPileSummary.assigned") }}
          {{ selectionPile.multiplier }}
        </span>
      </header>

      <div class="bg-body p-3" data-test="pile-summary-body">
        <p v-if="blankSelected" class="mb-0">
          {{ t("js.components.AVPileSummary.blank") }}
        </p>
        <p v-for="(option, index) in shownOptions" :key="index" class="mb-0">
          {{ option.rank ? `${option.rank}: ` : "" }}
          <bdi>{{
            getMeaningfulLabel(
              option as unknown as IterableObject,
              i18nLocale,
              t("js.components.AVOption.aria_labels.option"),
            )
          }}</bdi>
          <span v-if="!!getWriteInOption(option.reference)">
            -
            <span class="badge bg-body-alt-10 text-body-70">
              <AVIcon icon="signature" />
              {{ t("js.components.AVSummaryOption.write_in") }}
            </span>
            <bdi>{{ getWriteInOption(option.reference) }}</bdi>
          </span>
        </p>
        <button
          v-if="remainingOptions > 0"
          type="button"
          class="btn btn-link d-block p-0 text-reset"
          data-test="pile-summary-more"
          @click.stop.prevent="showAllOptions = true"
        >
          <em>{{ t("js.components.AVPileSummary.and_n_more", { n: remainingOptions }) }}</em>
        </button>
        <button
          v-if="showAllOptions"
          type="button"
          class="btn btn-link d-block p-0 text-reset"
          data-test="pile-summary-more"
          @click.stop.prevent="showAllOptions = false"
        >
          <em>{{ t("js.components.AVPileSummary.show_less") }}</em>
        </button>
      </div>
    </div>

    <button
      v-if="activeState === 'overview'"
      type="button"
      class="hstack btn btn-theme-danger-outline rounded-0"
      :aria-label="t('js.components.AVPileSummary.aria_labels.delete_selection')"
      data-test="pile-summary-delete"
      @click.stop.prevent="emits('deleteSelection')"
    >
      <AVIcon icon="trash-can" />
    </button>
  </div>
</template>

<style scoped lang="scss" src="./AVPileSummary.scss" />
