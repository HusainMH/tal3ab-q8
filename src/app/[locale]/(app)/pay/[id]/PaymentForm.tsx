"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Label, StickyAction, btn } from "@/components/ui";

const METHODS = ["knet", "applePay", "card"] as const;

export function PaymentForm({ total }: { total: string }) {
  const t = useTranslations("pay");
  const [method, setMethod] = useState<(typeof METHODS)[number]>("knet");
  const [tried, setTried] = useState(false);

  return (
    <div className="mt-8">
      <Label>{t("method")}</Label>
      <div className="grid grid-cols-2 gap-3">
        {METHODS.map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={method === m}
            onClick={() => setMethod(m)}
            className={`rounded-2xl px-4 py-4 font-black transition ${
              method === m ? "bg-navy text-cream" : "bg-cream text-navy hover:bg-beige"
            }`}
          >
            {t(m)}
          </button>
        ))}
      </div>
      {tried && <p className="mt-4 rounded-xl bg-beige p-3 text-sm text-navy">{t("notConnected")}</p>}

      <StickyAction>
        <button type="button" onClick={() => setTried(true)} className={`${btn.primary} w-full`}>
          {t("pay", { amount: total })}
        </button>
      </StickyAction>
    </div>
  );
}
