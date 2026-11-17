/**
 * Small building blocks used by every screen, matching the Frontend Design
 * boards: cream rounded fields, labelled rows, pill buttons, chips.
 */
import { Link } from "@/i18n/navigation";

export const btn = {
  primary:
    "inline-flex items-center justify-center rounded-full bg-turquoise px-6 py-3 text-sm font-black uppercase tracking-wide text-white shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50",
  dark: "inline-flex items-center justify-center rounded-full bg-gulf px-5 py-2.5 text-xs font-black uppercase tracking-wide text-pearl hover:brightness-125",
  small:
    "inline-flex items-center justify-center rounded-full bg-turquoise px-5 py-2 text-xs font-black uppercase tracking-wide text-white hover:brightness-110",
};

export function ScreenTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-5 flex items-center justify-between gap-3">
      <h1 className="text-2xl font-black text-gulf">{children}</h1>
      {action}
    </div>
  );
}

export function Label({ children }: { children: React.ReactNode }) {
  return <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-gulf/60">{children}</p>;
}

export const fieldClass =
  "w-full appearance-none rounded-2xl bg-pearl px-4 py-3.5 text-base text-gulf outline-none ring-turquoise focus:ring-2";

/** "WHEN — Fri 20 Nov | 8:30 PM" style row with a divider */
export function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-gulf/10 py-3.5">
      <Label>{label}</Label>
      <div className="font-bold text-gulf">{children}</div>
    </div>
  );
}

/** "Matches played ........ 24" */
export function StatRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between border-b border-gulf/10 py-4">
      <span className="text-gulf/60">{label}</span>
      <span className="font-black text-gulf">{value}</span>
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl bg-pearl p-5 ${className}`}>{children}</div>;
}

export function Chip({
  active,
  onClick,
  children,
}: {
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 rounded-full px-5 py-2 text-sm font-bold transition ${
        active ? "bg-gulf text-pearl" : "bg-pearl text-gulf hover:bg-sand-light"
      }`}
    >
      {children}
    </button>
  );
}

export function Avatar({ text, size = "md" }: { text: string; size?: "md" | "lg" }) {
  const s = size === "lg" ? "h-20 w-20 text-2xl" : "h-14 w-14 text-xl";
  return (
    <span className={`grid shrink-0 place-items-center rounded-full bg-turquoise font-black text-white ${s}`}>
      {text}
    </span>
  );
}

export function Badge({ children, tone = "sadu" }: { children: React.ReactNode; tone?: "sadu" | "gulf" | "sand" }) {
  const tones = {
    sadu: "bg-sadu text-pearl",
    gulf: "bg-gulf text-pearl",
    sand: "bg-sand-light text-sadu",
  };
  return (
    <span className={`inline-block rounded-full px-4 py-1.5 text-xs font-black uppercase tracking-wide ${tones[tone]}`}>
      {children}
    </span>
  );
}

/**
 * Main button pinned above the bottom tab bar, so it's never hidden behind it
 * (a small fix to the design boards, where the bar covers "Join this match").
 */
export function StickyAction({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="h-20" aria-hidden />
      <div className="fixed inset-x-0 bottom-[68px] z-10 mx-auto max-w-xl bg-gradient-to-t from-white via-white to-white/0 px-4 pb-3 pt-6">
        {children}
      </div>
    </>
  );
}

export function SampleNote({ text }: { text: string }) {
  return <p className="mb-4 rounded-xl bg-sand-light px-3 py-2 text-xs text-gulf/80">{text}</p>;
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-sm font-bold text-turquoise hover:underline">
      {children}
    </Link>
  );
}
