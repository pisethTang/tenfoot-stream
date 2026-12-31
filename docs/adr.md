# Decisions

Each entry explains what was chosen, why, and what it costs. The newest one is at the bottom.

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

On a TV, the focus ring (the outline around the selected button) is the only way to see where you are, and the CSS that draws it, `:focus-visible`, needs Chromium 86. So these were the choices:

- **From 2022:** Samsung's 2022 TVs stop at 85, one version short, so they ignore `:focus-visible`. They would need a second way to draw the ring, and someone would have to write and test it for a single model year.
- **From 2024:** this allows newer CSS such as `:has()` and `@container`, but nothing planned so far needs it, and it would leave out the 2023 TVs.
- **From 2023:** `:focus-visible` works on every supported TV, and both brands share the same oldest browser, so there is one version to write for.

### What this means for the code

These rules are for `apps/tv` and the packages it uses, while `apps/web` can use newer features in its own code.

| Works in Chromium 94 | Needs a newer browser |
|---|---|
| `:focus-visible` (86) | `@layer` (99) |
| Flexbox `gap` (84) | `inert` (102) |
| `inset` (87) | `:has()` and `@container` (105) |
| `aspect-ratio` (88) | `dvh` units (108) |
| `:is()` and `:where()` (88) | `color-mix()` (111) |
| `<dialog>` (37) | CSS nesting (120) |

The number is the first Chromium version with full support.

- **Set Vite's `build.target` to `chrome94` in `apps/tv`.** Vite 8 builds for Chrome 111 by default, so its output could contain code that a 2023 TV can't run. This setting only rewrites syntax and doesn't add missing browser features, so everything in the right-hand column still has to be avoided or given a fallback.
- **Test on a 2023 TV or its emulator before a release.** A current desktop browser supports everything in the right-hand column, so it won't show these problems.

### The cost

People with a TV from 2022 or earlier can't use the TV app, but they can still open the website on a computer.

### Sources

- Samsung: [Web Engine Specifications](https://developer.samsung.com/smarttv/develop/specifications/web-engine-specifications.html)
- LG: [Web API and Web Engine](https://webostv.developer.lge.com/develop/specifications/web-api-and-web-engine)
- CSS and HTML support: [MDN browser-compat-data](https://github.com/mdn/browser-compat-data) and [Can I use](https://caniuse.com)
- Vite: [Build options](https://vite.dev/config/build-options)

## 2. Two apps, built from shared packages in one repo

**Decided:** 27 December 2026

**Chosen:** the website uses Next.js and the TV app uses Vite, and everything that both of them need is in `packages/`, in the same repo.

**Why:** Next.js makes a ready HTML page for each show, which opens fast and is easy for search engines to read. A TV app is a folder of files on the TV, with no server that could make pages, and that is exactly what Vite builds. Because it is all in one repo, a pull request can change a component and both apps together, and the tests of both apps run on it.

**Cost:** each app has its own screens and its own way to open a page, so a new screen has to be put together twice.

## 3. pnpm for the packages

**Decided:** 27 December 2026

**Chosen:** pnpm installs the packages, and its workspace lets the projects in this repo use each other's code.

**Why:** with pnpm, a project can only use the packages that it lists itself. With npm, `ui` could use a package that it forgot to list, as long as another project here had installed it, and the library would then break for everyone who installs it from npm. pnpm shows that mistake straight away, as an error.

**Cost:** everyone who works on this repo has to install pnpm first.

## 4. The components are a library on npm

**Decided:** 27 December 2026

**Chosen:** the components that any site can use are in `packages/ui`, which is published as [@tenfoot-stream/ui](https://www.npmjs.com/package/@tenfoot-stream/ui). The banner and the video player are in `packages/catalogue-ui`, which stays in this repo.

**Why:** other sites can use the same components, and each component only has to be tested and fixed in one place. When something changes, the version number tells those sites how big the change is. The player is kept apart, so that a site that only wants a button doesn't get a video player with it.

**Cost:** every change to the library needs a note for the changelog and a release, and other sites only get it when they update.

## 5. CSS variables for the look

**Decided:** 27 December 2026

**Chosen:** the colours and sizes that a site may want to change are CSS variables, such as `--button-background`, and the components themselves have no options for colours.

**Why:** the website, the TV app and the other sites all look different, so each one sets the variables once and the same Button fits in everywhere. The TV app also uses them for its larger text and thicker focus ring.

**Cost:** nothing warns about a mistyped variable name, and the component then simply keeps its standard look.

## 6. Our own code for the arrow keys on a TV

**Decided:** 29 December 2026

**Chosen:** `packages/focus` moves the focus with the arrow keys of the remote. It is about 100 lines of code, which look at where the links and buttons are on the screen.

**Why:** it works with every link and button that is already there, so the components don't have to know about it. [Norigin Spatial Navigation](https://github.com/NoriginMedia/Norigin-Spatial-Navigation), a well-known library for this, needs code in each component that can get the focus.

**Cost:** it only knows positions, so it doesn't remember which show was last selected in a row, and it has to measure everything on the screen at each press. The two haven't been compared in the same app yet.

## 7. One video player, with hls.js

**Decided:** 29 December 2026

**Chosen:** both apps use the same player. The video is in the HLS format, which means that it is cut into short pieces that each exist in several qualities. [hls.js](https://github.com/video-dev/hls.js) picks the quality that fits the connection and joins the pieces together.

**Why:** people with a slow connection get a less sharp picture, so that the video keeps playing. And because there is only one player, the captions, the buttons and the "Try again" message are the same everywhere and only have to be tested once.

**Cost:** hls.js is large, at 120 kB compressed. The website only loads it when a player opens, but the TV app is a single file, so it reads hls.js every time it starts.

## 8. Our own short video, on GitHub Pages

**Decided:** 29 December 2026

**Chosen:** the video is the first minute of Tears of Steel in three qualities. Its files are in `packages/sample-shows/video`, and they go online together with Storybook.

**Why:** the first version played a film from another company's demo server, which could stop at any time. Tears of Steel is free to use as long as its makers are named, so this project can have a copy of its own.

**Cost:** every copy of this repo contains 13 MB of video, so there is only one minute, and every show plays the same one.

## 9. The TV app's files are on the TV

**Decided:** 29 December 2026

**Chosen:** the packages for LG and Samsung contain the whole app. The other way would have been a tiny app that only opens a website.

**Why:** the app opens without waiting for a website, because the shows and their pictures are in the package too. Only the video comes from the internet.

**Cost:**
- Every fix needs a new package on every TV, while a fix on a website reaches everyone at once.
- For the TV's browser, the API is on another site, so the app has to be given its address (`VITE_API_URL`) when it is built, and cookies between the two may be blocked.

## 10. One description for the data events

**Decided:** 30 December 2026

**Chosen:** `packages/events` describes the four events with [zod](https://zod.dev), a library that checks data. The TypeScript type for both apps and the check in the API are made from that description.

**Why:** if the website sent `play` and the TV app sent `played`, the count would be split in two, and nothing would warn about it. Now the wrong name is an error while typing, and the API refuses it as well.

**Cost:**
- An event that can't be sent is lost, so the counts are a little too low.
- The API takes events from any site, because it has to let the TV app in, and so someone could send made-up ones.

## 11. The website runs on AWS Lambda

**Decided:** 30 December 2026

**Chosen:** the website is a Docker image that runs on Lambda, which starts the image when a request comes in. In front of it is CloudFront, which keeps copies of the pages close to visitors, so most page views never reach Lambda. The code files and pictures make up 21 of the 45 requests of a first visit to the home page, and they come from S3, which is file storage. The Terraform files for all of this are in [infra/](../infra/README.md).

**Why:** while nobody visits, nothing runs and nothing is billed. The image is a normal web server, and [Lambda Web Adapter](https://github.com/aws/aws-lambda-web-adapter) is the only part of it that was made for Lambda, so the same image also runs on a laptop or on another service.

| Other choice | Why not |
|---|---|
| ECS, which keeps containers running | About $25 a month without any visitors: $9 for the smallest container and $16 for the load balancer that gives it an address |
| EKS, which is Kubernetes run by AWS | $73 a month before anything runs on it, and it is made for many services, while this is only one |
| Amplify | Its docs list Next.js 12 to 15, and this is 16 |
| OpenNext | Splits a site into several functions, a queue and a table. That helps sites whose pages change often, but these pages only change with a release |
| Lambda Web Functions | Made for this, but only released in October 2026, and support for Sydney and for Terraform couldn't be confirmed |

The prices are for the US East region in December 2026, and Sydney's can differ.

**Cost:**
- The first request after a quiet period waits about a second longer, until the image has started, unless CloudFront has a copy of the page.
- After a release, the copies at CloudFront have to be cleared, or visitors keep getting the old pages.

## 12. Postgres at Neon for events and progress

**Decided:** 30 December 2026

**Chosen:** the data events, and the place where someone stopped in a video, go into a Postgres database at [Neon](https://neon.com), in Sydney. The first plan was SQLite, but SQLite keeps its data in a file, and Lambda doesn't keep files.

**Why:** the events are there to be counted, for each row and each show, and that is what SQL is made for. Neon's free plan has no end date, and although its database falls asleep after 5 minutes without use, it wakes up by itself in less than a second.

| Other choice | Why not |
|---|---|
| DynamoDB (AWS) | Counting has to be planned ahead or done in code, because it has no `GROUP BY` |
| MongoDB Atlas | Could do it all, but the events have fixed fields, so they fit in a table |
| Supabase (Postgres) | The free plan stops after a week without use, and has to be started again by hand |
| Aurora DSQL (AWS) | Close to Postgres, but without some of its features |

**Cost:**
- The free plan has 1 GB, and the database can be awake for about 400 hours a month. When the hours run out, it stops until the next month, so the pages have to keep working without it.
- It is outside AWS, so there is one more account, and a password that has to stay out of this repo.

## 13. The browser's own voice for the audio description

**Decided:** 31 December 2026

**Chosen:** an audio description tells people who can't see the picture what it shows. Like the captions, its texts are in a file with times, [descriptions.en.vtt](../packages/sample-shows/video/tears-of-steel/descriptions.en.vtt). The browser reads them out with its own voice, and the player makes the video quieter while it speaks.

**Why:** a new text needs no recording, and the voice is one that people already have on their device. The texts are short enough to end before the actors speak, which was measured with two voices of Windows.

| Other choice | Why not |
|---|---|
| A second sound track with a recorded voice, as broadcasters do | Sounds better and works on every TV, but it needs a recording for each video and the full version of hls.js, which is larger |
| Text for a screen reader (`aria-live`) | Only people whose screen reader is on would hear it, mixed with everything else it says |

**Cost:**
- A browser without an English voice shows no button. Samsung [says](https://developer.samsung.com/smarttv/develop/faq/specifications-and-feature-support.html) that its TVs have had voices for apps since 2017. For LG, a developer [found none](https://forum.webosose.org/t/text-to-speech-in-a-web-app/1772) on a TV from 2018. Neither has been tried on a real TV here.
- The voice is different on each device, and a slow one could still be speaking when the actors start.
- An iPhone doesn't let a page change the volume, so the video stays as loud as it is.

## 14. A code on the TV, and no accounts

**Decided:** 31 December 2026

**Chosen:** the TV shows six letters, which someone types in on the website. Both devices then belong to the same person, so a video goes on where it stopped on the other one, and nobody needs an account. This follows [RFC 8628](https://www.rfc-editor.org/rfc/rfc8628), a standard for devices without a keyboard.

| What | How long it lasts | Why |
|---|---|---|
| The code | 10 minutes, and it works once | It is long enough to get a phone and type six letters, and an old code on a screen or in a photo is worth nothing |
| The token (the long secret text that a device keeps) | Until someone unlinks the TV, or a year without use | A TV is used for years, and typing in a code every month would be a nuisance |

| Other choice | Why not |
|---|---|
| Name and password on the TV | Typing them with a remote is slow, and this project would have to look after passwords |
| A cookie for the TV too | The TV app runs from files on the TV, so for its browser the website is another site, and browsers keep such cookies out |
| A login from Google or Apple | Visitors would need an account only to try out a demo |

**Cost:**
- Someone who clears their cookies becomes a new person and has to link the TV again, because without an account there is no other way to know them.
- While the TV shows a code, it asks the API every 3 seconds, which is 100 calls in 5 minutes. The alarm that stops the website is at 1,000.
- Someone could talk a person into typing in a code from a stranger's TV. That TV would then see where they stopped in a video, and nothing else.
