import type { Pattern, Receipt } from "@/lib/schemas";

export function createDemoPatterns(receipts: Receipt[]): Pattern[] {
  const reviewed = receipts.filter((receipt) => receipt.status === "reviewed" && receipt.review);
  if (reviewed.length < 3) return [];

  const integrationReceipts = reviewed.filter((receipt) =>
    /integration|migration|analytics|crm|billing/i.test(
      `${receipt.decision} ${receipt.expectedOutcome} ${receipt.review?.actualOutcome ?? ""}`,
    ),
  );
  const misses = integrationReceipts.filter((receipt) => receipt.review?.result === "not_met");

  if (misses.length < 2) return [];

  return [
    {
      claim: "Integration work has been underestimated in every relevant reviewed decision.",
      evidence: `${misses.length} of ${integrationReceipts.length} relevant receipts missed their expected timeline. The recorded outcomes repeatedly cite migration, mapping, or cleanup work.`,
      receiptIds: misses.map((receipt) => receipt.id),
      strength: misses.length >= 3 ? "strong" : "moderate",
    },
  ];
}
