# TODO

Do these in number order. Each entry says what it is, why, and the steps. Finished entries are at the bottom, newest first.

```
packages/ui            the shared components: Button, Card, Dialog, ...
  ├─► apps/web         streaming site (Next.js)
  ├─► apps/tv          Samsung and LG TVs (Vite)
  └─► npm ─► other sites, starting with seth-tang.me
```

## Open

### Part 3: the apps

- [ ] **11. First web and TV screens** (added 27 Dec): build the home screen (a large banner with rows of shows) in `apps/web` and `apps/tv` from the library's parts. The banner (Hero) and the video player go into `packages/catalogue-ui`, which only these two apps use.

  > **Why:** the same Card has to work with a mouse on a laptop and with a remote from a sofa, which is a hard test of reuse. Keeping the player in its own package means other sites that install `ui` don't download one they never use.

  - [x] Create `packages/catalogue-ui` with the Hero ([#27](https://github.com/pisethTang/tenfoot-stream/pull/27)).
  - [x] Create `apps/web` (Next.js) and show the home screen with sample shows ([#28](https://github.com/pisethTang/tenfoot-stream/pull/28)). Start it with `pnpm dev:web`.
  - [x] Add the "use client" mark to the built `packages/ui`, so a Next.js page can import the library without it ([#31](https://github.com/pisethTang/tenfoot-stream/pull/31)). `Rows.tsx` keeps its own mark, because it hands Next.js's `Link` to Card.
  - [x] Let Card and Hero use Next.js's own link, with a new `linkAs` setting, so a click no longer reloads the whole page ([#29](https://github.com/pisethTang/tenfoot-stream/pull/29)).
  - [x] After Back, put the keyboard focus on the Card that was opened, so someone using a keyboard keeps their place in the row ([#33](https://github.com/pisethTang/tenfoot-stream/pull/33)).
  - [x] Do that also for someone who clicks right after the page appears. The website started to listen a moment too late, so the focus was lost ([#66](https://github.com/pisethTang/tenfoot-stream/pull/66)).
  - [x] Create `apps/tv` (Vite, built for Chromium 94) and show the same screen ([#35](https://github.com/pisethTang/tenfoot-stream/pull/35)). Start it with `pnpm dev:tv`. The sidebar of the plan comes when there is a second screen to go to.
  - [x] Move around the TV screen with the arrow keys and OK, using `packages/focus` ([#37](https://github.com/pisethTang/tenfoot-stream/pull/37)). The Back key of a Samsung remote has its own code, because the TV leaves the work to the app. LG TVs do it themselves.
  - [x] Add the video player to `packages/catalogue-ui`, and open it from both apps ([#38](https://github.com/pisethTang/tenfoot-stream/pull/38)). Every show plays the same film for now.
  - [x] Host our own video files ([#39](https://github.com/pisethTang/tenfoot-stream/pull/39)). They are in `packages/sample-shows/video`, and go online together with Storybook.
  - [x] Add a link that looks like a Button to `packages/ui`: ButtonLink ([#41](https://github.com/pisethTang/tenfoot-stream/pull/41)). It replaces three copies of that style, in the Hero, the website and the TV app.
  - [x] Make Button work better on a phone: on an iPhone, holding it selected its text ([#67](https://github.com/pisethTang/tenfoot-stream/pull/67)). Safari on a simulated iPhone showed it.
  - [x] Package the TV app for LG and Samsung with `pnpm package:tv` ([#42](https://github.com/pisethTang/tenfoot-stream/pull/42)). The packaged app works from its files in Chromium 94, the browser of these TVs.
  - [x] Make the play, pause, rewind and forward keys of the remote work ([#42](https://github.com/pisethTang/tenfoot-stream/pull/42)). A Samsung TV only sends them to an app that asks for them first.
  - [x] Run the package in [LG's simulator](../apps/tv/README.md#lg) for webOS TV 23 ([#46](https://github.com/pisethTang/tenfoot-stream/pull/46)). All the keys of the remote that the app uses work, and so do the video and its captions. On Windows with WSL, the folder needs a drive letter, or the app closes when a video starts. The TV app's README has a picture of the simulator.
  - [ ] Run it on a real TV, and measure that a move takes less than 100 ms ([requirements](requirements.md)). In Chromium 94 on a computer slowed down 6 times, the slowest of 49 moves took 33 ms. A Samsung TV also needs a certificate, made with a Samsung account. Without a TV at home, Samsung lends one over the internet: [Remote Test Lab for TV](https://developer.samsung.com/remote-test-lab), free with that account.
  - [x] Play a video in the real Safari ([#62](https://github.com/pisethTang/tenfoot-stream/pull/62)). The other tests use WebKit for Linux, which has other video code. GitHub lends a Mac, and Safari 27 on it plays, pauses, jumps and shows the captions. It does that on every PR now. Safari 26 on a simulated iPhone does the same, but the simulator often starts too slowly there, so that one is [started by hand](../.github/workflows/iphone.yml).
  - [x] Run the typecheck, tests and build of both apps on every PR ([#40](https://github.com/pisethTang/tenfoot-stream/pull/40)). The typecheck and build ran already (#28, #35). The new tests in `e2e` use the built website and TV app in real browsers.

### Part 4: show it to people

- [ ] **21. Check the website against WCAG 2.2 AA** (added 31 Dec): WCAG is the standard list of accessibility rules, and [requirements.md](requirements.md) promises level AA.

  > **Why:** axe finds no mistakes, but a tool can only judge some of the rules. It can't see whether text is readable on a moving picture, or whether a blind person can follow a video.

  - [x] Run axe with every A and AA rule on 16 pages and states: 47 different rules pass, and none fails.
  - [x] Use every page with only the keyboard: everything can be reached, always shows a ring, and nothing holds on to the focus.
  - [x] Check zoom up to 400%, wider text spacing, and the size of everything that can be pressed. At 400%, the player's title and buttons lay over each other. Now the page scrolls instead ([#61](https://github.com/pisethTang/tenfoot-stream/pull/61)).
  - [x] Measure the contrast of all text. In the player, "Loading…" and the times were hard to read on a bright picture, and now they aren't ([#59](https://github.com/pisethTang/tenfoot-stream/pull/59)).
  - [x] Add an audio description to the video: a voice that says what the picture shows. A blind person missed the rocket launch and the text "40 years later". Rules 1.2.3 and 1.2.5 ask for it (also #61).
  - [x] Read what the browser gives a screen reader on every page. All of it makes sense, except that "More like this" wasn't a list, so nobody heard how many shows there are ([#75](https://github.com/pisethTang/tenfoot-stream/pull/75)).
  - [ ] Listen to the audio description on a Samsung TV and an LG TV. It needs a voice in the TV's browser, and LG may not have one.
  - [x] Listen to the pages with a real screen reader: Narrator, which is part of Windows (Ctrl + Windows + Enter). Everything was clear, except that Tab went from the title of a show straight to "Watch". Tab only stops at links and buttons, so the description now belongs to that button and is read out with it ([#NN](https://github.com/pisethTang/tenfoot-stream/pull/NN)). The TV app does the same, because a remote can't stop at plain text either.

## Done

- [x] **14. Save progress and events in Postgres** (added 27 Dec): the website keeps how far someone is in a video, and the data events of item 12, in a Postgres database at Neon.

  > **Why:** the first plan was SQLite, which keeps its data in a file. Lambda throws its files away when it's idle, so everyone's progress would disappear.

  - [x] Compare the choices on price, setup and limits, and write the result in [adr.md](adr.md).
  - [x] Make a Neon account, with a project in Sydney.
  - [x] Create the tables from files in this repo, in [apps/web/database](../apps/web/database/tables) ([#63](https://github.com/pisethTang/tenfoot-stream/pull/63)). `pnpm dev:database` starts a database on this computer, with nothing to install.
  - [x] Store the data events. `/api/events` only printed them (also #63).
  - [x] Run `terraform apply` for the locked place that keeps the address of the database.
  - [x] Read the addresses from a file that git ignores, with one command: `pnpm database:connect`. Typing a password on the command line takes many steps, and git didn't ignore `.env` yet.
  - [x] Run that command, and check on the live website that it saves (31 Dec, [the steps](../infra/README.md#connect-the-database)).
  - [x] Save and read progress through `/api/progress/:titleId`, and let the website's player start there ([#64](https://github.com/pisethTang/tenfoot-stream/pull/64)).
  - [x] Show the saved shows in the row "Continue watching", on the website and on a linked TV ([#74](https://github.com/pisethTang/tenfoot-stream/pull/74)). It showed made-up ones before.
  - [x] Check that every page still opens when the database can't be reached (also #63). A test does it on every PR.
  - [x] Stop a video on one device, and check that it resumes on the other ([#65](https://github.com/pisethTang/tenfoot-stream/pull/65)). A test does it in both directions, with the built website and TV app.
  - [x] Do the same on the live website (31 Dec): it works in both directions, with the TV app opened from its files.

- [x] **19. Small looks fixes** (added 30 Dec): found while comparing screenshots of both apps.

  > **Why:** none of them stops anyone, but they are the kind of thing people notice on a first look.

  - [x] TV home: the title of a row was cut off at the top of the screen when the row below it was selected. Now three whole rows fit on the screen ([#73](https://github.com/pisethTang/tenfoot-stream/pull/73)).
  - [x] Website on a phone: a part of the third Card shows, so people see that a row can be moved sideways (also #73).
  - [x] Website player: the captions lay across the bottom edge of the picture. Now they are just inside it (also #73).
  - [x] Show page: its text starts under the name of the site, with the picture next to it, so Watch is in view without scrolling. The page for linking a TV lines up as well (also #73).

- [x] **13. Link the TV to a person** (added 27 Dec): the TV shows a short code, which is typed in on the website. The TV then gets a token (a long secret text) that it sends with every request.

  > **Why:** [FR5](requirements.md) says a video can be resumed on another device, but there is no login, so the TV and the laptop looked like two strangers. A cookie can't solve it: the TV app loads from the TV itself, so for its browser the API is a different site, and browsers restrict cookies between sites.

  - [x] Decide how long the code and the token last, and write it in [adr.md](adr.md): 10 minutes, and a year without use ([#65](https://github.com/pisethTang/tenfoot-stream/pull/65)).
  - [x] In the API: create a code, and swap a used code for a token (also #65).
  - [x] On the TV: show the code, then save the token. The same screen unlinks the TV (also #65).
  - [x] On the website: a page to type the code in, `/tv` (also #65).
  - [x] Send the token with every request about the place in a video, and check that the API sees the TV and the laptop as one person (also #65). The data events stay without it, so that they don't say who watched what.

- [x] **18. Put the website online** (added 30 Dec): give the website an address that anyone can open.

  > **Why:** the README can only link to Storybook. To see the website itself, a visitor has to install it first, and most won't.

  - [x] Choose the host, and write it in [adr.md](adr.md): AWS Lambda.
  - [x] Put the website in an image that runs on Lambda, and test it on every PR ([#52](https://github.com/pisethTang/tenfoot-stream/pull/52)).
  - [x] Add an icon for the browser tab. Every page asked for one and got "not found", which was the one mistake that Lighthouse found ([#58](https://github.com/pisethTang/tenfoot-stream/pull/58)).
  - [x] Describe what it needs on AWS in Terraform files, in [infra/](../infra/README.md): a place for the images (ECR), the Lambda, a bucket for code and pictures (S3), CloudFront, and the address `tenfoot.seth-tang.me` ([#53](https://github.com/pisethTang/tenfoot-stream/pull/53)).
  - [x] Stop it at 1,000 calls in 5 minutes, so that a flood of requests can't run up the bill (also #53). This AWS account runs at most 10 Lambdas at the same time, and the website shares them with the other projects in it.
  - [x] Read Terraform's list of what it would create, then create it with the steps in [infra/README.md](../infra/README.md#create-it) (31 Dec: 25 things, also #53).
  - [x] Upload the code and pictures of the first version by hand, and run the browser tests on the live site (31 Dec: 28 files, 15 of 15 tests pass).
  - [x] Release it from GitHub with every merge that changes it, without a saved AWS key: push the image, upload the code and pictures, check the website, and clear CloudFront's copies of the pages. When the check fails, the previous version comes back ([#55](https://github.com/pisethTang/tenfoot-stream/pull/55)).
  - [x] Log in to AWS's public image store before each release. The build downloads two images there, and without a login it was refused twice on 31 December, because GitHub's computers share the download limit with others ([#56](https://github.com/pisethTang/tenfoot-stream/pull/56), [#57](https://github.com/pisethTang/tenfoot-stream/pull/57)).
  - [x] Measure how long the first request takes after a quiet period: 1.2 seconds, and 0.2 after that ([#60](https://github.com/pisethTang/tenfoot-stream/pull/60)).
  - [x] Link it at the top of the README (also #55).
  - [x] Run Lighthouse on it, and update the scores: 100 in every category, on three pages (also #60).

- [x] **17. Docs for visitors** (added 30 Dec): show in the README what the project is and how well it works, and write down the choices, the data and the rules for AI coding tools.

  > **Why:** the README is what a visitor sees first, and it had no picture. Its first line also promised live channels, which aren't built.

  - [x] README: pictures, how it works, scores, how to run it, and licences ([#51](https://github.com/pisethTang/tenfoot-stream/pull/51)).
  - [x] Rewrite the README in sentences that lead into each other. It was chopped up: "The TV app. The white ring shows where the remote is."
  - [x] Do the same with the other READMEs, the decisions and the data page. The TV app's README now puts addresses into a file, so nobody has to type them in front of a command.
  - [x] [adr.md](adr.md): nine more choices, each with its reason and its cost.
  - [x] [data-model.md](data-model.md): what the apps read, send and remember, and what the data events are for.
  - [x] [AGENTS.md](../AGENTS.md): commands and rules for AI coding tools.
  - [x] Licences: MIT for the code, CC BY 3.0 for the video.
  - [x] Measure the scores: Lighthouse on three pages, and `pnpm reuse` on three sites.

- [x] **16. Card and Rail for a movie site** (added 30 Dec): a few new options, all off by default, so that a second site can use both components. That site is a Next.js movie recommender. Its covers are drawn in code, and its rows sit inside Tabs.

  > **Why:** without them, that site would need its own copy of Card and Rail. Card only takes a picture file, and a mouse without a sideways wheel can't move a Rail.

  - [x] Card: `cover` for something drawn in code, and `hideTitle` for a cover that already shows the title ([#43](https://github.com/pisethTang/tenfoot-stream/pull/43)).
  - [x] Rail: `scrollButtons` for people with a mouse, `hideTitle`, `description`, and `--rail-start-space` for the space at the start of the row ([#44](https://github.com/pisethTang/tenfoot-stream/pull/44)).
  - [x] Check that nothing changes without the options: the same 93 pictures of the stories, the website and the TV app, before and after.
  - [x] Try the buttons in Chromium 94, the browser of the TVs.
  - [x] Merge the PR for Card, then the one for Rail, which builds on it.
  - [x] After both, merge [#32](https://github.com/pisethTang/tenfoot-stream/pull/32). It releases 0.4.0 with these options and the "use client" change.
  - [x] Install 0.4.0 in the movie site, and use Card and Rail there ([Recommendation_Engine #15](https://github.com/pisethTang/Recommendation_Engine/pull/15)).

  > **Result (30 Dec):** 32 uses of 7 components in this repo, the movie site and seth-tang.me together, so 4.57 on average. This repo alone is at 3.43.

- [x] **12. Typed data events** (added 27 Dec): send the four events drafted in [architecture.md](architecture/architecture.md) (`impression`, `click`, `play`, `complete`) to `/api/events`, with one TypeScript type that both apps and the API share.

  > **Why:** if the web app sends `play` and the TV app sends `played`, the count is split in two and nothing warns about it. With a shared type, the wrong name is an error while typing.

  - [x] Write the event type in a package that both apps and the API can import: `packages/events` ([#47](https://github.com/pisethTang/tenfoot-stream/pull/47)). The type and the API's check are made from the same description, so they can't differ.
  - [x] Add `POST /api/events` to the website, and reject events that don't match the type ([#48](https://github.com/pisethTang/tenfoot-stream/pull/48)). The server prints the events, because there is no place to store them yet.
  - [x] Send the four events from the web app ([#49](https://github.com/pisethTang/tenfoot-stream/pull/49)). A show counts as seen after a second with at least half of it in view, and only once until the page loads again.
  - [x] Send the same four from the TV app ([#50](https://github.com/pisethTang/tenfoot-stream/pull/50)). It needs the [address of the website](../apps/tv/README.md#data-events), because its own files are on the TV.
  - [x] Check that a wrong name, such as `played`, is an error while typing ([#47](https://github.com/pisethTang/tenfoot-stream/pull/47)). The typecheck on every PR fails if it ever stops being one.

- [x] **Position bar of the player** (added 30 Dec): the white line stuck out past the dot late in every second.

  > **Why:** the dot moves once a second, but the line used the exact time, so it ran up to a second ahead.

  - [x] Use whole seconds for both, and add a test that failed before the fix ([#45](https://github.com/pisethTang/tenfoot-stream/pull/45)).

- [x] **Check SkipLink on the live seth-tang.me** (added 29 Dec): the new version was deployed while the domain didn't lead to the site.

  > **Why:** so far, SkipLink has only been checked on a local build of the site. Only the live site shows that visitors get it.

  - [x] When the site opens again, press Tab and Enter on it, on a wide and a narrow screen (29 Dec: works in Chromium, Firefox and WebKit).
  - [x] Run the site's smoke test again (`smoke` in its [deploy run](https://github.com/pisethTang/Personal_Site/actions/runs/52461947033)): it passed.

- [x] **15. Use every component in a real screen** (added 29 Dec): raise the reuse number with features that the website needs.

  > **Why:** Dialog and Tabs weren't used anywhere, and a component that nobody uses isn't proven to work. The number can also be raised by copying code, which makes the code worse, so there are two goals: no component at 0, and 2 or more on average in this repo.

  - [x] Show page: a button that adds the show to "My list" ([#36](https://github.com/pisethTang/tenfoot-stream/pull/36)).
  - [x] Show page: tabs with similar shows and details.
  - [x] Home screen: a "My list" row, with a dialog that asks before clearing it.
  - [x] Run `pnpm reuse` again.

  > **Result (29 Dec):** 2.33 in this repo, from 14 uses (Button 4, Card 4, Rail 3, Dialog, SkipLink and Tabs 1 each). Together with seth-tang.me it is 3.00.

- [x] **10. Script that measures reuse** (added 27 Dec): divide how many times components are used by how many components there are. Write it so that it can run on another repo too.

  > **Why:** it shows with a number whether components are reused or only written. A ratio near 1 means that almost every component is used once.

  - [x] Count the components that `packages/ui` exports ([#26](https://github.com/pisethTang/tenfoot-stream/pull/26)).
  - [x] Count how many times other code uses each one. Tests, stories and commented-out code don't count.
  - [x] Print the ratio, and the count for each component: `pnpm reuse`.
  - [x] Let the script take a folder as an option, and run it on a second repo.

  > **Result (29 Dec):** 0.67 on seth-tang.me, from 4 uses (Button 3, SkipLink 1) of 6 components. It was 0 in this repo until item 11 added `apps/web`, and is now 0.50 (Card, Rail and SkipLink, once each). Both together: 7 uses, 1.17. Dialog and Tabs aren't used yet. With `apps/tv` (#35), this repo is at 1.00 and both together at 1.67. With the video player (#38), this repo is at 3.50 and both together at 4.17, but 7 of the 21 uses here are the Buttons inside the player. With ButtonLink (#41), this repo is at 3.43: 24 uses of 7 components.

- [x] **9. CODEOWNERS file** (added 27 Dec): a file that lists who owns each folder. GitHub then asks the owner to review any PR that changes it.

  > **Why:** it fixes nothing today, because GitHub doesn't ask people to review their own PRs and one person works on this repo. It records who owns what, and starts to work when a second person joins.

  - [x] Create `.github/CODEOWNERS` with an owner for each folder ([#25](https://github.com/pisethTang/tenfoot-stream/pull/25)).
  - [x] Check that GitHub finds no errors in the file.

- [x] **8. Make Storybook easy to search** (added 27 Dec): group the components by purpose (actions, layout, navigation, pop-ups) and tag each with other words people would look for, such as "modal" and "popup" on Dialog. Check first whether Storybook's search box finds tags or only its filter does.

  > **Why:** searching by name only works for someone who knows the name. Someone who looks for "popup" and finds nothing builds a second one.

  - [x] Check whether the search box finds tags, or only the filter does. It finds names and groups, and no tags.
  - [x] Group the components by purpose in the sidebar ([#24](https://github.com/pisethTang/tenfoot-stream/pull/24)).
  - [x] Add the other words to each component, in the place that the search box looks: its title, as in "Dialog (modal, popup, overlay)".
  - [x] Search the online Storybook for "modal" and "popup", and check that Dialog comes up.

- [x] **7. Card, SkipLink, Dialog, Tabs and Rail** (added 27 Dec): one PR each, with the same tests, Storybook page and "when to use" note as Button, and a Changesets note. SkipLink is a link that jumps past the menu. Rail is a row that scrolls sideways with the arrow keys.

  > **Why:** together with Button, these cover most of the screens in [architecture.md](architecture/architecture.md), so the screens can be put together from tested parts.
  >
  > **Watch out for:** the TV app gets its own code for moving with the remote (`packages/focus`). If Rail handles the arrow keys too, one press moves twice, so Rail needs an option to switch its own off.

  - [x] Card ([#16](https://github.com/pisethTang/tenfoot-stream/pull/16)).
  - [x] SkipLink ([#18](https://github.com/pisethTang/tenfoot-stream/pull/18)). Later fixed for Firefox, which passed over the first button after the jump ([#20](https://github.com/pisethTang/tenfoot-stream/pull/20)).
  - [x] Dialog ([#19](https://github.com/pisethTang/tenfoot-stream/pull/19)).
  - [x] Tabs ([#21](https://github.com/pisethTang/tenfoot-stream/pull/21)).
  - [x] Rail, with an option to switch off its arrow keys ([#22](https://github.com/pisethTang/tenfoot-stream/pull/22)).
  - [x] Release all five as [0.2.0 on npm](https://www.npmjs.com/package/@tenfoot-stream/ui) ([#17](https://github.com/pisethTang/tenfoot-stream/pull/17)).
  - [x] Test 0.2.0 from npm in two empty projects, with React 18 and React 19: types, build, and all five components with real key presses.
  - [x] Add SkipLink to seth-tang.me ([Personal_Site #111](https://github.com/pisethTang/Personal_Site/pull/111)). The first Tab on every page now jumps past 6 menu and social links. The site's header covered the link on small screens, so it needed `zIndex: 1300` there.

- [x] **6. Release with Changesets, and put Storybook online** (added 27 Dec): with Changesets, each PR that changes the library adds a short note, such as "minor: Button can show a loading state". At release it reads the notes, raises the version (0.1.0 → 0.2.0), writes the changelog and publishes to npm. Choose the package's name first. Storybook goes to a public link.

  > **Why:** a site outside this repo only gets changes that are released to npm. The version number says how big a change is, and the changelog says what changed, so it is clear whether upgrading is safe. By hand, both are easy to forget. The public Storybook lets anyone try the components without installing anything.
  >
  > **Why now, with only one component:** if something in the release doesn't work, there is one component to fix. After this, seth-tang.me installs the library and uses its Button.

  - [x] Choose the name `@tenfoot-stream/ui` and create the npm organization that owns it.
  - [x] Build the library into plain JavaScript, types and CSS, and run that build on every PR ([#6](https://github.com/pisethTang/tenfoot-stream/pull/6)).
  - [x] Set up Changesets and write the first note ([#7](https://github.com/pisethTang/tenfoot-stream/pull/7)).
  - [x] Put [Storybook online](https://pisethtang.github.io/tenfoot-stream/), updated on every merge into `main` ([#8](https://github.com/pisethTang/tenfoot-stream/pull/8)).
  - [x] Prepare version 0.1.0: license, README, package details and the version bump ([#9](https://github.com/pisethTang/tenfoot-stream/pull/9)).
  - [x] Publish [0.1.0 on npm](https://www.npmjs.com/package/@tenfoot-stream/ui) from the laptop: `npm login`, build, `pnpm changeset publish`, then push the tag.
  - [x] In the repo settings, allow GitHub Actions to open PRs.
  - [x] Add `release.yml`: on every merge into `main`, it opens a PR with the version bump if there are notes, or publishes to npm if there is a new version ([#10](https://github.com/pisethTang/tenfoot-stream/pull/10)).
  - [x] On npm, set `release.yml` as a trusted publisher, so that no password is stored on GitHub. Do the next step within 2 days, or this setup expires.
  - [x] Release 0.1.1 that way: merge a small change with a note ([#11](https://github.com/pisethTang/tenfoot-stream/pull/11)), then merge the PR that `release.yml` opens ([#12](https://github.com/pisethTang/tenfoot-stream/pull/12)).
  - [x] Try Button in a copy of seth-tang.me. It fits the three "try again" buttons, and it showed a flaw: Button uses the browser's default font, whatever font the page uses.
  - [x] Make Button use the font of the page around it, and release that as 0.1.2 ([#13](https://github.com/pisethTang/tenfoot-stream/pull/13), [#14](https://github.com/pisethTang/tenfoot-stream/pull/14)).
  - [x] Install 0.1.2 in seth-tang.me and use Button for the three "try again" buttons ([Personal_Site #108](https://github.com/pisethTang/Personal_Site/pull/108)).

- [x] **5. Checks on every PR** (added 27 Dec): unit tests, axe (a tool that finds accessibility mistakes), and each component opened in Chromium, Firefox and WebKit (the engine inside Safari). A PR can't be merged until they pass.

  > **Why:** a mistake in a shared component reaches every app that uses it, so it has to be caught before the merge.

- [x] **4. Design tokens and Button** (added 27 Dec): design tokens are named CSS variables for colours, spacing and sizes, such as `--button-background`. Button takes its whole look from them. It also gets typed options, keyboard support, a visible focus ring, unit tests, and a Storybook page with an accessibility check and a short "when to use" note.

  > **Why:** the web app, the TV app and seth-tang.me look different. With tokens, each one changes the values and the same Button fits in, so nobody has to copy it or add an option for every colour.

- [x] **3. Set up the repo** (added 27 Dec): a pnpm workspace, TypeScript and Storybook. pnpm installs packages, like npm; its workspace lets the projects in one repo use each other's code directly. Storybook is a catalogue with a page for each component, where its options can be tried out. The library has to work with React 18, which seth-tang.me uses, and with the version Next.js uses.

  > **Why pnpm:** a project can only use the packages it lists. If `ui` uses a package but forgets to list it, npm can hide the mistake, because another project in the repo installed that package. The library then breaks for whoever installs it. pnpm gives an error straight away.
  >
  > **Why TypeScript:** passing a component a wrong option shows up as an error while typing. In JavaScript it shows up only when the page runs.

- [x] **2. Choose the oldest TVs to support** (added 27 Dec): the proposal is Samsung and LG sets from 2023 on. Look up which browser version those years run (Chromium 94 for both, confirmed in their docs), then write the choice in [adr.md](adr.md) and [requirements.md](requirements.md).

  > **Why:** older TVs run older browsers, which lack newer CSS. The usual rule for a focus ring (the outline that shows which button is selected), `:focus-visible`, needs Chromium 86. On a TV that ring is the only way to see where you are, so this choice decides how Button is written.

- [x] **1. Finish the docs** (added 27 Dec):
  - [x] Take the leftover draft notes out of the docs.
  - [x] Put the sections of [architecture.md](architecture/architecture.md) in order.
  - [x] Use one name for the decisions file: change `DECISIONS.md` to [adr.md](adr.md) everywhere.
  - [x] Update the [architecture diagram](architecture/tenfoot_stream_architecture_v1.svg) to match the plan: show `ui` being published to npm (see 6), and add `packages/catalogue-ui`, which holds the banner and video player (see 11).

  > **Why:** the docs are the first thing a visitor to this repo reads, so they should describe the project and nothing else.
