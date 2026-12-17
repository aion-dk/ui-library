import { chai, describe, it, expect } from "vitest";
import { SUPPORTED_LOCALES } from "@/constants";
import { localeCoverageProblems, type LocaleMessages } from "@assemblyvoting/types/testing";
import messages from "./LocalMessages";

const files = import.meta.glob<Record<string, LocaleMessages>>("../components/**/*.messages.ts", {
  eager: true,
  import: "default",
});

chai.config.truncateThreshold = 0;

const registered = messages as Record<string, { js: { components: LocaleMessages } }>;

const problemsIn = (component: string, translations: Record<string, LocaleMessages>): string[] => [
  ...(registered.en?.js.components[component]
    ? []
    : [`${component}: not registered in LocalMessages`]),
  ...localeCoverageProblems(translations).map((problem) => `${component} ${problem}`),
];

const problems = Object.entries(files).flatMap(([path, translations]) =>
  problemsIn(path.split("/").pop()!.replace(".messages.ts", ""), translations),
);

describe("component messages", () => {
  it("finds the messages files", () => {
    expect(Object.keys(files)).to.not.be.empty;
  });

  it("registers every supported locale in LocalMessages", () => {
    expect(Object.keys(messages)).to.have.members([...SUPPORTED_LOCALES]);
  });

  it("covers every locale with the same keys as en, and no empty values", () => {
    expect(problems).to.deep.equal([]);
  });
});
