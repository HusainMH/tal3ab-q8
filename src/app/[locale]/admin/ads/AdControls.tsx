"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { activateAd, deleteAd, setAdStatus } from "./actions";

export function AdControls({ id, live, status }: { id: string; live: boolean; status: string }) {
  const t = useTranslations("adminAds");
  const router = useRouter();
  const [months, setMonths] = useState(1);
  const [pending, start] = useTransition();

  const run = (fn: () => Promise<{ ok: boolean }>) =>
    start(async () => {
      const res = await fn();
      if (!res.ok) window.alert(t("error"));
      router.refresh();
    });

  const withNote = (status: "paused" | "rejected") => {
    const note = window.prompt(t("reasonPrompt"));
    if (note === null) return;
    run(() => setAdStatus(id, status, note));
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        value={months}
        onChange={(e) => setMonths(Number(e.target.value))}
        aria-label={t("months")}
        className="rounded-full border border-line bg-white px-3 py-2 text-sm font-bold text-navy"
      >
        {[1, 2, 3, 6, 12].map((m) => (
          <option key={m} value={m}>{t("monthsN", { n: m })}</option>
        ))}
      </select>
      <button
        disabled={pending}
        onClick={() => run(() => activateAd(id, months))}
        className="rounded-full bg-teal px-4 py-2 text-sm font-black text-white disabled:opacity-50"
      >
        {live ? t("extend") : t("activate")}
      </button>
      {live && (
        <button disabled={pending} onClick={() => withNote("paused")} className="rounded-full px-3 py-2 text-sm font-black text-navy hover:bg-cream">
          {t("pause")}
        </button>
      )}
      {status === "pending" && (
        <button disabled={pending} onClick={() => withNote("rejected")} className="rounded-full px-3 py-2 text-sm font-black text-copper hover:bg-copper/10">
          {t("reject")}
        </button>
      )}
      <button
        disabled={pending}
        onClick={() => window.confirm(t("deleteConfirm")) && run(() => deleteAd(id))}
        className="rounded-full px-3 py-2 text-sm font-bold text-muted hover:text-copper"
      >
        {t("delete")}
      </button>
    </div>
  );
}
