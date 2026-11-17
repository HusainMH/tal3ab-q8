import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * The payment "doorbell". When a player pays with KNET / Apple Pay / card, the
 * payment company (Tap or MyFatoorah — not chosen yet) calls this address.
 *
 * GOLDEN RULE: we only mark a payment as paid after checking the signature,
 * so nobody can fake a "he paid ✅" message.
 *
 * Weeks 5–6: replace `verifySignature` with the chosen provider's exact method,
 * then update `payments` + `match_players` using createAdminClient().
 */
export async function POST(request: Request) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "payments not configured" }, { status: 503 });
  }

  const raw = await request.text();
  const signature = request.headers.get("x-signature") ?? "";
  if (!verifySignature(raw, signature, secret)) {
    return NextResponse.json({ error: "bad signature" }, { status: 401 });
  }

  // TODO (weeks 5–6): parse provider payload, mark payment paid, confirm the player's spot.
  return NextResponse.json({ received: true, handled: false }, { status: 202 });
}

function verifySignature(body: string, signature: string, secret: string) {
  const expected = createHmac("sha256", secret).update(body).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}
