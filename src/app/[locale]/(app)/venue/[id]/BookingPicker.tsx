"use client";

import { useMemo, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { Chip, Label, StickyAction, btn, fieldClass } from "@/components/ui";
import { buildSlots } from "@/lib/booking";
import { requestBooking } from "./actions";

type Court = { id: string; name: string; sportLabel: string; price: string };
type Day = { key: string; label: string };

export function BookingPicker({
  courts,
  days,
  openHour,
  closeHour,
  busy,
  loggedIn,
  hourLabels,
  venuePath,
}: {
  courts: Court[];
  days: Day[];
  openHour: number;
  closeHour: number;
  busy: { court_id: string; starts_at: string; ends_at: string }[];
  loggedIn: boolean;
  hourLabels: Record<number, string>;
  venuePath: string;
}) {
  const t = useTranslations("booking");
  const router = useRouter();
  const [courtId, setCourtId] = useState(courts[0]?.id);
  const [day, setDay] = useState(days[0]?.key);
  const [picked, setPicked] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();

  const court = courts.find((c) => c.id === courtId);
  const slots = useMemo(
    () => (day ? buildSlots(day, openHour, closeHour, busy.filter((b) => b.court_id === courtId), new Date()) : []),
    [day, openHour, closeHour, busy, courtId]
  );
  const chosen = slots.find((s) => s.startIso === picked);

  const send = () => {
    if (!courtId || !chosen) return;
    setError(null);
    start(async () => {
      const res = await requestBooking(courtId, chosen.startIso, phone, note);
      if (res.ok) {
        setDone(true);
        router.refresh();
      } else setError(t(`err_${res.error}`));
    });
  };

  if (done) {
    return (
      <div className="rounded-3xl bg-teal/10 p-6 text-center">
        <p className="text-2xl">✅</p>
        <h3 className="mt-2 text-lg font-black text-navy">{t("sentTitle")}</h3>
        <p className="mt-2 text-sm text-navy">{t("sentBody")}</p>
        <Link href="/bookings" className={`${btn.primary} mt-4`}>{t("myBookings")}</Link>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-24">
      {courts.length > 1 && (
        <div>
          <Label>{t("court")}</Label>
          <div className="flex flex-wrap gap-2">
            {courts.map((c) => (
              <Chip key={c.id} active={c.id === courtId} onClick={() => { setCourtId(c.id); setPicked(null); }}>
                {c.name} · {c.sportLabel}
              </Chip>
            ))}
          </div>
        </div>
      )}
      {court && <p className="text-sm font-bold text-copper">{t("pricePerHour", { price: court.price })}</p>}

      <div>
        <Label>{t("day")}</Label>
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
          {days.map((d) => (
            <Chip key={d.key} active={d.key === day} onClick={() => { setDay(d.key); setPicked(null); }}>
              {d.label}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <Label>{t("hour")}</Label>
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {slots.map((s) => {
            const off = s.busy || s.tooSoon;
            const on = s.startIso === picked;
            return (
              <li key={s.startIso}>
                <button
                  type="button"
                  disabled={off}
                  aria-pressed={on}
                  onClick={() => setPicked(s.startIso)}
                  className={`w-full rounded-2xl px-2 py-3 text-sm font-black transition ${
                    on ? "bg-navy text-cream" : off ? "cursor-not-allowed bg-cream/60 text-navy/30 line-through" : "bg-cream text-navy hover:bg-beige"
                  }`}
                >
                  {hourLabels[s.hour]}
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-xs text-muted">{t("legend")}</p>
      </div>

      {chosen && loggedIn && (
        <div className="space-y-3 rounded-2xl bg-cream p-4">
          <label className="block">
            <Label>{t("yourPhone")}</Label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" dir="ltr" placeholder="+965 5000 0000" className={`${fieldClass} bg-white`} />
          </label>
          <label className="block">
            <Label>{t("noteLabel")}</Label>
            <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder={t("noteEg")} className={`${fieldClass} bg-white`} />
          </label>
          <p className="text-xs text-muted">{t("payAtVenue")}</p>
        </div>
      )}

      {error && <p role="alert" className="rounded-2xl bg-copper/10 p-4 text-sm font-bold text-copper">{error}</p>}

      <StickyAction>
        {!chosen ? (
          <button disabled className={`${btn.primary} w-full`}>{t("pickHour")}</button>
        ) : !loggedIn ? (
          <Link href={`/login?next=${encodeURIComponent(venuePath)}`} className={`${btn.primary} w-full`}>{t("loginToBook")}</Link>
        ) : (
          <button onClick={send} disabled={pending || phone.trim().length < 7} className={`${btn.primary} w-full`}>
            {pending ? t("sending") : t("send", { time: hourLabels[chosen.hour] })}
          </button>
        )}
      </StickyAction>
    </div>
  );
}
