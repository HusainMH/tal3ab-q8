"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { cancelBooking, respondBooking } from "./actions";

export type OwnerBookingView = {
  id: string;
  when: string;
  dayKey: string;
  dayLabel: string;
  court: string;
  player: string;
  phone: string | null;
  note: string | null;
  price: string;
  status: "held" | "confirmed" | "cancelled" | "blocked";
  upcoming: boolean;
};

const tone = {
  held: "bg-peach/30 text-copper",
  confirmed: "bg-teal/10 text-teal",
  cancelled: "bg-line text-muted",
  blocked: "bg-line text-muted",
} as const;

export function OwnerBookings({ items }: { items: OwnerBookingView[] }) {
  const t = useTranslations("owner");
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setError(null);
    start(async () => {
      const res = await fn();
      if (res.ok) router.refresh();
      else setError(t(`err_${res.error ?? "generic"}`));
    });
  };

  const waiting = items.filter((i) => i.status === "held").length;
  if (!items.length) return <p className="rounded-2xl bg-cream p-6 text-center text-muted">{t("noBookings")}</p>;

  const days = [...new Set(items.map((i) => i.dayKey))];
  return (
    <div className="space-y-5">
      {waiting > 0 && (
        <p className="rounded-2xl bg-peach/25 p-4 text-sm font-black text-copper">{t("waitingCount", { n: waiting })}</p>
      )}
      {error && <p role="alert" className="rounded-2xl bg-copper/10 p-4 text-sm font-bold text-copper">{error}</p>}
      {days.map((d) => (
        <section key={d}>
          <h3 className="mb-2 text-sm font-black text-muted">{items.find((i) => i.dayKey === d)?.dayLabel}</h3>
          <ul className="space-y-2">
            {items
              .filter((i) => i.dayKey === d)
              .map((b) => (
                <li key={b.id} className="rounded-2xl bg-cream p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-black text-navy">
                      {b.when} · {b.court}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${tone[b.status]}`}>{t(`st_${b.status}`)}</span>
                  </div>
                  <p className="mt-1 text-sm text-navy">
                    {b.player}
                    {b.phone && (
                      <>
                        {" · "}
                        <a href={`tel:${b.phone.replace(/\s/g, "")}`} className="font-bold text-teal" dir="ltr">{b.phone}</a>
                      </>
                    )}
                    {" · "}
                    <span className="text-copper">{b.price}</span>
                  </p>
                  {b.note && <p className="mt-1 text-sm text-muted">“{b.note}”</p>}
                  {b.upcoming && b.status === "held" && (
                    <div className="mt-3 flex gap-2">
                      <button disabled={pending} onClick={() => run(() => respondBooking(b.id, true))} className="rounded-full bg-teal px-5 py-2 text-sm font-black text-white disabled:opacity-50">
                        {t("confirm")}
                      </button>
                      <button disabled={pending} onClick={() => run(() => respondBooking(b.id, false), t("declineConfirm"))} className="rounded-full px-5 py-2 text-sm font-black text-copper hover:bg-copper/10 disabled:opacity-50">
                        {t("decline")}
                      </button>
                    </div>
                  )}
                  {b.upcoming && b.status === "confirmed" && (
                    <button disabled={pending} onClick={() => run(() => cancelBooking(b.id), t("cancelConfirm"))} className="mt-2 text-xs font-bold text-muted underline disabled:opacity-50">
                      {t("cancel")}
                    </button>
                  )}
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
