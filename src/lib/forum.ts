import { normalizeSearch } from "@/lib/directory";

export const BOARDS = ["khant", "kuwait25"] as const;
export type Board = (typeof BOARDS)[number];
export const isBoard = (s: string): s is Board => (BOARDS as readonly string[]).includes(s);

export type ThreadStatus = "open" | "closed" | "hidden";

export type ThreadRow = {
  id: string;
  board: Board;
  title: string;
  body: string | null;
  author_id: string | null;
  author_name: string;
  status: ThreadStatus;
  pinned: boolean;
  match_at: string | null;
  post_count: number;
  last_post_at: string;
  created_at: string;
};

export type PostRow = {
  id: string;
  thread_id: string;
  author_id: string | null;
  author_name: string;
  body: string;
  hidden: boolean;
  report_count: number;
  created_at: string;
};

export const TITLE_MAX = 120;
export const BODY_MAX = 2000;
export const REPLY_MAX = 1000;

/**
 * Words that are never OK on TAL3AB: insults aimed at people, curses, and
 * sectarian slurs. Banter about a team is fine; this only catches the obvious.
 * Everything else is handled by the report button and the moderators.
 */
const BLOCKED = [
  "كلب", "كلاب", "يا كلب", "حمار", "حمير", "خنزير", "خنازير", "حيوان", "زق", "زقه", "ورع",
  "يلعن", "لعنه", "لعن الله", "تفو", "منيوك", "قحبه", "شرموط", "شرموطه", "عاهره", "كس", "طيز", "زب",
  "خول", "لوطي", "ابن الكلب", "ولد الكلب", "حقير", "واطي", "نجس", "كافر", "رافضي", "روافض", "ناصبي", "نواصب", "مجوس",
  "fuck", "fck", "shit", "bitch", "asshole", "bastard", "dick", "pussy", "whore", "slut",
].map(normalizeSearch);

/** Returns true when the text contains a blocked word (as a whole word). */
export function hasBlockedWord(text: string): boolean {
  const t = ` ${normalizeSearch(text).replace(/[^\p{L}\p{N}]+/gu, " ")} `;
  return BLOCKED.some((w) => t.includes(` ${w} `) || t.includes(` و${w} `) || t.includes(` ال${w} `));
}

/** Short, kind error keys for the forum screens. */
export function forumError(message: string): string {
  if (/banned/.test(message)) return "errBanned";
  if (/thread_closed/.test(message)) return "errClosed";
  if (/slow_down/.test(message)) return "errSlow";
  if (/duplicate key|forum_reports_pkey/.test(message)) return "errReported";
  if (/not_allowed|row-level security/.test(message)) return "errNotAllowed";
  return "errGeneric";
}
