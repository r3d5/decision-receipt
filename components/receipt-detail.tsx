"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowLeft, CalendarBlank, Check, ClockCounterClockwise, EnvelopeSimple, LockKey, Sparkle, WarningCircle } from "@phosphor-icons/react";
import { StatusPill } from "@/components/status-pill";
import { saveReceipt, useReceipt } from "@/lib/receipt-store";
import { reviewComparisonSchema, type ReviewComparison } from "@/lib/schemas";

export function ReceiptDetail({ receiptId }: { receiptId: string }) {
  const receipt = useReceipt(receiptId);
  const [isReviewing, setIsReviewing] = useState(false);
  const [actualOutcome, setActualOutcome] = useState("");
  const [comparison, setComparison] = useState<ReviewComparison | null>(null);
  const [comparisonSource, setComparisonSource] = useState<"openai" | "demo" | null>(null);
  const [isComparing, setIsComparing] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  async function compareOutcome(event: FormEvent) {
    event.preventDefault();
    if (!receipt) return;
    if (actualOutcome.trim().length < 12) {
      setReviewError("Describe the measurable result with a little more detail.");
      return;
    }

    setReviewError(null);
    setIsComparing(true);
    try {
      const response = await fetch("/api/review-comparison", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receipt, actualOutcome }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Unable to compare this outcome.");
      setComparison(reviewComparisonSchema.parse(payload.comparison));
      setComparisonSource(payload.source);
    } catch (error) {
      setReviewError(error instanceof Error ? error.message : "Unable to compare this outcome.");
    } finally {
      setIsComparing(false);
    }
  }

  function confirmReview() {
    if (!receipt || !comparison) return;
    saveReceipt({
      ...receipt,
      status: "reviewed",
      review: {
        ...comparison,
        actualOutcome,
        reviewedAt: new Date().toISOString(),
      },
    });
    setIsReviewing(false);
    setComparison(null);
  }

  if (!receipt) {
    return (
      <div className="page-shell max-w-3xl">
        <WarningCircle size={30} className="text-[var(--accent)]" />
        <h1 className="mt-5 text-3xl font-medium tracking-[-0.04em]">Receipt not found</h1>
        <p className="mt-3 text-[var(--muted)]">This receipt may have been removed from local demo storage.</p>
        <Link href="/" className="secondary-button mt-7">
          Back to receipts
        </Link>
      </div>
    );
  }

  const lockedDate = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(receipt.lockedAt),
  );

  return (
    <div className="page-shell max-w-5xl">
      <Link href="/" className="mb-9 inline-flex items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--ink)]">
        <ArrowLeft size={15} />
        Back to receipts
      </Link>

      <article className="paper-surface receipt-detail-paper rounded-[1.5rem] px-5 py-6 sm:px-9 sm:py-9 md:px-12">
        <header className="detail-header flex flex-wrap items-start justify-between gap-5">
          <div className="max-w-3xl">
            <p className="eyebrow">Decision receipt</p>
            <h1 className="mt-4 text-3xl font-medium tracking-[-0.05em] md:text-5xl md:leading-[1.02]">{receipt.decision}</h1>
          </div>
          <StatusPill status={receipt.status} />
        </header>

        <div className="detail-meta mt-8 flex flex-wrap gap-x-8 gap-y-3 border-y border-[var(--line)] py-4 font-mono text-xs text-[var(--muted)]">
          <span className="inline-flex items-center gap-2">
            <LockKey size={14} /> Locked {lockedDate}
          </span>
          <span className="inline-flex items-center gap-2">
            <CalendarBlank size={14} /> Review {receipt.reviewDate}
          </span>
          {receipt.reminder ? (
            <span className="inline-flex items-center gap-2 text-[var(--success)]">
              <EnvelopeSimple size={14} /> Reminder scheduled for {receipt.reminder.email}
            </span>
          ) : null}
          <span>{receipt.confidence}% confidence</span>
        </div>

        <section className="grid gap-8 py-9 md:grid-cols-[0.72fr_1.28fr]">
          <p className="text-sm font-semibold">Expected outcome</p>
          <p className="text-xl leading-8 tracking-[-0.025em]">{receipt.expectedOutcome}</p>
        </section>

        <hr className="receipt-rule" />

        <section className="grid gap-8 py-9 md:grid-cols-[0.72fr_1.28fr]">
          <p className="text-sm font-semibold">Key assumptions</p>
          <ol className="space-y-5">
            {receipt.assumptions.map((assumption, index) => (
              <li key={assumption} className="grid grid-cols-[2rem_1fr] gap-2 leading-7">
                <span className="font-mono text-xs text-[var(--muted)]">0{index + 1}</span>
                {assumption}
              </li>
            ))}
          </ol>
        </section>

        <div className="rounded-[1.1rem] border border-[var(--soft-accent)] bg-[#f6ece7] p-5 sm:p-6">
          <p className="font-mono text-[0.67rem] font-semibold uppercase tracking-[0.08em] text-[var(--accent-dark)]">
            Disconfirming signal
          </p>
          <p className="mt-3 leading-7">{receipt.disconfirmingSignal}</p>
        </div>

        {receipt.review ? (
          <section className="mt-9 border-t border-[var(--line)] pt-9">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <ClockCounterClockwise size={17} /> Outcome review
            </div>
            <p className="mt-5 text-lg leading-8">{receipt.review.actualOutcome}</p>
            <p className="mt-4 text-sm leading-6 text-[var(--muted)]">{receipt.review.comparison}</p>
            <div className="mt-6 rounded-[1rem] bg-[#e8eee9] p-5 text-sm leading-6 text-[var(--success)]">
              <strong className="block">What the receipt revealed</strong>
              <span className="mt-1 block">{receipt.review.lesson}</span>
            </div>
          </section>
        ) : isReviewing ? (
          <section className="mt-9 border-t border-[var(--line)] pt-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold">Review the outcome</p>
                <p className="mt-1 text-sm text-[var(--muted)]">Report what happened. The frozen receipt will not change.</p>
              </div>
              <button
                type="button"
                className="text-sm text-[var(--muted)] hover:text-[var(--ink)]"
                onClick={() => {
                  setIsReviewing(false);
                  setComparison(null);
                  setReviewError(null);
                }}
              >
                Cancel
              </button>
            </div>

            {!comparison ? (
              <form onSubmit={compareOutcome} className="mt-6">
                <label htmlFor="actual-outcome" className="field-label">
                  What actually happened?
                </label>
                <textarea
                  id="actual-outcome"
                  className="field-input min-h-36 resize-y"
                  value={actualOutcome}
                  onChange={(event) => setActualOutcome(event.target.value)}
                  maxLength={4000}
                  placeholder="The migration took nineteen days. Historical invoices needed manual cleanup..."
                />
                <p className="field-helper">Include dates, quantities, or observable results where possible.</p>
                {reviewError ? (
                  <p role="alert" className="mt-4 flex items-start gap-2 text-sm text-[var(--accent-dark)]">
                    <WarningCircle className="mt-0.5 shrink-0" size={17} weight="fill" />
                    {reviewError}
                  </p>
                ) : null}
                <button type="submit" className="primary-button mt-6" disabled={isComparing}>
                  <Sparkle size={16} weight="fill" />
                  {isComparing ? "Comparing with the receipt" : "Compare outcome"}
                </button>
              </form>
            ) : (
              <div className="mt-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="rounded-full bg-[var(--soft-accent)] px-3 py-1.5 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-[var(--accent-dark)]">
                    {comparison.result.replace("_", " ")}
                  </span>
                  <span className="font-mono text-[0.66rem] uppercase tracking-[0.08em] text-[var(--muted)]">
                    {comparisonSource === "openai" ? "GPT-5.6" : "Local analysis"}
                  </span>
                </div>
                <p className="mt-6 text-lg leading-8">{comparison.comparison}</p>

                <div className="mt-7 divide-y divide-[var(--line)] border-y border-[var(--line)]">
                  {comparison.assumptionFindings.map((finding) => (
                    <div key={finding.assumptionIndex} className="grid gap-2 py-4 sm:grid-cols-[1fr_110px] sm:items-start">
                      <div>
                        <p className="text-sm font-medium">{receipt.assumptions[finding.assumptionIndex]}</p>
                        <p className="mt-1 text-xs leading-5 text-[var(--muted)]">{finding.evidence}</p>
                      </div>
                      <span className="font-mono text-[0.66rem] uppercase tracking-[0.08em] text-[var(--muted)] sm:text-right">
                        {finding.status}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 rounded-[1rem] bg-[#e8eee9] p-5 text-sm leading-6 text-[var(--success)]">
                  <strong className="block">What this receipt revealed</strong>
                  <span className="mt-1 block">{comparison.lesson}</span>
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                  <button type="button" className="secondary-button" onClick={() => setComparison(null)}>
                    Edit outcome
                  </button>
                  <button type="button" className="primary-button" onClick={confirmReview}>
                    <Check size={16} weight="bold" />
                    Confirm review
                  </button>
                </div>
              </div>
            )}
          </section>
        ) : (
          <section className="mt-9 flex flex-wrap items-center justify-between gap-5 border-t border-[var(--line)] pt-7">
            <div>
              <p className="text-sm font-semibold">Outcome not reviewed yet</p>
              <p className="mt-1 text-sm text-[var(--muted)]">Return on {receipt.reviewDate} to compare expectation with reality.</p>
            </div>
            <button
              className="secondary-button"
              type="button"
              disabled={receipt.status !== "due"}
              title={receipt.status === "due" ? undefined : "This receipt is not due yet"}
              onClick={() => setIsReviewing(true)}
            >
              {receipt.status === "due" ? "Review outcome" : "Not due yet"}
            </button>
          </section>
        )}

        <details className="mt-8 border-t border-[var(--line)] pt-6 text-sm">
          <summary className="cursor-pointer font-medium text-[var(--muted)]">Original input and generation record</summary>
          <p className="mt-4 max-w-3xl whitespace-pre-wrap leading-6 text-[var(--muted)]">{receipt.originalInput}</p>
          <p className="mt-4 font-mono text-xs text-[var(--muted)]">
            {receipt.modelName} · {receipt.promptVersion}
          </p>
        </details>
      </article>
    </div>
  );
}
