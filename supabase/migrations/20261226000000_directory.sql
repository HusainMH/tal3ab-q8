-- ════════════════════════════════════════════════════════════════════
-- Phase 1 — the sports directory (Dec 2026)
--
-- "listings" = one row per club, academy, CrossFit box, martial-arts gym
-- or coach. Families search it; only the team (admin + moderators) can
-- add or edit. Visitors who aren't logged in can read published rows.
-- "booking_links" = the box of ready-made court-booking websites.
-- ════════════════════════════════════════════════════════════════════

-- New kinds of people (the owner appoints moderators later).
alter type app_role add value if not exists 'moderator';
alter type app_role add value if not exists 'advertiser';

create type listing_category as enum ('club', 'academy', 'crossfit', 'martial_arts', 'coach', 'gym');
create type audience as enum ('men', 'women', 'kids', 'family');
create type listing_status as enum ('draft', 'published', 'hidden');

create table listings (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),  -- used in the web address
  category       listing_category not null,
  name_ar        text not null check (length(name_ar) between 2 and 120),
  name_en        text not null check (length(name_en) between 2 and 120),
  description_ar text check (length(description_ar) <= 2000),
  description_en text check (length(description_en) <= 2000),
  sports         text[] not null default '{}',     -- tags: football, padel, crossfit, karate… (see src/lib/directory.ts)
  audiences      audience[] not null default '{}',
  min_age        smallint check (min_age between 0 and 99),
  max_age        smallint check (max_age between 0 and 99),
  area_id        int references areas (id),
  address        text check (length(address) <= 300),
  map_url        text check (map_url ~ '^https://'),
  phone          text check (phone ~ '^\+?[0-9 ]{7,16}$'),
  whatsapp       text check (whatsapp ~ '^[0-9]{8,15}$'),          -- digits with country code, e.g. 96512345678
  instagram      text check (instagram ~ '^[A-Za-z0-9._]{1,30}$'), -- handle without @
  website        text check (website ~ '^https://'),
  hours_ar       text check (length(hours_ar) <= 300),
  hours_en       text check (length(hours_en) <= 300),
  price_note_ar  text check (length(price_note_ar) <= 200),
  price_note_en  text check (length(price_note_en) <= 200),
  logo_url       text check (logo_url ~ '^https://'),
  photos         text[] not null default '{}',
  verified       boolean not null default false,   -- "موثّق ✔" — the team checked it
  featured       boolean not null default false,   -- shown first (could become a paid extra)
  status         listing_status not null default 'draft',
  is_sample      boolean not null default false,   -- demo rows until real clubs are added
  created_by     uuid references profiles (id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check (min_age is null or max_age is null or min_age <= max_age)
);
create index listings_published_idx on listings (category, featured desc) where status = 'published';
create index listings_area_idx on listings (area_id);
create index listings_created_by_idx on listings (created_by);

create table booking_links (
  id         serial primary key,
  name_ar    text not null,
  name_en    text not null,
  url        text not null check (url ~ '^https://'),
  sports     text[] not null default '{}',
  sort       int not null default 0,
  active     boolean not null default true
);

-- Admin or moderator? (role compared as text so this works in the same
-- migration that adds the 'moderator' value.)
create function private.is_staff() returns boolean
language sql stable security definer set search_path = public, private as $$
  select exists (select 1 from profiles
                 where id = (select auth.uid()) and role::text in ('admin', 'moderator'));
$$;

create function private.touch_updated_at() returns trigger
language plpgsql set search_path = public, private as $$
begin
  new.updated_at := now();
  return new;
end $$;
revoke execute on function private.touch_updated_at() from public, anon, authenticated;

create trigger listings_touch before update on listings
  for each row execute function private.touch_updated_at();

alter table listings      enable row level security;
alter table booking_links enable row level security;

-- Everyone (even logged-out guests) sees published listings; the team sees all.
create policy "listings readable" on listings for select
  using (status = 'published' or (select private.is_staff()));
create policy "staff add listings" on listings for insert to authenticated
  with check ((select private.is_staff()));
create policy "staff edit listings" on listings for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "staff delete listings" on listings for delete to authenticated
  using ((select private.is_staff()));

create policy "booking links readable" on booking_links for select
  using (active or (select private.is_staff()));
create policy "staff add booking links" on booking_links for insert to authenticated
  with check ((select private.is_staff()));
create policy "staff edit booking links" on booking_links for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "staff delete booking links" on booking_links for delete to authenticated
  using ((select private.is_staff()));
