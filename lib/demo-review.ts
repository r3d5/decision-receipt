import type { Receipt, ReviewComparison } from "@/lib/schemas";

export function createDemoReview(receipt: Receipt, actualOutcome: string): ReviewComparison {
  const normalized = actualOutcome.toLowerCase();
  const negativeSignal = /delay|late|longer|more than|miss|fail|did not|didn't|blocked|cleanup|overrun/.test(normalized);
  const positiveSignal = /on time|within|as expected|worked|met|complete|shipped|live/.test(normalized);
  const result: ReviewComparison["result"] = negativeSignal ? "not_met" : positiveSignal ? "met" : "unclear";

  const status = result === "met" ? "held" : result === "not_met" ? "failed" : "unclear";

  return {
    result,
    comparison:
      result === "met"
        ? "The reported outcome is consistent with the frozen expectation."
        : result === "not_met"
          ? `The reported outcome differs from the frozen expectation: ${receipt.expectedOutcome}`
          : "The reported outcome does not contain enough detail to determine whether the frozen expectation was met.",
    assumptionFindings: receipt.assumptions.map((_, assumptionIndex) => ({
      assumptionIndex,
      status,
      evidence:
        status === "unclear"
          ? "The outcome does not provide specific evidence about this assumption."
          : `The current outcome suggests this assumption ${status === "held" ? "held" : "did not hold"}; confirm before saving.`,
    })),
    lesson:
      result === "met"
        ? "The recorded expectation matched the reported outcome; more reviewed receipts are needed before generalizing."
        : result === "not_met"
          ? "The frozen expectation and reported outcome diverged; the cited assumption findings show where the original reasoning may have broken down."
          : "The outcome needs a more measurable result before this receipt can support a lesson.",
  };
}
