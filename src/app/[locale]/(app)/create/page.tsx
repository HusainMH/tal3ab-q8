import { getTranslations, setRequestLocale } from "next-intl/server";

/** PRD F1, PD2, G1 — choose what to create. Forms are built in weeks 3–4 and 9–10. */
export default async function CreatePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("create");
  const options = [
    { label: t("footballMatch"), color: "bg-palm", week: "3–4" },
    { label: t("padelMatch"), color: "bg-turquoise", week: "9–10" },
    { label: t("groupEvent"), color: "bg-sadu", week: "9–10" },
  ];
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black text-gulf">{t("title")}</h1>
      {options.map((o) => (
        <div key={o.label} className={`rounded-2xl p-5 text-lg font-bold text-pearl ${o.color}`}>
          {o.label}
          <span dir="ltr" className="ms-2 text-xs font-normal opacity-80">(week {o.week})</span>
        </div>
      ))}
    </div>
  );
}
