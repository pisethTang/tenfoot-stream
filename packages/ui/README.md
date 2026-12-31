# @tenfoot-stream/ui

This is a library of accessible React components for web and TV apps, and it works with React 18 and 19. It has Button, ButtonLink, Card, Dialog, Rail, SkipLink and Tabs, which you can [try in Storybook](https://pisethtang.github.io/tenfoot-stream/).

## Install

```bash
npm install @tenfoot-stream/ui
```

## Use

```tsx
import { Button, Card, SkipLink } from "@tenfoot-stream/ui";
import "@tenfoot-stream/ui/style.css";

<SkipLink href="#main" />
<main id="main" tabIndex={-1}>
  <Button size="large">Play</Button>
  <Card href="/titles/the-long-reef" title="The Long Reef" image="/reef.jpg" detail="24 min left" />
</main>
```

## Use with Next.js

You can import the components in any page. If you give Card or ButtonLink the `Link` of Next.js, a click opens the page without loading the whole site again. A file that does this needs `"use client"` at the top, because Next.js can't send `Link` from the server to the browser.

```tsx
"use client";

import { Card } from "@tenfoot-stream/ui";
import Link from "next/link";

<Card linkAs={Link} href="/titles/the-long-reef" title="The Long Reef" image="/reef.jpg" />
```

## Change the look

The colours and sizes are CSS variables, which you can set in your own CSS. Load it after `style.css`, so that your values win:

```css
:root {
  --button-background: #1d4ed8;
}
```