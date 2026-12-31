-- What the apps report about the shows (packages/events/src/schema.ts). Nothing here says who did it.
create table events (
    id bigint generated always as identity primary key,
    type text not null,
    title_id text not null,
    row_id text,                             -- only for impression and click
    position int,                            -- the same
    happened_at timestamptz not null,        -- by the clock of the device, which can be wrong
    saved_at timestamptz not null default now()
);
