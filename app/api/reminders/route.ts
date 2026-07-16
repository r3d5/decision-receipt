import { NextResponse } from "next/server";
import { reminderRequestSchema } from "@/lib/schemas";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "'": "&#39;",
      '"': "&quot;",
    };
    return entities[character];
  });
}

export async function POST(request: Request) {
  const parsed = reminderRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email and review date." }, { status: 400 });
  }

  const reminder = parsed.data;
  const scheduledFor = new Date(reminder.scheduledFor);
  const now = new Date();
  const timeUntilReminder = scheduledFor.getTime() - now.getTime();

  if (timeUntilReminder < 30_000) {
    return NextResponse.json({ error: "Choose a review date in the future." }, { status: 400 });
  }
  if (timeUntilReminder > THIRTY_DAYS_MS) {
    return NextResponse.json(
      { error: "Email reminders can currently be scheduled up to 30 days ahead." },
      { status: 400 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.REMINDER_FROM_EMAIL;
  if (!apiKey || !from) {
    return NextResponse.json(
      { error: "Email reminders are not connected yet. Add RESEND_API_KEY and REMINDER_FROM_EMAIL." },
      { status: 503 },
    );
  }

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin).replace(/\/$/, "");
  const receiptUrl = `${appUrl}/receipts/${encodeURIComponent(reminder.receiptId)}`;
  const decision = escapeHtml(reminder.decision);
  const outcome = escapeHtml(reminder.expectedOutcome);

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `decision-receipt-${reminder.receiptId}`,
    },
    body: JSON.stringify({
      from,
      to: [reminder.email],
      subject: `Time to review: ${reminder.decision.slice(0, 110)}`,
      scheduled_at: reminder.scheduledFor,
      text: `Reality has an answer.\n\nDecision: ${reminder.decision}\n\nYou expected: ${reminder.expectedOutcome}\n\nReview your receipt: ${receiptUrl}`,
      html: `
        <div style="margin:0;background:#f2efe7;padding:40px 16px;color:#191a17;font-family:Arial,sans-serif">
          <div style="max-width:560px;margin:0 auto;border:1px solid #cbc5b8;background:#fffdf8;padding:36px">
            <p style="margin:0 0 28px;color:#a8422b;font:700 11px/1.4 monospace;letter-spacing:.12em;text-transform:uppercase">Decision Receipt · Review due</p>
            <h1 style="margin:0 0 20px;font-size:32px;line-height:1.08;letter-spacing:-.04em">Reality has an answer.</h1>
            <p style="margin:0 0 8px;color:#706d66;font-size:12px;text-transform:uppercase">Your decision</p>
            <p style="margin:0 0 24px;font-size:18px;line-height:1.5">${decision}</p>
            <p style="margin:0 0 8px;color:#706d66;font-size:12px;text-transform:uppercase">You expected</p>
            <p style="margin:0 0 30px;font-size:16px;line-height:1.6">${outcome}</p>
            <a href="${receiptUrl}" style="display:inline-block;background:#191a17;color:#fffdf8;padding:13px 18px;text-decoration:none;font-size:14px;font-weight:700">Review the outcome →</a>
          </div>
        </div>`,
    }),
  });

  const payload = (await response.json()) as { id?: string; message?: string };
  if (!response.ok || !payload.id) {
    return NextResponse.json(
      { error: payload.message ?? "The reminder could not be scheduled." },
      { status: response.status || 502 },
    );
  }

  return NextResponse.json({
    reminder: {
      email: reminder.email,
      scheduledFor: reminder.scheduledFor,
      providerId: payload.id,
      status: "scheduled",
    },
  });
}
