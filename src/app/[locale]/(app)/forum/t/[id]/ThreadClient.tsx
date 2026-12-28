"use client";

import { useEffect, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { btn, fieldClass } from "@/components/ui";
import { REPLY_MAX, type Board, type ThreadStatus } from "@/lib/forum";
import {
  banUser,
  deleteOwnPost,
  deleteThread,
  reply,
  reportPost,
  setPinned,
  setPostHidden,
  setThreadStatus,
  staffDeletePost,
} from "../../actions";

/** Re-reads the room every few seconds while a match room is open (only when the tab is visible). */
export function LiveRefresh({ seconds }: { seconds: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, seconds * 1000);
    return () => clearInterval(id);
  }, [router, seconds]);
  return null;
}

export function ReplyBox({ threadId, khant }: { threadId: string; khant: boolean }) {
  const t = useTranslations("forum");
  const router = useRouter();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        start(async () => {
          const res = await reply(threadId, text);
          if (!res.ok) return setError(t(res.error));
          setText("");
          router.refresh();
        });
      }}
      className="sticky bottom-24 z-10 rounded-2xl bg-white p-3 shadow-lg ring-1 ring-line"
    >
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={REPLY_MAX}
        rows={2}
        placeholder={khant ? t("banterEg") : t("replyEg")}
        className={`${fieldClass} min-h-16 py-3`}
        aria-label={t("reply")}
      />
      {error && <p role="alert" className="mt-2 text-sm font-bold text-copper">{error}</p>}
      <div className="mt-2 flex items-center justify-between">
        <span className="text-xs text-muted">
          {text.length}/{REPLY_MAX}
        </span>
        <button disabled={pending || !text.trim()} className={btn.small}>
          {pending ? t("sending") : t("send")}
        </button>
      </div>
    </form>
  );
}

export function PostActions(props: {
  postId: string;
  threadId: string;
  authorId: string | null;
  mine: boolean;
  loggedIn: boolean;
  staff: boolean;
  hidden: boolean;
}) {
  const t = useTranslations("forum");
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, done?: string) =>
    start(async () => {
      const res = await fn();
      setMsg(res.ok ? done ?? null : t(res.error ?? "errGeneric"));
      router.refresh();
    });

  if (!props.loggedIn) return null;
  const link = "text-xs font-bold disabled:opacity-50";
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
      {!props.mine && !props.hidden && (
        <button disabled={pending} className={`${link} text-muted hover:text-copper`} onClick={() => confirm(t("reportConfirm")) && run(() => reportPost(props.postId, props.threadId), t("reported"))}>
          🚩 {t("report")}
        </button>
      )}
      {props.mine && (
        <button disabled={pending} className={`${link} text-muted hover:text-copper`} onClick={() => confirm(t("deleteConfirm")) && run(() => deleteOwnPost(props.postId, props.threadId))}>
          {t("delete")}
        </button>
      )}
      {props.staff && (
        <>
          <button disabled={pending} className={`${link} text-navy`} onClick={() => run(() => setPostHidden(props.postId, props.threadId, !props.hidden))}>
            {props.hidden ? `👁️ ${t("restore")}` : `🙈 ${t("hide")}`}
          </button>
          {!props.mine && (
            <button disabled={pending} className={`${link} text-copper`} onClick={() => confirm(t("deleteConfirm")) && run(() => staffDeletePost(props.postId, props.threadId))}>
              🗑️ {t("delete")}
            </button>
          )}
          {!props.mine && props.authorId && (
            <select
              disabled={pending}
              defaultValue=""
              aria-label={t("ban")}
              className="rounded-full bg-white px-2 py-1 text-xs font-bold text-copper ring-1 ring-line"
              onChange={(e) => {
                const days = Number(e.target.value);
                e.target.value = "";
                if (days && confirm(t("banConfirm", { days }))) run(() => banUser(props.authorId!, days), t("banned"));
              }}
            >
              <option value="">⛔ {t("ban")}</option>
              <option value="1">{t("banDays", { days: 1 })}</option>
              <option value="7">{t("banDays", { days: 7 })}</option>
              <option value="30">{t("banDays", { days: 30 })}</option>
              <option value="3650">{t("banForever")}</option>
            </select>
          )}
        </>
      )}
      {msg && <span className="text-xs font-bold text-teal">{msg}</span>}
    </div>
  );
}

export function ThreadControls({ threadId, status, pinned, board }: { threadId: string; status: ThreadStatus; pinned: boolean; board: Board }) {
  const t = useTranslations("forum");
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<unknown>) =>
    start(async () => {
      await fn();
      router.refresh();
    });
  const chip = "rounded-full px-3 py-1.5 text-xs font-black transition disabled:opacity-50";
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-peach/20 p-3">
      <span className="text-xs font-black text-copper">🛡️ {t("staffTools")}</span>
      {status === "open" ? (
        <button disabled={pending} className={`${chip} bg-navy text-white`} onClick={() => run(() => setThreadStatus(threadId, "closed"))}>
          🔒 {t("close")}
        </button>
      ) : (
        <button disabled={pending} className={`${chip} bg-teal text-white`} onClick={() => run(() => setThreadStatus(threadId, "open"))}>
          🔓 {t("reopen")}
        </button>
      )}
      <button disabled={pending} className={`${chip} bg-white text-navy`} onClick={() => run(() => setPinned(threadId, !pinned))}>
        📌 {pinned ? t("unpin") : t("pin")}
      </button>
      {status !== "hidden" ? (
        <button disabled={pending} className={`${chip} bg-white text-navy`} onClick={() => run(() => setThreadStatus(threadId, "hidden"))}>
          🙈 {t("hide")}
        </button>
      ) : (
        <button disabled={pending} className={`${chip} bg-white text-navy`} onClick={() => run(() => setThreadStatus(threadId, "closed"))}>
          👁️ {t("restore")}
        </button>
      )}
      <button
        disabled={pending}
        className={`${chip} bg-white text-copper`}
        onClick={() =>
          confirm(t("deleteTopicConfirm")) &&
          start(async () => {
            await deleteThread(threadId);
            router.push(`/forum/${board}`);
          })
        }
      >
        🗑️ {t("delete")}
      </button>
    </div>
  );
}
