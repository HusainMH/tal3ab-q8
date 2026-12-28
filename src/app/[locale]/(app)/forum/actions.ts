"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getStaffRole } from "@/lib/data/staff";
import { BODY_MAX, REPLY_MAX, TITLE_MAX, forumError, hasBlockedWord, isBoard } from "@/lib/forum";

export type ForumResult = { ok: true; id?: string } | { ok: false; error: string };

const clean = (s: unknown) => String(s ?? "").replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();

async function me() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return { supabase, user: data.user };
}

function refresh(threadId?: string) {
  revalidatePath("/[locale]/forum", "layout");
  if (threadId) revalidatePath(`/[locale]/forum/t/${threadId}`, "page");
}

/** Start a topic (Kuwait 25) or, for staff, open a match room (خنت حيلي). */
export async function createThread(input: { board: string; title: string; body?: string; matchAt?: string }): Promise<ForumResult> {
  const { supabase, user } = await me();
  if (!user) return { ok: false, error: "errLogin" };
  if (!isBoard(input.board)) return { ok: false, error: "errGeneric" };
  const title = clean(input.title).replace(/\s+/g, " ");
  const body = clean(input.body);
  if (title.length < 3 || title.length > TITLE_MAX) return { ok: false, error: "errTitle" };
  if (body.length > BODY_MAX) return { ok: false, error: "errTooLong" };
  if (hasBlockedWord(title) || hasBlockedWord(body)) return { ok: false, error: "errWords" };

  let matchAt: string | null = null;
  if (input.board === "khant") {
    if (!(await getStaffRole())) return { ok: false, error: "errNotAllowed" };
    if (input.matchAt) {
      // The form gives Kuwait local time (UTC+3) as "YYYY-MM-DDTHH:mm".
      const d = new Date(`${input.matchAt}:00+03:00`);
      if (Number.isNaN(d.getTime())) return { ok: false, error: "errGeneric" };
      matchAt = d.toISOString();
    }
  }

  const { data, error } = await supabase
    .from("forum_threads")
    .insert({ board: input.board, title, body: body || null, author_id: user.id, match_at: matchAt })
    .select("id")
    .single<{ id: string }>();
  if (error) {
    console.error("[forum] create:", error.message);
    return { ok: false, error: forumError(error.message) };
  }
  refresh();
  return { ok: true, id: data.id };
}

export async function reply(threadId: string, text: string): Promise<ForumResult> {
  const { supabase, user } = await me();
  if (!user) return { ok: false, error: "errLogin" };
  const body = clean(text);
  if (!body) return { ok: false, error: "errEmpty" };
  if (body.length > REPLY_MAX) return { ok: false, error: "errTooLong" };
  if (hasBlockedWord(body)) return { ok: false, error: "errWords" };
  const { error } = await supabase.from("forum_posts").insert({ thread_id: threadId, author_id: user.id, body });
  if (error) {
    console.error("[forum] reply:", error.message);
    return { ok: false, error: forumError(error.message) };
  }
  refresh(threadId);
  return { ok: true };
}

export async function reportPost(postId: string, threadId: string): Promise<ForumResult> {
  const { supabase, user } = await me();
  if (!user) return { ok: false, error: "errLogin" };
  const { error } = await supabase.from("forum_reports").insert({ post_id: postId, reporter_id: user.id });
  if (error) return { ok: false, error: forumError(error.message) };
  refresh(threadId);
  return { ok: true };
}

export async function deleteOwnPost(postId: string, threadId: string): Promise<ForumResult> {
  const { supabase, user } = await me();
  if (!user) return { ok: false, error: "errLogin" };
  const { error } = await supabase.from("forum_posts").delete().eq("id", postId);
  if (error) return { ok: false, error: forumError(error.message) };
  refresh(threadId);
  return { ok: true };
}

// ── Moderators and admins ──
async function staffOnly() {
  if (!(await getStaffRole())) throw new Error("not_allowed");
  return (await me()).supabase;
}

export async function setThreadStatus(threadId: string, status: "open" | "closed" | "hidden"): Promise<ForumResult> {
  const supabase = await staffOnly();
  const { error } = await supabase.from("forum_threads").update({ status }).eq("id", threadId);
  if (error) return { ok: false, error: forumError(error.message) };
  refresh(threadId);
  return { ok: true };
}

export async function setPinned(threadId: string, pinned: boolean): Promise<ForumResult> {
  const supabase = await staffOnly();
  const { error } = await supabase.from("forum_threads").update({ pinned }).eq("id", threadId);
  if (error) return { ok: false, error: forumError(error.message) };
  refresh(threadId);
  return { ok: true };
}

export async function deleteThread(threadId: string): Promise<ForumResult> {
  const supabase = await staffOnly();
  const { error } = await supabase.from("forum_threads").delete().eq("id", threadId);
  if (error) return { ok: false, error: forumError(error.message) };
  refresh();
  return { ok: true };
}

export async function setPostHidden(postId: string, threadId: string, hidden: boolean): Promise<ForumResult> {
  const supabase = await staffOnly();
  // Restoring also clears the report count, so it leaves the moderators' queue.
  const { error } = await supabase
    .from("forum_posts")
    .update(hidden ? { hidden } : { hidden, report_count: 0 })
    .eq("id", postId);
  if (error) return { ok: false, error: forumError(error.message) };
  refresh(threadId);
  revalidatePath("/[locale]/admin/forum", "page");
  return { ok: true };
}

export async function staffDeletePost(postId: string, threadId: string): Promise<ForumResult> {
  const supabase = await staffOnly();
  const { error } = await supabase.from("forum_posts").delete().eq("id", postId);
  if (error) return { ok: false, error: forumError(error.message) };
  refresh(threadId);
  revalidatePath("/[locale]/admin/forum", "page");
  return { ok: true };
}

/** Stop someone writing for a number of days (0 = lift the ban). */
export async function banUser(userId: string, days: number, reason?: string): Promise<ForumResult> {
  const supabase = await staffOnly();
  const { data: auth } = await supabase.auth.getUser();
  if (userId === auth.user?.id) return { ok: false, error: "errNotAllowed" };
  const { error } =
    days <= 0
      ? await supabase.from("forum_bans").delete().eq("user_id", userId)
      : await supabase.from("forum_bans").upsert({
          user_id: userId,
          until: new Date(Date.now() + Math.min(days, 3650) * 86_400_000).toISOString(),
          reason: reason?.slice(0, 300) || null,
          created_by: auth.user?.id,
        });
  if (error) return { ok: false, error: forumError(error.message) };
  revalidatePath("/[locale]/admin/forum", "page");
  return { ok: true };
}
