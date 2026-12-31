-- The code on a TV, which someone types in on the website. It works once, and for 10 minutes.
create table link_codes (
    code text primary key,
    secret_hash text not null unique,                     -- the TV keeps the secret, to ask whether the code was typed in
    person_id bigint references people on delete cascade, -- who typed it in. Empty until then
    expires_at timestamptz not null
);
