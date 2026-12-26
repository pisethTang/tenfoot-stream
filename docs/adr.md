# Decisions

The choices behind this project, and why each one was made.

## 1. Support Samsung and LG TVs from 2023 on

**Decided:** 27 December 2026

**Decision:** the TV app supports Samsung TVs with Tizen 7.0 or newer, and LG TVs with webOS TV 23 or newer. Everything it runs has to work in Chromium 94, the browser inside the 2023 models of both brands.

### Why 2023

A TV app runs in the browser built into the TV, and each model year ships with a fixed version:

| Model year | Samsung | LG |
|---|---|---|
| 2021 | Chromium 76 | Chromium 79 |
| 2022 | Chromium 85 | Chromium 87 |
| **2023** | **Chromium 94** | **Chromium 94** |
| 2024 | Chromium 108 | Chromium 108 |
| 2025 | Chromium 120 | Chromium 120 |
| 2026 | Chromium 130 | Chromium 132 |

On a TV, the focus ring (the outline around the selected button) is the only way to see where you are. The CSS for it, `:focus-visible`, needs Chromium 86.

- **From 2022:** Samsung's 2022 TVs stop at 85, one version short. They ignore the `:focus-visible` rule, so they would need a second way to draw the ring, written and tested for one model year.
- **From 2024:** this allows newer CSS such as `:has()` and `@container`, but nothing planned so far needs it, and it would leave out the 2023 TVs.
- **From 2023:** `:focus-visible` works on every supported TV, and both brands share the same oldest browser, so there is one version to write for.

### What this means for the code

These rules cover `apps/tv` and the packages it uses. `apps/web` can use newer features in its own code.

| Works in Chromium 94 | Needs a newer browser |
|---|---|
| `:focus-visible` (86) | `@layer` (99) |
| Flexbox `gap` (84) | `inert` (102) |
| `inset` (87) | `:has()` and `@container` (105) |
| `aspect-ratio` (88) | `dvh` units (108) |
| `:is()` and `:where()` (88) | `color-mix()` (111) |
| `<dialog>` (37) | CSS nesting (120) |

The number is the first Chromium version with full support.

- **Set Vite's `build.target` to `chrome94` in `apps/tv`.** Vite 8 builds for Chrome 111 by default, so its output could contain code that a 2023 TV can't run. This setting only rewrites syntax. It doesn't add missing browser features, so the right-hand column still has to be avoided or given a fallback.
- **Test on a 2023 TV or its emulator before a release.** A current desktop browser supports everything in the right-hand column, so it won't show these problems.

### The cost

People with a 2022 or older TV can't use the TV app. The website is still available to them on a computer.

### Sources

- Samsung: [Web Engine Specifications](https://developer.samsung.com/smarttv/develop/specifications/web-engine-specifications.html)
- LG: [Web API and Web Engine](https://webostv.developer.lge.com/develop/specifications/web-api-and-web-engine)
- CSS and HTML support: [MDN browser-compat-data](https://github.com/mdn/browser-compat-data) and [Can I use](https://caniuse.com)
- Vite: [Build options](https://vite.dev/config/build-options)
