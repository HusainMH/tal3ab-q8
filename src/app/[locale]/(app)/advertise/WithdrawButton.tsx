"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { withdrawAd } from "./actions";

export function WithdrawButton({ id }: { id: string }) {
  const t = useTranslations("ads");
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => {
        if (!window.confirm(t("withdrawConfirm"))) return;
        start(async () => {
          const res = await withdrawAd(id);
          if (!res.ok) window.alert(t("errSave"));
          router.refresh();
        });
      }}
      className="text-sm font-bold text-copper disabled:opacity-50"
    >
      {t("withdraw")}
    </button>
  );
}
