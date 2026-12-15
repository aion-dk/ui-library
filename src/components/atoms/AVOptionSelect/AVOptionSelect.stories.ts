import type { Meta } from "@/types";
import { AVOptionSelect } from "@/components";
import { SUPPORTED_LOCALES } from "@/constants";

const meta: Meta<typeof AVOptionSelect> = {
  title: "Design System/Atoms/AVOptionSelect",
  component: AVOptionSelect,
  tags: ["autodocs"],
  argTypes: {
    checked: {
      control: { type: "boolean" },
    },
    rank: {
      control: { type: "number", min: 0, max: 9, step: 1 },
    },
    locale: {
      control: { type: "select" },
      options: SUPPORTED_LOCALES,
    },
  },
};

export default meta;

const Template = (args: Meta) => ({
  components: { AVOptionSelect },
  setup() {
    return { args };
  },
  template:
    '<div class="hstack justify-content-center align-items-center p-1 bg-body-alt" style="width: 50px; height: 50px;"><AVOptionSelect v-bind="args" /></div>',
});

export const Unchecked = {
  render: Template,

  args: {
    checked: false,
    rank: null,
  },
};

export const Checked = {
  render: Template,

  args: {
    checked: true,
    rank: null,
  },
};

export const Ranked = {
  render: Template,

  args: {
    checked: true,
    rank: 3,
  },
};
