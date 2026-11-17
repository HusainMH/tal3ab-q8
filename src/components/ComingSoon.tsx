import { useTranslations } from "next-intl";
import { StarLogo } from "./brand/StarLogo";

/**
 * Placeholder for screens that exist in the scaffold but get built later.
 * `prd` = the PRD requirement IDs this screen will deliver.
 */
export function ComingSoon({ title, week, prd }: { title: string; week: string; prd: string[] }) {
  const t = useTranslations("common");
  return (
    <section className="flex flex-col items-center gap-3 rounded-2xl bg-white p-8 text-center shadow-sm">
      <StarLogo size={56} />
      <h1 className="text-2xl font-bold text-gulf">{title}</h1>
      <p className="text-ink/70">{t("comingInWeek", { week })}</p>
      <p dir="ltr" className="text-xs text-ink/50">
        PRD: {prd.join(" · ")}
      </p>
    </section>
  );
}
