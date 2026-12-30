# tenfoot-stream
A web and smart-TV streaming catalogue built from one codebase: remote-control navigation, platform adapters for Samsung and LG, HLS live and on-demand playback, a shared React/TypeScript component library, recommendation rows, and Playwright + axe tests. Uses Creative Commons and public-domain video.

![The home screen of the TV app: a banner for The Long Reef, and below it a row of shows with a white ring around The Slow Train](docs/assets/tv-home.png)

*The TV app. The white ring shows where the remote is.*

| The website | The video player |
| --- | --- |
| ![The home screen of the website: the same banner, and two rows of shows](docs/assets/web-home.png) | ![The player on a TV, with a caption, a position bar and buttons for pause, rewind, forward and captions](docs/assets/tv-player.jpg) |

## Run the apps

You need Node.js 22 and pnpm 10.

```sh
pnpm install
pnpm dev:web   # http://localhost:3000
pnpm dev:tv    # http://localhost:5173, best in a window of 1920 x 1080
```

The website reports which shows were seen, opened, started and finished. `pnpm dev:web` prints these events. The TV app [can send them too](apps/tv/README.md#data-events).

To put the TV app on an LG or Samsung TV, see [apps/tv](apps/tv/README.md).

The shows and their pictures are made up. Each one plays the first minute of [Tears of Steel](https://mango.blender.org) by the Blender Foundation ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)).

## Test the apps

```sh
pnpm --filter @tenfoot-stream/ui exec playwright install   # once: downloads the browsers
pnpm test:apps                                             # builds both apps, then uses them in the browsers
```

## What is where

| Folder | What it is |
| --- | --- |
| `apps/web` | The website, built with Next.js |
| `apps/tv` | The TV app, built with Vite for the browser in Samsung and LG TVs from 2023 |
| `packages/ui` | The component library, published as [`@tenfoot-stream/ui`](https://www.npmjs.com/package/@tenfoot-stream/ui) |
| `packages/catalogue-ui` | Components that only the web and TV apps use: the banner and the video player |
| `packages/events` | What the apps report about the shows, such as "someone started a video" |
| `packages/focus` | Moves the focus on the TV screen with the arrow keys of the remote |
| `packages/sample-shows` | The made-up shows, until there is an API |
| `e2e` | Tests that use the website and the TV app in real browsers, on every PR |
| `docs` | [Architecture](docs/architecture/architecture.md) and the [TODO list](docs/TODO.md) |
