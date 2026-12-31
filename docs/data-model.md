# Data

What the apps read, what they send, and what they remember. The shows are made up.

```
packages/sample-shows ──► shows, rows, video ──► website and TV app
                                                       │
                                 seen, opened, started, finished
                                                       ▼
                                              POST /api/events ──► checked ──► Postgres
                                                                                  ▲
both apps ◄─ where someone stopped ─► GET and PUT /api/progress/red-desert ───────┘
```

A slug is the last part of a web address. It also says which show something is about: `red-desert` is the page `/titles/red-desert`.

## Shows

In [sample-shows](../packages/sample-shows/src/index.ts), as TypeScript. There are ten.

| Field | Type | What it is |
|---|---|---|
| `slug` | text | Small letters, digits and dashes. Different for every show |
| `title` | text | The name on the card |
| `description` | text | One sentence, on the page of the show and in the banner |
| `image` | text | The address of the picture. The files are in `apps/web/public/shows` |
| `genres` | list of text | At least one. "More like this" shows the shows that share the most genres |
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

The rows of the home screen, in the same file.

| Field | Type | What it is |
|---|---|---|
| `id` | text | The name of the row in the data events. It stays the same when the title changes |
| `title` | text | What people see, such as "Because you watched The Long Reef" |
| `items` | list | The shows in the row. Each has a `show`, and can have a `detail`: a line under the title, such as "24 min left" |

The same file has `sampleVideo`: the addresses of the video, its captions and its audio description, and the names of its makers. Every show plays this video.

## Data events

Both apps send what happened to a show as JSON, to `POST /api/events` of the website.

| Event | When | Fields |
|---|---|---|
| `impression` | At least half of a show was in view for a second. Counted once for each place, until the page or app loads again | `titleId`, `ts`, `rowId`, `position` |
| `click` | Someone opened a show from there | `titleId`, `ts`, `rowId`, `position` |
| `play` | Its video started. Play after a pause doesn't count again | `titleId`, `ts` |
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

No event says who did it. They are sent without the cookie from the next part.

**Where they go:** each event is a row in the table [`events`](../apps/web/database/tables/001-events.sql). A database column has small letters and no capitals, so `titleId` is `title_id` there, `ts` is `happened_at`, and `saved_at` is when it arrived. Without a database, the website prints the events instead.

**What they are for:** they answer questions such as these.

| Question | How to work it out |
|---|---|
| Which row do people choose from? | `click` ÷ `impression`, for each `rowId` |
| Do people look past the first few shows? | `impression`, for each `position` |
| Which show do people start and not finish? | `complete` ÷ `play`, for each `titleId` |

The first one, in SQL:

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

The player reports the place every 10 seconds, on a pause, and when the person leaves. When the video is over, it reports 0, so that it starts again next time.

| Request | Answer |
|---|---|
| `GET /api/progress/red-desert` | `{ "positionSec": 24 }`, in whole seconds. 0 if this person hasn't watched it |
| `PUT /api/progress/red-desert` with `{ "positionSec": 24 }` | 204: saved |

There are no accounts. The first time a browser saves a place, the API makes up a long secret text (a token) and gives it to that browser in a cookie. The cookie comes along with every later request, and says that it is the same browser.

Three [tables](../apps/web/database/tables/002-progress.sql) keep this:

```
people           devices                              progress
id      ◄────    person_id                 ┌──────    person_id
        ◄──────────────────────────────────┘          title_id, position_sec, updated_at
                 token_hash, used_at
```

| Table | One row is | Why it is like this |
|---|---|---|
| `people` | A number, and nothing else | Several devices can belong to one person. No name or email is needed for that |
| `devices` | A browser or a TV | It has a fingerprint (SHA-256) of the token. Someone who reads the table can't work out the token from it |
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

The table [`link_codes`](../apps/web/database/tables/003-link-codes.sql) has the codes that wait. A code is deleted when the TV gets its token.

A second cookie, `known-device`, only says that the first one is there, because the code of a page can't read the first. A browser without it starts the video right away, and doesn't ask where. A device that hasn't saved anything for a year is forgotten.

## My list

The website keeps it in the browser, in `localStorage` under `my-list`. It is a line of slugs, with the newest first: `red-desert,snow-line`. The TV app doesn't have this list yet.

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

[architecture.md](architecture/architecture.md) has drafts of what comes later, such as search and live channels.
