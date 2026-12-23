-- Listings table for the Ulaanbaatar 1-room homes site.
-- Run once in the Supabase SQL editor (or via psql with POSTGRES_URL_NON_POOLING).
create table if not exists public.listings (
  id                text primary key,              -- unegui.mn listing id
  source            text not null default 'unegui.mn',
  date_found        date not null default current_date,
  link              text not null,                 -- full /adv/ID_slug/ URL
  photo             text,
  district          text not null check (district in ('bz','ku','sh','ch','bg','sb','bn','na','bt')),
  area              text,
  price             bigint not null,               -- MNT
  size              numeric,                       -- m2, null when unknown
  condition         text,
  needs_renovation  boolean not null default true,
  verdict           text not null check (verdict in ('check','maybe','skip')),
  note              text,
  map               text,
  active            boolean not null default true, -- false once the listing is gone
  updated_at        timestamptz not null default now()
);

alter table public.listings enable row level security;

-- Anyone may read; only the service role (server side) may write.
drop policy if exists "listings are readable by everyone" on public.listings;
create policy "listings are readable by everyone"
  on public.listings for select
  to anon, authenticated
  using (true);
