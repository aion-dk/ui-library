import { chai, describe, it, expect } from "vitest";
import { SUPPORTED_LOCALES } from "@/constants";
import messages from "./LocalMessages";

type Messages = { [key: string]: string | Messages };

const files = import.meta.glob<Record<string, Messages>>("../components/**/*.messages.ts", {
  eager: true,
  import: "default",
});

chai.config.truncateThreshold = 0;

const registered = messages as Record<string, { js: { components: Messages } }>;

const keyPaths = (tree: Messages, prefix = ""): string[] =>
  Object.entries(tree).flatMap(([key, value]) =>
    typeof value === "string" ? [`${prefix}${key}`] : keyPaths(value, `${prefix}${key}.`),
  );

const valueAt = (tree: Messages, path: string): string | Messages | undefined =>
  path
    .split(".")
    .reduce<string | Messages | undefined>(
      (node, key) => (typeof node === "object" ? node[key] : undefined),
      tree,
    );

const problemsIn = (component: string, translations: Record<string, Messages>): string[] => {
  const problems: string[] = [];
  const enKeys = keyPaths(translations.en ?? {});

  if (!registered.en?.js.components[component]) {
    problems.push(`${component}: not registered in LocalMessages`);
  }

  for (const locale of SUPPORTED_LOCALES) {
    const tree = translations[locale];
    if (!tree) {
      problems.push(`${component} ${locale}: missing locale`);
      continue;
    }
    const keys = keyPaths(tree);
    for (const key of enKeys.filter((key) => !keys.includes(key))) {
      problems.push(`${component} ${locale}: missing ${key}`);
    }
    for (const key of keys.filter((key) => !enKeys.includes(key))) {
      problems.push(`${component} ${locale}: extra ${key}`);
    }
    for (const key of keys.filter((key) => String(valueAt(tree, key)).trim() === "")) {
      problems.push(`${component} ${locale}: empty ${key}`);
    }
  }

  return problems;
};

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
