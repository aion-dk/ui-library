import { describe, it, expect, beforeAll } from "vitest";
import { mount } from "@vue/test-utils";
import localI18n from "@/i18n";

import AVSubmissionHelper from "./AVSubmissionHelper.vue";

describe("AVSubmissionHelper", () => {
  const wrapper = mount(AVSubmissionHelper, {
    props: {
      minMarks: 1,
      maxMarks: 1,
      chosenCount: 1,
      errors: [],
      locale: "en",
    },
    global: {
      provide: {
        i18n: localI18n,
      },
      directives: {
        tooltip: () => {},
      },
      stubs: {
        AVIcon: {
          template: "<span />",
        },
      },
    },
  });

  it("renders properly", async () => {
    expect(wrapper.find("[data-test=submission-helper]").text()).to.contain(
      "Select one (1) option",
    );
    expect(wrapper.findAll("[data-test=submission-helper-error]").length).to.eq(0);
    expect(wrapper.find("[data-test=submission-helper]").classes()).to.not.contain(
      "AVSubmissionHelper--danger",
    );
  });

  // Regression: a wrapper around the sticky element confined it to its own height, so it never
  // stuck. `sticky-bottom` must be on the root, whose parent is the (taller) ballot.
  it("is sticky on its root element", () => {
    expect(wrapper.classes()).to.include("sticky-bottom");
    expect(wrapper.element.firstElementChild?.classList.contains("sticky-bottom")).to.not.be.true;
  });

  it("can track marks", async () => {
    await wrapper.setProps({
      chosenCount: 3,
      maxMarks: 5,
    });

    expect(wrapper.find("[data-test=submission-helper]").text()).to.contain(
      "Select between 1 and 5 options",
    );
    expect(wrapper.find("[data-test=submission-helper-count]").text()).to.contain("Selected: 3");
  });

  it("can display exclusive", async () => {
    await wrapper.setProps({
      hasExclusiveOptions: true,
    });

    expect(wrapper.find("[data-test=submission-helper]").text()).to.contain(
      "Select between 1 and 5 options. Or select one (1) exclusive option",
    );
  });

  it("can display an exclusive error", async () => {
    await wrapper.setProps({
      errors: [{ message: "exclusive" }],
    });

    expect(wrapper.findAll("[data-test=submission-helper-error]").length).to.eq(1);
    expect(wrapper.find("[data-test=submission-helper-error]").text()).to.contain(
      "Exclusive options cannot be combined with other options",
    );
    expect(wrapper.find("[data-test=submission-helper]").classes()).to.contain("bg-theme-danger");
  });

  it("can display an error", async () => {
    await wrapper.setProps({
      hasExclusiveOptions: false,
      errors: [{ message: "too_many" }],
    });

    expect(wrapper.findAll("[data-test=submission-helper-error]").length).to.eq(1);
    expect(wrapper.find("[data-test=submission-helper-error]").text()).to.contain(
      "Too many options selected",
    );
  });

  it("can display multiple errors", async () => {
    await wrapper.setProps({
      errors: [
        { message: "blank" },
        { message: "cross_party_voting" },
        { message: "write_in_required" },
        { message: "write_in_too_long" },
        { message: "exceeded_list_limit" },
      ],
    });

    expect(wrapper.findAll("[data-test=submission-helper-error]").length).to.eq(5);
    expect(wrapper.findAll("[data-test=submission-helper-error]")[0].text()).to.contain(
      "Blank is exclusive and cannot be combined with other options",
    );
    expect(wrapper.findAll("[data-test=submission-helper-error]")[1].text()).to.contain(
      "Your selection included more than one list. Please select only within a single list",
    );
    expect(wrapper.findAll("[data-test=submission-helper-error]")[2].text()).to.contain(
      "You are required to specify at least a party when 'Write in' is selected",
    );
    expect(wrapper.findAll("[data-test=submission-helper-error]")[3].text()).to.contain(
      "The write in value is too long. Try to reduce its length",
    );
    expect(wrapper.findAll("[data-test=submission-helper-error]")[4].text()).to.contain(
      "Your selection exceeded the maximum amount of options",
    );
  });

  it("can display credits", async () => {
    expect(wrapper.findAll("[data-test=submission-helper-quadratic]").length).to.eq(0);

    await wrapper.setProps({
      voiceCredits: {
        total: 100,
        remaining: 86,
        credits: new Map(),
      },
    });

    expect(wrapper.findAll("[data-test=submission-helper-quadratic]").length).to.eq(1);
    expect(wrapper.find("[data-test=submission-helper-quadratic]").text()).to.contain(
      "Remaining voice credits:86/100",
    );
  });

  it("can display scroll to bottom", async () => {
    expect(wrapper.findAll("[data-test=scroll-bottom]").length).to.eq(0);

    await wrapper.setProps({
      displayScrollToBottom: true,
    });

    expect(wrapper.findAll("[data-test=scroll-bottom]").length).to.eq(1);
    expect(wrapper.find("[data-test=scroll-bottom]").text()).to.contain("Go to the bottom");

    await wrapper.find("[data-test=scroll-bottom]").trigger("click");
    // Can't actually test the scrolling as it is pointing to an external HTML element.
  });

  it("can switch language", async () => {
    await wrapper.setProps({
      locale: "ro",
    });
    expect(wrapper.find("[data-test=scroll-bottom]").text()).to.contain("Mergeți la partea de jos");
    expect(wrapper.find("[data-test=submission-helper]").text()).to.contain(
      "Selectați între 1 și 5 opțiuni",
    );
    expect(wrapper.find("[data-test=submission-helper-count]").text()).to.contain("Selectat: 3");
    expect(wrapper.find("[data-test=submission-helper-quadratic]").text()).to.contain(
      "Credite vocale rămase:86/100",
    );
    expect(wrapper.findAll("[data-test=submission-helper-error]")[0].text()).to.contain(
      "Golul este exclusiv și nu poate fi combinat cu alte opțiuni",
    );
    expect(wrapper.findAll("[data-test=submission-helper-error]")[1].text()).to.contain(
      "Selecția dvs. a inclus mai mult de o listă. Vă rugăm să selectați doar dintr-o singură listă",
    );
    expect(wrapper.findAll("[data-test=submission-helper-error]")[2].text()).to.contain(
      "Trebuie să specificați cel puțin un partid când este selectată opțiunea „Scrieți în”",
    );
    expect(wrapper.findAll("[data-test=submission-helper-error]")[3].text()).to.contain(
      "Valoarea introdusă pentru scriere este prea lungă. Încercați să o scurtați",
    );
    expect(wrapper.findAll("[data-test=submission-helper-error]")[4].text()).to.contain(
      "Selecția dvs. a depășit numărul maxim de opțiuni",
    );
  });
});

describe("AVSubmissionHelper with policy inline results", () => {
  beforeAll(() => {
    localI18n.global.locale.value = "en";
  });

  const wrapper = mount(AVSubmissionHelper, {
    props: {
      minMarks: 1,
      maxMarks: 3,
      chosenCount: 0,
      errors: [],
      locale: "en",
    },
    global: {
      provide: {
        i18n: localI18n,
      },
      directives: {
        tooltip: () => {},
      },
      stubs: {
        AVIcon: {
          template: "<span />",
        },
      },
    },
  });

  it("renders policy warning feedback inline", async () => {
    await wrapper.setProps({
      locale: "en",
      chosenCount: 1,
      policyInlineResults: [
        {
          scenario: "undervote_between",
          allowed: true,
          warning: true,
          blocked: false,
          feedbackMessage: "warnings.undervote_between",
          feedbackScreen: "ballot_page",
          feedbackType: "on_screen_message",
        },
      ],
    });

    expect(wrapper.findAll("[data-test=submission-helper-policy-feedback]").length).to.eq(1);
    expect(wrapper.find("[data-test=submission-helper-policy-feedback]").text()).to.contain(
      "You have selected fewer than the maximum allowed options",
    );
  });

  it("renders policy error feedback inline", async () => {
    await wrapper.setProps({
      chosenCount: 1,
      policyInlineResults: [
        {
          scenario: "undervote_below_min",
          allowed: false,
          warning: false,
          blocked: true,
          feedbackMessage: "errors.undervote_below_min",
          feedbackScreen: "ballot_page",
          feedbackType: "on_screen_message",
        },
      ],
    });

    expect(wrapper.findAll("[data-test=submission-helper-policy-feedback]").length).to.eq(1);
  });

  it("does not render policy feedback when no results", async () => {
    await wrapper.setProps({
      policyInlineResults: [],
    });

    expect(wrapper.findAll("[data-test=submission-helper-policy-feedback]").length).to.eq(0);
  });

  it("renders raw policy messages verbatim", async () => {
    await wrapper.setProps({
      chosenCount: 1,
      policyInlineResults: [
        {
          scenario: "undervote_between",
          allowed: true,
          warning: true,
          blocked: false,
          feedbackMessage: "A custom message written by the election administrator.",
          feedbackScreen: "ballot_page",
          feedbackType: "on_screen_message",
          isRawMessage: true,
        },
      ],
    });

    expect(wrapper.find("[data-test=submission-helper-policy-feedback]").text()).to.eq(
      "A custom message written by the election administrator.",
    );

    await wrapper.setProps({ chosenCount: 0, policyInlineResults: [] });
  });

  // A blank vote only exists with nothing selected, so its message cannot wait for a selection.
  it("shows a blank-vote warning with zero selections, on a neutral background", async () => {
    await wrapper.setProps({
      chosenCount: 0,
      errors: [],
      policyInlineResults: [
        {
          scenario: "blank_vote",
          allowed: true,
          warning: true,
          blocked: false,
          feedbackMessage: "Blank vote?",
          feedbackScreen: "ballot_page",
          feedbackType: "on_screen_message",
          isRawMessage: true,
        },
      ],
    });

    const feedback = wrapper.find("[data-test=submission-helper-policy-feedback]");
    expect(feedback.text()).to.eq("Blank vote?");
    expect(feedback.attributes("role")).to.eq("alert");
    // Inverted surface that follows data-bs-theme: the feedback text inherits the adaptive foreground
    // instead of a fixed white that would be unreadable on the light dark-mode panel.
    const helper = wrapper.find("[data-test=submission-helper]").classes();
    expect(helper).to.contain("bg-body-alt-90");
    expect(helper).to.contain("text-body-alt");
    expect(helper).not.to.contain("bg-theme-danger");
    expect(feedback.classes()).to.not.contain("text-white");

    await wrapper.setProps({ policyInlineResults: [] });
    expect(wrapper.find("[data-test=submission-helper-policy-feedback]").exists()).to.be.false;
  });

  it("uses the danger background for a blocking blank vote with zero selections", async () => {
    await wrapper.setProps({
      chosenCount: 0,
      errors: [],
      policyInlineResults: [
        {
          scenario: "blank_vote",
          allowed: false,
          warning: false,
          blocked: true,
          feedbackMessage: "warnings.blank_vote",
          feedbackScreen: "ballot_page",
          feedbackType: "on_screen_message",
        },
      ],
    });

    expect(wrapper.find("[data-test=submission-helper-policy-feedback]").exists()).to.be.true;
    expect(wrapper.find("[data-test=submission-helper]").classes()).to.contain("bg-theme-danger");

    await wrapper.setProps({ policyInlineResults: [] });
  });

  it("hides non-blank policy results and keeps a neutral background with zero selections", async () => {
    await wrapper.setProps({
      chosenCount: 0,
      errors: [{ message: "too_few" }],
      policyInlineResults: [
        {
          scenario: "undervote_below_min",
          allowed: false,
          warning: false,
          blocked: true,
          feedbackMessage: "errors.undervote_below_min",
          feedbackScreen: "ballot_page",
          feedbackType: "on_screen_message",
          feedbackParams: { min_marks: 1 },
        },
      ],
    });

    expect(wrapper.find("[data-test=submission-helper-policy-feedback]").exists()).to.be.false;
    const helper = wrapper.find("[data-test=submission-helper]").classes();
    expect(helper).to.contain("bg-body-alt-90");
    expect(helper).to.contain("text-body-alt");
    expect(helper).not.to.contain("bg-theme-danger");

    await wrapper.setProps({ errors: [], policyInlineResults: [] });
  });

  it("interpolates error params, localizing translatable ones", async () => {
    await wrapper.setProps({
      errors: [
        {
          message: "exceeded_list_limit",
          keys: { list_name: { en: "Party A", da: "Parti A" }, max_list_marks: 2 },
        },
      ],
    });

    expect(wrapper.find("[data-test=submission-helper-error]").text()).to.contain(
      "Your selection exceeded the maximum amount of options that can be on Party A list. Please select max 2 options per this list",
    );

    await wrapper.setProps({ errors: [] });
  });

  // Regression: LocalString params used to be overwritten in the prop with the first locale's
  // string, so they never re-localized (fixed during the main → ontario sync review).
  it("re-localizes translatable error params when the locale changes", async () => {
    const keys = { list_name: { en: "Party A", da: "Parti A" }, max_list_marks: 2 };
    await wrapper.setProps({ errors: [{ message: "exceeded_list_limit", keys }] });
    try {
      expect(wrapper.find("[data-test=submission-helper-error]").text()).to.contain("Party A");

      await wrapper.setProps({ locale: "da" });
      expect(wrapper.find("[data-test=submission-helper-error]").text()).to.contain("Parti A");
      expect(keys.list_name).to.deep.eq({ en: "Party A", da: "Parti A" });
    } finally {
      await wrapper.setProps({ locale: "en", errors: [] });
    }
  });

  it("asks for an exact number of options when min and max marks match", async () => {
    await wrapper.setProps({ minMarks: 3, maxMarks: 3 });

    expect(wrapper.find("[data-test=submission-helper]").text()).to.contain("Select 3 options.");

    await wrapper.setProps({ minMarks: 1, maxMarks: 3 });
  });
});
