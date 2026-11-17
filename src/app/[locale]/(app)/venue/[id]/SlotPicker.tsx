"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { StickyAction, btn } from "@/components/ui";

type Slot = { time: string; label: string; price: string; booked: boolean };

export function SlotPicker({ venueId, slots }: { venueId: string; slots: Slot[] }) {
  const t = useTranslations("venue");
  const [picked, setPicked] = useState<string | null>(null);
  const chosen = slots.find((s) => s.time === picked);

  return (
    <>
      <ul className="space-y-3">
        {slots.map((s) => {
          const on = s.time === picked;
          return (
            <li key={s.time}>
              <button
                type="button"
                disabled={s.booked}
                aria-pressed={on}
                onClick={() => setPicked(s.time)}
                className={`flex w-full items-center justify-between rounded-2xl px-5 py-4 text-start transition ${
                  on
                    ? "bg-gulf text-pearl"
                    : s.booked
                      ? "cursor-not-allowed bg-pearl/60 text-gulf/35"
                      : "bg-pearl text-gulf hover:bg-sand-light"
                }`}
              >
                <span className="font-black">{s.label}</span>
                <span className={`text-sm ${on ? "text-sand" : s.booked ? "" : "text-sadu"}`}>
                  {s.booked ? t("booked") : s.price}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <StickyAction>
        {chosen ? (
          <Link href={`/pay/booking?venue=${venueId}&slot=${chosen.time}`} className={`${btn.primary} w-full`}>
            {t("book", { time: chosen.label })}
          </Link>
        ) : (
          <button disabled className={`${btn.primary} w-full`}>
            {t("pickSlot")}
          </button>
        )}
      </StickyAction>
    </>
  );
}
