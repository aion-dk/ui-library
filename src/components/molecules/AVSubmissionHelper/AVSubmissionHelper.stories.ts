import type { Meta } from "@/types";
import { SUPPORTED_LOCALES } from "@/constants";
import { AVSubmissionHelper } from "@/components";
import { expectNoOverflow } from "../../../../.storybook/checks";

const meta: Meta<typeof AVSubmissionHelper> = {
  title: "Design System/Molecules/AVSubmissionHelper",
  component: AVSubmissionHelper,
  tags: ["autodocs"],
  argTypes: {
    minMarks: {
      control: { type: "number", min: 0, max: 10, step: 1 },
    },
    maxMarks: {
      control: { type: "number", min: 0, max: 10, step: 1 },
    },
    chosenCount: {
      control: { type: "number", min: 0, max: 10, step: 1 },
    },
    errors: {
      control: { type: "object" },
    },
    hasExclusiveOptions: {
      control: { type: "boolean" },
    },
    displayScrollToBottom: {
      control: { type: "boolean" },
    },
    voiceCredits: {
      control: { type: "object" },
    },
    locale: {
      control: { type: "select" },
      options: SUPPORTED_LOCALES,
    },
  },
};

export default meta;

const Template = (args: Meta) => ({
  components: { AVSubmissionHelper },
  setup() {
    return { args };
  },
  template: '<AVSubmissionHelper v-bind="args" />',
});

export const Single = {
  render: Template,

  args: {
    minMarks: 1,
    maxMarks: 1,
    chosenCount: 1,
    errors: [],
  },
};

export const Multiple = {
  render: Template,

  args: {
    minMarks: 1,
    maxMarks: 5,
    chosenCount: 3,
    errors: [],
  },
};

export const MultipleWithExclusives = {
  render: Template,

  args: {
    minMarks: 1,
    maxMarks: 5,
    chosenCount: 5,
    errors: [],
    hasExclusiveOptions: true,
  },
};

export const QuadraticVoting = {
  render: Template,

  args: {
    minMarks: 1,
    maxMarks: 5,
    chosenCount: 3,
    errors: [],
    voiceCredits: { total: 25, remaining: 9, credits: new Map([["exampleOption1", 16]]) },
  },
};

export const QuadraticVotingError = {
  render: Template,

  args: {
    minMarks: 1,
    maxMarks: 5,
    chosenCount: 3,
    errors: [{ message: "too_many_credits" }],
    voiceCredits: { total: 25, remaining: 0, credits: new Map([["exampleOption1", 25]]) },
  },
};

export const Error = {
  render: Template,

  args: {
    minMarks: 1,
    maxMarks: 1,
    chosenCount: 3,
    errors: [{ message: "too_many" }],
  },
};

export const MultipleWithExclusivesError = {
  render: Template,

  args: {
    minMarks: 1,
    maxMarks: 4,
    chosenCount: 2,
    errors: [{ message: "too_many" }, { message: "exclusive" }],
    hasExclusiveOptions: true,
  },
};

export const Mobile = {
  ...MultipleWithExclusivesError,
  play: expectNoOverflow,
  globals: { viewport: { value: "mobile375" } },
};
