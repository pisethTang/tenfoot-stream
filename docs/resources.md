- General reading on [smart tv](https://en.wikipedia.org/wiki/Smart_TV)



## 1. Why Next.js (and where it doesn't fit)

**For the web mode, Next.js fits:**
- **SEO and AEO:** show pages are rendered on the server, so search engines and AI crawlers get full HTML.
- **Scale:** pages can be pre-built and cached on a CDN.
- **Security:** headers like CSP are configured in one place.

**For the TV mode, it doesn't fit.** A Samsung or LG app is a package of static files installed on the TV, with no server rendering. **Vite** (a fast build tool that outputs static files) suits that better.

**Revised structure:** a monorepo (one repository holding several apps and shared packages):

```
tenfoot-stream/
├── apps/
│   ├── web/              Next.js: SEO, AEO, show pages
│   └── tv/               Vite: static build, packaged as .wgt / .ipk
└── packages/
    ├── ui/               shared React components (Button, Card, Dialog, Rail), published to npm
    ├── catalogue-ui/     banner and video player (Hero, Player), used only by the two apps
    ├── focus/            spatial navigation (written for this project)
    ├── platform-tizen/   Samsung adapter
    └── platform-webos/   LG adapter
```

The open-source Moonfin project below uses the same layout, so it's a proven pattern.

## 2. Similar open-source projects

| Project | What it is | Why it's useful here |
|---|---|---|
| [**BBC TAL**](https://github.com/bbc/tal) | The BBC's TV app framework. TAL was developed internally within the BBC as a way of vastly simplifying TV application development whilst increasing the reach of BBC TV applications such as iPlayer. | Its stated goal: to allow you to write an application once and for this to then work on all HTML based Connected TV Devices. It's now marked No Maintenance Intended, so read it for ideas only. |
| [**Moonfin Smart-TV**](https://github.com/Moonfin-Client/Smart-TV) | A Jellyfin video client for Samsung and LG TVs. A single shared codebase powers both platforms with native video pipelines tuned for each. | Its folders include platform-tizen/ # Samsung AVPlay, Smart Hub, Tizen storage and a matching webOS folder. This project plans the same kind of adapters. |
| [**Norigin Spatial Navigation**](https://github.com/NoriginMedia/Norigin-Spatial-Navigation) | an open-source library that enables navigating between focusable elements built with ReactJS based application software. | The standard React library for remote navigation. The Norigin Spatial Navigation library is already used by leading broadcasters and OTT services worldwide developing in-house Smart TV and game-console applications. |
| [**Jellyfin webOS**](https://github.com/jellyfin/jellyfin-webos) | a small wrapper around the web interface provided by the server | Shows the other approach: the TV app loads a hosted website instead of bundling everything. That's how some teams avoid app store review for every fix. |

**How this project uses them:**
- **Moonfin's platform folders** are the reference for the Samsung and LG adapters.
- **The focus navigation** is written from scratch first, then compared with Norigin's. The comparison goes in [adr.md](adr.md) ("why I wrote my own vs used Norigin").
