"use client";

import { useEffect, useState } from "react";
import { adHref, adImageUrl, type PublicAd } from "@/lib/ads";

/** Rotating ad banner. Changes every 6 seconds; dots to pick one. */
export function AdSlider({ ads, label }: { ads: PublicAd[]; label: string }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (ads.length < 2 || paused) return;
    const timer = setInterval(() => setI((n) => (n + 1) % ads.length), 6000);
    return () => clearInterval(timer);
  }, [ads.length, paused]);

  if (!ads.length) return null;
  const ad = ads[Math.min(i, ads.length - 1)];
  const img = adImageUrl(ad.image_path);
  const href = adHref(ad);

  const inner = (
    <div className="relative aspect-[16/7] w-full overflow-hidden rounded-3xl bg-navy">
      {img && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={img} alt={ad.title} className="absolute inset-0 h-full w-full object-cover" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/20 to-transparent" />
      <span className="absolute start-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-black text-navy">{label}</span>
      <div className="absolute inset-x-0 bottom-0 p-4 text-cream">
        <p className="text-lg font-black leading-tight">{ad.title}</p>
        {ad.body && <p className="mt-1 line-clamp-2 text-sm text-cream/85">{ad.body}</p>}
      </div>
    </div>
  );

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer sponsored" className="block">
          {inner}
        </a>
      ) : (
        inner
      )}
      {ads.length > 1 && (
        <div className="mt-2 flex justify-center gap-1.5">
          {ads.map((a, n) => (
            <button
              key={a.id}
              type="button"
              aria-label={`${n + 1} / ${ads.length}`}
              aria-current={n === i}
              onClick={() => setI(n)}
              className={`h-2 rounded-full transition-all ${n === i ? "w-6 bg-navy" : "w-2 bg-navy/25"}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
