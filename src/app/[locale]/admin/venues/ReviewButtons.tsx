"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { reviewVenue } from "./actions";

export function ReviewButtons({ id, status }: { id: string; status: "pending" | "verified" | "suspended" }) {
  const t = useTranslations("adminVenues");
  const router = useRouter();
  const [pending, start] = useTransition();

  const act = (approve: boolean) => {
    let note = "";
    if (!approve) {
      const answer = window.prompt(t("reasonPrompt"));
      if (answer === null) return;
      note = answer;
    }
    start(async () => {
      const res = await reviewVenue(id, approve, note);
      if (!res.ok) window.alert(t("error"));
      router.refresh();
    });
  };

  return (
    <div className="flex gap-2">
      {status !== "verified" && (
        <button disabled={pending} onClick={() => act(true)} className="rounded-full bg-teal px-5 py-2 text-sm font-black text-white disabled:opacity-50">
          {t("approve")}
        </button>
      )}
      {status !== "suspended" && (
        <button disabled={pending} onClick={() => act(false)} className="rounded-full px-5 py-2 text-sm font-black text-copper hover:bg-copper/10 disabled:opacity-50">
          {status === "pending" ? t("reject") : t("suspend")}
        </button>
      )}
    </div>
  );
}
