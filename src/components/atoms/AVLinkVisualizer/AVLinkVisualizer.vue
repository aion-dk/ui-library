<script setup lang="ts">
import { computed } from "vue";
import type { PropType, Url, AVLinkVisualizerKey, AVLinkVisualizerType, IconName } from "@/types";

const props = defineProps({
  link: {
    type: Object as PropType<Url>,
    required: true,
  },
  large: {
    type: Boolean,
    default: false,
  },
});

const regexps: AVLinkVisualizerType = {
  github: new RegExp(/^(http(s)?:\/\/)?([A-Za-z]+\.)?github\.com\//m),
  instagram: new RegExp(/^(http(s)?:\/\/)?([A-Za-z]+\.)?instagram\.com\//m),
  linkedin: new RegExp(/^(http(s)?:\/\/)?([A-Za-z]+\.)?linkedin\.com\/(in|profile|pub)\//m),
  twitter: new RegExp(/^(http(s)?:\/\/)?([A-Za-z]+\.)?(twitter\.|x\.)com\//m),
  envelope: new RegExp(/mailto:([^]*)/m),
  facebook: new RegExp(/^(http(s)?:\/\/)?([A-Za-z]+\.)?facebook.com\//m),
  vimeo: new RegExp(/^(http(s)?:\/\/)?([A-Za-z]+\.)?vimeo\.com\//m),
  youtube: new RegExp(/^(http(s)?:\/\/)?([A-Za-z]+\.)?((?:youtube(-nocookie)?\.com|youtu.be))\//m),
  tiktok: new RegExp(/^(http(s)?:\/\/)?([A-Za-z]+\.)?tiktok\.com\//m),
};

const icon = computed((): IconName => {
  let tempIcon: IconName = "link";
  Object.keys(regexps).map((key) => {
    if (regexps[key as AVLinkVisualizerKey].test(props.link.attributes.url))
      tempIcon = key as AVLinkVisualizerKey;
  });
  return tempIcon;
});

const openLink = (url: string): void => window.open(url, "_blank")?.focus();
</script>

<template>
  <button
    class="btn btn-theme d-flex gap-2 align-items-center"
    :class="{
      'btn-lg': large,
      'btn-sm': !large,
    }"
    data-test="button"
    @click="openLink(link.attributes.url)"
  >
    <AVIcon :icon="icon" data-test="icon" />
    <span data-test="name">{{ link.attributes.name }}</span>
  </button>
</template>

<style scoped lang="scss" src="./AVLinkVisualizer.scss" />
