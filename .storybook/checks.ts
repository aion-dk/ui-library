import { expect } from "storybook/test";

const describeElement = (element: Element): string => {
  const classes = [...element.classList].slice(0, 3).join(".");
  const test = element.getAttribute("data-test");
  const own = `${element.tagName.toLowerCase()}${classes ? `.${classes}` : ""}${test ? `[data-test=${test}]` : ""}`;
  const named = element.parentElement?.closest("[data-test], [class*='AV']");
  return named && !test ? `${describeElement(named)} > ${own}` : own;
};

// Fails when content spills out of an element that doesn't clip it. Elements that clip on
// purpose (text-truncate, overflow hidden/auto) are skipped.
export const expectNoOverflow = async ({
  canvasElement,
}: {
  canvasElement: HTMLElement;
}): Promise<void> => {
  const overflowing = [...canvasElement.querySelectorAll<HTMLElement>("*")].filter((element) => {
    if (!(element instanceof HTMLElement) || element.clientWidth === 0) return false;
    if (getComputedStyle(element).overflowX !== "visible") return false;
    return element.scrollWidth > element.clientWidth + 1;
  });
  // Overflow shows up on every ancestor too: report only the innermost elements.
  const innermost = overflowing
    .filter((element) => !overflowing.some((other) => other !== element && element.contains(other)))
    .map(describeElement);
  const unique = [...new Set(innermost)];

  await expect(unique, unique.join("\n")).toEqual([]);
};
