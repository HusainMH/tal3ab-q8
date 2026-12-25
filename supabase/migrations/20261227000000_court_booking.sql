-- ════════════════════════════════════════════════════════════════════
-- Court booking through TAL3AB (Dec 2026)
--
-- • A court owner ("صاحب ملعب") registers a venue + its courts → status 'pending'.
-- • The team (admin or moderator) approves it → venue 'verified', owner's role
--   becomes 'venue_owner'.
-- • A player picks a free hour and sends a booking REQUEST (status 'held').
-- • The owner confirms or declines. Payment happens at the venue for now.
-- • The database itself refuses double bookings (exclusion constraint from init).
-- ════════════════════════════════════════════════════════════════════

-- More sports for courts.
alter type sport add value if not exists 'basketball';
alter type sport add value if not exists 'tennis';
alter type sport add value if not exists 'volleyball';

-- Venue details owners fill in.
alter table venues
  add column description_ar text check (length(description_ar) <= 1000),
  add column description_en text check (length(description_en) <= 1000),
  add column phone          text check (phone ~ '^\+?[0-9 ]{7,16}$'),
  add column whatsapp       text check (whatsapp ~ '^[0-9]{8,15}$'),
  add column map_url        text check (map_url ~ '^https://'),
  add column open_hour      smallint not null default 16 check (open_hour between 0 and 23),
  add column close_hour     smallint not null default 24 check (close_hour between 1 and 24),
  add column review_note    text check (length(review_note) <= 500),   -- why the team declined / suspended
  add constraint venues_hours_order check (close_hour > open_hour);
alter table venues add constraint venues_name_len check (length(name_ar) between 2 and 120 and length(name_en) between 2 and 120);
alter table courts add constraint courts_name_len check (length(name) between 1 and 60);

-- What the player tells the owner when booking.
alter table bookings
  add column player_phone text check (player_phone ~ '^\+?[0-9 ]{7,16}$'),
  add column player_note  text check (length(player_note) <= 300),
  add column decided_at   timestamptz;
create index bookings_court_time_idx on bookings (court_id, starts_at);
create index bookings_booked_by_idx  on bookings (booked_by);
create index venues_owner_idx        on venues (owner_id);
create index courts_venue_idx        on courts (venue_id);

-- ── Who may change what ──
-- Admin can do anything. Moderators may verify/suspend venues. Trusted server
-- functions below set app.trusted for one transaction (not callable by users).
create or replace function private.protect_admin_fields() returns trigger
language plpgsql security definer set search_path = public, private as $$
begin
  if is_admin() or auth.uid() is null or current_setting('app.trusted', true) = 'on' then
    return new;
  end if;
  if tg_table_name = 'profiles' then
    if new.role is distinct from old.role then raise exception 'only_admin_can_change_role'; end if;
  elsif tg_table_name = 'venues' then
    if new.status is distinct from old.status and not private.is_staff() then
      raise exception 'only_admin_can_verify_venue';
    end if;
  end if;
  return new;
end $$;

-- Team can see pending venues to review them.
create policy "staff read venues" on venues for select to authenticated
  using ((select private.is_staff()));
create policy "staff edit venues" on venues for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));

-- Owners must not move a venue to someone else.
create or replace function private.keep_venue_owner() returns trigger
language plpgsql set search_path = public, private as $$
begin
  if new.owner_id is distinct from old.owner_id and not is_admin() then
    raise exception 'cannot_change_owner';
  end if;
  return new;
end $$;
revoke execute on function private.keep_venue_owner() from public, anon, authenticated;
create trigger venues_keep_owner before update on venues
  for each row execute function private.keep_venue_owner();

-- ── Busy hours (no names — anyone can see which hours are taken) ──
create function public.venue_busy(vid uuid, from_ts timestamptz, to_ts timestamptz)
returns table (court_id uuid, starts_at timestamptz, ends_at timestamptz)
language sql stable security definer set search_path = public, private as $$
  select b.court_id, b.starts_at, b.ends_at
  from bookings b join courts c on c.id = b.court_id join venues v on v.id = c.venue_id
  where v.id = vid and v.status = 'verified' and b.status <> 'cancelled'
    and b.starts_at < to_ts and b.ends_at > from_ts
    and to_ts - from_ts <= interval '15 days';
$$;
revoke execute on function public.venue_busy(uuid, timestamptz, timestamptz) from public;
grant execute on function public.venue_busy(uuid, timestamptz, timestamptz) to anon, authenticated;

-- ── A player asks for one hour on a court ──
create function public.request_booking(cid uuid, start_at timestamptz, phone text, note text default null)
returns uuid
language plpgsql security definer set search_path = public, private as $$
declare
  me uuid := auth.uid();
  v  venues;
  c  courts;
  local_start timestamp := start_at at time zone 'Asia/Kuwait';
  h  int := extract(hour from local_start);
  new_id uuid;
begin
  if me is null then raise exception 'login_required'; end if;
  select * into c from courts where id = cid;
  if not found then raise exception 'court_not_found'; end if;
  select * into v from venues where id = c.venue_id;
  if v.status <> 'verified' then raise exception 'venue_not_open'; end if;
  if v.owner_id = me then raise exception 'own_venue'; end if;
  if extract(minute from local_start) <> 0 or extract(second from local_start) <> 0 then raise exception 'bad_time'; end if;
  if h < v.open_hour or h + 1 > v.close_hour then raise exception 'outside_hours'; end if;
  if start_at < now() + interval '30 minutes' or start_at > now() + interval '14 days' then raise exception 'bad_time'; end if;
  if phone is null or phone !~ '^\+?[0-9 ]{7,16}$' then raise exception 'bad_phone'; end if;
  if (select count(*) from bookings where booked_by = me and status = 'held' and starts_at > now()) >= 3 then
    raise exception 'too_many_requests';
  end if;
  begin
    insert into bookings (court_id, booked_by, starts_at, ends_at, status, total_kwd, player_phone, player_note)
    values (cid, me, start_at, start_at + interval '1 hour', 'held', c.price_per_hour_kwd, phone, left(note, 300))
    returning id into new_id;
  exception when exclusion_violation then
    raise exception 'slot_taken';
  end;
  return new_id;
end $$;
revoke execute on function public.request_booking(uuid, timestamptz, text, text) from public, anon;
grant execute on function public.request_booking(uuid, timestamptz, text, text) to authenticated;

-- ── The owner confirms or declines a request ──
create function public.respond_booking(bid uuid, accept boolean)
returns void
language plpgsql security definer set search_path = public, private as $$
declare b bookings;
begin
  select bk.* into b from bookings bk join courts c on c.id = bk.court_id join venues v on v.id = c.venue_id
  where bk.id = bid and v.owner_id = auth.uid();
  if not found then raise exception 'not_your_booking'; end if;
  if b.status <> 'held' then raise exception 'already_decided'; end if;
  update bookings set status = case when accept then 'confirmed'::booking_status else 'cancelled'::booking_status end,
                      decided_at = now()
  where id = bid;
end $$;
revoke execute on function public.respond_booking(uuid, boolean) from public, anon;
grant execute on function public.respond_booking(uuid, boolean) to authenticated;

-- ── The player (or the owner) cancels before it starts ──
create function public.cancel_booking(bid uuid)
returns void
language plpgsql security definer set search_path = public, private as $$
declare b bookings;
begin
  select bk.* into b from bookings bk join courts c on c.id = bk.court_id join venues v on v.id = c.venue_id
  where bk.id = bid and (bk.booked_by = auth.uid() or v.owner_id = auth.uid());
  if not found then raise exception 'not_your_booking'; end if;
  if b.status not in ('held', 'confirmed') or b.starts_at <= now() then raise exception 'cannot_cancel'; end if;
  update bookings set status = 'cancelled', decided_at = now() where id = bid;
end $$;
revoke execute on function public.cancel_booking(uuid) from public, anon;
grant execute on function public.cancel_booking(uuid) to authenticated;

-- ── The team approves (or suspends) a venue ──
create function public.review_venue(vid uuid, approve boolean, note text default null)
returns void
language plpgsql security definer set search_path = public, private as $$
declare owner uuid;
begin
  if not private.is_staff() then raise exception 'not_allowed'; end if;
  perform set_config('app.trusted', 'on', true);   -- this transaction only
  update venues set status = case when approve then 'verified'::venue_status else 'suspended'::venue_status end,
                    review_note = left(note, 500)
  where id = vid returning owner_id into owner;
  if owner is null then raise exception 'venue_not_found'; end if;
  if approve then
    update profiles set role = 'venue_owner' where id = owner and role = 'player';
  end if;
end $$;
revoke execute on function public.review_venue(uuid, boolean, text) from public, anon;
grant execute on function public.review_venue(uuid, boolean, text) to authenticated;

-- ── "My bookings" for a player, with the venue's contact details ──
-- (a function, so players see the venue they booked even if it was later suspended)
create function public.my_bookings()
returns table (id uuid, starts_at timestamptz, ends_at timestamptz, status booking_status, total_kwd numeric,
               court_name text, sport sport, venue_id uuid, venue_name_ar text, venue_name_en text,
               venue_phone text, venue_whatsapp text, venue_map_url text)
language sql stable security definer set search_path = public, private as $$
  select b.id, b.starts_at, b.ends_at, b.status, b.total_kwd, c.name, c.sport, v.id, v.name_ar, v.name_en,
         v.phone, v.whatsapp, v.map_url
  from bookings b join courts c on c.id = b.court_id join venues v on v.id = c.venue_id
  where b.booked_by = auth.uid() and b.status <> 'blocked'
  order by b.starts_at desc
  limit 100;
$$;
revoke execute on function public.my_bookings() from public, anon;
grant execute on function public.my_bookings() to authenticated;
