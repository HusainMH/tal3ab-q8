-- ════════════════════════════ Forum ════════════════════════════
-- Two boards:
--   kuwait25 — general sports talk and questions; any logged-in person starts a topic.
--   khant    — "خنت حيلي" match rooms; only staff open a room, everyone posts while it is
--              open, staff close it a day or two after the match.
-- Safety: login to write, report button (3 reports hide a post), staff hide/close/ban,
-- a short slow-down between posts, and the author's display name copied at write time
-- (so the public never needs to read the profiles table).

create table forum_threads (
  id            uuid primary key default gen_random_uuid(),
  board         text not null check (board in ('kuwait25', 'khant')),
  title         text not null check (char_length(btrim(title)) between 3 and 120),
  body          text check (char_length(body) <= 2000),
  author_id     uuid references profiles(id) on delete set null,
  author_name   text not null default '',
  status        text not null default 'open' check (status in ('open', 'closed', 'hidden')),
  pinned        boolean not null default false,
  match_at      timestamptz,                                    -- khant: kick-off time
  post_count    int not null default 0,
  last_post_at  timestamptz not null default now(),
  created_at    timestamptz not null default now()
);
create index forum_threads_board_idx on forum_threads (board, status, pinned desc, last_post_at desc);

create table forum_posts (
  id            uuid primary key default gen_random_uuid(),
  thread_id     uuid not null references forum_threads(id) on delete cascade,
  author_id     uuid references profiles(id) on delete set null,
  author_name   text not null default '',
  body          text not null check (char_length(btrim(body)) between 1 and 1000),
  hidden        boolean not null default false,
  report_count  int not null default 0,
  created_at    timestamptz not null default now()
);
create index forum_posts_thread_idx on forum_posts (thread_id, created_at);
create index forum_posts_author_idx on forum_posts (author_id, created_at desc);
create index forum_posts_reported_idx on forum_posts (report_count) where report_count > 0;

create table forum_reports (
  post_id      uuid not null references forum_posts(id) on delete cascade,
  reporter_id  uuid not null references profiles(id) on delete cascade,
  created_at   timestamptz not null default now(),
  primary key (post_id, reporter_id)
);

create table forum_bans (
  user_id     uuid primary key references profiles(id) on delete cascade,
  until       timestamptz not null,
  reason      text check (char_length(reason) <= 300),
  created_by  uuid references profiles(id) on delete set null,
  created_at  timestamptz not null default now()
);

-- ── Helpers ──
create function private.forum_name(uid uuid) returns text
language sql stable security definer set search_path = public as $$
  select coalesce(
    nullif(case when p.show_first_name_only then split_part(btrim(p.full_name), ' ', 1) else btrim(p.full_name) end, ''),
    'لاعب'
  )
  from profiles p where p.id = uid
$$;

create function private.forum_banned(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from forum_bans b where b.user_id = uid and b.until > now())
$$;
revoke execute on function private.forum_name(uuid), private.forum_banned(uuid) from public, anon, authenticated;

-- ── New topic: name stamped, counters reset; only staff open match rooms or set status/pins ──
create function private.guard_thread_insert() returns trigger
language plpgsql security definer set search_path = public as $$
declare staff boolean := private.is_staff();
begin
  if auth.uid() is null or new.author_id is distinct from auth.uid() then raise exception 'not_allowed'; end if;
  if private.forum_banned(auth.uid()) then raise exception 'banned'; end if;
  if new.board = 'khant' and not staff then raise exception 'not_allowed'; end if;
  if not staff then
    new.status := 'open';
    new.pinned := false;
    if (select count(*) from forum_threads where author_id = auth.uid() and created_at > now() - interval '1 hour') >= 5 then
      raise exception 'slow_down';
    end if;
  end if;
  new.author_name := private.forum_name(auth.uid());
  new.post_count := 0;
  new.last_post_at := now();
  new.created_at := now();
  return new;
end $$;

-- ── New reply: thread must be open, not banned, not too fast; name stamped ──
create function private.guard_post_insert() returns trigger
language plpgsql security definer set search_path = public as $$
declare t forum_threads%rowtype;
begin
  if auth.uid() is null or new.author_id is distinct from auth.uid() then raise exception 'not_allowed'; end if;
  if private.forum_banned(auth.uid()) then raise exception 'banned'; end if;
  select * into t from forum_threads where id = new.thread_id;
  if not found or t.status <> 'open' then raise exception 'thread_closed'; end if;
  if not private.is_staff() and exists (
    select 1 from forum_posts where author_id = auth.uid() and created_at > now() - interval '5 seconds'
  ) then raise exception 'slow_down'; end if;
  new.author_name := private.forum_name(auth.uid());
  new.hidden := false;
  new.report_count := 0;
  new.created_at := now();
  return new;
end $$;

create function private.after_post_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update forum_threads set post_count = post_count + 1, last_post_at = now() where id = new.thread_id;
  return null;
end $$;

-- ── A report: count it; three different people hide the post until staff look ──
create function private.after_report_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update forum_posts
     set report_count = report_count + 1,
         hidden = hidden or report_count + 1 >= 3
   where id = new.post_id;
  return null;
end $$;

revoke execute on function private.guard_thread_insert(), private.guard_post_insert(),
  private.after_post_insert(), private.after_report_insert() from public, anon, authenticated;

create trigger forum_threads_guard before insert on forum_threads
  for each row execute function private.guard_thread_insert();
create trigger forum_posts_guard before insert on forum_posts
  for each row execute function private.guard_post_insert();
create trigger forum_posts_count after insert on forum_posts
  for each row execute function private.after_post_insert();
create trigger forum_reports_count after insert on forum_reports
  for each row execute function private.after_report_insert();

-- ── Who can do what ──
alter table forum_threads enable row level security;
alter table forum_posts   enable row level security;
alter table forum_reports enable row level security;
alter table forum_bans    enable row level security;

create policy "anyone reads visible topics" on forum_threads for select to anon, authenticated
  using (status <> 'hidden' or (select private.is_staff()));
create policy "logged in start topics" on forum_threads for insert to authenticated
  with check (author_id = (select auth.uid()));
create policy "staff manage topics" on forum_threads for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "staff delete topics" on forum_threads for delete to authenticated
  using ((select private.is_staff()));

create policy "anyone reads visible posts" on forum_posts for select to anon, authenticated
  using (
    (not hidden and exists (select 1 from forum_threads t where t.id = thread_id and t.status <> 'hidden'))
    or (select private.is_staff())
  );
create policy "logged in reply" on forum_posts for insert to authenticated
  with check (author_id = (select auth.uid()));
create policy "staff hide posts" on forum_posts for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "author or staff delete posts" on forum_posts for delete to authenticated
  using (author_id = (select auth.uid()) or (select private.is_staff()));

create policy "report a post once" on forum_reports for insert to authenticated
  with check (reporter_id = (select auth.uid()));
create policy "see own reports or staff" on forum_reports for select to authenticated
  using (reporter_id = (select auth.uid()) or (select private.is_staff()));

create policy "staff manage bans" on forum_bans for all to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "people see own ban" on forum_bans for select to authenticated
  using (user_id = (select auth.uid()));
