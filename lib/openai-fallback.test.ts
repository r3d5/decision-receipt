import { describe, expect, it } from "vitest";
import { shouldUseDemoFallback } from "@/lib/openai-fallback";

describe("OpenAI fallback", () => {
  it("falls back for quota and temporary server failures", () => {
    expect(shouldUseDemoFallback({ status: 429, message: "quota exceeded" })).toBe(true);
    expect(shouldUseDemoFallback({ status: 503, message: "unavailable" })).toBe(true);
  });

  it("does not hide invalid request errors", () => {
    expect(shouldUseDemoFallback({ status: 400, message: "invalid input" })).toBe(false);
  });
});
