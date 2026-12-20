-- ════════════════════════════════════════════════════════════════════
-- Security clean-up after Supabase's security check (Dec 2026).
--
-- Problem: every function in the "public" folder can be called from the
-- internet (yoursite/rest/v1/rpc/...). Helpers like is_female(id) or
-- is_blocked_between(a, b) would let a stranger ask private questions.
--
-- Fix: move the helpers into a "private" folder. The bouncers (RLS
-- policies) can still use them, but the internet can't call them.
-- ════════════════════════════════════════════════════════════════════

-- 1) Keep extensions out of the public folder.
create schema if not exists extensions;
alter extension btree_gist set schema extensions;

-- 2) Hidden folder for helper functions (Supabase never puts it on the API).
create schema if not exists private;
grant usage on schema private to anon, authenticated;

alter function is_female(uuid)              set schema private;
alter function is_blocked_between(uuid, uuid) set schema private;
alter function is_match_member(uuid)        set schema private;
alter function can_see_match(uuid)          set schema private;
alter function handle_new_user()            set schema private;
alter function protect_admin_fields()       set schema private;

-- Functions find each other through their search_path, so add "private".
alter function private.is_female(uuid)                set search_path = public, private;
alter function private.is_blocked_between(uuid, uuid) set search_path = public, private;
alter function private.is_match_member(uuid)          set search_path = public, private;
alter function private.can_see_match(uuid)            set search_path = public, private;
alter function private.handle_new_user()              set search_path = public, private;
alter function private.protect_admin_fields()         set search_path = public, private;
alter function public.is_admin()                      set search_path = public, private;
alter function public.join_match(uuid)                set search_path = public, private;
alter function public.leave_match(uuid)               set search_path = public, private;

-- Trigger functions are never called by people directly.
revoke execute on function private.handle_new_user()      from public, anon, authenticated;
revoke execute on function private.protect_admin_fields() from public, anon, authenticated;

-- 3) Joining/leaving a match needs a login. (Still public on purpose for
--    logged-in players — that's how the "Join" button works.)
revoke execute on function public.join_match(uuid)  from public, anon;
revoke execute on function public.leave_match(uuid) from public, anon;
grant  execute on function public.join_match(uuid)  to authenticated;
grant  execute on function public.leave_match(uuid) to authenticated;

-- is_admin() stays public: it only answers "am *I* an admin?" (used by
-- the /admin page and by policies that also run for logged-out visitors).
