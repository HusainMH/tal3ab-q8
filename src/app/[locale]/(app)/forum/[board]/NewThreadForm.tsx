"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Label, btn, fieldClass } from "@/components/ui";
import { BODY_MAX, TITLE_MAX, type Board } from "@/lib/forum";
import { createThread } from "../actions";

/** Kuwait 25: anyone logged in asks a question. خنت حيلي: staff open a match room. */
export function NewThreadForm({ board }: { board: Board }) {
  const t = useTranslations("forum");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [matchAt, setMatchAt] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const khant = board === "khant";

  if (!open)
    return (
      <button onClick={() => setOpen(true)} className={`${btn.primary} w-full`}>
        {khant ? `+ ${t("openRoom")}` : `+ ${t("newTopic")}`}
      </button>
    );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        start(async () => {
          const res = await createThread({ board, title, body, matchAt: khant ? matchAt : undefined });
          if (!res.ok) return setError(t(res.error));
          router.push(`/forum/t/${res.id}`);
        });
      }}
      className="space-y-4 rounded-2xl bg-cream p-5"
    >
      <label className="block">
        <Label>{khant ? t("roomTitle") : t("topicTitle")}</Label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={TITLE_MAX}
          required
          placeholder={khant ? t("roomTitleEg") : t("topicTitleEg")}
          className={`${fieldClass} bg-white`}
        />
      </label>
      {khant && (
        <label className="block">
          <Label>{t("kickOff")}</Label>
          <input type="datetime-local" dir="ltr" value={matchAt} onChange={(e) => setMatchAt(e.target.value)} className={`${fieldClass} bg-white`} />
        </label>
      )}
      <label className="block">
        <Label>{khant ? t("roomIntro") : t("topicBody")}</Label>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={BODY_MAX}
          rows={4}
          placeholder={khant ? t("roomIntroEg") : t("topicBodyEg")}
          className={`${fieldClass} min-h-28 bg-white py-3`}
        />
      </label>
      {error && <p role="alert" className="text-sm font-bold text-copper">{error}</p>}
      <div className="flex gap-3">
        <button disabled={pending} className={`${btn.primary} flex-1`}>
          {pending ? t("sending") : khant ? t("openRoom") : t("post")}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="px-4 font-bold text-muted">
          {t("cancel")}
        </button>
      </div>
    </form>
  );
}
