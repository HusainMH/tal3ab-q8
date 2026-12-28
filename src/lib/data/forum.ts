import "server-only";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { Board, PostRow, ThreadRow } from "@/lib/forum";

const THREAD_COLS = "id, board, title, body, author_id, author_name, status, pinned, match_at, post_count, last_post_at, created_at";
const POST_COLS = "id, thread_id, author_id, author_name, body, hidden, report_count, created_at";

/** Topics on a board: pinned first, then open rooms, then most recent activity. */
export async function getThreads(board: Board, limit = 50): Promise<ThreadRow[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("forum_threads")
    .select(THREAD_COLS)
    .eq("board", board)
    .order("pinned", { ascending: false })
    .order("status", { ascending: false }) // 'open' sorts after 'closed' alphabetically → desc puts open first
    .order("last_post_at", { ascending: false })
    .limit(limit);
  if (error) console.error("[forum] threads:", error.message);
  return (data as ThreadRow[] | null) ?? [];
}

export async function getThread(id: string): Promise<ThreadRow | null> {
  if (!isSupabaseConfigured || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("forum_threads").select(THREAD_COLS).eq("id", id).maybeSingle();
  return (data as ThreadRow | null) ?? null;
}

/** Replies, oldest first (staff also get hidden ones, marked). */
export async function getPosts(threadId: string, limit = 300): Promise<PostRow[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("forum_posts")
    .select(POST_COLS)
    .eq("thread_id", threadId)
    .order("created_at", { ascending: true })
    .limit(limit);
  if (error) console.error("[forum] posts:", error.message);
  return (data as PostRow[] | null) ?? [];
}

/** Open "خنت حيلي" rooms, for the home page banner. */
export async function getOpenRooms(limit = 3): Promise<ThreadRow[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("forum_threads")
    .select(THREAD_COLS)
    .eq("board", "khant")
    .eq("status", "open")
    .order("match_at", { ascending: true, nullsFirst: false })
    .limit(limit);
  return (data as ThreadRow[] | null) ?? [];
}

/** For moderators: posts people reported, most reports first. */
export async function getReportedPosts(): Promise<(PostRow & { forum_threads: { title: string } | null })[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("forum_posts")
    .select(`${POST_COLS}, forum_threads(title)`)
    .gt("report_count", 0)
    .order("report_count", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(100);
  return (data as (PostRow & { forum_threads: { title: string } | null })[] | null) ?? [];
}

export async function getActiveBans(): Promise<{ user_id: string; until: string; reason: string | null; name: string }[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("forum_bans")
    .select("user_id, until, reason, profiles!forum_bans_user_id_fkey(full_name)")
    .gt("until", new Date().toISOString())
    .order("until", { ascending: false });
  type Row = { user_id: string; until: string; reason: string | null; profiles: { full_name: string | null } | null };
  return ((data as Row[] | null) ?? []).map((b) => ({ user_id: b.user_id, until: b.until, reason: b.reason, name: b.profiles?.full_name ?? "—" }));
}
