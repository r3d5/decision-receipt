import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createDemoReview } from "@/lib/demo-review";
import { receiptSchema, reviewComparisonSchema } from "@/lib/schemas";
import { shouldUseDemoFallback } from "@/lib/openai-fallback";

const reviewInputSchema = z.object({
  receipt: receiptSchema,
  actualOutcome: z.string().trim().min(12).max(4000),
});

const SYSTEM_PROMPT = `Compare a reported outcome with a frozen decision receipt.

Rules:
- Use only the receipt and actual outcome supplied.
- Never judge whether the person made a good or bad decision.
- Mark missing or ambiguous evidence as unclear.
- Compare against the measurable expectation and disconfirming signal.
- For every assumption, cite concise evidence from the actual outcome or say it is unclear.
- The lesson must be a supported observation, never advice.
- Keep the response concise.`;

export async function POST(request: Request) {
  try {
    const body = reviewInputSchema.parse(await request.json());

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({
        comparison: createDemoReview(body.receipt, body.actualOutcome),
        source: "demo" as const,
      });
    }

    let response;
    try {
      const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      response = await client.responses.parse({
        model: process.env.OPENAI_MODEL ?? "gpt-5.6",
        input: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: JSON.stringify({
              frozenReceipt: {
                expectedOutcome: body.receipt.expectedOutcome,
                assumptions: body.receipt.assumptions,
                disconfirmingSignal: body.receipt.disconfirmingSignal,
                confidence: body.receipt.confidence,
              },
              actualOutcome: body.actualOutcome,
            }),
          },
        ],
        text: {
          format: zodTextFormat(reviewComparisonSchema, "receipt_review"),
        },
      });
    } catch (error) {
      if (!shouldUseDemoFallback(error)) throw error;
      return NextResponse.json({
        comparison: createDemoReview(body.receipt, body.actualOutcome),
        source: "demo" as const,
        fallbackReason: "openai_quota" as const,
      });
    }

    if (!response.output_parsed) {
      throw new Error("The model returned no structured comparison.");
    }

    return NextResponse.json({
      comparison: reviewComparisonSchema.parse(response.output_parsed),
      source: "openai" as const,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to compare this outcome.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
