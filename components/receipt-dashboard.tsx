"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ArrowDown, ArrowRight, CalendarBlank, CheckCircle, Crosshair, Flask, LockSimple, Plus } from "@phosphor-icons/react";
import { StatusPill } from "@/components/status-pill";
import { useReceipts } from "@/lib/receipt-store";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(
    new Date(`${value}T12:00:00`),
  );
}

export function ReceiptDashboard() {
  const receipts = useReceipts();

  const sortedReceipts = useMemo(() => {
    const order = { due: 0, locked: 1, reviewed: 2 };
    return [...receipts].sort((a, b) => order[a.status] - order[b.status]);
  }, [receipts]);
  const dueReceipt = sortedReceipts.find((receipt) => receipt.status === "due");
  const reviewedCount = receipts.filter((receipt) => receipt.status === "reviewed").length;

  return (
    <div className="page-shell dashboard-shell">
      <section className="dashboard-hero">
        <div className="hero-copy">
          <div className="hero-kicker">
            <span>Decision archive</span>
            <span>Issue 01 / 2026</span>
          </div>
          <h1 className="hero-title">
            <span>Before hindsight</span>
            <em>edits the story.</em>
          </h1>
          <p className="hero-intro">
            Freeze what you expect before the outcome. Return when reality has an answer.
          </p>
          <div className="hero-actions">
            <Link href="/new" className="primary-button hero-primary">
              <Plus size={16} weight="bold" />
              Record a decision
              <ArrowRight size={15} />
            </Link>
            <Link href="#receipts" className="archive-jump">
              View all {receipts.length} receipts
              <ArrowDown size={14} />
            </Link>
          </div>
          <div className="hero-support">
            <span className="hero-note">
              <LockSimple size={14} /> Immutable after locking
            </span>
          </div>
          <dl className="hero-metrics" aria-label="Receipt summary">
            <div>
              <dt>Receipts</dt>
              <dd>{String(receipts.length).padStart(2, "0")}</dd>
            </div>
            <div>
              <dt>Reviewed</dt>
              <dd>{String(reviewedCount).padStart(2, "0")}</dd>
            </div>
            <div>
              <dt>Due now</dt>
              <dd>{String(dueReceipt ? 1 : 0).padStart(2, "0")}</dd>
            </div>
          </dl>
        </div>

        <div className="hero-object" aria-label="Next receipt due">
          <span className="registration-mark registration-mark-top"><Crosshair size={17} /></span>
          <span className="registration-mark registration-mark-bottom"><Crosshair size={17} /></span>
          <div className="receipt-shadow receipt-shadow-one" />
          <div className="receipt-shadow receipt-shadow-two" />
          <article className="hero-receipt">
            <div className="receipt-scan" aria-hidden="true" />
            <header className="hero-receipt-head">
              <div>
                <p>Decision Receipt</p>
                <span>DR–{String(receipts.length).padStart(4, "0")}</span>
              </div>
              <span className="due-stamp">Due</span>
            </header>
            <div className="hero-receipt-body">
              <p className="receipt-label">Next review</p>
              <h2>{dueReceipt?.decision ?? "No decision is due today"}</h2>
              <div className="receipt-facts">
                <div>
                  <span>Confidence</span>
                  <strong>{dueReceipt?.confidence ?? "—"}%</strong>
                </div>
                <div>
                  <span>Review date</span>
                  <strong>{dueReceipt ? formatDate(dueReceipt.reviewDate) : "Clear"}</strong>
                </div>
              </div>
              {dueReceipt ? (
                <Link href={`/receipts/${dueReceipt.id}`} className="receipt-open-link">
                  Open frozen record <ArrowRight size={14} />
                </Link>
              ) : null}
            </div>
            <footer className="hero-receipt-foot">
              <span>Truth arrives later</span>
              <span className="barcode" aria-hidden="true" />
            </footer>
          </article>
        </div>
      </section>

      <section id="receipts" className="ledger-section" aria-labelledby="receipts-heading">
        <div className="ledger-heading">
          <div>
            <p className="section-number">Archive / 001—{String(receipts.length).padStart(3, "0")}</p>
            <h2 id="receipts-heading">The decision ledger</h2>
          </div>
          <div className="ledger-heading-note">
            <p>Every row preserves the claim before the consequence.</p>
            <span>
              <Flask size={13} /> Seeded demo archive
            </span>
          </div>
          <Link className="ledger-insights-link" href="/insights">
            Read the patterns <ArrowRight size={14} />
          </Link>
        </div>

        {sortedReceipts.length === 0 ? (
          <div className="paper-surface rounded-[1.25rem] px-6 py-14 text-center">
            <CheckCircle className="mx-auto text-[var(--accent)]" size={30} weight="duotone" />
            <h3 className="mt-4 text-xl font-medium tracking-[-0.03em]">No receipts yet</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--muted)]">
              Start with a decision whose outcome will be knowable in the next few weeks.
            </p>
            <Link href="/new" className="primary-button mt-6">
              Record your first decision
            </Link>
          </div>
        ) : (
          <div className="receipt-ledger">
            {sortedReceipts.map((receipt, index) => (
              <Link
                href={`/receipts/${receipt.id}`}
                key={receipt.id}
                className="ledger-row group"
                data-status={receipt.status}
                style={{ animationDelay: `${index * 70}ms` }}
              >
                <span className="ledger-index">{String(index + 1).padStart(3, "0")}</span>
                <div className="ledger-decision">
                  <p className="max-w-2xl text-[0.97rem] font-medium tracking-[-0.02em]">{receipt.decision}</p>
                  <p className="mt-1 line-clamp-1 text-sm text-[var(--muted)]">{receipt.expectedOutcome}</p>
                </div>
                <div className="ledger-date">
                  <CalendarBlank size={15} />
                  {formatDate(receipt.reviewDate)}
                </div>
                <div className="ledger-status"><StatusPill status={receipt.status} /></div>
                <span className="ledger-arrow"><ArrowRight size={17} /></span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="method-strip" aria-label="How Decision Receipt works">
        <div className="method-statement">
          <p className="section-number">Operating principle</p>
          <h2>Memory is editable.<br />The receipt is not.</h2>
        </div>
        <ol>
          <li><span>01</span><p><strong>Capture</strong> the expectation while uncertainty is real.</p></li>
          <li><span>02</span><p><strong>Freeze</strong> the assumptions before hindsight arrives.</p></li>
          <li><span>03</span><p><strong>Review</strong> the evidence, not the story you remember.</p></li>
        </ol>
      </section>
    </div>
  );
}
