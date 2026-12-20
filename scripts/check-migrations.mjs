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
await expectOk("seed loaded 20 Kuwaiti areas", async () => {
  const r = await db.query(`select count(*)::int n from areas`);
  if (r.rows[0].n !== 20) throw new Error(`got ${r.rows[0].n}`);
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

console.log(`\n${failed === 0 ? "✅" : "❌"} ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
