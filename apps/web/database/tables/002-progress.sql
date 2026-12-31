-- How far someone is in a video. There are no accounts: a "person" is only a number that their devices share.
create table people (
    id bigint generated always as identity primary key
);

-- A browser or a TV shows its token, a long secret text, to say whose device it is. Only a fingerprint (SHA-256) of the
-- token is here, so someone who reads this table can't pretend to be that device.
create table devices (
    token_hash text primary key,
    person_id bigint not null references people on delete cascade,
    used_at timestamptz not null default now()
);

create table progress (
    person_id bigint not null references people on delete cascade,
    title_id text not null,
    position_sec int not null,
    updated_at timestamptz not null default now(),
    primary key (person_id, title_id)
);
