# tenfoot-stream

A streaming catalogue for the web and for Samsung and LG TVs, both built from one React component library. It works with a mouse, a keyboard, a finger or the remote of a TV.

**Open the website: [tenfoot.seth-tang.me](https://tenfoot.seth-tang.me)** · **Try the components: [Storybook](https://pisethtang.github.io/tenfoot-stream/)** · **[@tenfoot-stream/ui on npm](https://www.npmjs.com/package/@tenfoot-stream/ui)**

![The home screen of the TV app: a banner for The Long Reef, and below it a row of shows with a white ring around The Slow Train](docs/assets/tv-home.png)

*The TV app. The white ring shows where the remote is.*

| The website | The video player |
| --- | --- |
| ![The home screen of the website: the same banner, and two rows of shows](docs/assets/web-home.png) | ![The player on a TV, with a caption, a position bar and buttons for pause, rewind, forward and captions](docs/assets/tv-player.jpg) |

## How it works

```
packages/ui ──► npm ──► other sites
     │
     ├──► apps/web (Next.js) ──► a ready page for every show
     │
     └──► apps/tv (Vite) ──────► a folder of files that is installed on the TV
```

- **One library, several looks.** Each app sets its own colours and sizes as CSS variables. The TV app makes the text larger and the focus ring thicker, because people sit about 3 metres (ten feet) away.
- **The remote** sends arrow keys. [packages/focus](packages/focus/src) finds the nearest link or button in that direction.
- **The video** is cut into short pieces in three qualities. The player picks the one that fits the connection.
- **People who can't see the picture** can switch on an audio description. The browser's own voice then says what happens while nobody in the film speaks.
- **Stop on one device, go on on another.** The TV shows six letters, and typing them in on the website links the two. There are no accounts.
- **Both apps report the same four events:** a show was seen, opened, started or finished. One description makes both the TypeScript type and the check in the API, so the two apps can't use different names.

[docs/adr.md](docs/adr.md) has the reason for each choice and what it costs. [docs/data-model.md](docs/data-model.md) describes the data.

**Not built yet:** live channels and search. The [to-do list](docs/TODO.md) has what comes next.

## Scores

Measured on 30 and 31 December 2026.

| What | Result | Target |
| --- | --- | --- |
| Speed, accessibility, best practices and findability of the [live website](https://tenfoot.seth-tang.me), in [Lighthouse](https://developer.chrome.com/docs/lighthouse) on a simulated slow phone | 100 out of 100 each | |
| Time until the main content shows, in the same test | 0.9 to 1 second | 2.5 seconds |
| First visit after 16 quiet minutes, when the server has to start | 1.2 seconds, and 0.2 after that | |
| Slowest move with the remote, in the browser version of a 2023 TV, on a computer slowed down 6 times | 38 ms | 100 ms |
| Mistakes found by [axe](https://github.com/dequelabs/axe-core), a tool that checks accessibility, in both apps and every component | 0 | 0 |
| Reuse: how often each component is used on average, in this repo and two other sites ([one](https://move-recommender.vercel.app), [two](https://seth-tang.me)) | 4.57 times | |

Lighthouse ran three times each on the home page, a show and the player. CloudFront keeps copies of the pages, so a visitor only waits for the server to start when there is no copy yet. The TV app hasn't run on a real TV yet, only in LG's simulator.

axe, the unit tests and the tests in Chromium, Firefox and WebKit (Safari's engine) run on every pull request.

## Run the apps

You need Node.js 22 and pnpm 10.

```sh
pnpm install
pnpm dev:web   # http://localhost:3000
pnpm dev:tv    # http://localhost:5173, best in a window of 1920 x 1080
```

The website reports which shows were seen, opened, started and finished. `pnpm dev:web` prints these events. The TV app [can send them too](apps/tv/README.md#data-events).

To put the TV app on an LG or Samsung TV, see [apps/tv](apps/tv/README.md).

## Test the apps

```sh
pnpm --filter @tenfoot-stream/ui exec playwright install   # once: downloads the browsers
pnpm test:apps                                             # builds both apps, then uses them in the browsers
```

## What is where

| Folder | What it is |
| --- | --- |
| [apps/web](apps/web) | The website, built with Next.js |
| [apps/tv](apps/tv) | The TV app, built with Vite for the browser in Samsung and LG TVs from 2023 |
| [packages/ui](packages/ui) | The component library, published as [`@tenfoot-stream/ui`](https://www.npmjs.com/package/@tenfoot-stream/ui) |
| [packages/catalogue-ui](packages/catalogue-ui) | Components that only the web and TV apps use: the banner and the video player |
| [packages/events](packages/events) | What the apps report about the shows, such as "someone started a video" |
| [packages/focus](packages/focus) | Moves the focus on the TV screen with the arrow keys of the remote |
| [packages/sample-shows](packages/sample-shows) | The made-up shows, until there is an API |
| [e2e](e2e) | Tests that use the website and the TV app in real browsers, on every PR |
| [infra](infra) | What the website needs on AWS, as Terraform files |
| [docs](docs) | [To-do list](docs/TODO.md), [requirements](docs/requirements.md), [architecture](docs/architecture/architecture.md), [decisions](docs/adr.md) and [data](docs/data-model.md) |
| [AGENTS.md](AGENTS.md) | Commands and rules for AI coding tools |

## Licences

- **The code, the docs and the pictures of the shows** are under the [MIT licence](LICENSE). The shows are made up.
- **The [picture of LG's simulator](docs/assets/webOS_23_simulator.png)** shows LG's software and its mascot, Bean Bird. Both belong to LG, so the MIT licence doesn't cover them.
- **The video** in `packages/sample-shows/video` is the first minute of [Tears of Steel](https://mango.blender.org), (CC) Blender Foundation, under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). You can use it too, as long as you name its makers. [Its README](packages/sample-shows/video/README.md) says what was changed.
