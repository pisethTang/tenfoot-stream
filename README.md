# tenfoot-stream
A web and smart-TV streaming catalogue built from one codebase: remote-control navigation, platform adapters for Samsung and LG, HLS live and on-demand playback, a shared React/TypeScript component library, recommendation rows, and Playwright + axe tests. Uses Creative Commons and public-domain video.

## Run the web app

You need Node.js 22 and pnpm 10.

```sh
pnpm install
pnpm dev:web
```

Then open http://localhost:3000. The shows and their pictures are made up.

## What is where

| Folder | What it is |
| --- | --- |
| `apps/web` | The website, built with Next.js |
| `packages/ui` | The component library, published as [`@tenfoot-stream/ui`](https://www.npmjs.com/package/@tenfoot-stream/ui) |
| `packages/catalogue-ui` | Components that only the web and TV apps use |
| `docs` | [Architecture](docs/architecture/architecture.md) and the [TODO list](docs/TODO.md) |
