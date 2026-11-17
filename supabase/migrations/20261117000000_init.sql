-- ════════════════════════════════════════════════════════════════════
-- TAL3AB Q8 — first database migration (MVP, PRD phase 1)
--
-- Think of each "table" as a tab in a giant Excel file.
-- "RLS policies" are the bouncers: they decide who can read or change
-- each row, enforced by the database itself (a hacker can't skip them).
-- ════════════════════════════════════════════════════════════════════

create extension if not exists btree_gist;  -- needed for "no double booking"

-- ─────────────────────────── Word lists (enums) ───────────────────────────
create type sport          as enum ('football', 'padel', 'running', 'cycling');
create type gender         as enum ('male', 'female');
create type app_role       as enum ('player', 'venue_owner', 'admin');
create type visibility     as enum ('public', 'friends', 'link');            -- F2
create type join_mode      as enum ('instant', 'request');                   -- F3
create type match_status   as enum ('open', 'full', 'cancelled', 'completed');
create type player_status  as enum ('requested', 'joined', 'waitlist', 'offered', 'cancelled', 'removed');
create type attendance     as enum ('unknown', 'attended', 'no_show');       -- R1
create type venue_status   as enum ('pending', 'verified', 'suspended');     -- V1 licence check
create type booking_status as enum ('held', 'confirmed', 'cancelled', 'blocked');
create type payment_status as enum ('pending', 'paid', 'failed', 'refunded', 'partially_refunded');
create type payment_method as enum ('knet', 'apple_pay', 'card');            -- PY1
create type report_target  as enum ('user', 'venue', 'trainer', 'message', 'match', 'group');
create type case_status    as enum ('open', 'resolved', 'rejected');

-- ─────────────────────────── Places in Kuwait ───────────────────────────
create table areas (
  id             serial primary key,
  governorate_en text not null,
  governorate_ar text not null,
  name_en        text not null,
  name_ar        text not null,
  unique (governorate_en, name_en)
);

-- ─────────────────────────── People (A2, A4, A6) ───────────────────────────
create table profiles (
  id                       uuid primary key references auth.users (id) on delete cascade,
  full_name                text,
  photo_url                text,
  area_id                  int references areas (id),
  gender                   gender,
  locale                   text not null default 'ar' check (locale in ('ar', 'en')),
  role                     app_role not null default 'player',
  show_first_name_only     boolean not null default false,   -- A6
  hide_photo_from_strangers boolean not null default false,  -- A6
  accepted_rules_at        timestamptz,                      -- §9 community rules
  created_at               timestamptz not null default now()
);

create table sport_levels (                                  -- A2, PD1
  user_id uuid references profiles (id) on delete cascade,
  sport   sport not null,
  level   smallint not null check (level between 1 and 7),
  primary key (user_id, sport)
);

create table friends (                                       -- A5
  user_id    uuid references profiles (id) on delete cascade,
  friend_id  uuid references profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, friend_id),
  check (user_id <> friend_id)
);

create table blocks (                                        -- S3
  blocker_id uuid references profiles (id) on delete cascade,
  blocked_id uuid references profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table notification_prefs (                            -- C2
  user_id      uuid primary key references profiles (id) on delete cascade,
  joined       boolean not null default true,
  spot_opened  boolean not null default true,
  reminder     boolean not null default true,
  payment      boolean not null default true,
  cancellation boolean not null default true,
  weather      boolean not null default true
);

-- ─────────────────────────── Venues (V1, V2, P1) ───────────────────────────
create table venues (
  id               uuid primary key default gen_random_uuid(),
  owner_id         uuid not null references profiles (id),
  name_en          text not null,
  name_ar          text not null,
  area_id          int references areas (id),
  address          text,
  lat              double precision,
  lng              double precision,
  licence_number   text,                 -- V1: verified commercial licence
  licence_doc_path text,                 -- file in Supabase Storage (private)
  status           venue_status not null default 'pending',
  indoor           boolean not null default false,
  air_conditioned  boolean not null default false,
  parking          boolean not null default false,
  showers          boolean not null default false,
  ladies_hours     text,                 -- W1
  opening_hours    jsonb not null default '{}',
  photos           text[] not null default '{}',
  created_at       timestamptz not null default now()
);

create table courts (
  id                 uuid primary key default gen_random_uuid(),
  venue_id           uuid not null references venues (id) on delete cascade,
  sport              sport not null,
  name               text not null,
  price_per_hour_kwd numeric(10, 3) not null check (price_per_hour_kwd >= 0)
);

-- A booking OR a block of time on a court. The "exclude" line is the magic:
-- the database refuses two active bookings that overlap on the same court (V2).
create table bookings (
  id         uuid primary key default gen_random_uuid(),
  court_id   uuid not null references courts (id) on delete cascade,
  booked_by  uuid references profiles (id),
  starts_at  timestamptz not null,
  ends_at    timestamptz not null,
  status     booking_status not null default 'held',
  total_kwd  numeric(10, 3) not null default 0,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at),
  exclude using gist (court_id with =, tstzrange(starts_at, ends_at) with &&)
    where (status <> 'cancelled')
);

-- ─────────────────────────── Matches (F1–F4, PD2, W1) ───────────────────────────
create table matches (
  id                   uuid primary key default gen_random_uuid(),
  organiser_id         uuid not null references profiles (id),
  sport                sport not null check (sport in ('football', 'padel')),
  title                text not null,
  venue_id             uuid references venues (id),
  booking_id           uuid references bookings (id),
  location_note        text,                       -- for pitches not on the app
  area_id              int references areas (id),
  starts_at            timestamptz not null,
  ends_at              timestamptz not null,
  players_per_side     smallint check (players_per_side in (2, 5, 6, 7, 11)),
  total_spots          smallint not null check (total_spots between 2 and 30),
  price_per_player_kwd numeric(10, 3) not null default 0 check (price_per_player_kwd >= 0),
  deposit_kwd          numeric(10, 3) not null default 0,   -- PY3
  level_min            smallint check (level_min between 1 and 7),
  level_max            smallint check (level_max between 1 and 7),
  women_only           boolean not null default false,
  visibility           visibility not null default 'public',
  join_mode            join_mode not null default 'instant',
  invite_code          text unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 12),
  status               match_status not null default 'open',
  created_at           timestamptz not null default now(),
  check (ends_at > starts_at),
  check (level_min is null or level_max is null or level_min <= level_max)
);
create index on matches (starts_at) where status = 'open';

create table match_players (
  match_id          uuid references matches (id) on delete cascade,
  user_id           uuid references profiles (id) on delete cascade,
  status            player_status not null,
  waitlist_position int,
  attendance        attendance not null default 'unknown',
  joined_at         timestamptz not null default now(),
  primary key (match_id, user_id)
);

-- ─────────────────────────── Running & cycling groups (G1–G6) ───────────────────────────
create table groups (
  id               uuid primary key default gen_random_uuid(),
  organiser_id     uuid not null references profiles (id),
  sport            sport not null check (sport in ('running', 'cycling')),
  name             text not null,
  description      text,
  area_id          int references areas (id),
  women_only       boolean not null default false,
  pace_or_distance text,
  meeting_points   jsonb not null default '[]',
  created_at       timestamptz not null default now()
);

create table group_members (
  group_id  uuid references groups (id) on delete cascade,
  user_id   uuid references profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create table group_events (
  id             uuid primary key default gen_random_uuid(),
  group_id       uuid references groups (id) on delete cascade,  -- null = public race (KU Run…)
  title          text not null,
  starts_at      timestamptz not null,
  meeting_point  text,
  route_geojson  jsonb,           -- G4
  distance_km    numeric(6, 2),
  is_public_race boolean not null default false,
  created_by     uuid references profiles (id),
  created_at     timestamptz not null default now()
);

create table rsvps (                                          -- G3
  event_id   uuid references group_events (id) on delete cascade,
  user_id    uuid references profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (event_id, user_id)
);

create table area_interest (                                  -- G6
  user_id    uuid references profiles (id) on delete cascade,
  area_id    int references areas (id),
  sport      sport not null,
  created_at timestamptz not null default now(),
  primary key (user_id, area_id, sport)
);

-- ─────────────────────────── Money (PY1–PY5) ───────────────────────────
-- Only trusted server code (the payment webhook) writes here.
create table payments (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references profiles (id),
  match_id     uuid references matches (id),
  booking_id   uuid references bookings (id),
  amount_kwd   numeric(10, 3) not null check (amount_kwd >= 0),
  method       payment_method,
  provider     text,
  provider_ref text unique,
  status       payment_status not null default 'pending',
  created_at   timestamptz not null default now()
);

create table refunds (
  id         uuid primary key default gen_random_uuid(),
  payment_id uuid not null references payments (id),
  amount_kwd numeric(10, 3) not null check (amount_kwd >= 0),
  rule       text not null,          -- from src/lib/core/refunds.ts
  status     case_status not null default 'open',
  created_at timestamptz not null default now()
);

create table credits (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references profiles (id),
  amount_kwd numeric(10, 3) not null,   -- negative = credit spent
  reason     text not null,
  created_at timestamptz not null default now()
);

-- ─────────────────────────── Chat (C1) ───────────────────────────
create table messages (
  id             uuid primary key default gen_random_uuid(),
  match_id       uuid references matches (id) on delete cascade,
  group_event_id uuid references group_events (id) on delete cascade,
  sender_id      uuid not null references profiles (id),
  body           text not null check (length(body) between 1 and 2000),
  created_at     timestamptz not null default now(),
  check ((match_id is null) <> (group_event_id is null))
);
create index on messages (match_id, created_at);

-- ─────────────────────────── Trust & safety (S1–S4, R4) ───────────────────────────
create table ratings (
  id         uuid primary key default gen_random_uuid(),
  rater_id   uuid not null references profiles (id),
  match_id   uuid not null references matches (id),
  venue_id   uuid references venues (id),
  stars      smallint not null check (stars between 1 and 5),
  comment    text,
  created_at timestamptz not null default now(),
  unique (rater_id, match_id)
);

create table reports (
  id          uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references profiles (id),
  target_type report_target not null,
  target_id   uuid not null,
  reason      text not null,
  context     jsonb not null default '{}',
  status      case_status not null default 'open',
  created_at  timestamptz not null default now()
);

create table no_show_disputes (
  match_id   uuid not null,
  user_id    uuid not null,
  reason     text not null,
  status     case_status not null default 'open',
  created_at timestamptz not null default now(),
  primary key (match_id, user_id),
  foreign key (match_id, user_id) references match_players (match_id, user_id) on delete cascade
);

-- ════════════════════════════ Helper functions ════════════════════════════
-- "security definer" = runs with full rights but only does exactly what's written.

create function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create function is_female(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = uid and gender = 'female');
$$;

create function is_blocked_between(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from blocks
                 where (blocker_id = a and blocked_id = b) or (blocker_id = b and blocked_id = a));
$$;

create function is_match_member(mid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from match_players
                 where match_id = mid and user_id = auth.uid() and status in ('joined', 'offered'))
      or exists (select 1 from matches where id = mid and organiser_id = auth.uid());
$$;

create function can_see_match(mid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from matches m
    where m.id = mid
      and not is_blocked_between(m.organiser_id, auth.uid())                     -- S3
      and (
        m.visibility in ('public', 'link')
        or m.organiser_id = auth.uid()
        or exists (select 1 from friends f where f.user_id = m.organiser_id and f.friend_id = auth.uid())
        or exists (select 1 from match_players p where p.match_id = m.id and p.user_id = auth.uid())
        or is_admin()
      )
  );
$$;

-- PRD R2: attendance %. The app turns this into the badge (src/lib/core/reliability.ts).
create view reliability_stats with (security_invoker = true) as
  select user_id,
         count(*) filter (where attendance = 'attended') as attended,
         count(*) filter (where attendance = 'no_show')  as no_shows
  from match_players
  group by user_id;

-- Home feed (D1): public open matches with how many spots are taken.
create view match_feed with (security_invoker = true) as
  select m.id, m.sport, m.title, m.starts_at, m.area_id, m.price_per_player_kwd,
         m.total_spots, m.level_min, m.level_max, m.women_only, m.venue_id,
         -- +1 = the organiser, who always holds a spot
         (1 + (select count(*) from match_players p
               where p.match_id = m.id and p.status in ('joined', 'offered')))::int as spots_taken
  from matches m
  where m.visibility = 'public' and m.status = 'open';

-- ═══════════ Join / leave a match — the rules live in the database ═══════════
-- PRD W1 women-only, PD2 level range, S3 blocks, F3 instant/request, F4 waitlist.
create function join_match(mid uuid) returns player_status
language plpgsql security definer set search_path = public as $$
declare
  m        matches;
  me       uuid := auth.uid();
  my_level smallint;
  taken    int;
  new_status player_status;
begin
  if me is null then raise exception 'not_logged_in'; end if;
  select * into m from matches where id = mid for update;   -- lock: two people can't grab the last spot
  if not found or m.status in ('cancelled', 'completed') then raise exception 'match_not_open'; end if;
  if not can_see_match(mid) then raise exception 'match_not_visible'; end if;
  if m.organiser_id = me then raise exception 'organiser_already_in'; end if;
  if m.women_only and not is_female(me) then raise exception 'women_only'; end if;
  if m.level_min is not null then
    select level into my_level from sport_levels where user_id = me and sport = m.sport;
    if my_level is null or my_level < m.level_min or my_level > coalesce(m.level_max, 7) then
      raise exception 'level_out_of_range';
    end if;
  end if;
  if exists (select 1 from match_players where match_id = mid and user_id = me
             and status in ('joined', 'requested', 'waitlist', 'offered')) then
    raise exception 'already_joined';
  end if;

  select count(*) into taken from match_players where match_id = mid and status in ('joined', 'offered');
  -- organiser holds one spot
  if taken + 1 >= m.total_spots then
    new_status := 'waitlist';
  elsif m.join_mode = 'request' then
    new_status := 'requested';
  else
    new_status := 'joined';
  end if;

  insert into match_players (match_id, user_id, status, waitlist_position)
  values (mid, me, new_status,
          case when new_status = 'waitlist'
               then (select coalesce(max(waitlist_position), 0) + 1 from match_players where match_id = mid)
          end)
  on conflict (match_id, user_id) do update
     set status = excluded.status, waitlist_position = excluded.waitlist_position, joined_at = now();

  if new_status = 'joined' and taken + 2 >= m.total_spots then
    update matches set status = 'full' where id = mid;
  end if;
  return new_status;
end $$;

-- Leaving frees the spot and offers it to the first person on the waitlist (F4).
-- Money/refunds are handled by server code using src/lib/core/refunds.ts.
create function leave_match(mid uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  was player_status;
  next_user uuid;
begin
  select status into was from match_players where match_id = mid and user_id = me for update;
  if not found or was in ('cancelled', 'removed') then raise exception 'not_in_match'; end if;
  update match_players set status = 'cancelled', waitlist_position = null where match_id = mid and user_id = me;

  if was in ('joined', 'offered') then
    select user_id into next_user from match_players
      where match_id = mid and status = 'waitlist' order by waitlist_position limit 1;
    if next_user is not null then
      update match_players set status = 'offered', waitlist_position = null
        where match_id = mid and user_id = next_user;
    else
      update matches set status = 'open' where id = mid and status = 'full';
    end if;
  end if;
end $$;

-- ═══════════ Automatic jobs (triggers) ═══════════
-- New login → create an empty profile + notification settings.
create function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id) values (new.id) on conflict do nothing;
  insert into notification_prefs (user_id) values (new.id) on conflict do nothing;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users for each row execute function handle_new_user();

-- Only admins may change someone's role or a venue's licence status.
create function protect_admin_fields() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if is_admin() or auth.uid() is null then return new; end if;   -- auth.uid() null = trusted server
  if tg_table_name = 'profiles' then
    if new.role is distinct from old.role then raise exception 'only_admin_can_change_role'; end if;
  elsif tg_table_name = 'venues' then
    if new.status is distinct from old.status then raise exception 'only_admin_can_verify_venue'; end if;
  end if;
  return new;
end $$;

create trigger profiles_protect before update on profiles
  for each row execute function protect_admin_fields();
create trigger venues_protect before update on venues
  for each row execute function protect_admin_fields();

-- ════════════════════════════ RLS — the bouncers ════════════════════════════
alter table areas              enable row level security;
alter table profiles           enable row level security;
alter table sport_levels       enable row level security;
alter table friends            enable row level security;
alter table blocks             enable row level security;
alter table notification_prefs enable row level security;
alter table venues             enable row level security;
alter table courts             enable row level security;
alter table bookings           enable row level security;
alter table matches            enable row level security;
alter table match_players      enable row level security;
alter table groups             enable row level security;
alter table group_members      enable row level security;
alter table group_events       enable row level security;
alter table rsvps              enable row level security;
alter table area_interest      enable row level security;
alter table payments           enable row level security;
alter table refunds            enable row level security;
alter table credits            enable row level security;
alter table messages           enable row level security;
alter table ratings            enable row level security;
alter table reports            enable row level security;
alter table no_show_disputes   enable row level security;

-- Areas: everyone can read.
create policy "areas readable" on areas for select using (true);

-- Profiles: logged-in people can see profiles (privacy flags are applied by the app);
-- you can only edit your own.
create policy "profiles readable"  on profiles for select to authenticated
  using (not is_blocked_between(id, auth.uid()));
create policy "profiles edit own"  on profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy "levels readable"    on sport_levels for select to authenticated using (true);
create policy "levels manage own"  on sport_levels for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "friends own"        on friends for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "blocks own"         on blocks for all to authenticated
  using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());
create policy "notif prefs own"    on notification_prefs for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Venues: verified venues are public; owners see/edit their own; new ones start "pending".
create policy "venues readable" on venues for select
  using (status = 'verified' or owner_id = auth.uid() or is_admin());
create policy "venues create own" on venues for insert to authenticated
  with check (owner_id = auth.uid() and status = 'pending');
create policy "venues edit own" on venues for update to authenticated
  using (owner_id = auth.uid() or is_admin());

create policy "courts readable" on courts for select
  using (exists (select 1 from venues v where v.id = venue_id));   -- inherits venue visibility
create policy "courts manage own" on courts for all to authenticated
  using (exists (select 1 from venues v where v.id = venue_id and v.owner_id = auth.uid()))
  with check (exists (select 1 from venues v where v.id = venue_id and v.owner_id = auth.uid()));

-- Bookings: you see yours; venue owners see their courts' bookings and can block times (P1).
-- Players create bookings only through server code (payment flow, weeks 5–6).
create policy "bookings readable" on bookings for select to authenticated
  using (booked_by = auth.uid()
         or exists (select 1 from courts c join venues v on v.id = c.venue_id
                    where c.id = court_id and v.owner_id = auth.uid())
         or is_admin());
create policy "venue blocks time" on bookings for insert to authenticated
  with check (status = 'blocked'
              and exists (select 1 from courts c join venues v on v.id = c.venue_id
                          where c.id = court_id and v.owner_id = auth.uid()));

-- Matches.
-- Uses the row's own columns (not can_see_match) so a brand-new match is
-- visible to its organiser in the same moment it's created.
create policy "matches readable" on matches for select using (
  not is_blocked_between(organiser_id, auth.uid())
  and (
    visibility in ('public', 'link')
    or organiser_id = auth.uid()
    or exists (select 1 from friends f where f.user_id = organiser_id and f.friend_id = auth.uid())
    or is_match_member(id)
    or is_admin()
  )
);
create policy "matches create own" on matches for insert to authenticated
  with check (organiser_id = auth.uid() and (not women_only or is_female(auth.uid())));
create policy "matches edit own" on matches for update to authenticated
  using (organiser_id = auth.uid()) with check (organiser_id = auth.uid());

-- Match players: join/leave ONLY through join_match()/leave_match() above.
-- The organiser can approve requests and mark attendance (R1).
create policy "players readable" on match_players for select to authenticated
  using (can_see_match(match_id));
create policy "organiser manages players" on match_players for update to authenticated
  using (exists (select 1 from matches m where m.id = match_id and m.organiser_id = auth.uid()));

-- Groups (free for organisers — G1).
create policy "groups readable"   on groups for select using (true);
create policy "groups create own" on groups for insert to authenticated
  with check (organiser_id = auth.uid() and (not women_only or is_female(auth.uid())));
create policy "groups edit own"   on groups for update to authenticated using (organiser_id = auth.uid());

create policy "members readable" on group_members for select to authenticated using (true);
create policy "join group" on group_members for insert to authenticated
  with check (user_id = auth.uid()
              and exists (select 1 from groups g where g.id = group_id
                          and (not g.women_only or is_female(auth.uid()))));
create policy "leave group" on group_members for delete to authenticated using (user_id = auth.uid());

create policy "events readable" on group_events for select using (true);
create policy "organiser manages events" on group_events for all to authenticated
  using (exists (select 1 from groups g where g.id = group_id and g.organiser_id = auth.uid()) or is_admin())
  with check (exists (select 1 from groups g where g.id = group_id and g.organiser_id = auth.uid()) or is_admin());

create policy "rsvps readable" on rsvps for select to authenticated using (true);
create policy "rsvp own" on rsvps for insert to authenticated
  with check (user_id = auth.uid()
              and not exists (select 1 from group_events e join groups g on g.id = e.group_id
                              where e.id = event_id and g.women_only and not is_female(auth.uid())));
create policy "un-rsvp own" on rsvps for delete to authenticated using (user_id = auth.uid());

create policy "interest own" on area_interest for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Money: read your own only. No insert/update policy = only the server (service role) writes.
create policy "payments own" on payments for select to authenticated using (user_id = auth.uid() or is_admin());
create policy "refunds own"  on refunds  for select to authenticated
  using (exists (select 1 from payments p where p.id = payment_id and p.user_id = auth.uid()) or is_admin());
create policy "credits own"  on credits  for select to authenticated using (user_id = auth.uid() or is_admin());

-- Chat (C1): members only, and the chat closes 24 hours after the match ends.
create policy "chat readable" on messages for select to authenticated
  using ((match_id is not null and is_match_member(match_id))
      or (group_event_id is not null and exists (select 1 from rsvps r
          where r.event_id = group_event_id and r.user_id = auth.uid())));
create policy "chat send" on messages for insert to authenticated
  with check (sender_id = auth.uid() and (
      (match_id is not null and is_match_member(match_id)
         and exists (select 1 from matches m where m.id = match_id and now() < m.ends_at + interval '24 hours'))
   or (group_event_id is not null and exists (select 1 from rsvps r
         where r.event_id = group_event_id and r.user_id = auth.uid()))));

-- Ratings (S1): only people who actually attended.
create policy "ratings readable" on ratings for select using (true);
create policy "rate if attended" on ratings for insert to authenticated
  with check (rater_id = auth.uid() and exists (
    select 1 from match_players p where p.match_id = ratings.match_id
      and p.user_id = auth.uid() and p.attendance = 'attended'));

-- Reports (S2) and disputes (R4): you file them, the team reads them.
create policy "report create" on reports for insert to authenticated with check (reporter_id = auth.uid());
create policy "reports admin"  on reports for select to authenticated using (reporter_id = auth.uid() or is_admin());
create policy "dispute create" on no_show_disputes for insert to authenticated
  with check (user_id = auth.uid() and exists (select 1 from match_players p
    where p.match_id = no_show_disputes.match_id and p.user_id = auth.uid() and p.attendance = 'no_show'));
create policy "disputes read"  on no_show_disputes for select to authenticated using (user_id = auth.uid() or is_admin());

-- Live updates (F3: "spot count updates for everyone", C1 chat).
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table match_players, messages;
  end if;
end $$;
