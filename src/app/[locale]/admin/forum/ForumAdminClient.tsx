"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { banUser, setPostHidden, staffDeletePost } from "@/app/[locale]/(app)/forum/actions";

export function ReportedActions({ postId, threadId, authorId, hidden }: { postId: string; threadId: string; authorId: string | null; hidden: boolean }) {
  const t = useTranslations("adminForum");
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<unknown>) => start(async () => { await fn(); router.refresh(); });
  const b = "rounded-full px-3 py-1.5 text-xs font-black disabled:opacity-50";
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      <button disabled={pending} className={`${b} bg-teal text-white`} onClick={() => run(() => setPostHidden(postId, threadId, false))}>
        ✅ {t("keep")}
      </button>
      {!hidden && (
        <button disabled={pending} className={`${b} bg-navy text-white`} onClick={() => run(() => setPostHidden(postId, threadId, true))}>
          🙈 {t("hide")}
        </button>
      )}
      <button disabled={pending} className={`${b} bg-copper text-white`} onClick={() => confirm(t("deleteConfirm")) && run(() => staffDeletePost(postId, threadId))}>
        🗑️ {t("delete")}
      </button>
      {authorId && (
        <button disabled={pending} className={`${b} bg-white text-copper ring-1 ring-copper/40`} onClick={() => confirm(t("banConfirm")) && run(() => banUser(authorId, 7, t("banReason")))}>
          ⛔ {t("ban7")}
        </button>
      )}
    </div>
  );
}

export function UnbanButton({ userId }: { userId: string }) {
  const t = useTranslations("adminForum");
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button disabled={pending} className="text-sm font-bold text-teal disabled:opacity-50" onClick={() => start(async () => { await banUser(userId, 0); router.refresh(); })}>
      {t("unban")}
    </button>
  );
}
