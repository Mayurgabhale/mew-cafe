import { NextResponse } from "next/server";
import { validateContact, type ContactInput } from "@/lib/validation";

/**
 * Contact endpoint. Validates server-side, drops spam (honeypot), and then
 * forwards the message. Delivery is not wired up yet — choose one:
 *   • Email via Resend / SendGrid / SMTP (nodemailer)
 *   • A Google Sheet / Airtable / Notion webhook
 * and replace the TODO below. Until then messages are logged on the server.
 */
export async function POST(req: Request) {
  let body: Partial<ContactInput>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }

  // Honeypot: silently accept bot submissions without processing.
  if (body.company) return NextResponse.json({ ok: true });

  const errors = validateContact(body);
  if (Object.keys(errors).length) {
    return NextResponse.json({ ok: false, errors }, { status: 422 });
  }

  const message = {
    name: body.name!.trim(),
    email: body.email!.trim(),
    phone: body.phone?.trim() || null,
    topic: (body.topic ?? "General").slice(0, 60),
    message: body.message!.trim(),
    receivedAt: new Date().toISOString(),
  };

  // TODO: deliver `message` (see note above).
  console.info("[contact] new message", message);

  return NextResponse.json({ ok: true });
}
