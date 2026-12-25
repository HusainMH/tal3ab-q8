"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { cancelBooking } from "../../portal/actions";

export function CancelButton({ id }: { id: string }) {
  const t = useTranslations("booking");
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => {
        if (!window.confirm(t("cancelConfirm"))) return;
        start(async () => {
          const res = await cancelBooking(id);
          if (!res.ok) window.alert(t(`err_${res.error}`));
          router.refresh();
        });
      }}
      className="text-copper disabled:opacity-50"
    >
      {t("cancel")}
    </button>
  );
}
