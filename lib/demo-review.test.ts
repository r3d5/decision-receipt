import { describe, expect, it } from "vitest";
import { createDemoReview } from "@/lib/demo-review";
import { demoReceipts } from "@/lib/demo-data";
import { reviewComparisonSchema } from "@/lib/schemas";

describe("createDemoReview", () => {
  it("returns a schema-valid conservative miss for a delayed outcome", () => {
    const result = createDemoReview(
      demoReceipts[0],
      "The migration was delayed and took nineteen days because historical invoices required manual cleanup.",
    );

    expect(result.result).toBe("not_met");
    expect(reviewComparisonSchema.safeParse(result).success).toBe(true);
  });

  it("returns unclear when the outcome is not measurable", () => {
    const result = createDemoReview(demoReceipts[0], "Things changed, but the result is still uncertain.");
    expect(result.result).toBe("unclear");
  });
});
