"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BracketsCurly, Sparkle, TrendUp, WarningCircle } from "@phosphor-icons/react";
import { createDemoPatterns } from "@/lib/demo-patterns";
import { useReceipts } from "@/lib/receipt-store";
import { patternSetSchema, type Pattern } from "@/lib/schemas";

export function InsightsView() {
  const receipts = useReceipts();
  const [generatedPatterns, setGeneratedPatterns] = useState<Pattern[] | null>(null);
  const [source, setSource] = useState<"openai" | "demo" | "insufficient" | "seeded">("seeded");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reviewed = receipts?.filter((receipt) => receipt.status === "reviewed") ?? [];
  const patterns = generatedPatterns ?? createDemoPatterns(receipts);
  const pattern = patterns[0];
  const evidence = pattern ? reviewed.filter((receipt) => pattern.receiptIds.includes(receipt.id)) : [];

  async function refreshInsights() {
    setError(null);
    setIsRefreshing(true);
    try {
      const response = await fetch("/api/patterns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receipts: reviewed }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Unable to refresh insights.");
      const parsed = patternSetSchema.parse({ patterns: payload.patterns });
      setGeneratedPatterns(parsed.patterns);
      setSource(payload.source);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to refresh insights.");
    } finally {
      setIsRefreshing(false);
    }
  }

  return (
    <div className="page-shell insights-shell">
      <section className="insights-hero grid gap-10 border-b border-[var(--line)] pb-12 md:grid-cols-[1.45fr_0.55fr] md:items-end md:pb-16">
        <div>
          <p className="eyebrow mb-5">Evidence, not personality tests</p>
          <h1 className="display-title">
            What your decisions <em>are beginning to show.</em>
          </h1>
        </div>
        <p className="body-copy">Patterns appear only when multiple reviewed receipts support the same observation.</p>
      </section>

      {reviewed.length < 3 || !pattern ? (
        <section className="paper-surface mt-10 rounded-[1.25rem] px-6 py-14 text-center">
          <BracketsCurly className="mx-auto text-[var(--accent)]" size={30} />
          <h2 className="mt-4 text-2xl font-medium tracking-[-0.035em]">Not enough evidence yet</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[var(--muted)]">
            {reviewed.length < 3
              ? `Three reviewed decisions are needed before patterns are useful. You have ${reviewed.length}.`
              : "The current receipts do not support a repeated pattern yet."}
          </p>
          {reviewed.length >= 3 ? (
            <button type="button" className="secondary-button mt-6" onClick={refreshInsights} disabled={isRefreshing}>
              <Sparkle size={15} weight="fill" />
              {isRefreshing ? "Reviewing receipts" : "Try analysis again"}
            </button>
          ) : null}
          {error ? <p className="mt-4 text-xs text-[var(--accent-dark)]">{error}</p> : null}
        </section>
      ) : (
        <section className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(260px,0.6fr)]">
          <article className="paper-surface insight-primary rounded-[1.35rem] p-6 sm:p-9">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-[var(--success)]">
                <TrendUp size={15} weight="bold" /> {pattern.strength} evidence
              </span>
              <span className="font-mono text-xs text-[var(--muted)]">{pattern.receiptIds.length} cited receipts</span>
            </div>
            <h2 className="mt-9 max-w-2xl text-3xl font-medium leading-[1.1] tracking-[-0.05em] sm:text-4xl">
              {pattern.claim}
            </h2>
            <p className="mt-5 max-w-2xl leading-7 text-[var(--muted)]">
              {pattern.evidence}
            </p>

            <div className="mt-10 border-t border-[var(--line)] pt-6">
              <p className="mb-3 text-sm font-semibold">Evidence</p>
              <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
                {evidence.map((receipt) => (
                  <Link
                    href={`/receipts/${receipt.id}`}
                    key={receipt.id}
                    className="group flex items-center justify-between gap-4 py-4 text-sm"
                  >
                    <span>{receipt.decision}</span>
                    <ArrowRight className="shrink-0 text-[var(--muted)] transition-transform group-hover:translate-x-1" size={16} />
                  </Link>
                ))}
              </div>
            </div>
          </article>

          <aside className="insight-aside border-t border-[var(--line)] pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-2">
            <p className="eyebrow">Boundaries</p>
            <p className="mt-5 text-sm leading-6 text-[var(--muted)]">
              This insight does not claim that Maya is generally poor at estimation. It reflects only the reviewed integration decisions in this dataset.
            </p>
            <dl className="mt-8 space-y-5 border-t border-[var(--line)] pt-6">
              <div>
                <dt className="font-mono text-[0.66rem] uppercase tracking-[0.08em] text-[var(--muted)]">Sample</dt>
                <dd className="mt-1 text-sm">{reviewed.length} reviewed receipts</dd>
              </div>
              <div>
                <dt className="font-mono text-[0.66rem] uppercase tracking-[0.08em] text-[var(--muted)]">Generated by</dt>
                <dd className="mt-1 text-sm">
                  {source === "openai" ? "GPT-5.6" : source === "demo" ? "Local analysis" : "Seeded fixture"}
                </dd>
              </div>
            </dl>
            {error ? (
              <p role="alert" className="mt-6 flex items-start gap-2 text-xs leading-5 text-[var(--accent-dark)]">
                <WarningCircle className="mt-0.5 shrink-0" size={15} weight="fill" />
                {error}
              </p>
            ) : null}
            <button type="button" className="secondary-button mt-7 w-full" onClick={refreshInsights} disabled={isRefreshing}>
              <Sparkle size={15} weight="fill" />
              {isRefreshing ? "Reviewing receipts" : "Refresh analysis"}
            </button>
          </aside>
        </section>
      )}
    </div>
  );
}
