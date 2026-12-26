-- ════════════════════════════ Ads (slider, 20 KD / month) ════════════════════════════
-- Advertisers send an ad (title, picture, link) with their phone number.
-- It waits as 'pending' until the team takes payment by hand and turns it on
-- for a number of months. Only 'active' ads inside their dates are shown.

create type ad_status as enum ('pending', 'active', 'paused', 'rejected');
create type ad_placement as enum ('all', 'home', 'directory');

create table ads (
  id             uuid primary key default gen_random_uuid(),
  advertiser_id  uuid references profiles(id) on delete set null,
  title          text not null check (char_length(title) between 2 and 80),
  body           text check (char_length(body) <= 160),
  image_path     text check (image_path ~ '^[0-9a-f-]{36}/[A-Za-z0-9._-]{1,100}$'),
  link_url       text check (link_url ~ '^https://' and char_length(link_url) <= 500),
  whatsapp       text check (whatsapp ~ '^[0-9]{8,15}$'),
  contact_phone  text not null check (contact_phone ~ '^\+?[0-9 ]{7,16}$'),  -- private: for the team only
  notes          text check (char_length(notes) <= 500),                       -- private
  placement      ad_placement not null default 'all',
  status         ad_status not null default 'pending',
  starts_at      timestamptz,
  ends_at        timestamptz,
  review_note    text check (char_length(review_note) <= 500),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check (status <> 'active' or (starts_at is not null and ends_at > starts_at))
);
create index ads_live_idx on ads (status, ends_at);
create index ads_advertiser_idx on ads (advertiser_id);

create trigger ads_touch before update on ads
  for each row execute function private.touch_updated_at();

-- Non-staff can only send a fresh 'pending' ad for themselves, at most 3 waiting.
create function private.guard_ad_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if private.is_staff() then return new; end if;
  if auth.uid() is null or new.advertiser_id is distinct from auth.uid() then
    raise exception 'not_allowed';
  end if;
  new.status := 'pending';
  new.starts_at := null;
  new.ends_at := null;
  new.review_note := null;
  if (select count(*) from ads where advertiser_id = auth.uid() and status = 'pending') >= 3 then
    raise exception 'too_many_pending';
  end if;
  return new;
end $$;
revoke execute on function private.guard_ad_insert() from public, anon, authenticated;

create trigger ads_guard_insert before insert on ads
  for each row execute function private.guard_ad_insert();

alter table ads enable row level security;

create policy "advertiser reads own ads" on ads for select to authenticated
  using (advertiser_id = auth.uid() or private.is_staff());
create policy "logged in can send an ad" on ads for insert to authenticated
  with check (advertiser_id = auth.uid() or private.is_staff());
create policy "staff edit ads" on ads for update to authenticated
  using (private.is_staff()) with check (private.is_staff());
create policy "staff or pending owner delete ads" on ads for delete to authenticated
  using (private.is_staff() or (advertiser_id = auth.uid() and status = 'pending'));

-- What the public sees: live ads only, without phone numbers or notes.
create function active_ads(place ad_placement)
returns table (id uuid, title text, body text, image_path text, link_url text, whatsapp text)
language sql stable security definer set search_path = public as $$
  select a.id, a.title, a.body, a.image_path, a.link_url, a.whatsapp
  from ads a
  where a.status = 'active'
    and a.starts_at <= now() and a.ends_at > now()
    and (a.placement = 'all' or a.placement = place)
  order by a.starts_at desc
  limit 10
$$;
revoke execute on function active_ads(ad_placement) from public;
grant execute on function active_ads(ad_placement) to anon, authenticated;

-- ── Pictures: public bucket, 2 MB, images only. Each person uploads into their own folder. ──
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ads', 'ads', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "upload own ad pictures" on storage.objects for insert to authenticated
  with check (bucket_id = 'ads' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "delete own ad pictures" on storage.objects for delete to authenticated
  using (bucket_id = 'ads' and ((storage.foldername(name))[1] = auth.uid()::text or private.is_staff()));
