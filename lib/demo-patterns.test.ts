import { describe, expect, it } from "vitest";
import { createDemoPatterns } from "@/lib/demo-patterns";
import { demoReceipts } from "@/lib/demo-data";
import { patternSetSchema } from "@/lib/schemas";

describe("createDemoPatterns", () => {
  it("returns a cited integration pattern for the seeded story", () => {
    const patterns = createDemoPatterns(demoReceipts);
    expect(patterns).toHaveLength(1);
    expect(patterns[0].receiptIds).toEqual(expect.arrayContaining(["maya-analytics", "maya-crm"]));
    expect(patternSetSchema.safeParse({ patterns }).success).toBe(true);
  });

  it("returns no pattern below the minimum sample", () => {
    expect(createDemoPatterns(demoReceipts.slice(0, 2))).toEqual([]);
  });
});
