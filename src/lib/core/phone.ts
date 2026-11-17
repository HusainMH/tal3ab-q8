/**
 * PRD A1: Kuwaiti mobile numbers only.
 * Accepts "5xxxxxxx", "+965 5xxx xxxx", "00965…" and returns "+9655xxxxxxx" (or null).
 * Kuwaiti mobiles are 8 digits starting with 5, 6, 9 or 41.
 */
export function toKuwaitE164(input: string): string | null {
  let digits = input.replace(/[\s\-()]/g, "");
  // Arabic-Indic digits ٠١٢… → 012…
  digits = digits.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
  if (digits.startsWith("+965")) digits = digits.slice(4);
  else if (digits.startsWith("00965")) digits = digits.slice(5);
  if (!/^\d{8}$/.test(digits)) return null;
  if (!/^(5|6|9|41)/.test(digits)) return null;
  return `+965${digits}`;
}
