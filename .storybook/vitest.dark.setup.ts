import parameters from "./parameters";

// The backgrounds addon doesn't paint the page in Vitest, so axe would measure dark-mode text
// against white. Paint it only when the story renders dark: some stories force light mode.
const style = document.createElement("style");
style.textContent = `body:has([data-bs-theme="dark"]) { background-color: ${parameters.backgrounds.options.dark.value}; }`;
document.head.appendChild(style);
