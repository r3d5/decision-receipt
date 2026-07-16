import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { NextResponse } from "next/server";
import { captureInputSchema, receiptDraftSchema } from "@/lib/schemas";
import { createDemoDraft } from "@/lib/demo-draft";
import { shouldUseDemoFallback } from "@/lib/openai-fallback";

const SYSTEM_PROMPT = `You convert a user's description of a decision into a concise decision receipt.

Rules:
- Preserve the user's meaning. Never add facts.
- Do not recommend an option or judge whether the decision is wise.
- Make the expected outcome observable where the user's input supports it.
- Extract one to three assumptions.
- Use one concise clarification question only when missing information prevents a falsifiable receipt.
- Return dates as YYYY-MM-DD.
- Keep every field short enough to scan.`;

export async function POST(request: Request) {
  try {
    const body = captureInputSchema.parse(await request.json());

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({
        draft: createDemoDraft(body.input, body.today),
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
            content: `Today is ${body.today}. The user's timezone is ${body.timezone}.\n\nDecision description:\n${body.input}`,
          },
        ],
        text: {
          format: zodTextFormat(receiptDraftSchema, "decision_receipt"),
        },
      });
    } catch (error) {
      if (!shouldUseDemoFallback(error)) throw error;
      return NextResponse.json({
        draft: createDemoDraft(body.input, body.today),
        source: "demo" as const,
        fallbackReason: "openai_quota" as const,
      });
    }

    if (!response.output_parsed) {
      throw new Error("The model returned no structured receipt.");
    }

    return NextResponse.json({
      draft: receiptDraftSchema.parse(response.output_parsed),
      source: "openai" as const,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to make the receipt.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
