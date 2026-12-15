import type { Meta } from "@/types";
import { AVSummaryOption } from "@/components";
import { SUPPORTED_LOCALES } from "@/constants";
import { getOption } from "@/examples";
import { expectNoOverflow } from "../../../../.storybook/checks";

const meta: Meta<typeof AVSummaryOption> = {
  title: "Design System/Molecules/AVSummaryOption",
  component: AVSummaryOption,
  tags: ["autodocs"],
  argTypes: {
    option: {
      control: { type: "object" },
    },
    multipleVotesAllowed: {
      control: { type: "boolean" },
    },
    blank: {
      control: { type: "boolean" },
    },
    parents: {
      control: { type: "object" },
    },
    writeIn: {
      control: { type: "text" },
    },
    counterInterface: {
      control: { type: "boolean" },
    },
    isQuadratic: {
      control: { type: "boolean" },
    },
    totalVoiceCredits: {
      control: { type: "number", min: 1, step: 1 },
    },
    locale: {
      control: { type: "select" },
      options: SUPPORTED_LOCALES,
    },
  },
};

export default meta;

const Template = (args: Meta) => ({
  components: { AVSummaryOption },
  setup() {
    return { args };
  },
  template: '<AVSummaryOption v-bind="args" />',
});

export const Default = {
  render: Template,

  args: {
    option: {
      title: getOption([], 1).title,
      handle: getOption([], 1).reference,
      crosses: 1,
      rank: null,
    },
    blank: false,
    multipleVotesAllowed: false,
  },
};

export const WriteIn = {
  render: Template,

  args: {
    option: {
      title: getOption([], 1).title,
      handle: getOption([], 1).reference,
      crosses: 1,
      rank: null,
    },
    blank: false,
    multipleVotesAllowed: false,
    writeIn: "Here's something I wrote",
  },
};

export const WithImage = {
  render: Template,

  args: {
    option: {
      title: getOption([], 1).title,
      handle: getOption([], 1).reference,
      image: getOption(["image"], 1).image,
      crosses: 1,
      rank: null,
    },
    blank: false,
    multipleVotesAllowed: false,
  },
};

export const WithDescription = {
  render: Template,

  args: {
    option: {
      title: getOption([], 1).title,
      handle: getOption([], 1).reference,
      description: getOption(["description"], 1).description,
      crosses: 1,
      rank: null,
    },
    blank: false,
    multipleVotesAllowed: false,
  },
};

export const WithImageAndDescription = {
  render: Template,

  args: {
    option: {
      title: getOption([], 1).title,
      handle: getOption([], 1).reference,
      description: getOption(["description"], 1).description,
      image: getOption(["image"], 1).image,
      crosses: 1,
      rank: null,
    },
    blank: false,
    multipleVotesAllowed: false,
  },
};

export const Ranked = {
  render: Template,

  args: {
    option: {
      title: getOption([], 1).title,
      handle: getOption([], 1).reference,
      crosses: 1,
      rank: 1,
    },
    blank: false,
    multipleVotesAllowed: false,
  },
};

export const WithParents = {
  render: Template,

  args: {
    option: {
      title: getOption([], 1).title,
      handle: getOption([], 1).reference,
      crosses: 1,
      rank: 1,
    },
    blank: false,
    multipleVotesAllowed: false,
    parents: [{ title: { en: "Parent 1" } }, { title: { en: "Parent 2" } }],
  },
};

export const Blank = {
  render: Template,

  args: {
    blank: true,
    multipleVotesAllowed: false,
  },
};

export const MultipleVotes = {
  render: Template,

  args: {
    option: {
      title: getOption([], 1).title,
      handle: getOption([], 1).reference,
      crosses: 5,
      rank: null,
    },
    blank: false,
    multipleVotesAllowed: true,
  },
};

export const MultipleVotesCounterInterface = {
  render: Template,

  args: {
    option: {
      title: getOption([], 1).title,
      handle: getOption([], 1).reference,
      crosses: 5,
      rank: null,
    },
    blank: false,
    multipleVotesAllowed: true,
    counterInterface: true,
  },
};

export const QuadraticVoting = {
  render: Template,

  args: {
    option: {
      title: getOption([], 1).title,
      handle: getOption([], 1).reference,
      crosses: 5,
      rank: null,
    },
    blank: false,
    multipleVotesAllowed: true,
    counterInterface: true,
    isQuadratic: true,
    totalVoiceCredits: 100,
  },
};

export const GalleryMode = {
  render: Template,
  play: expectNoOverflow,

  globals: {
    viewport: { value: "mobile375" },
  },
  args: {
    option: {
      title: getOption([], 1).title,
      handle: getOption([], 1).reference,
      image: getOption(["image"], 1).image,
      crosses: 1,
      rank: null,
    },
    blank: false,
    multipleVotesAllowed: false,
    galleryMode: true,
    parents: [{ title: { en: "Parent 1" }, accentColor: "#FF00FF" }],
  },
};

export const GalleryModeWithDescription = {
  render: Template,
  play: expectNoOverflow,

  globals: {
    viewport: { value: "mobile375" },
  },
  args: {
    option: {
      title: getOption([], 1).title,
      handle: getOption([], 1).reference,
      description: getOption(["description"], 1).description,
      // image: getOption(["image"], 1).image,
      crosses: 1,
      rank: null,
    },
    blank: false,
    multipleVotesAllowed: false,
    galleryMode: true,
    parents: [{ title: { en: "Parent 1" }, accentColor: "#FF00FF" }],
  },
};

export const GalleryModeWithImageAndDescription = {
  render: Template,
  play: expectNoOverflow,

  globals: {
    viewport: { value: "mobile375" },
  },
  args: {
    option: {
      title: getOption([], 1).title,
      handle: getOption([], 1).reference,
      description: getOption(["description"], 1).description,
      image: getOption(["image"], 1).image,
      crosses: 1,
      rank: null,
    },
    blank: false,
    multipleVotesAllowed: false,
    galleryMode: true,
    parents: [{ title: { en: "Parent 1" }, accentColor: "#FF00FF" }],
  },
};

export const GalleryModeWithoutImage = {
  render: Template,
  play: expectNoOverflow,

  globals: {
    viewport: { value: "mobile375" },
  },
  args: {
    option: {
      title: getOption([], 1).title,
      handle: getOption([], 1).reference,
      crosses: 1,
      rank: null,
    },
    blank: false,
    multipleVotesAllowed: false,
    galleryMode: true,
    parents: [{ title: { en: "Parent 1" }, accentColor: "#FF00FF" }],
  },
};

export const LongText = {
  render: Template,
  play: expectNoOverflow,

  args: {
    option: {
      title: getOption(["long_text"], 1).title,
      handle: getOption([], 1).reference,
      crosses: 1,
      rank: null,
    },
    blank: false,
    multipleVotesAllowed: false,
    writeIn: "A write-in answer that is also far longer than anything a card was designed to hold",
  },
};
