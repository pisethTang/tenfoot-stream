# @tenfoot-stream/ui

Accessible React components for web and TV apps. Works with React 18 and 19.

[Try the components in Storybook](https://pisethtang.github.io/tenfoot-stream/)

## Install

```bash
npm install @tenfoot-stream/ui
```

## Use

```tsx
import { Button } from "@tenfoot-stream/ui";
import "@tenfoot-stream/ui/style.css";

<Button size="large">Play</Button>
```

## Change the look

Set the CSS variables in your own CSS, loaded after `style.css`:

```css
:root {
  --button-background: #1d4ed8;
}
```