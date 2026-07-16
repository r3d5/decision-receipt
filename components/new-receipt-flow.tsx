"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, EnvelopeSimple, LockKey, Sparkle, WarningCircle } from "@phosphor-icons/react";
import Link from "next/link";
import { receiptDraftSchema, reminderSchema, type ReceiptDraft, type Reminder } from "@/lib/schemas";
import { saveReceipt } from "@/lib/receipt-store";

const example =
  "We are choosing the faster contractor for the billing integration even though they cost 20% more. I expect the integration to be live within three weeks because they have worked with this payment provider before. If it takes more than four weeks, the premium was probably not worth it.";

type DraftSource = "openai" | "demo";
type Confidence = 50 | 60 | 70 | 80 | 90;
const confidenceOptions: Confidence[] = [50, 60, 70, 80, 90];
function dateInputValue(daysFromNow: number) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString().slice(0, 10);
}

function reminderTimeFor(reviewDate: string) {
  const reminderTime = new Date(`${reviewDate}T09:00:00`);
  const earliestTime = Date.now() + 60_000;
  return new Date(Math.max(reminderTime.getTime(), earliestTime)).toISOString();
}

export function NewReceiptFlow() {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [draft, setDraft] = useState<ReceiptDraft | null>(null);
  const [source, setSource] = useState<DraftSource | null>(null);
  const [confidence, setConfidence] = useState<Confidence>(70);
  const [isLoading, setIsLoading] = useState(false);
  const [isLocking, setIsLocking] = useState(false);
  const [reminderEmail, setReminderEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function makeDraft(event: FormEvent) {
    event.preventDefault();
    setError(null);

    if (input.trim().length < 24) {
      setError("Add a little more context: the decision, what you expect, and why.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/receipt-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input,
          today: new Date().toISOString().slice(0, 10),
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Unable to make the receipt.");
      setDraft(receiptDraftSchema.parse(payload.draft));
      setSource(payload.source);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to make the receipt.");
    } finally {
      setIsLoading(false);
    }
  }

  function updateDraft<K extends keyof ReceiptDraft>(key: K, value: ReceiptDraft[K]) {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
  }

  function updateAssumption(index: number, value: string) {
    if (!draft) return;
    const assumptions = [...draft.assumptions];
    assumptions[index] = value;
    updateDraft("assumptions", assumptions);
  }

  async function lockReceipt() {
    if (!draft) return;
    setError(null);
    const validated = receiptDraftSchema.safeParse(draft);
    if (!validated.success) {
      setError("Complete every field before locking the receipt.");
      return;
    }

    const id = crypto.randomUUID();
    let reminder: Reminder | undefined;

    if (reminderEmail.trim()) {
      setIsLocking(true);
      try {
        const response = await fetch("/api/reminders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            receiptId: id,
            email: reminderEmail.trim(),
            decision: draft.decision,
            expectedOutcome: draft.expectedOutcome,
            reviewDate: draft.suggestedReviewDate,
            scheduledFor: reminderTimeFor(draft.suggestedReviewDate),
          }),
        });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error ?? "The reminder could not be scheduled.");
        reminder = reminderSchema.parse(payload.reminder);
      } catch (reminderError) {
        setError(reminderError instanceof Error ? reminderError.message : "The reminder could not be scheduled.");
        setIsLocking(false);
        return;
      }
    }

    saveReceipt({
      id,
      status: "locked",
      originalInput: input,
      decision: draft.decision,
      expectedOutcome: draft.expectedOutcome,
      assumptions: draft.assumptions,
      disconfirmingSignal: draft.disconfirmingSignal,
      confidence,
      reviewDate: draft.suggestedReviewDate,
      lockedAt: new Date().toISOString(),
      modelName: source === "openai" ? "gpt-5.6" : "local-rules-v1",
      promptVersion: "capture-v1",
      reminder,
    });
    setIsLocking(false);
    router.push(`/receipts/${id}`);
  }

  return (
    <div className="page-shell capture-shell">
      <Link href="/" className="mb-10 inline-flex items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--ink)]">
        <ArrowLeft size={15} />
        Back to receipts
      </Link>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.55fr)] lg:gap-20">
        <section className="capture-main">
          <p className="eyebrow mb-4">New receipt</p>
          <h1 className="capture-title max-w-3xl text-4xl font-medium tracking-[-0.055em] md:text-6xl md:leading-[0.98]">
            What are you deciding, what do you expect, and why?
          </h1>

          {!draft ? (
            <form onSubmit={makeDraft} className="mt-10">
              <label htmlFor="decision-input" className="field-label">
                Describe the decision in your own words
              </label>
              <textarea
                id="decision-input"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                className="field-input min-h-56 resize-y !rounded-[1.2rem] !p-5 text-base"
                maxLength={4000}
                placeholder="We are choosing... I expect... because..."
                aria-describedby="decision-helper"
                aria-invalid={Boolean(error)}
              />
              <div id="decision-helper" className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p className="field-helper !mt-0">One honest paragraph is enough. You can edit the result.</p>
                <button type="button" onClick={() => setInput(example)} className="text-xs font-medium text-[var(--accent-dark)] hover:underline">
                  Use the demo example
                </button>
              </div>

              {error ? (
                <p role="alert" className="mt-4 flex items-start gap-2 text-sm text-[var(--accent-dark)]">
                  <WarningCircle className="mt-0.5 shrink-0" size={17} weight="fill" />
                  {error}
                </p>
              ) : null}

              <button type="submit" disabled={isLoading} className="primary-button mt-7">
                {isLoading ? "Making your receipt" : "Make receipt"}
                {!isLoading ? <ArrowRight size={16} /> : null}
              </button>

              {isLoading ? <DraftSkeleton /> : null}
            </form>
          ) : (
            <div className="paper-surface draft-receipt mt-10 rounded-[1.35rem] p-5 sm:p-8">
              <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">Draft receipt</p>
                  <p className="mt-1 text-xs text-[var(--muted)]">Review every field before locking.</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6e3db] px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-[0.08em] text-[var(--muted)]">
                  <Sparkle size={12} weight="fill" />
                  {source === "openai" ? "GPT-5.6" : "Local analysis"}
                </span>
              </div>

              <div className="space-y-6">
                <Field label="Decision" value={draft.decision} onChange={(value) => updateDraft("decision", value)} />
                <Field
                  label="Expected outcome"
                  value={draft.expectedOutcome}
                  onChange={(value) => updateDraft("expectedOutcome", value)}
                  multiline
                />

                <div>
                  <p className="field-label">Key assumptions</p>
                  <div className="space-y-3">
                    {draft.assumptions.map((assumption, index) => (
                      <div key={index} className="grid grid-cols-[1.7rem_1fr] items-start gap-2">
                        <span className="mt-3 font-mono text-xs text-[var(--muted)]">0{index + 1}</span>
                        <input
                          className="field-input"
                          value={assumption}
                          onChange={(event) => updateAssumption(index, event.target.value)}
                          aria-label={`Assumption ${index + 1}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <Field
                  label="What would prove the expectation wrong?"
                  value={draft.disconfirmingSignal}
                  onChange={(value) => updateDraft("disconfirmingSignal", value)}
                  multiline
                />

                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <p className="field-label">Your confidence</p>
                    <div className="flex flex-wrap gap-2">
                      {confidenceOptions.map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setConfidence(value)}
                          className={`rounded-full border px-3 py-2 font-mono text-xs transition-colors ${
                            confidence === value
                              ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]"
                              : "border-[var(--line)] hover:border-[#aaa79e]"
                          }`}
                          aria-pressed={confidence === value}
                        >
                          {value}%
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="review-date" className="field-label">
                      Review date
                    </label>
                    <input
                      id="review-date"
                      type="date"
                      className="field-input font-mono text-sm"
                      value={draft.suggestedReviewDate}
                      min={dateInputValue(0)}
                      max={dateInputValue(30)}
                      onChange={(event) => updateDraft("suggestedReviewDate", event.target.value)}
                    />
                  </div>
                </div>

                <div className="reminder-panel">
                  <div className="reminder-icon" aria-hidden="true">
                    <EnvelopeSimple size={18} weight="duotone" />
                  </div>
                  <div>
                    <label htmlFor="reminder-email" className="field-label">
                      Email me when the outcome is due
                    </label>
                    <input
                      id="reminder-email"
                      type="email"
                      autoComplete="email"
                      className="field-input"
                      value={reminderEmail}
                      onChange={(event) => setReminderEmail(event.target.value)}
                      placeholder="you@example.com (optional)"
                    />
                    <p className="field-helper">
                      Sent at 9:00 AM on the review date. Leave blank to lock without a reminder.
                    </p>
                  </div>
                </div>
              </div>

              {error ? (
                <p role="alert" className="mt-6 flex items-start gap-2 text-sm text-[var(--accent-dark)]">
                  <WarningCircle className="mt-0.5 shrink-0" size={17} weight="fill" />
                  {error}
                </p>
              ) : null}

              <hr className="receipt-rule my-8" />
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="max-w-sm text-xs leading-5 text-[var(--muted)]">
                  Locking preserves what you believed before the outcome. Later edits remain visible as revisions.
                </p>
                <button type="button" onClick={lockReceipt} disabled={isLocking} className="primary-button">
                  <LockKey size={16} weight="bold" />
                  {isLocking ? "Scheduling reminder" : "Lock receipt"}
                </button>
              </div>
            </div>
          )}
        </section>

        <aside className="capture-aside border-t border-[var(--line)] pt-7 lg:mt-36 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <p className="eyebrow">A useful receipt</p>
          <ol className="mt-6 space-y-6">
            {[
              ["Specific", "Names the decision without retelling the entire situation."],
              ["Observable", "States what will happen in a way your future self can check."],
              ["Falsifiable", "Records what evidence would prove the expectation wrong."],
            ].map(([title, description], index) => (
              <li key={title} className="grid grid-cols-[1.8rem_1fr] gap-2">
                <span className="font-mono text-xs text-[var(--accent-dark)]">0{index + 1}</span>
                <div>
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{description}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex gap-3 border-t border-[var(--line)] pt-6 text-xs leading-5 text-[var(--muted)]">
            <Check className="mt-0.5 shrink-0 text-[var(--success)]" size={15} weight="bold" />
            Decision Receipt structures your reasoning. It never tells you which option to choose.
          </div>
        </aside>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
}) {
  const id = label.toLowerCase().replaceAll(/[^a-z]+/g, "-");
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          className="field-input min-h-24 resize-y"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input id={id} className="field-input" value={value} onChange={(event) => onChange(event.target.value)} />
      )}
    </div>
  );
}

function DraftSkeleton() {
  return (
    <div className="paper-surface mt-8 rounded-[1.35rem] p-6" aria-label="Generating receipt">
      <div className="skeleton-line h-3 w-24" />
      <div className="mt-7 space-y-5">
        <div className="skeleton-line h-12 w-full" />
        <div className="skeleton-line h-20 w-full" />
        <div className="skeleton-line h-12 w-[88%]" />
        <div className="skeleton-line h-12 w-[94%]" />
      </div>
    </div>
  );
}
