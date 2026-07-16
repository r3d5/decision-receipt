import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createDemoPatterns } from "@/lib/demo-patterns";
import { patternSetSchema, receiptSchema } from "@/lib/schemas";
import { shouldUseDemoFallback } from "@/lib/openai-fallback";

const patternInputSchema = z.object({
  receipts: z.array(receiptSchema).min(3).max(100),
});

const SYSTEM_PROMPT = `Find cautious, evidence-backed patterns across reviewed decision receipts.

Rules:
- Return at most three patterns and return an empty array if evidence is insufficient.
- Every claim must cite at least two receipt IDs from the input.
- Never diagnose personality traits or generalize beyond the recorded decision types.
- Treat small samples conservatively.
- Mention concrete counts, outcomes, or repeated assumption failures in the evidence.
- Use tentative strength for weak evidence, moderate for repeated evidence, and strong only for substantial repeated evidence.`;

export async function POST(request: Request) {
  try {
    const body = patternInputSchema.parse(await request.json());
    const reviewed = body.receipts.filter((receipt) => receipt.status === "reviewed" && receipt.review);
    if (reviewed.length < 3) {
      return NextResponse.json({ patterns: [], source: "insufficient" as const });
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({
        patterns: createDemoPatterns(reviewed),
        source: "demo" as const,
      });
    }

    const normalized = reviewed.map((receipt) => ({
      id: receipt.id,
      decision: receipt.decision,
      expectedOutcome: receipt.expectedOutcome,
      assumptions: receipt.assumptions,
      confidence: receipt.confidence,
      actualOutcome: receipt.review?.actualOutcome,
      result: receipt.review?.result,
      lesson: receipt.review?.lesson,
    }));

    let response;
    try {
      const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      response = await client.responses.parse({
        model: process.env.OPENAI_MODEL ?? "gpt-5.6",
        input: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: JSON.stringify({ reviewedReceipts: normalized }) },
        ],
        text: {
          format: zodTextFormat(patternSetSchema, "decision_patterns"),
        },
      });
    } catch (error) {
      if (!shouldUseDemoFallback(error)) throw error;
      return NextResponse.json({
        patterns: createDemoPatterns(reviewed),
        source: "demo" as const,
        fallbackReason: "openai_quota" as const,
      });
    }

    if (!response.output_parsed) {
      throw new Error("The model returned no structured patterns.");
    }

    const parsed = patternSetSchema.parse(response.output_parsed);
    const validIds = new Set(reviewed.map((receipt) => receipt.id));
    const patterns = parsed.patterns.filter(
      (pattern) => pattern.receiptIds.length >= 2 && pattern.receiptIds.every((id) => validIds.has(id)),
    );

    return NextResponse.json({ patterns, source: "openai" as const });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to find patterns.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
