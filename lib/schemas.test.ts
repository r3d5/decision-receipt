import { describe, expect, it } from "vitest";
import { receiptDraftSchema, receiptSchema } from "@/lib/schemas";

describe("receipt schemas", () => {
  it("rejects a draft without a falsifiable signal", () => {
    const result = receiptDraftSchema.safeParse({
      decision: "Choose a contractor",
      expectedOutcome: "The work ships",
      assumptions: ["They know the provider"],
      disconfirmingSignal: "",
      suggestedReviewDate: "2026-08-01",
      clarificationQuestion: null,
    });

    expect(result.success).toBe(false);
  });

  it("rejects confidence outside the locked options", () => {
    const result = receiptSchema.safeParse({
      id: "receipt-1",
      status: "locked",
      originalInput: "A sufficiently complete original decision description.",
      decision: "Choose a contractor",
      expectedOutcome: "The work ships in three weeks",
      assumptions: ["They know the provider"],
      disconfirmingSignal: "The work takes longer than four weeks",
      confidence: 55,
      reviewDate: "2026-08-01",
      lockedAt: "2026-07-14T10:00:00.000Z",
      modelName: "gpt-5.6",
      promptVersion: "capture-v1",
    });

    expect(result.success).toBe(false);
  });

  it("accepts a scheduled email reminder on a receipt", () => {
    const result = receiptSchema.safeParse({
      id: "receipt-2",
      status: "locked",
      originalInput: "A sufficiently complete original decision description.",
      decision: "Choose a contractor",
      expectedOutcome: "The work ships in three weeks",
      assumptions: ["They know the provider"],
      disconfirmingSignal: "The work takes longer than four weeks",
      confidence: 70,
      reviewDate: "2026-08-01",
      lockedAt: "2026-07-14T10:00:00.000Z",
      modelName: "gpt-5.6",
      promptVersion: "capture-v1",
      reminder: {
        email: "maya@example.com",
        scheduledFor: "2026-08-01T05:00:00.000Z",
        providerId: "email_123",
        status: "scheduled",
      },
    });

    expect(result.success).toBe(true);
  });
});
