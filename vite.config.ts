import { fileURLToPath, URL } from "node:url";
import { resolve } from "node:path";
import dts from "vite-plugin-dts";
import { defineConfig, type ConfigEnv, type PluginOption } from "vite";
import vue from "@vitejs/plugin-vue";
import { viteStaticCopy } from "vite-plugin-static-copy";
import { cssTarget } from "./config/browsers.js";

let vueDevToolsPlugin: unknown = null;
try {
  // Only load vueDevTools in dev mode to avoid localStorage access during build
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  vueDevToolsPlugin = require("vite-plugin-vue-devtools");
} catch {
  // Silently fail if vueDevTools can't be imported
}

// https://vite.dev/config/
export default defineConfig((env: ConfigEnv) => {
  // `vite build --watch` (used by the devbox dev container to live-rebuild dist)
  // empties outDir at the start of every rebuild. In watch mode we keep the
  // previous output in place and overwrite files as they rebuild.
  const isWatch = process.argv.includes("--watch") || process.argv.includes("-w");

  const plugins: PluginOption[] = [vue()];

  if (
    env.command === "serve" &&
    vueDevToolsPlugin &&
    typeof vueDevToolsPlugin === "object" &&
    "default" in vueDevToolsPlugin
  ) {
    const pluginFn = (vueDevToolsPlugin as Record<string, unknown>).default;
    if (typeof pluginFn === "function") {
      plugins.push(pluginFn());
    }
  }

  plugins.push(
    dts({
      entryRoot: "src",
      outDirs: "dist",
      tsconfigPath: "tsconfig.build.json",
    }),
  );

  plugins.push(
    ...viteStaticCopy({
      targets: [
        {
          src: resolve(import.meta.dirname, "node_modules/bootstrap"),
          dest: "node_modules",
          // v4 preserves the source path; drop the leading `node_modules/` so
          // Bootstrap lands at dist/node_modules/bootstrap (see warning above).
          rename: { stripBase: 1 },
        },
        {
          src: resolve(import.meta.dirname, "src/bootstrap/bootstrap.customized.scss"),
          dest: "src/bootstrap",
          rename: { stripBase: true },
        },
        {
          src: resolve(import.meta.dirname, "src/bootstrap/_body_opacity.scss"),
          dest: "src/bootstrap",
          rename: { stripBase: true },
        },
        {
          src: resolve(import.meta.dirname, "src/bootstrap/_dark_mode.scss"),
          dest: "src/bootstrap",
          rename: { stripBase: true },
        },
        // Lint and build settings shared with the apps (package.json exports ./eslint, ./stylelint, ...).
        {
          src: resolve(import.meta.dirname, "config"),
          dest: ".",
        },
      ],
    }),
  );

  return {
    plugins,
    build: {
      emptyOutDir: !isWatch,
      // Rolldown's watcher (Vite 8) picks up the build's own output — dist/ (incl. the copied bootstrap tree and .d.ts files) and .git/ — and rebuilds forever.
      // Only set in watch mode: a non-null `build.watch` turns watch mode on for every build.
      watch: isWatch ? { exclude: ["dist/**", ".git/**", "coverage/**"] } : null,
      cssCodeSplit: false,
      lib: {
        entry: "./src/index.ts",
        formats: ["es", "cjs"],
        name: "UILibrary",
        fileName: (format) => (format === "es" ? "index.js" : "index.cjs"),
        cssFileName: "styles",
      },
      rollupOptions: {
        external: ["vue", /^@assemblyvoting\/types(\/.*)?$/],
        output: {
          exports: "named",
          globals: {
            vue: "Vue",
          },
        },
        onwarn(warning, rollupWarn) {
          if (warning.code && !["UNUSED_EXTERNAL_IMPORT"].includes(warning.code)) {
            rollupWarn(warning);
          }
        },
      },
      chunkSizeWarningLimit: 2000,
      minify: true,
      cssMinify: true,
      cssTarget,
    },
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
        // bootstrap: DON'T USE ALIAS FOR IT. Path should be written complete on scss files in order to work when imported in different projects.
      },
    },
    optimizeDeps: {
      include: ["motion", "bootstrap"],
    },
    css: {
      preprocessorOptions: {
        scss: {
          api: "modern-compiler",
          silenceDeprecations: [
            "color-functions",
            "global-builtin",
            "import",
            "abs-percent",
            "if-function",
          ],
        },
      },
    },
  };
});
