## The order

1. **Screens on paper (30 min):** sketch the 4–5 screens. This is the fastest way to see what is being built.
2. **Requirements:** what it must do, and how well.
3. **Architecture diagram (Excalidraw):** the boxes and arrows.
4. **Data model and API:** the shapes of data and the endpoints.
5. **[adr.md](../adr.md):** why each piece was chosen.

## 1. Screens to sketch

| Screen | Web | TV |
|---|---|---|
| Home | Hero + rows, top nav | Hero + rows, left sidebar, focus highlight |
| Title page | Synopsis, Watch button, JSON-LD for SEO | Same content, focusable buttons |
| Player | Play/pause, captions, seek bar | Same, controlled by the remote |
| Live | Now/next, From Start, Back to Live | Same |
| Search | Text box, results grid | On-screen keyboard |

## 2. Requirements (first draft)

[requirements](../requirements.md)

## 3. Architecture (first draft)

![arch](./tenfoot_stream_architecture_v1.svg)

## 4. Data model and API (first draft)

**Core shapes**
```ts
type Title = { id: string; slug: string; name: string; synopsis: string;
  genres: string[]; durationSec: number; image: string; hlsUrl: string; licence: string };
type Row = { id: string; label: string;
  kind: "editorial" | "recommended" | "continue" | "live"; items: Title[] };
type Progress = { titleId: string; positionSec: number; updatedAt: string };
type DataEvent =
  | { type: "impression" | "click"; titleId: string; rowId: string; position: number; ts: string }
  | { type: "play" | "complete"; titleId: string; ts: string };
```

`DataEvent` is real code now, in [packages/events](../../packages/events/src/schema.ts). The others are still drafts.

**Endpoints**

| Method | Path | Returns |
|---|---|---|
| GET | `/api/home` | Rows for the current profile |
| GET | `/api/titles/:slug` | One title |
| GET | `/api/search?q=` | Matching titles |
| GET | `/api/live/schedule` | Now and next |
| GET | `/api/recommendations` | "Because you watched" row |
| GET / PUT | `/api/progress/:titleId` | Resume position |
| POST | `/api/events` | Batched analytics events |
| GET | `/api/flags` | Feature flags and A/B group |

**Draw these in Excalidraw:** the architecture above, plus one sequence diagram for **"press play → progress saved → shown on the other device"**. That flow touches every layer, so it shows how the whole system fits together.
