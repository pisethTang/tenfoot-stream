# @tenfoot-stream/ui

Accessible React components for web and TV apps. Works with React 18 and 19.

It has Button, Card, Dialog, Rail, SkipLink and Tabs. [Try them in Storybook](https://pisethtang.github.io/tenfoot-stream/).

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

Put `"use client"` at the top of each file that imports the library, and give Card the link of Next.js. A click then opens the page without loading the whole site again.

```tsx
"use client";

import { Card } from "@tenfoot-stream/ui";
import Link from "next/link";

<Card linkAs={Link} href="/titles/the-long-reef" title="The Long Reef" image="/reef.jpg" />
```

## Change the look

Set the CSS variables in your own CSS, loaded after `style.css`:

```css
:root {
  --button-background: #1d4ed8;
}
```