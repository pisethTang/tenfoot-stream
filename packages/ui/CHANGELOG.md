# @tenfoot-stream/ui

## 0.4.1

### Patch Changes

- fc50c82: Button and ButtonLink work better on a touch screen. Holding one no longer selects its text, and pressing it quickly twice no longer zooms in.

## 0.4.0

### Minor Changes

- fd508b1: New component: ButtonLink, a link that looks like a Button. Use it for the main link on a screen, such as "Watch".
- 89aeebd: Card has two new options. `cover` shows something drawn in code, such as an SVG, in place of `image`. `hideTitle` hides the title when the picture or cover already shows it, and screen readers still say it.
- 19bb5f6: Rail has three new options. `scrollButtons` adds a back and a forward button for people with a mouse, when the row scrolls. `hideTitle` hides the title when something above the row already says it, and screen readers still say it. `description` adds a short sentence under the title. The new CSS variable `--rail-start-space` sets the space at the start of the row, like `--rail-end-space` does at its end.
- c9c2798: New CSS variables, for screens that need larger sizes, such as a TV: `--button-text-size` (for medium buttons), `--card-title-size`, `--card-detail-size`, `--rail-title-size`, `--focus-ring-width`, and `--rail-end-space` for the space that a Rail keeps free at its end. Their defaults are the sizes from before.

### Patch Changes

- e2c9de5: The library now carries the "use client" mark itself, so a Next.js page can import the components without adding it.

## 0.3.0

### Minor Changes

- 574d0a9: Card has a new setting, `linkAs`, for the link component of your framework, such as `Link` from `next/link`. A click then opens the page without loading the whole site again. Without it, Card is a plain link, as before.

## 0.2.0

### Minor Changes

- 92bb8c3: Add Card, a link to one film or show, with a picture, a title and a short detail.
- 1cbe5f0: Add Dialog, a box on top of the page for a short question or a few details. It closes with its Close button or Escape.
- 731c905: Add Rail, a row of Cards that scrolls sideways. The left and right arrow keys move between the Cards, and `arrowKeys={false}` switches them off.
- 2858a6e: Add SkipLink, a link that jumps past the menu to the main part of the page. It shows only when the Tab key reaches it. Give the part it jumps to `tabIndex={-1}`, or Firefox can pass over the first button or link there.
- 2266ffd: Add Tabs, for showing one of a few parts of the same page at a time. The arrow keys move between the tabs.

## 0.1.2

### Patch Changes

- 4814fe3: Inherit the font of the page around Button.

## 0.1.1

### Patch Changes

- a75cd72: Remove a stray space at the end of the class on Button.

## 0.1.0

### Minor Changes

- fdc64af: Add Button, with 2 sizes and a visible focus ring.
