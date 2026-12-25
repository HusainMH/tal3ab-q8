// The admin's WhatsApp, so clubs and advertisers can reach you.
// Set NEXT_PUBLIC_ADMIN_WHATSAPP in .env.local / Vercel as digits with the
// country code, e.g. 96512345678. Empty = the WhatsApp button is hidden.
export function adminWhatsAppLink(text?: string): string | null {
  const digits = (process.env.NEXT_PUBLIC_ADMIN_WHATSAPP ?? "").replace(/\D/g, "");
  if (digits.length < 8) return null;
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
