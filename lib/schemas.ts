import { z } from "zod";

export const captureInputSchema = z.object({
  input: z.string().trim().min(24).max(4000),
  today: z.string().date(),
  timezone: z.string().min(1).max(100),
});

export const receiptDraftSchema = z.object({
  decision: z.string().trim().min(3).max(240),
  expectedOutcome: z.string().trim().min(3).max(500),
  assumptions: z.array(z.string().trim().min(3).max(300)).min(1).max(3),
  disconfirmingSignal: z.string().trim().min(3).max(500),
  suggestedReviewDate: z.string().date(),
  clarificationQuestion: z.string().trim().max(240).nullable(),
});

export const receiptStatusSchema = z.enum(["locked", "due", "reviewed"]);
export const confidenceSchema = z.union([
  z.literal(50),
  z.literal(60),
  z.literal(70),
  z.literal(80),
  z.literal(90),
]);

export const reviewSchema = z.object({
  actualOutcome: z.string(),
  result: z.enum(["met", "partly_met", "not_met", "unclear"]),
  comparison: z.string(),
  assumptionFindings: z.array(
    z.object({
      assumptionIndex: z.number().int().min(0).max(2),
      status: z.enum(["held", "failed", "unclear"]),
      evidence: z.string(),
    }),
  ),
  lesson: z.string(),
  reviewedAt: z.string().datetime(),
});

export const reviewComparisonSchema = reviewSchema.omit({
  actualOutcome: true,
  reviewedAt: true,
});

export const reminderRequestSchema = z.object({
  receiptId: z.string().min(1).max(100),
  email: z.string().trim().email().max(320),
  decision: z.string().trim().min(3).max(240),
  expectedOutcome: z.string().trim().min(3).max(500),
  reviewDate: z.string().date(),
  scheduledFor: z.string().datetime(),
});

export const reminderSchema = z.object({
  email: z.string().email(),
  scheduledFor: z.string().datetime(),
  providerId: z.string(),
  status: z.literal("scheduled"),
});

export const patternSchema = z.object({
  claim: z.string().trim().min(3).max(500),
  evidence: z.string().trim().min(3).max(1000),
  receiptIds: z.array(z.string()).min(2),
  strength: z.enum(["tentative", "moderate", "strong"]),
});

export const patternSetSchema = z.object({
  patterns: z.array(patternSchema).max(3),
});

export const receiptSchema = z.object({
  id: z.string(),
  status: receiptStatusSchema,
  originalInput: z.string(),
  decision: z.string(),
  expectedOutcome: z.string(),
  assumptions: z.array(z.string()).min(1).max(3),
  disconfirmingSignal: z.string(),
  confidence: confidenceSchema,
  reviewDate: z.string().date(),
  lockedAt: z.string().datetime(),
  modelName: z.string(),
  promptVersion: z.string(),
  reminder: reminderSchema.optional(),
  review: reviewSchema.optional(),
});

export type ReceiptDraft = z.infer<typeof receiptDraftSchema>;
export type ReviewComparison = z.infer<typeof reviewComparisonSchema>;
export type Pattern = z.infer<typeof patternSchema>;
export type Receipt = z.infer<typeof receiptSchema>;
export type ReceiptStatus = z.infer<typeof receiptStatusSchema>;
export type Reminder = z.infer<typeof reminderSchema>;
