// Oldest browsers conference supports (its browsers.json), as Vite's build.cssTarget
// (`@assemblyvoting/electa-ui/browsers`). Without it the CSS minifier emits syntax they ignore,
// e.g. `@media (width>=576px)` breakpoints. Update it when browsers.json changes.
export const cssTarget = ["chrome81", "edge81", "firefox76", "safari13.1", "ios13.3"];
