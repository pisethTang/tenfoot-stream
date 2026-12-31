**Functional (what it does)**
- **FR1:** Browse a home screen of rows (editorial, "Because you watched", Continue watching, Live now).
- **FR2:** Open a title page and play on-demand video with captions and an audio description.
- **FR3:** Watch a live channel, with From Start and Back to Live.
- **FR4:** Search titles.
- **FR5:** Resume where you left off, across web and TV.
- **FR6:** Navigate the TV app fully with arrow keys, OK and Back.
- **FR7:** Toggle a feature with a flag, and split users into A/B groups.

**Non-functional (how well)**

| Area | Target |
|---|---|
| Performance | Web LCP under 2.5s (Core Web Vitals "good"); TV focus moves in under 100ms |
| Accessibility | WCAG 2.2 AA (the standard accessibility checklist), with zero axe violations |
| Security | CSP, httpOnly cookies, input validation, dependency scanning in CI |
| Scale | Pre-built pages and video served from a CDN; paginated API; virtualised rows |
| SEO/AEO | JSON-LD on title pages, sitemap, crawlable URLs |
| Platform support | Chrome on desktop; Samsung TVs from 2023 (Tizen 7.0) and LG TVs from 2023 (webOS TV 23), which both run Chromium 94 ([why](adr.md)) |
| Observability | Error tracking, RUM, a weekly report |

