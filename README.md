# tenfoot-stream

This is a streaming catalogue that runs as a website and as an app for Samsung and LG TVs. Both are built from one React component library, and you can use them with a mouse, a keyboard, a touch screen or a TV remote.

**Open the website: [tenfoot.seth-tang.me](https://tenfoot.seth-tang.me)** · **Try the components: [Storybook](https://pisethtang.github.io/tenfoot-stream/)** · **[@tenfoot-stream/ui on npm](https://www.npmjs.com/package/@tenfoot-stream/ui)**

![The home screen of the TV app: a banner for The Long Reef, and below it a row of shows with a white ring around The Slow Train](docs/assets/tv-home.png)

*On the TV app's home screen, a white ring marks the show you've selected with the remote.*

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

- Both apps share one library but look different, because each one sets its own colours and sizes as CSS variables. The TV app uses larger text and a thicker focus ring, since people sit about 3 metres (ten feet) away from a TV.
- When someone presses an arrow key on the remote, [packages/focus](packages/focus/src) finds the nearest link or button in that direction and moves the focus there.
- The video is cut into short pieces in three qualities, so the player can pick the one that fits the connection.
- People who can't see the picture can switch on an audio description, and the browser's own voice then tells them what happens whenever nobody in the film is speaking.
- You can stop a video on one device and go on watching on another. The TV shows a code of six letters, and once you've typed it in on the website, the two devices share your place in every video. Nobody needs an account for that.
- Both apps report when a show is seen, opened, started or finished. The TypeScript type of these events and the check in the API are made from one description, so the two apps can't end up using different names.

If you want to know why something was built the way it was, [docs/adr.md](docs/adr.md) has the reason for each choice and what it costs, and [docs/data-model.md](docs/data-model.md) describes the data.

Live channels and search aren't built yet, and the [to-do list](docs/TODO.md) shows what comes next.

## Scores

These numbers were measured on 30 and 31 December 2026.

| What | Result | Target |
| --- | --- | --- |
| Speed, accessibility, best practices and findability of the [live website](https://tenfoot.seth-tang.me), in [Lighthouse](https://developer.chrome.com/docs/lighthouse) on a simulated slow phone | 100 out of 100 each | |
| Time until the main content shows, in the same test | 0.9 to 1 second | 2.5 seconds |
| First visit after 16 quiet minutes, when the server has to start | 1.2 seconds, and 0.2 after that | |
| Slowest move with the remote, in the browser version of a 2023 TV, on a computer slowed down 6 times | 38 ms | 100 ms |
| Mistakes found by [axe](https://github.com/dequelabs/axe-core), a tool that checks accessibility, in both apps and every component | 0 | 0 |
| Reuse: how often each component is used on average, in this repo and two other sites ([one](https://move-recommender.vercel.app), [two](https://seth-tang.me)) | 4.57 times | |

The Lighthouse scores come from three runs each on the home page, a show and the player. Because Amazon's CloudFront keeps copies of the pages, a visitor only waits for the server to start when there is no copy yet. The TV app has only run in LG's simulator so far, so there are no numbers from a real TV.

Every pull request is checked with axe, the unit tests, and tests in Chromium, Firefox and WebKit, which is the engine behind Safari.

## Run the apps

You need Node.js 22 and pnpm 10.

```sh
pnpm install
pnpm dev:web   # http://localhost:3000
pnpm dev:tv    # http://localhost:5173, best in a window of 1920 x 1080
```

While `pnpm dev:web` runs, it prints an event each time a show is seen, opened, started or finished on the website. The TV app [can send its events there too](apps/tv/README.md#data-events).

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

- **The code and the docs** are under the [MIT licence](LICENSE), and so are the pictures of the shows, which are all made up.
- **The [picture of LG's simulator](docs/assets/webOS_23_simulator.png)** shows LG's software and its mascot, Bean Bird. Both belong to LG, so the MIT licence doesn't cover them.
- **The video** in `packages/sample-shows/video` is the first minute of [Tears of Steel](https://mango.blender.org), (CC) Blender Foundation, under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). You can use it too, as long as you name its makers, and [its README](packages/sample-shows/video/README.md) says what was changed.
