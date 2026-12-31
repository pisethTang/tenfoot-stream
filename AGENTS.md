# Instructions for AI coding tools

A streaming catalogue as a website and a TV app, both built from one component library. The library is also published on npm for other sites.

## Where things are

| Path | What it is |
|---|---|
| `apps/web/` | The website (Next.js), the API in `app/api/`, and the tables of its database in `database/` |
| `apps/tv/` | The app for Samsung and LG TVs (Vite) |
| `packages/ui/` | The component library, published as `@tenfoot-stream/ui` |
| `packages/catalogue-ui/` | Components that only the two apps use: the banner and the video player |
| `packages/events/` | What the apps report about the shows, and the code that sends it |
| `packages/progress/` | Remembers how far someone is in a video |
| `packages/focus/` | Moves the focus on a TV with the arrow keys |
| `packages/sample-shows/` | The made-up shows, and the video |
| `e2e/` | Tests that use both apps in real browsers |
| `infra/` | What the website needs on AWS, as Terraform files |
| `docs/` | `TODO.md` (the plan and what's done), `requirements.md` (targets), `adr.md` (decisions), `data-model.md` (the data) |

## Commands

At the top of the repo, with Node 22 and pnpm 10:

```sh
pnpm install
pnpm dev:web                                 # http://localhost:3000
pnpm dev:tv                                  # http://localhost:5173
pnpm dev:database                            # Postgres on this computer. It prints how to start the website with it
pnpm database:connect --profile <name>       # only the owner: updates the tables of the live website (infra/README.md)
pnpm --filter @tenfoot-stream/ui storybook   # http://localhost:6006

pnpm --filter @tenfoot-stream/ui build       # needed before the next two: the apps use the built library
pnpm -r typecheck
pnpm -r test                                 # unit tests
pnpm test:scripts                            # tests of the scripts in scripts/
pnpm --filter @tenfoot-stream/ui test:browsers   # every story, in three browsers
pnpm test:apps                               # builds both apps, then uses them in the browsers

docker build -f apps/web/Dockerfile -t tenfoot-web .   # the website as an image for AWS Lambda
bash apps/web/test-image.sh tenfoot-web                # runs the image the way Lambda does
bash apps/web/test-live.sh https://tenfoot.seth-tang.me   # checks the website that is online
```

`test:browsers` and `test:apps` need the browsers once: `pnpm --filter @tenfoot-stream/ui exec playwright install`.

`.github/workflows/checks.yml` runs the typecheck and all of the tests on every pull request. It also plays a video in the real Safari, on a Mac that GitHub lends. `gh workflow run iphone.yml` does the same on a simulated iPhone.

## Rules

- **Look for a component in `packages/ui` first.** Add one there only if a site other than these two apps could use it. Otherwise it goes into `packages/catalogue-ui`.
- **The TV app and the packages it uses have to work in Chromium 94,** the browser of Samsung and LG TVs from 2023. [adr.md](docs/adr.md) lists the CSS to avoid. A current browser doesn't show these mistakes.
- **Everything has to work with only a keyboard or a remote.** On a TV, something always has to have the focus, because a remote can only move on from there.
- **Colours and sizes come from CSS variables,** in `packages/ui/src/tokens.css`. An app changes the variables and leaves the component alone.
- **A change to `packages/ui` needs a note for the changelog:** `pnpm changeset`. Leave the version number alone, because the release changes it.
- **Test what you change.** A component also needs a story, and axe (a tool that finds accessibility mistakes) checks every story.
- **Change a data event in `packages/events/src/schema.ts` only,** and update `docs/data-model.md`. The type and the check in the API are made from it.
- **Only use pictures and video that are free to use,** and name their makers.
- **Write short, plain comments** that give a reason the code can't show.
- **The website has to work without its database.** A change to a table is a new file in `apps/web/database/tables/`.
- **Keep secrets and the AWS account number out of the repo.**
- **Never run `terraform apply` without asking the owner.** It changes a real AWS account, and can cost money.

## Branches and pull requests

- Give each change its own branch and pull request into `main`, named like `feat/…`, `fix/…` or `docs/…`. Commit messages start the same way, such as `feat: add Rail`.
- Update `docs/TODO.md` in the same pull request.
- Merge with a merge commit, and keep the branch.
- Ask the owner before every merge. Merging into `main` updates the online Storybook, a change to `apps/web` or `packages` also puts [the website](https://tenfoot.seth-tang.me) online ([how](infra/README.md#release-a-new-version)), and merging the pull request called "Version Packages" publishes the library on npm.
