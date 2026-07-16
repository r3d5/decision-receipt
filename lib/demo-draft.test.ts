import { describe, expect, it } from "vitest";
import { createDemoDraft } from "@/lib/demo-draft";
import { receiptDraftSchema } from "@/lib/schemas";

describe("createDemoDraft", () => {
  it("turns the contest demo input into a valid, falsifiable receipt", () => {
    const draft = createDemoDraft(
      "We are choosing the faster contractor for billing. I expect it to be live within three weeks because they know the provider. If it takes more than four weeks, the premium was not worth it.",
      "2026-07-14",
    );

    expect(receiptDraftSchema.safeParse(draft).success).toBe(true);
    expect(draft.assumptions[0]).toContain("know the provider");
    expect(draft.disconfirmingSignal).toContain("more than four weeks");
    expect(draft.suggestedReviewDate).toBe("2026-08-04");
  });
});
