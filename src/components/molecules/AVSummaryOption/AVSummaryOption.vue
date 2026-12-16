<script lang="ts" setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import type {
  PropType,
  SupportedLocale,
  AVSummaryOptionObject,
  AVSummaryOptionParent,
  ImageOption,
  IterableObject,
} from "@/types";
import { getMeaningfulLabel } from "@/helpers/meaningfulLabel";
import { getTextContrastColor } from "@/helpers/contrastCalculator";
import { useLocalization } from "@/composables/useLocalization";

const props = defineProps({
  option: {
    type: Object as PropType<AVSummaryOptionObject>,
    default: null,
  },
  multipleVotesAllowed: {
    type: Boolean,
    default: false,
  },
  locale: {
    type: String as PropType<SupportedLocale>,
    default: null,
  },
  blank: {
    type: Boolean,
    default: false,
  },
  blankAccentColor: {
    type: String,
    default: null,
  },
  galleryMode: {
    type: Boolean,
    default: false,
  },
  parents: {
    type: Array as PropType<Array<AVSummaryOptionParent>>,
    default: () => [],
  },
  imageOption: {
    type: String as PropType<ImageOption>,
    default: "square",
  },
  writeIn: {
    type: String,
    default: null,
  },
  counterInterface: {
    type: Boolean,
    default: false,
  },
  isQuadratic: {
    type: Boolean,
    default: false,
  },
  totalVoiceCredits: {
    type: Number,
    default: null,
  },
});

const isRtl = ref<boolean>(false);

const mutationObserver = ref<MutationObserver | null>(null);

const mutationObserverTarget = document.getElementsByTagName("html")[0];

const useFooter = computed(
  () =>
    props.option?.crosses &&
    props.multipleVotesAllowed &&
    !props.counterInterface &&
    !props.isQuadratic &&
    !props.blank,
);

const creditUsageStyle = computed(() => {
  if (!props.isQuadratic || !props.totalVoiceCredits || !props.option?.crosses) return null;
  const percentage = (props.option.crosses ** 2 / props.totalVoiceCredits) * 100;
  return `width: ${Math.min(percentage, 100)}%;`;
});

const ancestryTitles = computed(() => {
  if (props.parents.length < 1) return null;

  return props.parents
    .map((opt: AVSummaryOptionParent) => {
      return opt.title[i18nLocale.value];
    })
    .toReversed();
});

const displayTitle = computed(() => {
  if (props.blank) {
    return t("js.components.AVSummaryOption.blank");
  } else {
    return getMeaningfulLabel(
      props.option as unknown as IterableObject,
      i18nLocale.value,
      t("js.components.AVOption.aria_labels.option"),
    );
  }
});

const optionGroups = computed(() => {
  const options = Array.from(Array(props.option?.crosses).keys());
  for (let i = 0; i < options.length; i += 1) {
    options[i] = i + 1;
  }
  const half = options.indexOf(Math.ceil(props.option?.crosses / 2)) + 1;
  const group1 = options.slice(0, half);
  const group2 = options.slice(half);
  if (group2.length) return [group1, group2];
  else return [group1];
});

const bsBorderColor = computed(() =>
  getComputedStyle(document.documentElement).getPropertyValue("--bs-border-color"),
);

const coloredEdgeStyle = computed(() => {
  if (props.blank && props.blankAccentColor) {
    return `
      border-inline-start-color: ${props.blankAccentColor};
      border-inline-start-width: 0.5rem;
    `;
  }

  if (
    props.option?.accentColor ||
    (props.galleryMode && (props.parents[0]?.accentColor || ancestryTitles.value?.length))
  ) {
    const color = props.option.accentColor || props.parents[0]?.accentColor || bsBorderColor.value;
    let baseStyleText = `
      border-inline-start-color: ${color};
      border-inline-start-width: 0.5rem;
    `;

    if (props.option?.accentColor && !ancestryTitles.value?.length) return baseStyleText;
    else if (ancestryTitles.value?.length) {
      baseStyleText += `
        border-top-color: ${color};
        border-top-width: 0.5rem;
      `;
      return baseStyleText;
    } else return baseStyleText;
  } else return "";
});

const parentStyle = computed(() => {
  if (
    props.option?.accentColor ||
    (props.galleryMode && (props.parents[0]?.accentColor || ancestryTitles.value?.length))
  ) {
    const color = props.option.accentColor || props.parents[0]?.accentColor || bsBorderColor.value;
    return `
      background-color: ${color};
      color: ${getTextContrastColor(color)};
    `;
  } else return "";
});

onMounted(() => {
  mutationObserver.value = new MutationObserver(() => {
    const dirAttr = mutationObserverTarget.attributes.getNamedItem("dir")?.value;
    isRtl.value = !!dirAttr && dirAttr === "rtl";
  });
  mutationObserver.value.observe(mutationObserverTarget, { attributes: true });

  const initialDir = mutationObserverTarget.attributes.getNamedItem("dir")?.value;
  isRtl.value = !!initialDir && initialDir === "rtl";
});

onUnmounted(() => mutationObserver.value && mutationObserver.value.disconnect());

const { locale: i18nLocale, t } = useLocalization(() => props.locale);
</script>

<template>
  <div
    class="AVSummaryOption card rounded-0 position-relative"
    :class="{ 'AVSummaryOption--quadratic': creditUsageStyle }"
    :style="coloredEdgeStyle"
    :aria-label="t('js.components.AVSummaryOption.aria_label.option')"
    data-test="summary-option"
  >
    <!-- eslint-disable vue/no-restricted-class -- inset-inline-* is too new for our target browsers, so the side comes from isRtl -->
    <div
      v-if="creditUsageStyle"
      class="AVSummaryOption--credit-usage position-absolute top-0 bottom-0 pe-none"
      :class="isRtl ? 'end-0' : 'start-0'"
      :style="creditUsageStyle"
      data-test="summary-option-credit-usage"
    />
    <!-- eslint-enable vue/no-restricted-class -->
    <!-- ANCESTRY (NORMAL) -->
    <div v-if="ancestryTitles && !galleryMode" class="AVSummaryOption--ancestry card-header small">
      <div :aria-label="t('js.components.AVSummaryOption.aria_label.breadcrumb')">
        <ol class="breadcrumb mb-0" data-test="summary-option-ancestry">
          <li
            v-for="(title, index) in ancestryTitles"
            :key="title ?? 'no_name' + index"
            class="breadcrumb-item"
            data-test="breadcrumb-item"
          >
            {{ title }}
          </li>
        </ol>
      </div>
    </div>

    <!-- ANCESTRY (GALLERY) -->
    <div v-if="ancestryTitles && galleryMode" class="vstack p-0" style="max-height: fit-content">
      <div
        class="AVSummaryOption--parent-badge pb-1 mt-n1 small rounded-0 text-wrap w-100"
        :style="parentStyle"
        data-test="parent-bagde"
      >
        {{ ancestryTitles[0] }}
      </div>
    </div>

    <!-- OPTION -->
    <div
      class="card-body hstack gap-2"
      :class="{ 'p-4': useFooter, 'justify-content-between': !galleryMode }"
    >
      <div
        :class="{ vstack: galleryMode, 'w-100': !galleryMode }"
        style="max-width: calc(100%-70px)"
      >
        <div class="w-100" :class="{ hstack: !galleryMode }">
          <img
            v-if="option?.image"
            :src="option?.image"
            class="AVSummaryOption--img"
            :class="{
              'mb-3': galleryMode,
              'AVSummaryOption--img-square': imageOption === 'square',
              'AVSummaryOption--img-passport': imageOption === 'passport',
            }"
            :alt="t('js.components.AVSummaryOption.aria_label.option_image')"
            data-test="summary-option-image"
          />
          <div class="hstack gap-3" style="min-height: 30px">
            <h5 class="AVSummaryOption--title m-0">
              {{ displayTitle }}
            </h5>
          </div>
        </div>
        <div
          v-if="option?.description"
          class="mt-3 mb-n3"
          data-test="summary-option-description"
          v-html="option.description[i18nLocale as SupportedLocale]"
        ></div>
        <!-- WRITE-IN -->
        <div v-if="Boolean(writeIn)" class="pt-2" data-test="write-in-section">
          <hr class="AVSummaryOption--write-in-divider" />
          <div class="hstack mt-3 gap-2">
            <div class="badge bg-body-alt-10 text-body-70" data-test="write-in-badge">
              <AVIcon icon="signature" /> {{ t("js.components.AVSummaryOption.write_in") }}
            </div>
            <span>{{ writeIn }}</span>
          </div>
        </div>
      </div>
      <div v-if="!useFooter" class="align-self-start">
        <AVOptionCounter
          v-if="counterInterface || isQuadratic"
          :amount="props.option?.crosses"
          :disabled="true"
          :is-quadratic="isQuadratic"
        />
        <AVOptionCheckbox
          v-else
          :checked="true"
          :rank="option?.rank"
          :disabled="true"
          data-test="summary-cross"
        />
      </div>
    </div>

    <!-- IF MULTIVOTE -->
    <div
      v-if="useFooter"
      class="card-footer bg-body-alt-10 d-flex gap-2 justify-content-end py-3 flex-wrap"
    >
      <div
        v-for="groupIndex in optionGroups"
        :key="groupIndex.toString()"
        class="hstack gap-2 flex-nowrap"
      >
        <AVOptionCheckbox
          v-for="optionIndex in groupIndex"
          :key="optionIndex"
          :checked="true"
          :rank="option?.rank"
          :disabled="true"
          data-test="summary-cross"
        />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss" src="./AVSummaryOption.scss" />
