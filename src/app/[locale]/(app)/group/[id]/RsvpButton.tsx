"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { StickyAction, btn } from "@/components/ui";

export function RsvpButton() {
  const t = useTranslations("group");
  const [going, setGoing] = useState(false);
  return (
    <StickyAction>
      <button
        type="button"
        onClick={() => setGoing(!going)}
        className={`${going ? btn.dark + " py-3 text-sm" : btn.primary} w-full`}
      >
        {going ? t("going") : t("rsvp")}
      </button>
    </StickyAction>
  );
}
