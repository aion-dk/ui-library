#!/usr/bin/env node
// Version guard for pull requests into main. Run by .github/workflows/version-check.yml.
//
// 1. main only accepts release versions (X.Y.Z). Pre-release versions (X.Y.Z-beta.0,
//    X.Y.Z-sprintname.0, X.Y.Z-hotfix.1, ...) are published from other branches and must
//    not reach main. No opt-out.
// 2. A PR that changes what ships (src/ minus stories/specs/App.vue, or runtime
//    dependencies) must bump the version above main's, to one not yet on npm.
//    Exempt: PRs by dependabot, PRs labelled `skip-version` or titled `[skip version]`.
//
// Env: BASE_REF (default origin/main), PR_TITLE, PR_AUTHOR, PR_LABELS (JSON array).
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const PACKAGE = "@assemblyvoting/electa-ui";
const SKIP_LABEL = "skip-version";
const BOT_AUTHORS = new Set(["dependabot[bot]"]);
const RUNTIME_DEP_FIELDS = [
  "dependencies",
  "peerDependencies",
  "optionalDependencies",
  "bundledDependencies",
  "bundleDependencies",
];

const baseRef = process.env.BASE_REF || "origin/main";
const title = process.env.PR_TITLE || "";
const author = process.env.PR_AUTHOR || "";
const labels = JSON.parse(process.env.PR_LABELS || "[]");

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const pkgAt = (ref) => JSON.parse(git("show", `${ref}:package.json`));

const fail = (message) => {
  console.error(`✖ version-check: ${message}`);
  process.exitCode = 1;
};
const pass = (message) => console.log(`✔ version-check: ${message}`);

const parse = (version) => {
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/.exec(version);
  if (!match) throw new Error(`"${version}" is not a valid version`);
  return { core: match.slice(1, 4).map(Number), prerelease: match[4] };
};

// Positive when a > b. A plain version is greater than a pre-release of the same core.
const compare = (a, b) => {
  const [pa, pb] = [parse(a), parse(b)];
  for (let i = 0; i < 3; i += 1) {
    if (pa.core[i] !== pb.core[i]) return pa.core[i] - pb.core[i];
  }
  if (pa.prerelease === pb.prerelease) return 0;
  if (!pa.prerelease) return 1;
  if (!pb.prerelease) return -1;
  return pa.prerelease < pb.prerelease ? -1 : 1;
};

const isPublished = (version) => {
  try {
    return (
      execFileSync("npm", ["view", `${PACKAGE}@${version}`, "version"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      }).trim() !== ""
    );
  } catch (error) {
    if (String(error.stderr).includes("E404")) return false;
    throw error;
  }
};

const shipsCode = (file) =>
  file.startsWith("src/") && file !== "src/App.vue" && !/\.(stories|spec)\.ts$/.test(file);

const headVersion = JSON.parse(readFileSync("package.json", "utf8")).version;
const mainVersion = pkgAt(baseRef).version;
const mergeBase = git("merge-base", baseRef, "HEAD");

if (parse(headVersion).prerelease) {
  const release = parse(headVersion).core.join(".");
  fail(
    `main only accepts release versions, but package.json has ${headVersion}. ` +
      `Change it to ${release} (or another release version) before merging. ` +
      `Pre-release versions are published from their own branch, never from main.`,
  );
} else if (BOT_AUTHORS.has(author)) {
  pass(`PR by ${author}, no version bump required.`);
} else if (labels.includes(SKIP_LABEL) || /\[skip version\]/i.test(title)) {
  pass(`"${SKIP_LABEL}" label or "[skip version]" in title, no version bump required.`);
} else {
  const changed = git("diff", "--name-only", "--no-renames", `${mergeBase}...HEAD`)
    .split("\n")
    .filter(Boolean);
  const codeFiles = changed.filter(shipsCode);
  const basePkg = pkgAt(mergeBase);
  const headPkg = JSON.parse(readFileSync("package.json", "utf8"));
  const depFields = RUNTIME_DEP_FIELDS.filter(
    (field) => JSON.stringify(basePkg[field]) !== JSON.stringify(headPkg[field]),
  );

  if (codeFiles.length === 0 && depFields.length === 0) {
    pass("no shipped code or runtime dependencies changed, no version bump required.");
  } else {
    const reason = [
      codeFiles.length && `${codeFiles.length} file(s) in src/ (e.g. ${codeFiles[0]})`,
      depFields.length && `package.json ${depFields.join(", ")}`,
    ]
      .filter(Boolean)
      .join(" and ");
    const hint = `Bump "version" in package.json, or add the "${SKIP_LABEL}" label with a reason in the PR description.`;

    if (compare(headVersion, mainVersion) <= 0) {
      fail(
        `this PR changes ${reason}, so it needs a version bump. ` +
          `main is at ${mainVersion} and this PR has ${headVersion}. ${hint}`,
      );
    } else if (isPublished(headVersion)) {
      fail(`${PACKAGE}@${headVersion} is already published on npm. Pick a higher version.`);
    } else {
      pass(`version bumped ${mainVersion} → ${headVersion}.`);
    }
  }
}
