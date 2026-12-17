import { NextResponse } from "next/server";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** A trimmed, length-capped string with control characters removed; "" for non-strings. */
export function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max) : "";
}

export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? body : null;
  } catch {
    return null;
  }
}

export const invalidInput = () => NextResponse.json({ ok: false, error: "invalid_input" }, { status: 400 });

/**
 * Emails a website submission to the team through Resend and answers the
 * request. Until RESEND_API_KEY is set (optionally with CONTACT_TO_EMAIL /
 * CONTACT_FROM_EMAIL) the submission is logged server-side instead, so a lead
 * is at least not silently lost.
 */
export async function deliverSubmission(tag: string, mail: { subject: string; text: string; replyTo?: string }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn(`[${tag}] RESEND_API_KEY not set — submission logged only, not emailed:\n${mail.subject}\n${mail.text}`);
    return NextResponse.json({ ok: true, delivered: false });
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || "Studiva Website <onboarding@resend.dev>",
        to: [process.env.CONTACT_TO_EMAIL || "info@studiva.com.tr"],
        ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
        subject: mail.subject,
        text: mail.text,
      }),
    });
    if (!res.ok) {
      console.error(`[${tag}] Resend API error:`, res.status, await res.text());
      return NextResponse.json({ ok: false, error: "delivery_failed" }, { status: 502 });
    }
    return NextResponse.json({ ok: true, delivered: true });
  } catch (err) {
    console.error(`[${tag}] Failed to send via Resend:`, err);
    return NextResponse.json({ ok: false, error: "delivery_failed" }, { status: 502 });
  }
}
