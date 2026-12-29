# @tenfoot-stream/ui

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
