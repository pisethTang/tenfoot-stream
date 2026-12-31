# Data

This page describes what the two apps read, what they send, and what they remember. The shows in it are made up.

```
packages/sample-shows ──► shows, rows, video ──► website and TV app
                                                       │
                                 seen, opened, started, finished
                                                       ▼
                                              POST /api/events ──► checked ──► Postgres
                                                                                  ▲
both apps ◄─ where someone stopped ─► GET and PUT /api/progress/red-desert ───────┘
```

Every show has a slug, which is the last part of its web address. The page of the slug `red-desert` is `/titles/red-desert`, and the same word tells the API which show something is about.

## Shows

The ten shows are written in TypeScript, in [sample-shows](../packages/sample-shows/src/index.ts).

| Field | Type | What it is |
|---|---|---|
| `slug` | text | Small letters, digits and dashes, and different for every show |
| `title` | text | The name on the card |
| `description` | text | One sentence, on the page of the show and in the banner |
| `image` | text | The address of the picture, whose file is in `apps/web/public/shows` |
| `genres` | list of text | At least one, because "More like this" picks the shows that share the most genres |
| `minutes` | number | How long it is, or one episode of it |

```json
{
  "slug": "red-desert",
  "title": "Red Desert",
  "description": "Four strangers cross the same desert in the same week, and only two of them planned to.",
  "image": "/shows/red-desert.svg",
  "genres": ["Drama", "Adventure"],
  "minutes": 104
}
```

## Rows

The rows of the home screen are in the same file, except for "Continue watching". The apps make that one from [the places where someone stopped](#where-someone-stopped).

| Field | Type | What it is |
|---|---|---|
| `id` | text | The name of the row in the data events, which stays the same when the title changes |
| `title` | text | What people see, such as "Because you watched The Long Reef" |
| `items` | list | The shows in the row. Each item has a `show`, and it can have a `detail`, which is a line under the title such as "New series" |

The file also has `sampleVideo`, with the addresses of the video, its captions and its audio description, and the names of its makers. Every show plays this one video.

## Data events

When something happens to a show, both apps send it as JSON to `POST /api/events` of the website.

| Event | When | Fields |
|---|---|---|
| `impression` | At least half of a show was in view for a second. It counts once for each place, until the page or app loads again | `titleId`, `ts`, `rowId`, `position` |
| `click` | Someone opened a show from there | `titleId`, `ts`, `rowId`, `position` |
| `play` | Its video started, where playing on after a pause doesn't count again | `titleId`, `ts` |
| `complete` | Its video reached the end | `titleId`, `ts` |

| Field | Type | What it is |
|---|---|---|
| `titleId` | text | The slug of the show |
| `ts` | text | When it happened, in UTC |
| `rowId` | text | The `id` of the row, or one of these: `featured` (the banner), `my-list`, `more-like-this` |
| `position` | number | The place in the row, from 1 to 1,000 |

```json
[
  { "type": "impression", "titleId": "red-desert", "rowId": "new-this-week", "position": 2, "ts": "2026-12-30T07:00:00.000Z" },
  { "type": "click", "titleId": "red-desert", "rowId": "new-this-week", "position": 2, "ts": "2026-12-30T07:00:04.000Z" },
  { "type": "play", "titleId": "red-desert", "ts": "2026-12-30T07:00:09.000Z" }
]
```

No event says who did it, because the apps send them without the cookie that the next part describes.

**Where they go:** each event is a row in the table [`events`](../apps/web/database/tables/001-events.sql). The names of its columns have no capitals, so `titleId` is `title_id` there. `ts` is called `happened_at`, and `saved_at` says when the event arrived. Without a database, the website prints the events instead.

**What they are for:** with them, you can answer questions such as these:

| Question | How to work it out |
|---|---|
| Which row do people choose from? | `click` ÷ `impression`, for each `rowId` |
| Do people look past the first few shows? | `impression`, for each `position` |
| Which show do people start and not finish? | `complete` ÷ `play`, for each `titleId` |

In SQL, the first question looks like this:

```sql
select row_id,
       count(*) filter (where type = 'impression') as seen,
       count(*) filter (where type = 'click') as opened,
       round(100.0 * count(*) filter (where type = 'click') / nullif(count(*) filter (where type = 'impression'), 0), 1) as percent
from events
where row_id is not null
group by row_id
order by percent desc nulls last;
```

## Where someone stopped

The player reports the place in the video every 10 seconds, when someone pauses it, and when they leave. When the video is over, it reports 0, so that the video starts from the beginning next time.

| Request | Answer |
|---|---|
| `GET /api/progress/red-desert` | `{ "positionSec": 24 }`, in whole seconds, or 0 if this person hasn't watched it |
| `PUT /api/progress/red-desert` with `{ "positionSec": 24 }` | 204: saved |
| `GET /api/progress` | `[{ "titleId": "red-desert", "positionSec": 24 }]`, which is every show that this person hasn't finished, up to 20 and with the newest first |

The last one is for the row "Continue watching". After a video, the apps change the row themselves, so they only ask for the list when the home screen opens. Someone who has nothing to continue doesn't see the row.

There are no accounts, so the API has to recognise people in another way. The first time a browser saves a place, the API makes up a long secret text (a token) and gives it to that browser in a cookie. The browser sends the cookie along with every later request, and that is how the API knows that it is the same one.

Three [tables](../apps/web/database/tables/002-progress.sql) keep this:

```
people           devices                              progress
id      ◄────    person_id                 ┌──────    person_id
        ◄──────────────────────────────────┘          title_id, position_sec, updated_at
                 token_hash, used_at
```

| Table | One row is | Why it is like this |
|---|---|---|
| `people` | A number, and nothing else | Several devices can belong to one person, and that doesn't take a name or an email address |
| `devices` | A browser or a TV | It only has a fingerprint (SHA-256) of the token, so someone who reads the table can't work out the token itself |
| `progress` | One person's place in one show | |

**A linked TV** has a token of its own, which it keeps in its `localStorage` and sends in a header: `Authorization: Bearer …`. It gets one with a code ([why like this](adr.md)):

```
TV                               API                              website
POST /api/tv/code ─────────────► makes a code and a secret
shows "BCD FGH"
POST /api/tv/token (secret) ───► 202: nobody typed it in yet
        every 3 seconds                                    ◄───── POST /api/tv/link (code, cookie)
POST /api/tv/token (secret) ───► 200: a token for the same person
```

| Request | Who | Answer |
|---|---|---|
| `POST /api/tv/code` | TV | `{ "code": "BCDFGH", "secret": "…", "expiresInSec": 600 }` |
| `POST /api/tv/token` with `{ "secret": "…" }` | TV | 200 with `{ "token": "…" }`, 202 while it waits, or 410 when the code has expired or was used |
| `POST /api/tv/link` with `{ "code": "bcd fgh" }` | Website | 204, or 404 if no TV has this code |
| `DELETE /api/tv/token` | TV | 204: unlinked |

A code stays in the table [`link_codes`](../apps/web/database/tables/003-link-codes.sql) until the TV gets its token, and is deleted then.

The code of a page can't read the cookie with the token, so there is a second cookie, `known-device`, which only says that the first one is there. A browser without it has nothing saved, so it starts the video right away and doesn't ask the API first. A device that hasn't saved anything for a year is forgotten.

## My list

The website keeps this list in the browser, in `localStorage` under `my-list`. It is a line of slugs with the newest one first, such as `red-desert,snow-line`. The TV app doesn't have the list yet.

## What the TV reads about the app

These files tell a TV what the app is called and how to start it.

| File | What is in it |
|---|---|
| [appinfo.json](../apps/tv/lg/appinfo.json) (LG) | The id, version, name and icons, the size of the screen, and the file to open first |
| [config.xml](../apps/tv/samsung/config.xml) (Samsung) | The same, and the oldest system it runs on, the only site it may load from, and permission to use the internet and the play and pause keys |

## What gets checked

| What | Checked by | What has to be true |
|---|---|---|
| Shows and rows | TypeScript, while typing and on every pull request | Every field is there and has the right type |
| The place in a video | [schema.ts](../packages/progress/src/schema.ts), in the API | A whole number of seconds from 0 to a day, for a show that exists |
| Data events | [schema.ts](../packages/events/src/schema.ts), in the API | The name is one of the four, every field is there with the right type, and there are no others. 1 to 100 events at a time. One mistake refuses the whole list |

## Not built yet

Some parts only exist as drafts, such as search and live channels, and you can find those in [architecture.md](architecture/architecture.md).
