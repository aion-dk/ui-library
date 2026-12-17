<script setup lang="ts">
import { computed, ref } from "vue";
import { getMeaningfulLabel } from "@/helpers/meaningfulLabel";
import type {
  ResourceItem,
  PropType,
  Resource,
  SupportedLocale,
  Url,
  ResourceGroup,
  LocalString,
  IterableObject,
  CandidacyResource,
  AVResourceSectionPartyLeader,
} from "@/types";
import { useLocalization } from "@/composables/useLocalization";

const props = defineProps({
  candidate: {
    type: Object as PropType<Resource>,
    required: true,
  },
  currentCandidateGroup: {
    type: Number,
    default: null,
  },
  summary: {
    type: Boolean,
    default: false,
  },
  card: {
    type: Boolean,
    default: false,
  },
  forceLightTheme: {
    type: Boolean,
    default: false,
  },
  isPartyLeader: {
    type: Boolean,
    default: false,
  },
  partyLeaderData: {
    type: Object as PropType<AVResourceSectionPartyLeader>,
    default: null,
  },
  resourceType: {
    type: String as PropType<CandidacyResource>,
    default: "candidate",
  },
  locale: {
    type: String as PropType<SupportedLocale>,
    default: null,
  },
  // This is added because timeout was exceeded for the smoke test (only happened for video links)
  isStoryBook: {
    type: Boolean,
    default: false,
  },
});

const groupsOpened = ref(false);

const title = computed(() =>
  props.candidate.title?.[0]?.localised
    ? (props.candidate.title?.[0]?.form_content as LocalString)?.[i18nLocale.value]
    : props.candidate.title?.[0]?.form_content,
);

const subtitle = computed(() =>
  props.candidate.subtitle?.[0]?.localised
    ? (props.candidate.subtitle?.[0]?.form_content as LocalString)?.[i18nLocale.value]
    : props.candidate.subtitle?.[0]?.form_content,
);

const groups = computed(() => {
  if (!props.candidate.groups) return null;

  let displayed: ResourceGroup[] = [];
  let remaining: ResourceGroup[] = [];

  if (props.currentCandidateGroup) {
    props.candidate.groups.forEach((group: ResourceGroup) => {
      if (group.id === props.currentCandidateGroup) {
        displayed.push(group);
      } else {
        remaining.push(group);
      }
    });
  } else {
    remaining = [...props.candidate.groups];
    displayed = remaining.splice(0, 1);
  }

  const remainingNames = remaining.map((group: ResourceGroup) => group.title[i18nLocale.value]);

  return {
    title: displayed[0]?.title[i18nLocale.value],
    surplus: remaining.length || null,
    remaining: remainingNames,
  };
});

const sectionItems = computed(() =>
  props.summary
    ? props.candidate.summary
    : props.candidate.generic.filter((item: ResourceItem) => item.item_type !== "image"),
);

const hasContent = computed(() =>
  props.summary ? !!props.candidate.summary.length : !!props.candidate.generic.length,
);

const itemHasContent = (item: ResourceItem): boolean => {
  if (item.item_type === "check_box") return true;
  if (!item.form_content) return false;
  if (item.item_type === "link_list") return !!(item.form_content as Url[]).length;
  if (item.localised) return !!(item.form_content as LocalString)[i18nLocale.value];
  return !!item.form_content;
};

const image = computed(
  () =>
    props.candidate.generic.find((item: ResourceItem) => item.item_type === "image")
      ?.form_content as string,
);

const toggleGroups = (): void => {
  groupsOpened.value = !groupsOpened.value;
};

const { locale: i18nLocale, t, d } = useLocalization(() => props.locale);
</script>

<template>
  <section class="vstack">
    <div
      class="d-flex gap-3"
      :class="{
        'flex-column': card,
        'flex-column flex-sm-row gap-sm-4 gap-md-5': !card,
        'mt-4 mb-5': summary && !image && card,
        'my-5': summary && !image && !card,
      }"
      data-test="resource-section"
    >
      <div
        v-if="summary && image"
        :class="{
          'AVResourceSection--image-container': !card,
          'px-3': card,
          'pt-3': card,
        }"
      >
        <img
          :src="image"
          :alt="t(`js.components.AVResourceSection.alt_${resourceType}`)"
          class="AVResourceSection--image img-fluid ratio ratio-1x1"
          :class="{
            'shadow-lg': !card,
            shadow: card,
          }"
          data-test="resource-image"
        />
        <div
          v-if="isPartyLeader"
          class="hstack gap-1 bg-theme px-2 py-1"
          data-test="party-leader-tag"
        >
          <AVIcon icon="certificate" />
          {{ t("js.components.AVResourceSection.party_leader") }}
        </div>
      </div>

      <div
        class="AVResourceSection--content"
        :class="{
          vstack: summary,
          'w-100': !summary && !card,
          'justify-content-center': summary,
          'px-3': summary,
          'px-4': summary && card,
          'px-sm-0': summary && !card,
        }"
      >
        <!-- Title (only summary) -->
        <h4
          v-if="summary && !!title"
          :class="{
            h3: !card,
            h5: card,
            'mb-0': card && !subtitle,
            'AVResourceSection--header-text': !card && !forceLightTheme,
            'text-body': card || forceLightTheme,
          }"
          data-test="heading-title"
        >
          {{ title }}
        </h4>

        <!-- Subtitle (only summary) -->
        <h5
          v-if="summary && !!subtitle"
          :class="{
            h4: !card,
            h6: card,
            'mb-0': card,
            'AVResourceSection--header-text': !card && !forceLightTheme,
            'text-body': card || forceLightTheme,
          }"
          data-test="heading-subtitle"
        >
          {{ subtitle }}
        </h5>

        <!-- Group (only when enabled) -->
        <div
          v-if="summary && candidate.groups && !card"
          class="gap-2"
          :class="{
            'AVResourceSection--header-text': !card && !forceLightTheme,
            'text-body': card || forceLightTheme,
            'd-flex flex-column flex-md-row': groups?.surplus && !groupsOpened,
            vstack: groups?.surplus && groupsOpened,
            'mb-3': groups?.remaining.length,
            'mb-2': !groups?.remaining.length,
          }"
          style="flex: 0 1 auto"
          data-test="heading-group"
        >
          <h6 class="h5 m-0 w-fit">
            {{ groups?.title }}
            <span v-if="!!groups?.surplus && !groupsOpened">
              {{
                t("js.components.AVResourceSection.and_more", {
                  amount: groups.surplus,
                })
              }}
            </span>
          </h6>

          <template v-if="groups?.remaining && groupsOpened">
            <h6 v-for="group in groups.remaining" :key="`group_${group}`" class="h5 m-0">
              {{ group }}
            </h6>
          </template>

          <button
            v-if="groups?.remaining.length"
            type="button"
            class="btn btn-link p-0 small w-fit"
            :class="{
              'AVResourceSection--header-text': !forceLightTheme,
              'text-body': forceLightTheme,
            }"
            style="font-size: 14px"
            @click="toggleGroups"
          >
            {{
              groupsOpened
                ? t("js.components.AVResourceSection.show_less")
                : t("js.components.AVResourceSection.show_all")
            }}
          </button>
        </div>

        <!-- Party leader tag (when is party profile) -->
        <div v-if="partyLeaderData" class="hstack gap-2 mb-2">
          <span class="d-block m-0">
            {{ t("js.components.AVResourceSection.party_leader") }}:
          </span>
          <a
            v-if="partyLeaderData.url"
            :href="partyLeaderData.url"
            class="AVResourceSection--party-leader-badge btn btn-theme btn-sm rounded-pill"
            data-test="party-leader-btn"
          >
            <AVIcon icon="certificate" />
            {{ partyLeaderData.label }}
          </a>

          <span
            v-else
            :class="{
              'AVResourceSection--header-text': !forceLightTheme,
              'text-body': forceLightTheme,
            }"
          >
            <AVIcon icon="certificate" />
            {{ partyLeaderData.label }}
          </span>
        </div>

        <!-- Content -->
        <template v-if="!card">
          <template v-for="item in sectionItems" :key="`attribute_${item.attribute_name}`">
            <div
              v-if="hasContent && itemHasContent(item)"
              :class="
                summary
                  ? 'AVResourceSection--container-summary'
                  : 'AVResourceSection--container-generic'
              "
              data-test="resource-content"
            >
              <h4
                v-if="!summary"
                :class="{
                  'mt-1': item.item_type === 'check_box',
                  'mb-3': item.item_type === 'check_box',
                }"
                data-test="resource-title"
              >
                {{
                  getMeaningfulLabel(
                    item as unknown as IterableObject,
                    i18nLocale,
                    `${`${t("js.components.AVResourceSection.human")} ${item.item_type}`} ${item.item_type}`,
                  )
                }}
                <AVIcon
                  v-if="item.item_type === 'check_box'"
                  :icon="item.form_content ? 'square-check' : 'square-xmark'"
                  :class="item.form_content ? 'text-success' : 'text-danger'"
                  class="AVResourceSection--check-icon"
                  :aria-label="
                    item.form_content
                      ? t('js.components.AVResourceSection.true')
                      : t('js.components.AVResourceSection.false')
                  "
                  data-test="resource-checkbox-icon"
                />
              </h4>

              <hr v-if="!summary && item.item_type !== 'check_box'" class="mt-1 mb-3" />

              <template v-if="item.item_type === 'link_list' && itemHasContent(item)">
                <div class="hstack gap-1 flex-wrap" data-test="resource-link-list">
                  <span v-if="summary"
                    ><bdi>{{
                      getMeaningfulLabel(
                        item as unknown as IterableObject,
                        i18nLocale,
                        `${t("js.components.AVResourceSection.human")} ${item.item_type}`,
                      )
                    }}</bdi
                    >:</span
                  >
                  <AVLinkVisualizer
                    v-for="link in item.form_content"
                    :key="(link as Url).attributes.name"
                    :link="link as Url"
                    :large="!summary"
                  />
                </div>
              </template>

              <div
                v-else-if="item.item_type === 'check_box' && summary"
                data-test="resource-checkbox-summary"
              >
                <span>{{
                  getMeaningfulLabel(
                    item as unknown as IterableObject,
                    i18nLocale,
                    `${t("js.components.AVResourceSection.human")} ${item.item_type}`,
                  )
                }}</span>
                <AVIcon
                  :icon="item.form_content ? 'square-check' : 'square-xmark'"
                  :class="item.form_content ? 'text-success' : 'text-danger'"
                  class="AVResourceSection--check-icon"
                  :aria-label="
                    item.form_content
                      ? t('js.components.AVResourceSection.true')
                      : t('js.components.AVResourceSection.false')
                  "
                />
              </div>

              <div
                v-else-if="item.item_type === 'select' && itemHasContent(item)"
                data-test="resource-selection"
              >
                <span v-if="summary"
                  ><bdi>{{
                    getMeaningfulLabel(
                      item as unknown as IterableObject,
                      i18nLocale,
                      `${t("js.components.AVResourceSection.human")} ${item.item_type}`,
                    )
                  }}</bdi
                  >:</span
                >
                <bdi>{{ (item.form_content as LocalString)[i18nLocale] }}</bdi>
              </div>

              <div
                v-else-if="item.item_type === 'video' && itemHasContent(item)"
                data-test="resource-video"
              >
                <div
                  v-if="isStoryBook"
                  class="bg-black text-white text-center p-4"
                  style="width: 100%; height: 100%; min-height: 400px"
                >
                  <!-- eslint-disable vue/no-bare-strings-in-template, @intlify/vue-i18n/no-raw-text -- Storybook only, never shown to voters -->
                  Video not available in Storybook.
                  <!-- eslint-enable vue/no-bare-strings-in-template, @intlify/vue-i18n/no-raw-text -->
                </div>
                <iframe
                  v-else
                  style="width: 100%; height: 100%; min-height: 400px"
                  :src="item.form_content.toString()"
                  :title="t('js.components.AVResourceSection.video')"
                ></iframe>
              </div>

              <div
                v-else-if="item.item_type === 'rich_text_area' && !summary && itemHasContent(item)"
                class="AVResourceSection--rich-text"
                v-html="
                  item.localised
                    ? (item.form_content as LocalString)[i18nLocale]
                    : item.form_content
                "
                data-test="resource-rich-text"
              />

              <template
                v-else-if="item.item_type !== 'rich_text_area' && item.item_type !== 'check_box'"
              >
                <p class="AVResourceSection--regular-content" data-test="resource-regular-content">
                  <span v-if="summary"
                    ><bdi>{{
                      getMeaningfulLabel(
                        item as unknown as IterableObject,
                        i18nLocale,
                        `${t("js.components.AVResourceSection.human")} ${item.item_type}`,
                      )
                    }}</bdi
                    >:
                  </span>
                  <bdi v-if="item.item_type === 'date' || item.item_type === 'date_time'">{{
                    d(item.form_content as string, item.item_type === "date" ? null : "long")
                  }}</bdi>
                  <bdi v-else>{{
                    item.localised
                      ? (item.form_content as LocalString)[i18nLocale]
                      : item.form_content
                  }}</bdi>
                </p>
              </template>
            </div>
          </template>
        </template>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss" src="./AVResourceSection.scss" />
