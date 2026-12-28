// ─────────────────────────────────────────────────────────────────────
// "npm run db:check" — proves the database works WITHOUT a Supabase account.
// It spins up a tiny Postgres inside Node (PGlite), fakes Supabase's login
// bits, runs every migration + seed, then plays out real situations to check
// the bouncers (RLS) and the rules actually stop bad things.
// ─────────────────────────────────────────────────────────────────────
import { PGlite } from "@electric-sql/pglite";
import { btree_gist } from "@electric-sql/pglite/contrib/btree_gist";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const db = new PGlite({ extensions: { btree_gist } });

// Fake the small parts of Supabase that our SQL relies on.
await db.exec(`
  create role anon nologin;
  create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  alter table storage.objects enable row level security;
  create function storage.foldername(name text) returns text[] language sql immutable as
    $$ select (string_to_array(name, chr(47)))[1:array_length(string_to_array(name, chr(47)), 1) - 1] $$;
  grant usage on schema storage to anon, authenticated;
  grant all on storage.objects to anon, authenticated;
`);

// Like Supabase: anything created in "public" is reachable by anon/authenticated
// unless a migration takes it away again (that's what we want to test).
await db.exec(`
  grant usage on schema public to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on sequences to anon, authenticated;
  alter default privileges in schema public grant execute on functions to anon, authenticated;
`);

const dir = join(root, "supabase", "migrations");
for (const f of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
  await db.exec(readFileSync(join(dir, f), "utf8"));
  console.log(`✔ migration ${f}`);
}
await db.exec(readFileSync(join(root, "supabase", "seed.sql"), "utf8"));
console.log("✔ seed.sql");
await db.exec(readFileSync(join(root, "supabase", "directory-data.sql"), "utf8"));
await db.exec(readFileSync(join(root, "supabase", "directory-data.sql"), "utf8")); // twice: must be safe to re-run
{
  const r = await db.query(`select count(*) filter (where not is_sample and status = 'published')::int as real,
                                   count(*) filter (where is_sample and status = 'published')::int as samples,
                                   count(*) filter (where not is_sample and area_id is null)::int as no_area from listings`);
  console.log(`✔ directory-data.sql (${r.rows[0].real} real listings, ${r.rows[0].samples} samples showing, ${r.rows[0].no_area} without area)`);
}

// ── Test people ──
const ids = {
  fahad: "00000000-0000-0000-0000-000000000001",
  noura: "00000000-0000-0000-0000-000000000002",
  ahmed: "00000000-0000-0000-0000-000000000003",
  sara: "00000000-0000-0000-0000-000000000004",
  owner: "00000000-0000-0000-0000-000000000005",
};
for (const id of Object.values(ids)) await db.query(`insert into auth.users (id) values ($1)`, [id]);
await db.exec(`
  update profiles set gender = 'male'   where id in ('${ids.fahad}', '${ids.ahmed}', '${ids.owner}');
  update profiles set gender = 'female' where id in ('${ids.noura}', '${ids.sara}');
  insert into sport_levels values ('${ids.noura}', 'padel', 3), ('${ids.sara}', 'padel', 6), ('${ids.ahmed}', 'padel', 3);
`);

// Act as a logged-in person (like Supabase does with a login token).
async function as(who, sql, params = []) {
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${ids[who]}', false);`);
  try {
    return await db.query(sql, params);
  } finally {
    await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false);`);
  }
}

let passed = 0, failed = 0;
async function expectOk(name, fn) {
  try { await fn(); console.log(`  ✔ ${name}`); passed++; }
  catch (e) { console.log(`  ✘ ${name}\n      ${e.message}`); failed++; }
}
async function expectFail(name, fn, match) {
  try { await fn(); console.log(`  ✘ ${name} (it was allowed!)`); failed++; }
  catch (e) {
    if (match && !e.message.includes(match)) { console.log(`  ✘ ${name}: wrong error ${e.message}`); failed++; }
    else { console.log(`  ✔ ${name}`); passed++; }
  }
}

const tonight = "now() + interval '3 hours'";
const later = "now() + interval '4 hours'";

console.log("\nProfiles");
await expectOk("new login automatically gets a profile", async () => {
  const r = await db.query(`select count(*)::int n from profiles`);
  if (r.rows[0].n !== 5) throw new Error(`expected 5 profiles, got ${r.rows[0].n}`);
});
await expectFail("a player cannot make themselves admin", () =>
  as("fahad", `update profiles set role = 'admin' where id = auth.uid()`), "only_admin");
await expectOk("Kuwaiti areas loaded (20 from seed + 12 for clubs)", async () => {
  const r = await db.query(`select count(*)::int n from areas`);
  if (r.rows[0].n !== 32) throw new Error(`got ${r.rows[0].n}`);
});

console.log("\nFootball — complete your team (F1–F4)");
const { rows: [fm] } = await as("fahad",
  `insert into matches (organiser_id, sport, title, starts_at, ends_at, players_per_side, total_spots, price_per_player_kwd)
   values (auth.uid(), 'football', '5x5 Salmiya', ${tonight}, ${later}, 5, 3, 2) returning id`);
await expectOk("Ahmed joins instantly", async () => {
  const r = await as("ahmed", `select join_match($1) s`, [fm.id]);
  if (r.rows[0].s !== "joined") throw new Error(r.rows[0].s);
});
await expectOk("match becomes full (organiser + Ahmed + 1 spot left → Noura fills it)", async () => {
  const r = await as("noura", `select join_match($1) s`, [fm.id]);
  if (r.rows[0].s !== "joined") throw new Error(r.rows[0].s);
  const m = await db.query(`select status from matches where id = $1`, [fm.id]);
  if (m.rows[0].status !== "full") throw new Error(m.rows[0].status);
});
await expectOk("Sara goes on the waiting list", async () => {
  const r = await as("sara", `select join_match($1) s`, [fm.id]);
  if (r.rows[0].s !== "waitlist") throw new Error(r.rows[0].s);
});
await expectFail("cannot join twice", () => as("ahmed", `select join_match($1)`, [fm.id]), "already_joined");
await expectOk("Ahmed leaves → Sara (first on the list) is offered the spot", async () => {
  await as("ahmed", `select leave_match($1)`, [fm.id]);
  const r = await db.query(`select status from match_players where match_id = $1 and user_id = $2`, [fm.id, ids.sara]);
  if (r.rows[0].status !== "offered") throw new Error(r.rows[0].status);
});
await expectOk("home feed counts the spots taken", async () => {
  const r = await as("ahmed", `select spots_taken, total_spots from match_feed where id = $1`, [fm.id]);
  if (r.rows.length && r.rows[0].spots_taken !== 3) throw new Error(JSON.stringify(r.rows[0]));
});

console.log("\nPadel & women-only (PD2, W1)");
const { rows: [pm] } = await as("noura",
  `insert into matches (organiser_id, sport, title, starts_at, ends_at, players_per_side, total_spots, price_per_player_kwd, level_min, level_max, women_only)
   values (auth.uid(), 'padel', 'Open padel Mishref', ${tonight}, ${later}, 2, 4, 4.5, 3, 4, true) returning id`);
await expectFail("a man cannot join a women-only match", () => as("ahmed", `select join_match($1)`, [pm.id]), "women_only");
await expectFail("level 6 player cannot join a level 3–4 match", () => as("sara", `select join_match($1)`, [pm.id]), "level_out_of_range");
await expectFail("a man cannot create a women-only match", () =>
  as("fahad", `insert into matches (organiser_id, sport, title, starts_at, ends_at, total_spots, women_only)
               values (auth.uid(), 'padel', 'x', ${tonight}, ${later}, 4, true)`));

console.log("\nBlocking (S3)");
await expectOk("Noura blocks Fahad", () => as("noura", `insert into blocks values (auth.uid(), $1)`, [ids.fahad]));
await expectFail("Fahad can no longer join Noura's matches", () => as("fahad", `select join_match($1)`, [pm.id]));

console.log("\nVenues & no double booking (V1, V2)");
const { rows: [v] } = await as("owner",
  `insert into venues (owner_id, name_en, name_ar) values (auth.uid(), 'Padel Club', 'نادي البادل') returning id`);
await expectFail("owner cannot self-verify their licence", () =>
  as("owner", `update venues set status = 'verified' where id = $1`, [v.id]), "only_admin");
await expectOk("unverified venue is hidden from players", async () => {
  const r = await as("ahmed", `select id from venues where id = $1`, [v.id]);
  if (r.rows.length) throw new Error("visible!");
});
const { rows: [c] } = await as("owner",
  `insert into courts (venue_id, sport, name, price_per_hour_kwd) values ($1, 'padel', 'Court 1', 12) returning id`, [v.id]);
await db.query(`insert into bookings (court_id, booked_by, starts_at, ends_at, status)
                values ($1, $2, ${tonight}, ${later}, 'confirmed')`, [c.id, ids.ahmed]);
await expectFail("the same court can't be booked twice at the same time", () =>
  db.query(`insert into bookings (court_id, booked_by, starts_at, ends_at, status)
            values ($1, $2, now() + interval '3.5 hours', now() + interval '5 hours', 'confirmed')`, [c.id, ids.sara]));
await expectOk("a cancelled booking frees the slot", async () => {
  await db.query(`update bookings set status = 'cancelled' where court_id = $1`, [c.id]);
  await db.query(`insert into bookings (court_id, booked_by, starts_at, ends_at, status)
                  values ($1, $2, ${tonight}, ${later}, 'confirmed')`, [c.id, ids.sara]);
});

console.log("\nMoney & chat (PY, C1)");
await expectFail("a player cannot write a fake 'paid' payment", () =>
  as("ahmed", `insert into payments (user_id, amount_kwd, status) values (auth.uid(), 2, 'paid')`));
await expectOk("match members can chat", () =>
  as("fahad", `insert into messages (match_id, sender_id, body) values ($1, auth.uid(), 'يلا نلعب')`, [fm.id]));
await expectFail("someone who blocked the organiser can't see that match's chat", () =>
  as("noura", `insert into messages (match_id, sender_id, body) values ($1, auth.uid(), 'hi')`, [fm.id]));
await expectFail("strangers cannot post in the match chat", () =>
  as("ahmed", `insert into messages (match_id, sender_id, body) values ($1, auth.uid(), 'hi')`, [fm.id]));
await expectOk("strangers cannot read the match chat", async () => {
  const r = await as("ahmed", `select * from messages where match_id = $1`, [fm.id]);
  if (r.rows.length) throw new Error("could read!");
});

console.log("\nLocked doors (security check fixes)");
async function asAnon(sql, params = []) {
  await db.exec(`set role anon;`);
  try { return await db.query(sql, params); } finally { await db.exec(`reset role;`); }
}
await expectFail("logged-out visitors can't call join_match", () =>
  asAnon(`select join_match($1)`, [fm.id]), "permission denied");
await expectOk("private helpers are not in the public API folder", async () => {
  const r = await db.query(`select proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and proname in ('is_female','is_blocked_between','is_match_member','can_see_match','handle_new_user','protect_admin_fields')`);
  if (r.rows.length) throw new Error("still public: " + r.rows.map((x) => x.proname).join(", "));
});
await expectOk("logged-out visitors can still browse public matches", async () => {
  const r = await asAnon(`select id from matches where id = $1`, [fm.id]);
  if (!r.rows.length) throw new Error("match hidden from visitors");
});

console.log("\nDirectory (Phase 1)");
await db.exec(`update profiles set role = 'moderator' where id = '${ids.owner}';`); // owner acts as a moderator here
const listingSql = `insert into listings (slug, category, name_ar, name_en, status)
                    values ($1, 'academy', 'أكاديمية تجربة', 'Test Academy', $2)`;
await expectOk("guests (logged out) can see published sample listings", async () => {
  const r = await asAnon(`select slug from listings where status = 'published'`);
  if (r.rows.length < 5) throw new Error(`only ${r.rows.length} listings visible`);
});
await expectFail("guests cannot add a listing", () => asAnon(listingSql, ["guest-try", "published"]));
await expectFail("a normal player cannot add a listing", () => as("ahmed", listingSql, ["player-try", "published"]));
await expectOk("a moderator can add a draft listing", () => as("owner", listingSql, ["mod-draft", "draft"]));
await expectOk("drafts are hidden from guests", async () => {
  const r = await asAnon(`select 1 from listings where slug = 'mod-draft'`);
  if (r.rows.length) throw new Error("draft visible!");
});
await expectOk("a moderator can publish it", async () => {
  const r = await as("owner", `update listings set status = 'published' where slug = 'mod-draft' returning updated_at > created_at as touched`);
  if (!r.rows.length) throw new Error("no row updated");
});
await expectFail("a normal player cannot edit a listing", async () => {
  const r = await as("ahmed", `update listings set name_en = 'Hacked' where slug = 'mod-draft' returning id`);
  if (!r.rows.length) throw new Error("blocked (0 rows)");
});
await expectFail("a normal player cannot delete a listing", async () => {
  const r = await as("ahmed", `delete from listings where slug = 'mod-draft' returning id`);
  if (!r.rows.length) throw new Error("blocked (0 rows)");
});
await expectOk("a moderator can delete a listing", async () => {
  await as("owner", listingSql, ["mod-delete-me", "draft"]);
  const r = await as("owner", `delete from listings where slug = 'mod-delete-me' returning id`);
  if (!r.rows.length) throw new Error("nothing deleted");
});
await expectFail("a moderator cannot make themselves admin", () =>
  as("owner", `update profiles set role = 'admin' where id = auth.uid()`), "only_admin_can_change_role");
await expectFail("a bad web address is refused", () =>
  as("owner", `insert into listings (slug, category, name_ar, name_en, website) values ('bad-link', 'club', 'نادي', 'Club', 'javascript:alert(1)')`));
await expectOk("guests can see the court-booking links", async () => {
  const r = await asAnon(`select url from booking_links where active`);
  if (!r.rows.length) throw new Error("no booking links");
});

console.log("\nCourt booking through TAL3AB");
// Tomorrow 6 PM / 7 PM Kuwait time (venues open 4 PM – midnight by default)
const at = (h) => `(date_trunc('day', now() at time zone 'Asia/Kuwait') + interval '1 day ${h} hours') at time zone 'Asia/Kuwait'`;
let venueId, courtId, bookingId;
await expectOk("a court owner can register a venue and courts (starts pending)", async () => {
  const v = await as("fahad", `insert into venues (owner_id, name_en, name_ar, phone) values (auth.uid(), 'Fahad Arena', 'ملعب فهد', '+965 5555 1234') returning id, status`);
  venueId = v.rows[0].id;
  if (v.rows[0].status !== "pending") throw new Error("not pending");
  const c = await as("fahad", `insert into courts (venue_id, sport, name, price_per_hour_kwd) values ($1, 'football', 'Pitch A', 20) returning id`, [venueId]);
  courtId = c.rows[0].id;
});
await expectFail("nobody can book a venue that isn't approved yet", () =>
  as("ahmed", `select request_booking($1, ${at(18)}, '+965 6000 0000')`, [courtId]), "venue_not_open");
await expectFail("a normal player cannot approve a venue", () =>
  as("ahmed", `select review_venue($1, true)`, [venueId]), "not_allowed");
await expectOk("a moderator approves it → owner becomes a court owner", async () => {
  await as("owner", `select review_venue($1, true)`, [venueId]);
  const r = await db.query(`select v.status, p.role from venues v join profiles p on p.id = v.owner_id where v.id = $1`, [venueId]);
  if (r.rows[0].status !== "verified" || r.rows[0].role !== "venue_owner") throw new Error(JSON.stringify(r.rows[0]));
});
await expectOk("guests can see the approved venue and its courts", async () => {
  const r = await asAnon(`select c.id from courts c join venues v on v.id = c.venue_id where v.id = $1`, [venueId]);
  if (!r.rows.length) throw new Error("hidden");
});
await expectFail("guests cannot book without logging in", () =>
  asAnon(`select request_booking($1, ${at(18)}, '+965 6000 0000')`, [courtId]));
await expectOk("a player sends a booking request for tomorrow 6 PM", async () => {
  const r = await as("ahmed", `select request_booking($1, ${at(18)}, '+965 6000 0000', 'فريق أحمد') as id`, [courtId]);
  bookingId = r.rows[0].id;
});
await expectFail("someone else cannot book the same hour", () =>
  as("noura", `select request_booking($1, ${at(18)}, '+965 6000 1111')`, [courtId]), "slot_taken");
await expectOk("but the next hour is fine", () =>
  as("noura", `select request_booking($1, ${at(19)}, '+965 6000 1111')`, [courtId]));
await expectFail("bookings must start on the hour", () =>
  as("noura", `select request_booking($1, ${at(20)} + interval '30 minutes', '+965 6000 1111')`, [courtId]), "bad_time");
await expectFail("bookings outside opening hours are refused", () =>
  as("noura", `select request_booking($1, ${at(9)}, '+965 6000 1111')`, [courtId]), "outside_hours");
await expectFail("a phone number is required", () =>
  as("noura", `select request_booking($1, ${at(21)}, 'abc')`, [courtId]), "bad_phone");
await expectOk("guests see the hour is taken, without names", async () => {
  const r = await asAnon(`select * from venue_busy($1, now(), now() + interval '3 days')`, [venueId]);
  if (r.rows.length !== 2) throw new Error(`got ${r.rows.length}`);
  if ("booked_by" in r.rows[0]) throw new Error("leaks who booked");
});
await expectFail("another player cannot read someone's booking details", async () => {
  const r = await as("sara", `select player_phone from bookings where id = $1`, [bookingId]);
  if (!r.rows.length) throw new Error("hidden (good)");
});
await expectOk("the owner sees the request with the player's phone", async () => {
  const r = await as("fahad", `select player_phone from bookings where id = $1`, [bookingId]);
  if (r.rows[0]?.player_phone !== "+965 6000 0000") throw new Error("owner can't see it");
});
await expectFail("a different player cannot confirm it", () =>
  as("sara", `select respond_booking($1, true)`, [bookingId]), "not_your_booking");
await expectOk("the owner confirms it", async () => {
  await as("fahad", `select respond_booking($1, true)`, [bookingId]);
  const r = await db.query(`select status from bookings where id = $1`, [bookingId]);
  if (r.rows[0].status !== "confirmed") throw new Error(r.rows[0].status);
});
await expectOk("the player sees it in 'my bookings' with the venue phone", async () => {
  const r = await as("ahmed", `select status, venue_phone from my_bookings()`);
  if (r.rows[0]?.status !== "confirmed" || !r.rows[0].venue_phone) throw new Error(JSON.stringify(r.rows));
});
await expectFail("an owner cannot book their own venue", () =>
  as("fahad", `select request_booking($1, ${at(22)}, '+965 6000 2222')`, [courtId]), "own_venue");
await expectFail("an owner cannot give their venue to someone else", () =>
  as("fahad", `update venues set owner_id = $2 where id = $1`, [venueId, ids.sara]), "cannot_change_owner");
await expectOk("the player can cancel before it starts, and the hour frees up", async () => {
  await as("ahmed", `select cancel_booking($1)`, [bookingId]);
  await as("sara", `select request_booking($1, ${at(18)}, '+965 6000 3333')`, [courtId]);
});
await expectOk("a moderator can suspend a venue → no new bookings", async () => {
  await as("owner", `select review_venue($1, false, 'licence expired')`, [venueId]);
  try {
    await as("ahmed", `select request_booking($1, ${at(23)}, '+965 6000 0000')`, [courtId]);
  } catch (e) {
    if (e.message.includes("venue_not_open")) return;
    throw e;
  }
  throw new Error("still bookable");
});

await expectFail("a suspended owner cannot re-open their own venue", () =>
  as("fahad", `update venues set status = 'verified' where id = $1`, [venueId]), "only_admin");

console.log("\nAds");
let adId;
await expectOk("a logged-in person can send an ad; it starts as pending", async () => {
  const r = await as("ahmed", `insert into ads (advertiser_id, title, contact_phone, status, starts_at, ends_at)
    values (auth.uid(), 'Summer camp', '+965 5000 1111', 'active', now(), now() + interval '30 days') returning id, status, starts_at`);
  adId = r.rows[0].id;
  if (r.rows[0].status !== "pending" || r.rows[0].starts_at !== null) throw new Error("turned itself on: " + JSON.stringify(r.rows[0]));
});
await expectFail("nobody can send an ad in someone else's name", () =>
  as("sara", `insert into ads (advertiser_id, title, contact_phone) values ($1, 'Fake', '99999999')`, [ids.ahmed]));
await expectFail("logged-out visitors cannot send ads", () =>
  asAnon(`insert into ads (title, contact_phone) values ('Spam', '99999999')`));
await expectFail("the advertiser cannot switch their own ad on", () =>
  as("ahmed", `update ads set status = 'active', starts_at = now(), ends_at = now() + interval '1 year' where id = $1 returning id`, [adId])
    .then((r) => { if (!r.rows.length) throw new Error("blocked"); }));
await expectOk("a pending ad is not shown to the public", async () => {
  const r = await asAnon(`select * from active_ads('home')`);
  if (r.rows.length) throw new Error("shown!");
});
await expectOk("other people cannot see the ad or its phone number", async () => {
  const r = await as("sara", `select * from ads where id = $1`, [adId]);
  if (r.rows.length) throw new Error("visible");
});
await expectOk("staff switch it on for a month → shown without the phone number", async () => {
  await as("owner", `update ads set status = 'active', starts_at = now(), ends_at = now() + interval '1 month' where id = $1`, [adId]);
  const r = await asAnon(`select * from active_ads('directory')`);
  if (r.rows.length !== 1) throw new Error("not shown");
  if ("contact_phone" in r.rows[0]) throw new Error("phone leaked");
});
await expectOk("an expired ad disappears by itself", async () => {
  await db.query(`update ads set starts_at = now() - interval '2 months', ends_at = now() - interval '1 day' where id = $1`, [adId]);
  const r = await asAnon(`select * from active_ads('home')`);
  if (r.rows.length) throw new Error("still shown");
});
await expectFail("an advertiser can have at most 3 waiting ads", async () => {
  for (let i = 0; i < 4; i++)
    await as("noura", `insert into ads (advertiser_id, title, contact_phone) values (auth.uid(), 'Ad ' || $1, '50001111')`, [i]);
}, "too_many_pending");
await expectOk("people upload pictures only into their own folder", async () => {
  await as("ahmed", `insert into storage.objects (bucket_id, name) values ('ads', $1)`, [ids.ahmed + "/pic.jpg"]);
  try { await as("ahmed", `insert into storage.objects (bucket_id, name) values ('ads', $1)`, [ids.sara + "/pic.jpg"]); }
  catch { return; }
  throw new Error("uploaded into someone else's folder");
});


console.log("\nForum");
await db.exec(`update profiles set full_name = 'Ahmed Al-Ali' where id = '${ids.ahmed}';
  update profiles set full_name = 'Sara Q', show_first_name_only = true where id = '${ids.sara}';`);
let topicId, roomId, postId;
await expectOk("a logged-in person starts a Kuwait 25 topic; name is stamped and pins ignored", async () => {
  const r = await as("ahmed", `insert into forum_threads (board, title, author_id, pinned, status, author_name)
    values ('kuwait25', 'Best padel in Salmiya?', auth.uid(), true, 'closed', 'Admin') returning id, pinned, status, author_name`);
  topicId = r.rows[0].id;
  const t = r.rows[0];
  if (t.pinned || t.status !== "open" || t.author_name !== "Ahmed Al-Ali") throw new Error(JSON.stringify(t));
});
await expectFail("normal people cannot open a Khant Heli match room", () =>
  as("ahmed", `insert into forum_threads (board, title, author_id) values ('khant', 'Kuwait vs KSA', auth.uid())`), "not_allowed");
await expectOk("a moderator opens a match room", async () => {
  const r = await as("owner", `insert into forum_threads (board, title, author_id, match_at) values ('khant', 'Kuwait vs KSA', auth.uid(), now()) returning id`);
  roomId = r.rows[0].id;
});
await expectFail("logged-out visitors cannot post", () =>
  asAnon(`insert into forum_posts (thread_id, body) values ($1, 'hi')`, [roomId]));
await expectOk("a reply counts on the room; first-name-only is respected", async () => {
  const r = await as("sara", `insert into forum_posts (thread_id, author_id, body) values ($1, auth.uid(), 'We win 3-0') returning id, author_name`, [roomId]);
  postId = r.rows[0].id;
  if (r.rows[0].author_name !== "Sara") throw new Error(r.rows[0].author_name);
  const c = await db.query(`select post_count from forum_threads where id = $1`, [roomId]);
  if (c.rows[0].post_count !== 1) throw new Error("count " + c.rows[0].post_count);
});
await expectFail("posting twice within 5 seconds is slowed down", () =>
  as("sara", `insert into forum_posts (thread_id, author_id, body) values ($1, auth.uid(), 'again')`, [roomId]), "slow_down");
await expectFail("nobody posts in someone else's name", () =>
  as("ahmed", `insert into forum_posts (thread_id, author_id, body) values ($1, $2, 'fake')`, [roomId, ids.sara]));
await expectOk("logged-out visitors can read the room", async () => {
  const r = await asAnon(`select body from forum_posts where thread_id = $1`, [roomId]);
  if (r.rows.length !== 1) throw new Error("not visible");
});
await expectFail("a normal person cannot hide someone's post", () =>
  as("ahmed", `update forum_posts set hidden = true where id = $1 returning id`, [postId])
    .then((r) => { if (!r.rows.length) throw new Error("blocked"); }));
await expectOk("three reports from different people hide the post", async () => {
  for (const who of ["ahmed", "noura", "fahad"]) await as(who, `insert into forum_reports (post_id, reporter_id) values ($1, auth.uid())`, [postId]);
  const r = await asAnon(`select id from forum_posts where id = $1`, [postId]);
  if (r.rows.length) throw new Error("still visible");
});
await expectFail("the same person cannot report twice", () =>
  as("ahmed", `insert into forum_reports (post_id, reporter_id) values ($1, auth.uid())`, [postId]));
await expectOk("staff still see the hidden post and can restore it", async () => {
  await as("owner", `update forum_posts set hidden = false where id = $1`, [postId]);
  const r = await asAnon(`select id from forum_posts where id = $1`, [postId]);
  if (!r.rows.length) throw new Error("not restored");
});
await expectFail("after the moderator closes the room, nobody can post", async () => {
  await as("owner", `update forum_threads set status = 'closed' where id = $1`, [roomId]);
  await as("ahmed", `insert into forum_posts (thread_id, author_id, body) values ($1, auth.uid(), 'late')`, [roomId]);
}, "thread_closed");
await expectFail("a banned person cannot post", async () => {
  await as("owner", `insert into forum_bans (user_id, until, created_by) values ($1, now() + interval '7 days', auth.uid())`, [ids.noura]);
  await as("noura", `insert into forum_posts (thread_id, author_id, body) values ($1, auth.uid(), 'hello')`, [topicId]);
}, "banned");
await expectFail("people cannot lift their own ban", () =>
  as("noura", `delete from forum_bans where user_id = auth.uid() returning user_id`)
    .then((r) => { if (!r.rows.length) throw new Error("blocked"); }));

console.log(`\n${failed === 0 ? "✅" : "❌"} ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
